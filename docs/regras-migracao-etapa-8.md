# Regras do Firebase — migração da Etapa 8-3 (Painel Admin Real)

Data: 2026-12-05. Branch: `feature/admin-edicao-real`. Status: as regras novas
estão **só no arquivo** `database.rules.json` deste PR — **nada foi publicado
no console**. Publicar é um passo manual do Jeronimo, com o guia abaixo.
Enquanto não publicar, nada quebra: o site continua funcionando como hoje
(os fallbacks da Etapa 8-1 e 8-2 continuam valendo).

## O que muda (em linguagem simples)

São só **duas** mudanças, e nada mais no arquivo muda:

1. **O aluno passa a ler a própria prescrição direto** (`prescricoes/{uid}`).
   Hoje o aluno só vê o treino atribuído pelo "espelho" em `conteudo/`. Com
   a regra nova, ele lê também o registro original da atribuição — só o
   dele. Ele continua sem poder escrever nada lá e sem ler a prescrição
   de nenhum outro aluno. Resolve a pendência **P-8-1-1**.
2. **A vitrine pública passa a ler os overrides de módulos**
   (`conteudo/modulos-mulheres/`). Hoje a vitrine só lê o arquivo
   `modulos-mulheres.json`, então um módulo editado em t6 (título, ativo,
   etc.) só aparece no painel. Com a regra nova, a vitrine passa a mostrar
   o que foi editado no painel. É leitura **só desse prefixo** — o resto
   de `conteudo/` (modelos de treino, espelhos de prescrição, produtos)
   continua fechado, e ninguém de fora escreve nada. Resolve a pendência
   **P-8-2-1**.

O que **não** muda: aluno nunca lê/escreve dado de outro aluno nem dado
admin (`leads/`, `vendas/`, `funil/`, `users/`, `auditoria/`); nenhuma
escrita pública nova; `exercicios/` e `metodos/` continuam com leitura
pública e escrita só do admin; `execucoes/` e `medidas/` já permitiam o
próprio aluno escrever e não precisaram de mudança.

## Guia para leigo — publicar as regras no console (no computador)

Faça no **computador** (não no celular), com a conta Google que é dona do
projeto Firebase. Leva uns 5 minutos. Não precisa instalar nada.

### Passo 0 — abrir o arquivo com as regras novas

1. No GitHub, abra o PR da Etapa 8 (título "Etapa 8 — Painel Admin Real").
2. Aba **Files changed**, clique em `database.rules.json`.
3. Clique em **Raw** (ou no botão de copiar) e copie **todo** o conteúdo
   (Ctrl+A, Ctrl+C). Guarde também este conteúdo num arquivo de texto no
   seu computador, com o nome `regras-novas-2026-12-05.json` — é o seu
   backup das regras novas.

### Passo 1 — backup das regras atuais (faça antes, sempre)

1. Abra o [Console do Firebase](https://console.firebase.google.com/) e
   entre com a sua conta Google.
2. Na lista de projetos, clique no projeto do **Team Spancerski**.
3. No menu da esquerda, clique em **Build** (ou **Compilar**) e depois em
   **Realtime Database**.
4. Na tela do banco, clique na aba **Regras** (no topo, ao lado de Dados).
5. Você vai ver as regras atuais. Antes de mexer: clique nos **três
   pontinhos** (ou no botão **⋮**) no canto da área de regras e escolha
   **Exportar JSON** — ou, se não houver essa opção, selecione todo o
   texto das regras (Ctrl+A), copie (Ctrl+C) e cole num arquivo de texto
   chamado `regras-antigas-backup.json` no seu computador.
6. **Confira o backup**: abra o arquivo e veja se o texto começa com
   `{ "rules": {`. Sem backup confirmado, não avance.

### Passo 2 — colar as regras novas e publicar

1. Ainda na aba **Regras**, apague todo o texto da caixa (Ctrl+A, Delete).
2. Cole o conteúdo novo que você copiou no Passo 0 (Ctrl+V).
3. Confira que o texto colado começa com `{ "rules": {` e termina com `}`.
4. Clique no botão **Publicar** (canto superior direito da aba Regras).
5. Se aparecer um aviso de confirmação, confirme. Aguarde a mensagem de
   que as regras foram publicadas.

### Passo 3 — conferir que funcionou

1. **Como aluno**: abra a Área do aluno (`cliente.html`), entre com um
   e-mail de aluno de teste e veja se os treinos atribuídos continuam
   aparecendo. (Se aparecerem, a leitura direta e o espelho estão ok.)
2. **Como admin**: no painel, edite o título de um módulo em t6, salve no
   banco e abra a vitrine (`index.html`, sem estar logado) — o título novo
   deve aparecer no card do módulo.
3. **O que NÃO deve acontecer**: um aluno não deve ver o treino de outro
   aluno, nem a vitrine deve mostrar nada de treino/prescrição. Se algo
   estranho aparecer, faça o rollback abaixo e avise.

### Rollback — voltar às regras antigas (se algo der errado)

1. Volte à aba **Regras** do Realtime Database (Passo 1, itens 1 a 4).
2. Apague todo o texto da caixa e cole o conteúdo do arquivo
   `regras-antigas-backup.json` (o backup do Passo 1).
3. Clique em **Publicar** e confirme.
4. Pronto: o banco volta a se comportar exatamente como antes da migração.
   Os fallbacks (espelho em `conteudo/` e arquivo `modulos-mulheres.json`)
   voltam a valer sozinhos.

## Se não publicar agora

Nada quebra. O aluno continua vendo a atribuição pelo espelho
(`conteudo/`), a vitrine continua lendo `modulos-mulheres.json` e o painel
continua editando no banco. A única diferença é que a leitura direta da
prescrição e os overrides de módulos na vitrine ficam esperando a
publicação — o código já tenta a leitura nova e cai para o fallback
sozinho quando a regra ainda não está lá.
