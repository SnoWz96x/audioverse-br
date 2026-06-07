from pathlib import Path

from .base import TTSEngine


class OmniVoiceEngine(TTSEngine):
    name = "omnivoice"

    def list_voices(self) -> list[dict]:
        return [{"id": "omnivoice-clone-pt-br", "name": "OmniVoice Clone PT-BR", "language": "pt-BR"}]

    async def synthesize(self, text: str, voice: dict, output_path: Path) -> dict:
        try:
            from omnivoice import OmniVoice  # type: ignore
            import soundfile as sf  # type: ignore
        except ImportError as exc:
            raise RuntimeError(
                "OmniVoice is not installed in this worker. Install it only on the GPU worker."
            ) from exc

        reference_audio = voice.get("reference_audio_path")
        reference_text = voice.get("reference_text")
        output_path.parent.mkdir(parents=True, exist_ok=True)

        model = OmniVoice.from_pretrained(voice.get("model", "k2-fsa/OmniVoice"))
        audio = model.generate(
            text=text,
            ref_audio=reference_audio,
            ref_text=reference_text,
        )
        sf.write(str(output_path), audio[0], 24000)

        return {"path": str(output_path), "duration_seconds": None}
