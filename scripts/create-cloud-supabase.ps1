$ErrorActionPreference = "Stop"

param(
  [Parameter(Mandatory = $true)]
  [string]$OrgId,

  [Parameter(Mandatory = $false)]
  [string]$ProjectName = "audioverse-br",

  [Parameter(Mandatory = $false)]
  [string]$Region = "sa-east-1",

  [Parameter(Mandatory = $false)]
  [string]$Size = "nano",

  [Parameter(Mandatory = $false)]
  [string]$DbPassword
)

if (-not $env:SUPABASE_ACCESS_TOKEN) {
  throw "SUPABASE_ACCESS_TOKEN nao encontrado. Rode: `$env:SUPABASE_ACCESS_TOKEN='seu-token'"
}

if (-not $DbPassword) {
  $secure = Read-Host "Senha forte para o banco do projeto novo" -AsSecureString
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  $DbPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
}

Write-Host "Criando projeto Supabase novo: $ProjectName"
$createOutput = npx supabase projects create $ProjectName --org-id $OrgId --db-password $DbPassword --region $Region --size $Size --output json
if ($LASTEXITCODE -ne 0) {
  throw "Falha ao criar projeto Supabase."
}

$project = $createOutput | ConvertFrom-Json
$projectRef = $project.id
if (-not $projectRef) {
  $projectRef = $project.ref
}
if (-not $projectRef) {
  throw "Nao consegui identificar o project ref no retorno do Supabase."
}

Write-Host "Projeto criado: $projectRef"
Write-Host "Aguardando provisionamento inicial..."
Start-Sleep -Seconds 30

npx supabase link --project-ref $projectRef --password $DbPassword
if ($LASTEXITCODE -ne 0) {
  throw "Falha ao linkar projeto Supabase."
}

npx supabase db push
if ($LASTEXITCODE -ne 0) {
  throw "Falha ao aplicar migrations."
}

Write-Host "Projeto Cloud criado e migrations aplicadas."
Write-Host "Abra o painel Supabase para copiar Project URL, anon key e service role para .env.local e Vercel."
