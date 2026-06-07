# Matriz de funcoes open source aproveitadas

## Audiobookshelf

Fontes:

- https://www.audiobookshelf.org/docs
- https://api.audiobookshelf.org/
- https://www.audiobookshelf.org/guides/api-keys

Funcoes boas:

- progresso por usuario;
- continue listening;
- library items com status/metadados;
- API token por Bearer;
- playback/progress tracking;
- scan/rescan de biblioteca;
- separacao entre biblioteca, item, arquivo e progresso.

Implementado no AudioVerse:

- `reading_progress` por usuario e modo (`text` ou `audio`);
- biblioteca mostrando progresso real quando existe;
- leitor retomando posicao por rolagem;
- player retomando posicao por segundos;
- APIs protegidas por Bearer token Supabase;
- `extract-book` como reprocessamento inspirado no scan/rescan;
- sincronizacao com Audiobookshelf por API em `audiobookshelf-sync`.

## Piper

Fontes:

- https://github.com/rhasspy/piper
- https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR

Funcoes boas:

- CLI simples;
- modelo local;
- entrada por stdin;
- saida WAV;
- funcionamento offline;
- boa base para primeiro TTS real.

Implementado no AudioVerse:

- `PiperEngine`;
- `PIPER_BINARY`;
- `PIPER_PTBR_MODEL`;
- segmentacao de texto;
- WAV por segmento;
- normalizacao com FFmpeg;
- MP3 final privado em `book-audio`.

## Calibre

Fonte:

- https://manual.calibre-ebook.com/generated/en/ebook-convert.html

Funcoes boas:

- conversao robusta de EPUB, DOCX, MOBI, RTF, HTML e TXT;
- CLI madura;
- melhor do que parser proprio para MVP.

Implementado no AudioVerse:

- `ebook-convert` no worker;
- extracao por `extractors.py`;
- texto salvo em `book-text`.

## PyMuPDF

Fonte:

- https://pymupdf.readthedocs.io/

Funcoes boas:

- extracao confiavel de texto selecionavel em PDF;
- API simples;
- evita reinventar parser PDF.

Implementado no AudioVerse:

- PDF por PyMuPDF em `extractors.py`;
- erro claro quando a extracao retorna texto vazio.

## FFmpeg

Fonte:

- https://ffmpeg.org/

Funcoes boas:

- normalizacao;
- concat;
- codecs;
- MP3 final.

Implementado no AudioVerse:

- `loudnorm`;
- concat de segmentos;
- MP3 128 kbps;
- pipeline em `audio_pipeline.py`.
