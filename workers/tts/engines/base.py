from abc import ABC, abstractmethod
from pathlib import Path


class TTSEngine(ABC):
    name: str

    @abstractmethod
    def list_voices(self) -> list[dict]:
        raise NotImplementedError

    @abstractmethod
    async def synthesize(self, text: str, voice: dict, output_path: Path) -> dict:
        raise NotImplementedError
