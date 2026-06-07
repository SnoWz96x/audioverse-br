$ErrorActionPreference = "Stop"

$status = npx supabase status --output env
if ($LASTEXITCODE -ne 0) {
  throw "Supabase local nao esta rodando. Execute npm run supabase:start antes."
}

$values = @{}
foreach ($line in $status) {
  if ($line -match "^([^=]+)=(.*)$") {
    $values[$matches[1]] = $matches[2].Trim('"')
  }
}

$anon = $values["ANON_KEY"]
$service = $values["SERVICE_ROLE_KEY"]
$apiUrl = $values["API_URL"]

if (-not $anon -or -not $service -or -not $apiUrl) {
  throw "Nao consegui ler API_URL, ANON_KEY e SERVICE_ROLE_KEY do supabase status."
}

$envContent = @"
# Gerado para o Supabase local do AudioVerse BR.
# Nao use estas chaves em producao.

VITE_SUPABASE_URL=$apiUrl
VITE_SUPABASE_ANON_KEY=$anon

SUPABASE_URL=$apiUrl
SUPABASE_SERVICE_ROLE_KEY=$service

TTS_WORKER_URL=http://127.0.0.1:8080
TTS_WORKER_TOKEN=audioverse-local-worker-token
TTS_ENGINE=piper
PIPER_BINARY=piper
PIPER_PTBR_MODEL=C:\modelos\piper\pt_BR.onnx

AUDIOVERSE_API_URL=http://127.0.0.1:5177
AUDIOBOOKSHELF_URL=http://localhost:13378
AUDIOBOOKSHELF_API_KEY=
"@

Set-Content -Path ".env.local" -Value $envContent -Encoding UTF8
Write-Host ".env.local criado para Supabase local."
