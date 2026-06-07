import asyncio
from pathlib import Path

import fitz


SUPPORTED_CALIBRE_INPUTS = {
    ".azw3",
    ".docx",
    ".epub",
    ".fb2",
    ".html",
    ".htm",
    ".mobi",
    ".odt",
    ".rtf",
    ".txt",
}


async def extract_pdf_text(input_path: Path) -> str:
    parts: list[str] = []
    with fitz.open(input_path) as document:
        for page_index, page in enumerate(document, start=1):
            text = page.get_text("text").strip()
            if text:
                parts.append(f"\n\n# Pagina {page_index}\n\n{text}")

    return "\n".join(parts).strip()


async def extract_with_calibre(input_path: Path, output_path: Path) -> str:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    process = await asyncio.create_subprocess_exec(
        "ebook-convert",
        str(input_path),
        str(output_path),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    _, stderr = await process.communicate()

    if process.returncode != 0:
        raise RuntimeError(stderr.decode("utf-8", errors="ignore"))

    return output_path.read_text(encoding="utf-8", errors="ignore").strip()


async def extract_text(input_path: Path, work_dir: Path) -> str:
    suffix = input_path.suffix.lower()

    if suffix == ".pdf":
        text = await extract_pdf_text(input_path)
    elif suffix in SUPPORTED_CALIBRE_INPUTS:
        text = await extract_with_calibre(input_path, work_dir / f"{input_path.stem}.txt")
    else:
        raise RuntimeError(f"Unsupported source file type: {suffix}")

    if not text:
        raise RuntimeError("Text extraction returned empty content")

    return normalize_ptbr_text(text)


def normalize_ptbr_text(text: str) -> str:
    lines = [line.strip() for line in text.replace("\r\n", "\n").replace("\r", "\n").split("\n")]
    cleaned: list[str] = []

    for line in lines:
        if not line:
            if cleaned and cleaned[-1] != "":
                cleaned.append("")
            continue
        cleaned.append(" ".join(line.split()))

    return "\n".join(cleaned).strip()
