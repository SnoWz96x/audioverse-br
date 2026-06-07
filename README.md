# AudioVerse BR

Landing page e base visual para um sistema pessoal de audiobooks em PT-BR.

## Ideia

O AudioVerse BR junta as melhores ideias de sistemas open source de audiobook sem misturar tudo em uma base de código frágil:

- Audiobookshelf: núcleo de biblioteca, usuários, progresso e streaming.
- OpenReader/Kokoro: geração de audiobook por TTS a partir de EPUB, PDF, TXT e DOCX.
- Audioserve: inspiração para streaming leve e simples.
- Booksonic: referência histórica do ecossistema Subsonic.
- Painel próprio: camada visual e operacional em português do Brasil.

## Sistema real

O projeto esta sendo preparado para:

- deploy na Vercel;
- projeto Supabase novo e exclusivo;
- banco Postgres para livros, progresso e jobs de voz;
- Supabase Storage para PDF, EPUB, texto extraido e audio final;
- worker externo para TTS pesado;
- motores OmniVoice, Coqui XTTS, Piper, Fish Speech e Kokoro por adaptadores.

## Rodar localmente

```bash
npm install
npm run dev
```

## Próximos módulos

1. Painel de biblioteca com dados reais.
2. Backend local para cadastro de obras.
3. Docker Compose com Audiobookshelf.
4. Worker de conversão TTS.
5. Adaptadores para importar metadados e capas.
6. Autenticação local e modo privado.

## Documentacao

- `docs/SISTEMA-COMPLETO.md`
- `docs/VOICE-INTEGRATION.md`
- `docs/OPEN-SOURCE-FIRST.md`
- `supabase/schema.sql`
- `.env.example`

## Licenças open source

O projeto pode estudar, clonar e integrar ferramentas open source para uso pessoal, mas cada repositório deve manter seus avisos de licença. A interface e a camada de integração ficam próprias do AudioVerse BR.
