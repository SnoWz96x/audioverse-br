import asyncio
import os
from pathlib import Path

from .base import TTSEngine


class PiperEngine(TTSEngine):
    name = "piper"

    def __init__(self) -> None:
        self.binary = os.getenv("PIPER_BINARY", "piper")
        self.model = os.getenv("PIPER_PTBR_MODEL", "")

    def list_voices(self) -> list[dict]:
        return [
            {
                "id": "piper-pt-br",
                "name": "Piper PT-BR",
                "language": "pt-BR",
                "model": self.model,
            }
        ]

    async def synthesize(self, text: str, voice: dict, output_path: Path) -> dict:
        if not self.model:
          raise RuntimeError("PIPER_PTBR_MODEL is not configured")

        output_path.parent.mkdir(parents=True, exist_ok=True)
        process = await asyncio.create_subprocess_exec(
            self.binary,
            "--model",
            self.model,
            "--output_file",
            str(output_path),
            stdin=asyncio.subprocess.PIPE,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        _, stderr = await process.communicate(text.encode("utf-8"))

        if process.returncode != 0:
            raise RuntimeError(stderr.decode("utf-8", errors="ignore"))

        return {"path": str(output_path), "duration_seconds": None}
