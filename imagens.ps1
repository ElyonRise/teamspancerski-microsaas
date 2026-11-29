# Coloca as capas geradas (Seaart etc.) dentro do site, com o tamanho certo.
# 1) Salve as imagens em Downloads\imagens-programas com o nome do programa (ex.: gluteos.png, treino-20.jpg)
# 2) powershell -ExecutionPolicy Bypass -File .\imagens.ps1
param([string]$Pasta = "$HOME\Downloads\imagens-programas")
Add-Type -AssemblyName System.Drawing
$dest = Join-Path $PSScriptRoot "img\programas"
New-Item $dest -ItemType Directory -Force | Out-Null
if (-not (Test-Path $Pasta)) { Write-Host "Pasta nao encontrada: $Pasta" -ForegroundColor Red; exit 1 }
$jpg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$q = New-Object Drawing.Imaging.EncoderParameters(1)
$q.Param[0] = New-Object Drawing.Imaging.EncoderParameter([Drawing.Imaging.Encoder]::Quality, [long]85)
$n = 0
foreach ($f in Get-ChildItem $Pasta -File | Where-Object { $_.Extension -match '^\.(jpg|jpeg|png|bmp|gif)$' }) {
  $id = $f.BaseName.ToLower() -replace '[^a-z0-9-]', ''
  try {
    $src = [Drawing.Image]::FromFile($f.FullName)
    $w = [Math]::Min(1280, $src.Width); $h = [int]($src.Height * $w / $src.Width)
    $bmp = New-Object Drawing.Bitmap($w, $h)
    $g = [Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($src, 0, 0, $w, $h); $g.Dispose()
    $bmp.Save((Join-Path $dest "$id.jpg"), $jpg, $q); $bmp.Dispose(); $src.Dispose()
    Write-Host "OK  $id.jpg ($w x $h)" -ForegroundColor Green; $n++
  } catch { Write-Host "FALHOU $($f.Name): $($_.Exception.Message)" -ForegroundColor Red }
}
Write-Host "$n imagens prontas em img\programas. Agora rode: powershell -ExecutionPolicy Bypass -File .\atualizar.ps1" -ForegroundColor Cyan
