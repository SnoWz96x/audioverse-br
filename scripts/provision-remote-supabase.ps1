$ErrorActionPreference = "Stop"

param(
  [Parameter(Mandatory = $true)]
  [string]$ProjectRef,

  [Parameter(Mandatory = $false)]
  [string]$DbPassword
)

if (-not $env:SUPABASE_ACCESS_TOKEN) {
  throw "SUPABASE_ACCESS_TOKEN nao encontrado. Crie um token no Supabase e defina no ambiente antes de rodar este script."
}

if (-not $DbPassword) {
  $secure = Read-Host "Senha do banco Supabase" -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  $DbPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
}

npx supabase link --project-ref $ProjectRef --password $DbPassword
if ($LASTEXITCODE -ne 0) {
  throw "Falha ao linkar projeto Supabase."
}

npx supabase db push
if ($LASTEXITCODE -ne 0) {
  throw "Falha ao aplicar migrations no Supabase remoto."
}

Write-Host "Supabase remoto configurado para o AudioVerse BR."
Write-Host "Agora preencha .env.local e Vercel com as chaves do projeto $ProjectRef."
