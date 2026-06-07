from pathlib import Path

from .base import TTSEngine


class CoquiXTTSEngine(TTSEngine):
    name = "coqui_xtts"

    def list_voices(self) -> list[dict]:
        return [{"id": "coqui-xtts-pt", "name": "Coqui XTTS Portugues", "language": "pt"}]

    async def synthesize(self, text: str, voice: dict, output_path: Path) -> dict:
        try:
            import torch  # type: ignore
            from TTS.api import TTS  # type: ignore
        except ImportError as exc:
            raise RuntimeError(
                "Coqui XTTS is not installed in this worker. Install coqui-tts on the voice worker."
            ) from exc

        output_path.parent.mkdir(parents=True, exist_ok=True)
        device = "cuda" if torch.cuda.is_available() else "cpu"
        model = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to(device)
        model.tts_to_file(
            text=text,
            speaker_wav=voice.get("reference_audio_path"),
            language=voice.get("language", "pt"),
            file_path=str(output_path),
        )

        return {"path": str(output_path), "duration_seconds": None}
