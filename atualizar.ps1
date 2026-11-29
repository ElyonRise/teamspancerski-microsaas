# Aplica o ZIP de atualizacao e publica no GitHub (Cloudflare Pages republica sozinho).
param(
  [string]$Zip = "$HOME\Downloads\atualizacao-v7-teamspancerski.zip",
  [string]$Msg = "v7 layout completo: vitrine, programa, area do aluno e admin"
)
$r = "$HOME\teamspancerski-microsaas"
if (-not (Test-Path $Zip)) { Write-Host "ZIP nao encontrado: $Zip" -ForegroundColor Red; exit 1 }
if (-not (Test-Path $r))   { Write-Host "Pasta do projeto nao encontrada: $r" -ForegroundColor Red; exit 1 }
Expand-Archive $Zip -DestinationPath $r -Force
Set-Location $r
if (-not (Test-Path .\firebase-config.js)) { Write-Host "Falta o firebase-config.js. Rode: powershell -ExecutionPolicy Bypass -File .\configurar.ps1" -ForegroundColor Yellow }
git config core.autocrlf false
git add -A
git commit -m $Msg
git push
Write-Host "Publicado. Aguarde ~1 minuto e abra o site com Ctrl+Shift+R." -ForegroundColor Green
