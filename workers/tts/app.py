import os
import tempfile
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import BackgroundTasks, Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel
from supabase import create_client

from audio_pipeline import concat_to_mp3, normalize_wav, segment_text
from engines import get_engine
from extractors import extract_text

load_dotenv()

app = FastAPI(title="AudioVerse TTS Worker")


class JobRequest(BaseModel):
    job_id: str


class PreviewRequest(BaseModel):
    text: str
    engine: str = "piper"
    voice: dict


class ExtractRequest(BaseModel):
    book_file_id: str


def require_worker_token(authorization: str | None = Header(default=None)) -> None:
    expected = os.getenv("TTS_WORKER_TOKEN")
    if not expected:
        return

    if authorization != f"Bearer {expected}":
        raise HTTPException(status_code=401, detail="invalid worker token")


def supabase_admin():
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        raise RuntimeError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required")
    return create_client(url, key)


async def notify(job_id: str, status: str, progress: int, audio_url: str | None = None, error: str | None = None):
    api_url = os.getenv("AUDIOVERSE_API_URL", "").rstrip("/")
    token = os.getenv("TTS_WORKER_TOKEN", "")
    if not api_url:
        return

    async with httpx.AsyncClient(timeout=30) as client:
        await client.post(
            f"{api_url}/api/voice-callback",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "job_id": job_id,
                "status": status,
                "progress": progress,
                "audio_url": audio_url,
                "error_message": error,
            },
        )


async def process_job(job_id: str):
    db = supabase_admin()

    try:
        await notify(job_id, "preparing", 5)

        job = db.table("voice_jobs").select("*, books(*)").eq("id", job_id).single().execute().data
        if not job:
            raise RuntimeError(f"Voice job not found: {job_id}")

        files = db.table("book_files").select("*").eq("book_id", job["book_id"]).execute().data or []
        extracted = next((file for file in files if file.get("extracted_text_path")), None)

        if not extracted:
            raise RuntimeError("Book has no extracted text. Import and text extraction must finish before TTS.")

        text_bytes = db.storage.from_("book-text").download(extracted["extracted_text_path"])
        text = text_bytes.decode("utf-8")

        if not text.strip():
            raise RuntimeError("Extracted text is empty.")

        engine = get_engine(job.get("engine"))
        voice = {
            "id": job.get("voice_id"),
            "language": job.get("language", "pt-BR"),
        }
        segments = segment_text(text)

        if not segments:
            raise RuntimeError("Extracted text produced no TTS segments.")

        with tempfile.TemporaryDirectory(prefix="audioverse-tts-") as tmp:
            work_dir = Path(tmp)
            normalized_paths: list[Path] = []

            db.table("voice_job_segments").delete().eq("job_id", job_id).execute()

            for index, segment in enumerate(segments):
                segment_progress = 10 + int((index / max(1, len(segments))) * 70)
                await notify(job_id, "synthesizing", segment_progress)

                segment_row = {
                    "job_id": job_id,
                    "segment_index": index,
                    "chapter_index": 0,
                    "text": segment,
                    "status": "processing",
                }
                db.table("voice_job_segments").insert(segment_row).execute()

                raw_path = work_dir / "raw" / f"{index:05d}.wav"
                normalized_path = work_dir / "normalized" / f"{index:05d}.wav"

                try:
                    await engine.synthesize(segment, voice, raw_path)
                    await normalize_wav(raw_path, normalized_path)
                    segment_storage_path = f"{job['owner_id']}/voice-jobs/{job_id}/segments/{index:05d}.wav"

                    with open(normalized_path, "rb") as audio_file:
                        db.storage.from_("book-audio").upload(
                            segment_storage_path,
                            audio_file,
                            {"content-type": "audio/wav", "upsert": "true"},
                        )

                    db.table("voice_job_segments").update(
                        {
                            "status": "completed",
                            "audio_path": segment_storage_path,
                        }
                    ).eq("job_id", job_id).eq("segment_index", index).execute()
                    normalized_paths.append(normalized_path)
                except Exception as segment_error:
                    db.table("voice_job_segments").update(
                        {
                            "status": "failed",
                            "error_message": str(segment_error),
                        }
                    ).eq("job_id", job_id).eq("segment_index", index).execute()
                    raise

            await notify(job_id, "mastering", 82)
            output_path = work_dir / f"{job_id}.mp3"
            await concat_to_mp3(normalized_paths, output_path)
            storage_path = f"{job['owner_id']}/voice-jobs/{job_id}/output.mp3"

            with open(output_path, "rb") as audio_file:
                db.storage.from_("book-audio").upload(
                    storage_path,
                    audio_file,
                    {"content-type": "audio/mpeg", "upsert": "true"},
                )

            await notify(job_id, "completed", 100, storage_path)
    except Exception as exc:
        await notify(job_id, "failed", 0, error=str(exc))


async def process_extraction(book_file_id: str):
    db = supabase_admin()
    file_row = db.table("book_files").select("*").eq("id", book_file_id).single().execute().data

    if not file_row:
        raise RuntimeError(f"Book file not found: {book_file_id}")

    try:
        db.table("books").update({"status": "extracting"}).eq("id", file_row["book_id"]).execute()

        with tempfile.TemporaryDirectory(prefix="audioverse-extract-") as tmp:
            work_dir = Path(tmp)
            input_path = work_dir / Path(file_row["storage_path"]).name
            source_bytes = db.storage.from_("book-sources").download(file_row["storage_path"])
            input_path.write_bytes(source_bytes)

            text = await extract_text(input_path, work_dir)
            text_path = f"{file_row['owner_id']}/books/{file_row['book_id']}/{file_row['id']}.txt"
            output_path = work_dir / "extracted.txt"
            output_path.write_text(text, encoding="utf-8")

            with open(output_path, "rb") as text_file:
                db.storage.from_("book-text").upload(
                    text_path,
                    text_file,
                    {"content-type": "text/plain; charset=utf-8", "upsert": "true"},
                )

            db.table("book_files").update({"extracted_text_path": text_path}).eq("id", book_file_id).execute()
            db.table("books").update({"status": "ready_to_read"}).eq("id", file_row["book_id"]).execute()
    except Exception as exc:
        db.table("books").update({"status": "extraction_failed", "metadata": {"extraction_error": str(exc)}}).eq("id", file_row["book_id"]).execute()
        raise


@app.get("/health")
def health():
    return {"ok": True, "engine": os.getenv("TTS_ENGINE", "piper")}


@app.get("/voices", dependencies=[Depends(require_worker_token)])
def voices(engine: str | None = None):
    selected = get_engine(engine)
    return {"engine": selected.name, "voices": selected.list_voices()}


@app.post("/preview", dependencies=[Depends(require_worker_token)])
async def preview(payload: PreviewRequest):
    selected = get_engine(payload.engine)
    with tempfile.TemporaryDirectory(prefix="audioverse-preview-") as tmp:
        output_path = Path(tmp) / "preview.wav"
        result = await selected.synthesize(payload.text, payload.voice, output_path)
        return {"engine": selected.name, "result": result}


@app.post("/jobs", dependencies=[Depends(require_worker_token)])
async def jobs(payload: JobRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(process_job, payload.job_id)
    return {"accepted": True, "job_id": payload.job_id}


@app.post("/extract", dependencies=[Depends(require_worker_token)])
async def extract(payload: ExtractRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(process_extraction, payload.book_file_id)
    return {"accepted": True, "book_file_id": payload.book_file_id}
