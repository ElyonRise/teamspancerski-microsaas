param([string]$m="Atualizacao")
cd $PSScriptRoot
git add -A
git commit -m $m
git push
