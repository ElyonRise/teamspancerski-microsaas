# Gera firebase-config.js e copia as regras do banco (Etapa 2 — Fundação).
# Mudança da Etapa 2: NÃO existe mais e-mail de administrador nas regras.
# O papel admin vive em users/{uid}/role no Realtime Database e só pode ser
# concedido no console do Firebase (ou via Admin SDK). Ver docs/regras-migracao.md.
# O template das regras é a fonte; database.rules.json é gerado a partir dele.
$r=$PSScriptRoot
Write-Host "Cole os valores do firebaseConfig (Firebase Console > Configuracoes do projeto > Seus apps)" -ForegroundColor Cyan
$k=Read-Host "apiKey"; $a=Read-Host "authDomain"; $d=Read-Host "databaseURL"; $p=Read-Host "projectId"; $i=Read-Host "appId"
$z=(Read-Host "Seu WhatsApp com 55+DDD (ex: 5549999999999)") -replace '\D',''
$u=New-Object Text.UTF8Encoding($false)
$js="var firebaseConfig={apiKey:'$k',authDomain:'$a',databaseURL:'$d',projectId:'$p',appId:'$i'};firebase.initializeApp(firebaseConfig);var ZAP='$z';"
[IO.File]::WriteAllText("$r\firebase-config.js",$js,$u)
$ru=[IO.File]::ReadAllText("$r\database.rules.template.json")
[IO.File]::WriteAllText("$r\database.rules.json",$ru,$u)
Set-Clipboard $ru
Write-Host "Pronto. As regras do banco foram COPIADAS para a area de transferencia: cole em Firebase > Realtime Database > Regras." -ForegroundColor Green
Write-Host "Depois: promova o primeiro admin em users/{uid}/role='admin' no console do Firebase (ver docs/regras-migracao.md)." -ForegroundColor Yellow
