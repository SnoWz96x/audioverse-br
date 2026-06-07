import os

from .coqui_xtts import CoquiXTTSEngine
from .omnivoice import OmniVoiceEngine
from .piper import PiperEngine


def get_engine(name: str | None = None):
    selected = name or os.getenv("TTS_ENGINE", "piper")
    engines = {
        "piper": PiperEngine,
        "omnivoice": OmniVoiceEngine,
        "coqui_xtts": CoquiXTTSEngine,
    }

    if selected not in engines:
        raise ValueError(f"Unsupported TTS engine: {selected}")

    return engines[selected]()
