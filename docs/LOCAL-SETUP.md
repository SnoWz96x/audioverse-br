# Setup local do AudioVerse BR

## Pre-requisitos

- Node.js
- Docker Desktop aberto e com engine Linux rodando
- Python 3.12 para o worker local

## Subir Supabase local

```bash
npm run supabase:start
npm run env:local
```

O primeiro comando cria um Supabase local isolado para o AudioVerse BR. O segundo comando grava `.env.local` com URL, anon key e service role locais.

## Aplicar schema do banco

```bash
npm run supabase:reset
```

Esse comando roda as migrations em `supabase/migrations`.

## Rodar frontend

```bash
npm run dev
```

## Rodar worker

Antes de gerar audio real, instale o Piper e baixe um modelo PT-BR real. Configure:

```txt
PIPER_BINARY=piper
PIPER_PTBR_MODEL=C:\modelos\piper\pt_BR.onnx
```

Depois:

```bash
npm run worker:dev
```

## Ordem de teste local

1. Abra Docker Desktop.
2. Rode `npm run supabase:start`.
3. Rode `npm run supabase:reset`.
4. Rode `npm run env:local`.
5. Rode `npm run dev`.
6. Crie conta em `#auth`.
7. Envie um livro em `#upload`.
8. Rode o worker.
9. Aguarde extração.
10. Abra o livro na biblioteca.
11. Gere áudio PT-BR.

## Produção

Para produção, crie um projeto Supabase novo chamado `audioverse-br` no painel Supabase, rode a migration SQL e configure as variáveis na Vercel. Não use chaves locais em produção.
