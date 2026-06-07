# Integracao profissional de voz PT-BR

## Objetivo

Transformar livros, PDFs e textos em audiobooks em portugues do Brasil, com suporte a:

- narracao por voz padrao;
- clonagem de voz autorizada;
- pre-visualizacao curta;
- geracao em lote;
- retomada de jobs interrompidos;
- exportacao MP3/M4B;
- armazenamento no Supabase Storage.

## Regra sem placeholders

O AudioVerse BR nao deve simular livro, audio, voz, progresso ou job. Estados validos:

- configurado e funcionando com dados reais;
- pendente de configuracao;
- falhou com erro claro.

O worker nao gera audio se o livro ainda nao tiver texto extraido real em `book-text`.

## Contrato do worker

O worker externo deve expor:

```txt
GET  /health
POST /jobs
POST /preview
GET  /voices
```

### POST /jobs

Entrada:

```json
{
  "job_id": "uuid-do-job"
}
```

O worker consulta Supabase usando service key propria, carrega o livro, gera segmentos e atualiza o progresso por callback.

### Callback para Vercel

```txt
POST /api/voice-callback
Authorization: Bearer TTS_WORKER_TOKEN
```

Payload:

```json
{
  "job_id": "uuid",
  "status": "processing",
  "progress": 42,
  "audio_url": null,
  "error_message": null
}
```

Estados:

```txt
queued -> preparing -> segmenting -> synthesizing -> mastering -> completed
queued -> preparing -> failed
```

## Pipeline de audio

1. Extrair texto por capitulo.
2. Normalizar PT-BR:
   - numeros;
   - moeda;
   - abreviacoes;
   - datas;
   - siglas;
   - quebras de frase.
3. Segmentar em blocos de 600 a 1200 caracteres.
4. Gerar WAV por segmento.
5. Validar duracao e silencio.
6. Normalizar loudness para aproximadamente -16 LUFS.
7. Concatenar por capitulo.
8. Exportar:
   - MP3 para compatibilidade;
   - M4B para audiobook com capitulos.
9. Salvar em `book-audio`.

## Adaptadores de motor

Interface ideal:

```python
class TTSEngine:
    name: str

    def list_voices(self) -> list[dict]:
        ...

    def synthesize(self, text: str, voice: dict, output_path: str) -> dict:
        ...
```

Adaptadores:

```txt
engines/omnivoice.py
engines/coqui_xtts.py
engines/piper.py
engines/fish_speech.py
engines/kokoro.py
```

## Teste padrao PT-BR

Use sempre a mesma frase para comparar motores:

```txt
Na terca-feira, em Sao Paulo, Joao comprou pao, cafe e pagou R$ 1.234,56 as 18h30.
```

Essa frase testa acentos, nasal, dinheiro, horario, nomes brasileiros e pontuacao.

## Decisao tecnica atual

O AudioVerse BR deve comecar com:

- Piper pt_BR como motor inicial funcional e verificavel.
- OmniVoice como motor principal de qualidade assim que instalado no worker dedicado.
- Coqui XTTS v2 como segunda opcao de clone.

Depois dos testes de voz, o motor padrao pode mudar sem afetar o app, porque a API usa `voice_jobs` e adaptadores.
