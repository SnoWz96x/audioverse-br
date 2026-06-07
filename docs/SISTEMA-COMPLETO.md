# AudioVerse BR - Sistema completo

## Regra principal

Crie um projeto Supabase novo e exclusivo para o AudioVerse BR. Nao rode o schema em projetos existentes e nao reutilize chaves de outros sistemas.

## Arquitetura

```mermaid
flowchart LR
  U["Usuario"] --> V["Vercel: React + API"]
  V --> S["Supabase novo: Auth + Postgres + Storage"]
  V --> Q["voice_jobs"]
  Q --> W["Worker TTS externo"]
  W --> M["OmniVoice / Coqui / Piper / Fish / Kokoro"]
  W --> A["Audio final: WAV/MP3/M4B"]
  A --> S
  S --> P["Player + Biblioteca"]
```

## Por que TTS fora da Vercel

Modelos de voz precisam de CPU/GPU, disco temporario grande e processos longos. Funcoes serverless da Vercel sao otimas para API, mas nao para gerar audiobook completo. O caminho profissional e:

- Vercel: interface, API, autenticacao, criacao de jobs.
- Supabase: banco, storage e progresso do usuario.
- Worker externo: Railway, Render, RunPod, Vast.ai, servidor proprio ou maquina local.

## Passo a passo

1. Crie um projeto Supabase chamado `audioverse-br`.
2. No SQL Editor do Supabase novo, rode `supabase/schema.sql`.
3. Crie buckets de storage:
   - `book-sources`: PDFs, EPUBs, TXTs e DOCXs enviados.
   - `book-text`: texto extraido e normalizado.
   - `book-audio`: WAV, MP3 e M4B gerados.
   - `voice-references`: audios de referencia para clonagem de voz.
4. Copie `.env.example` para `.env.local`.
5. Preencha as chaves apenas do projeto Supabase `audioverse-br`.
6. Na Vercel, configure as mesmas variaveis de ambiente.
7. Publique o frontend/API na Vercel.
8. Suba o worker TTS em ambiente separado e preencha `TTS_WORKER_URL`.

## Fluxo de leitura

1. Usuario envia PDF, EPUB, TXT, DOCX ou importa de uma fonte externa.
2. API registra o livro em `books`.
3. Storage guarda o arquivo original em `book-sources`.
4. Worker de importacao extrai texto e capitulos.
5. Frontend mostra o livro na biblioteca.
6. Player salva posicao em `reading_progress`.

## Fontes futuras de livros online

O sistema deve tratar livros hospedados na internet como uma fonte de ingestao, nao como um fluxo separado.

Fontes previstas:

- upload manual;
- Audiobookshelf;
- APIs externas de catalogo/livros;
- URLs autorizadas pelo usuario.

Todas devem terminar no mesmo contrato interno:

```txt
books -> book_files -> book-sources -> book-text -> voice_jobs -> book-audio
```

Assim, uma API externa futura so precisa criar `books`, baixar/registrar o arquivo em `book-sources` e disparar a mesma extracao.

## Fluxo de voz

1. Usuario escolhe livro e perfil de voz.
2. API cria `voice_jobs`.
3. Worker baixa texto normalizado.
4. Worker quebra em segmentos seguros.
5. Motor TTS gera WAV por segmento.
6. Worker normaliza volume, remove silencio e junta capitulos.
7. Worker exporta MP3 ou M4B.
8. Worker envia callback para `/api/voice-callback`.
9. Biblioteca exibe o audiobook pronto.

## Motores de voz

Ordem recomendada para PT-BR:

1. OmniVoice: motor principal para clone e cobertura multilingual.
2. Coqui XTTS v2: alternativa madura para clone e cache de voz.
3. Piper pt_BR: fallback local, leve e rapido.
4. Fish Speech: candidato premium para naturalidade e emocao.
5. Kokoro: candidato rapido com API pronta.
6. OpenVoice: conversao/clonagem de timbre, nao motor principal PT-BR.
