# Gera firebase-config.js e as regras do banco com os SEUS dados.
$r=$PSScriptRoot
Write-Host "Cole os valores do firebaseConfig (Firebase Console > Configuracoes do projeto > Seus apps)" -ForegroundColor Cyan
$k=Read-Host "apiKey"; $a=Read-Host "authDomain"; $d=Read-Host "databaseURL"; $p=Read-Host "projectId"; $i=Read-Host "appId"
$z=(Read-Host "Seu WhatsApp com 55+DDD (ex: 5549999999999)") -replace '\D',''
$m=(Read-Host "Seu Gmail de administrador").Trim().ToLower()
$u=New-Object Text.UTF8Encoding($false)
$js="var firebaseConfig={apiKey:'$k',authDomain:'$a',databaseURL:'$d',projectId:'$p',appId:'$i'};firebase.initializeApp(firebaseConfig);var ZAP='$z';"
[IO.File]::WriteAllText("$r\firebase-config.js",$js,$u)
$ru=[IO.File]::ReadAllText("$r\database.rules.template.json").Replace('__ADMIN__',$m)
[IO.File]::WriteAllText("$r\database.rules.json",$ru,$u)
Set-Clipboard $ru
Write-Host "Pronto. As regras do banco foram COPIADAS para a area de transferencia: cole em Firebase > Realtime Database > Regras." -ForegroundColor Green
