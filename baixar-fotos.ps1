# Baixa as fotos do projeto Stitch para dentro do site (img\fotos).
# Uso: powershell -ExecutionPolicy Bypass -File .\baixar-fotos.ps1
$dir = Join-Path $PSScriptRoot "img\fotos"
New-Item $dir -ItemType Directory -Force | Out-Null
$fotos = [ordered]@{
  'hero' = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAV7gOyfUksjKLcUdCxDisQiQVP2PBj27cJRIJkVl5WMA-gMId1N76XFyuQTTx0nOfy2pBnWeEhjqievKDQum9vXgi3LXKPavspBYfdnRcaErykC23SFTxojbsPQYHsuATrvPUO9LIOhtGur44e4z9kOsEnFk0X3RiWT0e1Ltgr7AIyXMni116oFATs4-GXEXcDRVwF9BgC8zbrVrlXkUjxC0aGLFvDz5kh-_6puxE-'
  'qualidade' = 'https://lh3.googleusercontent.com/aida-public/AB6AXuD7NJ7weFiVUozgCl5A1stLX9S6kIrNUTVaVKrFF0CnozgdpRDlXNFP-szA7C3jfhhJjblhqmG77JN2Dv5DK_1ExWYWRI05aSbiS81fvirwD5PD4IDie5Gqrkre-Cy1QRSJsWVH6wM_TOKXEMo_PDU8lP0RwPpro6-F6qrF7wzKA-xnh3h9fVSkVOllT9vCjxi9Ju2Tw7dcHH4CJBo3YEncviFNVYMXhIbGeR553qV8'
  'estetica' = 'https://lh3.googleusercontent.com/aida-public/AB6AXuB2tVnxD2SsGrjkjWFGVrs7MTq6w5XHzsbTYHCbklX1Lk04ytovFlUfppmGP5XKP0dzel_EqHaLP6hvtAvvzdfvhJYv-M4evLQ8tz-oxrZrrOZ0dU1Q2s6XpxLWXURI6bS_7BzRG04umMMF7pLZkbCHVObEeMIGprKgR6sitnG_Q-yE96XPTB3CNLhIdZgq4UR3mXTkPWszJv5B5N-6Iweef9dxulgJcVyaD_vf1m_9'
  'emagrecimento' = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAugL423ixmpbizny5J1S9p8eV-ke4j_FajgYDpmrGdRg3hUQDmGLKKYvJAHo3pLBcpGMUUBcYg7h5g08ICLdgL7nyRU6z_Ws1IuYvmRmGax8i7UL0DDZT8-ncPxQrgp6hbMJDtJ8MWL31xnvdPCYoTWLVNGR8a_IspSEwVOCOM4p6tYeBs_DXHbikPTi-Lyg9IafsP-EwtUDqUsZPEYEgsC3Am_b4kDOtkd3YMiC_V'
  'casa' = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAOHn3i2z4e5KDtQFDuX-dwuFAeHa_It_L-e_8safxXUS8OEV7gtP7Vwijv-Vr0nYx9T10xIq197dcHDTW7VgQ7b1aYNVjAZJY91y9fWkzqSNacfOhzq3nNpmCLGrAxSs-QUjW3C_b45qxEqLBBIBWsBmA4QkmVXiu13sREdkDkloBN6kjQKLi6YAyS3Li2l3ypE0k8ArQ6rT5mOmzDXGQb0M_cu87DhJmR4CldmGIO'
  'academia' = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCh0PsN8faJnauMEJj1Yjl4R0ywpO3S7-IFch5xi4xILB2W1UEfPHcB-tDHcr-uANmXe0j2jyY_CCarUkH6DbeFApnURTuLmSCIwPua9w1-8AKs0JtdokxB0vVSgrFOOvPnapf6KeiRAvw6oay_OdFaoaadUhlPVjeauW0A0CXk3_lBQBw6G3HpL-Qz93PtMlpgNAvNsDDMdNij1Kn2D_qrS6dMsqgR0sU1UcujS6uI'
  'mulheres' = 'https://lh3.googleusercontent.com/aida-public/AB6AXuA0aMEC236HtHY7ZrTujNvEqRcL24y8CriSy9nDDz4CNvVWM8UIEB0AZm1omwYwSzWB_CLF0bwrKGeZZRS8U_00ygX681REr9bhafu_jpyJOgMaNTq2RrKOkwQUHWA-7Tdib37RckV3OMqF8DK80Z2xF7-KBL9f1TXu6Vf4QuEIQJwgcPxjh3M7U2vr-utMZiENL54hUgJ5_s3kcMLvXv8yfVhbKDRzOf2JXVgXzSzU'
}
$ok = 0
foreach ($k in $fotos.Keys) {
  $dest = Join-Path $dir "$k.jpg"
  try {
    Invoke-WebRequest -Uri $fotos[$k] -OutFile $dest -UseBasicParsing -TimeoutSec 60
    $kb = [math]::Round((Get-Item $dest).Length / 1KB)
    if ($kb -lt 5) { Write-Host "AVISO $k.jpg muito pequeno ($kb KB): link pode ter expirado" -ForegroundColor Yellow; Remove-Item $dest -Force }
    else { Write-Host "OK    $k.jpg ($kb KB)" -ForegroundColor Green; $ok++ }
  } catch { Write-Host "FALHOU $k : $($_.Exception.Message)" -ForegroundColor Red }
}
Write-Host "$ok de $($fotos.Count) fotos baixadas em $dir"
if ($ok -lt $fotos.Count) { Write-Host "As que falharam usam a capa padrao do site. Depois voce pode trocar por fotos suas." -ForegroundColor Yellow }
