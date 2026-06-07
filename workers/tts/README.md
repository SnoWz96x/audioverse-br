# AudioVerse TTS Worker

Worker externo para geracao de voz. Ele deve rodar fora da Vercel.

Ambientes indicados:

- RunPod ou Vast.ai para GPU.
- Railway/Render para CPU leve com Piper.
- Servidor proprio.
- Maquina local para uso pessoal.

## Rodar

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --host 0.0.0.0 --port 8080
```

## Variaveis

```txt
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
TTS_WORKER_TOKEN=
AUDIOVERSE_API_URL=https://seu-app.vercel.app
TTS_ENGINE=piper
```

## Regra do projeto

Nao existe motor falso, audio simulado ou livro de exemplo. Se o modelo, banco, arquivo ou texto extraido nao existir, o worker falha explicitamente.

## Motores

O worker nasce com adaptadores:

- `piper`: fallback PT-BR local.
- `omnivoice`: principal para clone multilingual.
- `coqui_xtts`: alternativa para clone.

Os adaptadores pesados ficam isolados para nao afetar a Vercel.
