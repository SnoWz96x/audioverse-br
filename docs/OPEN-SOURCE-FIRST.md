# Regra Open Source First

O AudioVerse BR nao deve reinventar funcionalidades maduras que ja existem em projetos open source.

## Biblioteca e player

Use Audiobookshelf como motor real para:

- biblioteca de audiobooks;
- leitura de metadados;
- progresso de usuario;
- streaming;
- apps moveis;
- organizacao de arquivos.

A camada AudioVerse sincroniza, estiliza e automatiza. Ela nao deve reimplementar o servidor de audiobooks.

## Conversao e extracao

Use ferramentas existentes:

- Calibre `ebook-convert` para EPUB, MOBI, DOCX, RTF, HTML e TXT.
- PyMuPDF para extrair texto de PDF.
- FFmpeg para normalizar, concatenar e converter audio.

So criamos codigo proprio para orquestracao, validacao PT-BR e ligacao com banco/storage.

## Voz

Use motores existentes:

- Piper para PT-BR funcional local.
- OmniVoice para clone multilingual em worker dedicado.
- Coqui XTTS v2 para clone alternativo.
- Fish Speech quando o worker tiver GPU e a qualidade PT-BR for validada.

Nao existe motor falso. Sem modelo instalado, o job falha.

## Hospedagem

- Vercel: frontend e API leve.
- Supabase novo: banco, auth e storage.
- Docker: Audiobookshelf e worker.
- Worker GPU/CPU: TTS e extracao pesada.

## Criterio de implementacao

Antes de criar uma feature:

1. procurar projeto open source que ja faca isso bem;
2. verificar licenca e modo de integracao;
3. usar API, CLI, container ou biblioteca existente;
4. criar apenas o adaptador AudioVerse;
5. melhorar UX, PT-BR, fluxo e automacao.
