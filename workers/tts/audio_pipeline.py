import asyncio
import re
from pathlib import Path


def segment_text(text: str, max_chars: int = 900) -> list[str]:
    normalized = re.sub(r"\s+", " ", text).strip()
    if not normalized:
        return []

    sentences = re.split(r"(?<=[.!?;:])\s+", normalized)
    segments: list[str] = []
    current = ""

    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue

        if len(sentence) > max_chars:
            if current:
                segments.append(current.strip())
                current = ""
            segments.extend(_chunk_long_sentence(sentence, max_chars))
            continue

        next_text = f"{current} {sentence}".strip()
        if len(next_text) > max_chars and current:
            segments.append(current.strip())
            current = sentence
        else:
            current = next_text

    if current:
        segments.append(current.strip())

    return segments


def _chunk_long_sentence(sentence: str, max_chars: int) -> list[str]:
    chunks: list[str] = []
    words = sentence.split(" ")
    current = ""

    for word in words:
        next_text = f"{current} {word}".strip()
        if len(next_text) > max_chars and current:
            chunks.append(current.strip())
            current = word
        else:
            current = next_text

    if current:
        chunks.append(current.strip())

    return chunks


async def run_ffmpeg(args: list[str]) -> None:
    process = await asyncio.create_subprocess_exec(
        "ffmpeg",
        "-y",
        *args,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    _, stderr = await process.communicate()

    if process.returncode != 0:
        raise RuntimeError(stderr.decode("utf-8", errors="ignore"))


async def normalize_wav(input_path: Path, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    await run_ffmpeg(
        [
            "-i",
            str(input_path),
            "-af",
            "loudnorm=I=-16:TP=-1.5:LRA=11",
            "-ar",
            "44100",
            "-ac",
            "1",
            str(output_path),
        ]
    )


async def concat_to_mp3(segment_paths: list[Path], output_path: Path) -> None:
    if not segment_paths:
        raise RuntimeError("No audio segments to concatenate")

    output_path.parent.mkdir(parents=True, exist_ok=True)
    concat_file = output_path.parent / "segments.txt"
    concat_file.write_text(
        "\n".join(f"file '{path.as_posix()}'" for path in segment_paths),
        encoding="utf-8",
    )

    await run_ffmpeg(
        [
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_file),
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "128k",
            str(output_path),
        ]
    )
