# Cola links do YouTube no catalogo-v9.json (sem mexer no site).
# Uso: powershell -ExecutionPolicy Bypass -File .\videos.ps1
# Lista (videos.txt): "Nome do exercicio" em uma linha e o link na linha de baixo, ou "Nome | link" na mesma linha.
param(
  [string]$Catalogo = "$HOME\Downloads\catalogo-v9.json",
  [string]$Lista    = "$HOME\Downloads\videos.txt"
)
if (-not (Test-Path $Catalogo)) { Write-Host "Catalogo nao encontrado: $Catalogo" -ForegroundColor Red; exit 1 }
if (-not (Test-Path $Lista))    { Write-Host "Lista nao encontrada: $Lista" -ForegroundColor Red; exit 1 }
function Norm([string]$s) {
  $d = $s.Normalize([Text.NormalizationForm]::FormD); $sb = New-Object Text.StringBuilder
  foreach ($ch in $d.ToCharArray()) { if ([Globalization.CharUnicodeInfo]::GetUnicodeCategory($ch) -ne [Globalization.UnicodeCategory]::NonSpacingMark) { [void]$sb.Append($ch) } }
  return ($sb.ToString().ToLower() -replace '[^a-z0-9]', '')
}
function VideoId([string]$u) { if ($u -match '(?:v=|youtu\.be/|embed/|shorts/)([\w-]{11})') { return $Matches[1] } return $null }
$map = @{}; $nome = $null
foreach ($raw in [IO.File]::ReadAllLines($Lista, [Text.Encoding]::UTF8)) {
  $ln = $raw.Trim(); if ($ln -eq '') { continue }
  if ($ln -match '^(.+?)\s*[|=]\s*(https?://\S+)$') { $id = VideoId $Matches[2]; if ($id) { $map[(Norm $Matches[1])] = "https://youtu.be/$id" }; $nome = $null }
  elseif ($ln -match '^https?://') { if ($nome) { $id = VideoId $ln; if ($id) { $map[(Norm $nome)] = "https://youtu.be/$id" } }; $nome = $null }
  else { $nome = $ln }
}
$linhas = [IO.File]::ReadAllLines($Catalogo, [Text.Encoding]::UTF8)
$usados = @{}; $itens = 0; $faltam = @{}
for ($i = 0; $i -lt $linhas.Count; $i++) {
  if ($linhas[$i] -match '"nome": "([^"]+)"') {
    $n = $Matches[1]; $k = Norm $n
    if ($map.ContainsKey($k)) {
      $linhas[$i] = [regex]::Replace($linhas[$i], '"yt": "[^"]*"', ('"yt": "' + $map[$k] + '"')); $usados[$k] = $true; $itens++
    } elseif ($linhas[$i] -match '"yt": ""') { $faltam[$n] = $true }
  }
}
[IO.File]::WriteAllLines($Catalogo, $linhas, (New-Object Text.UTF8Encoding $false))
Write-Host ("{0} itens do catalogo receberam video ({1} links usados de {2} na lista)." -f $itens, $usados.Count, $map.Count) -ForegroundColor Green
$sobra = @($map.Keys | Where-Object { -not $usados.ContainsKey($_) })
if ($sobra.Count) { Write-Host ("{0} links da lista nao casaram com nenhum exercicio do catalogo (confira o nome)." -f $sobra.Count) -ForegroundColor Yellow }
if ($faltam.Count) { Write-Host ("{0} exercicios do catalogo ainda estao sem link (inclui programas de academia). Os dos 16 programas em casa estao em faltam-videos.txt." -f $faltam.Count) -ForegroundColor Yellow }
Write-Host "Agora importe o arquivo no admin (Resumo > Importar de um arquivo .json, com 'Atualizar programas que ja existem' marcado)." -ForegroundColor Cyan
