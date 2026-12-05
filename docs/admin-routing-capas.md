# Correção: login de admin e capas de foto

Data: 2026-12-05 · Branch: `feature/admin-routing-capas` · PR: (ver histórico do repo)

## O que estava errado

### 1. Login de admin caía na área do aluno
Jeronimo entrava por "Entrar / Meus treinos", fazia login com o Gmail de admin
e caía em "// PAINEL DO ALUNO". O menu hambúrguer mostrava só Vitrine /
Quiz / Meus treinos (aluno) / Falar no WhatsApp — nenhuma entrada para o
painel. Causa: o menu era montado só pelo nome da página (`app.js`); nenhum
código lia o papel do usuário logado para decidir o menu.

### 2. Capas dos módulos eram um desenho de palito
Os cards de programas, combos, métodos e módulos usavam um SVG de palito
verde (`img/capas/<id>.svg`). As capas de método/módulo ainda carregam o
selo "CAPA EM VALIDAÇÃO" porque o campo `capa.status` está como
`"a validar"` — o selo some só quando o Jeronimo aprovar a foto e o status
virar `"aprovado"` (edição na aba t7/t6 do painel ou direto no JSON).

## O que mudou

### Entrada do admin no menu (`app.js`)
Depois do login, o site lê `users/{uid}/role` do próprio usuário (a regra do
banco permite que cada usuário leia o próprio papel) e, se for `'admin'`,
injeta **"Painel do admin"** no menu lateral de TODAS as páginas (exceto na
própria `admin.html`, que já é o painel). Ao sair, a entrada some. O fluxo do
aluno comum não muda: aluno não vê nada diferente.

**Importante:** mostrar o botão não é segurança. A barreira real continua
sendo o `/admin` (que só abre com papel de admin) e as regras do
`database.rules.json`. Se o botão não aparecer depois do login, o papel de
admin está faltando para aquele usuário — ver "Conferir o papel de admin"
abaixo.

### Capas de foto (`shared.js`, `metodos.json`, `modulos-mulheres.json`)
- Programas e combos: `capa()` agora retorna `img/capas-foto/<id>.svg`
  (foto gerada, uma por id). O campo `produtos/<id>/img` continua valendo
  como override manual do admin (aba t2 do painel) e vence a convenção.
- Métodos: `metodos.json` → `capa.arquivo` =
  `img/capas-foto-metodos/<id>.svg`, `capa.tipo` = `"foto"`, `status`
  continua `"a validar"`.
- Módulos para mulheres: `modulos-mulheres.json` → `capa.arquivo` =
  `img/capas-foto-mulheres/<id>.svg`, `capa.tipo` = `"foto"`, `status`
  continua `"a validar"`.
- As fotos são **SVG com a foto JPEG embutida em base64**. Motivo técnico:
  o fluxo de envio de arquivos do GitHub usado neste projeto só aceita
  arquivos de texto (UTF-8); um `.jpg` binário é rejeitado. O SVG carrega a
  foto e o navegador mostra a imagem normalmente. Os arquivos JPG originais
  ficam fora do repo, em `~/workspace/capas-fotos-staging/`.
- Fallback em 2 estágios (o desenho de palito NÃO foi apagado): se a foto
  faltar, o card mostra a SVG de palito do mesmo id; se a SVG faltar, mostra
  a capa da categoria. Nada quebra se uma foto sumir.

## Capas geradas — STATUS PENDENTE DE VALIDAÇÃO VISUAL

Todas as 57 capas abaixo foram geradas por IA e estão com status
**pendente**: o Jeronimo precisa olhar cada uma e aprovar (ou pedir
correção) antes de uso. Para os métodos/módulos, a aprovação é trocar
`capa.status` de `"a validar"` para `"aprovado"` no JSON (ou na aba t7/t6 do
painel); para programas/combos, a foto já é a capa assim que o PR for
mergeado — se alguma estiver errada, avise e a gente troca o arquivo.

### Programas (27)
abdomen-forte · baixo-impacto-mulheres · bracos-definidos ·
corpo-sem-flacidez · costas-fortes · elasticos · emagrecimento-30 ·
emagrecimento-60 · fortalecimento-40 · gluteos · halteres-casa ·
hipertrofia-fem · hipertrofia-masc · massa-iniciantes · menopausa-ativa ·
mobilidade-flex · pernas-firmes · postura · queima-em-casa ·
reducao-medidas · sedentarios · treino-15 · treino-20 · treino-30 ·
treino-abc · treino-abcde · treino-casa

### Combos (4)
combo-casa · combo-emagrecimento · combo-estetica · combo-mulheres

> Nota: o pedido original falava em 2 combos, mas o banco tem 4 combos
> ativos — os 4 receberam capa.

### Métodos (16)
aquecimento · alongamento · fluxo · cardio · circuito · intervalado ·
amrap · emom · triset · biset · piramide · isometria · tempo · pico ·
unilateral · series

### Módulos para mulheres (10)
emagrecimento-15-mulheres · baixo-impacto-iniciantes-mulheres ·
mobilidade-bem-estar-10-mulheres · pernas-gluteos-casa-15-mulheres ·
bracos-postura-10-mulheres · barriga-core-10-sem-pular ·
disposicao-energia-15 · inchaco-pernas-mobilidade ·
linfedema-orientacao-geral · desafio-7-dias-mulheres

## Conferir o papel de admin no Firebase (passo a passo para leigo)

Faça no **computador** (não no celular), com o Chrome logado na conta do
Google que é admin (a mesma do login no site).

1. Abra https://console.firebase.google.com e clique no projeto
   **teamspancerski-microsaas**.
2. No menu da esquerda, clique em **Build → Realtime Database**.
3. Na árvore de dados, clique em **users** para abrir a lista.
4. Ache o seu usuário. Para saber qual é o seu `uid`: abra o site, faça
   login, abra o console do navegador (F12 → aba Console) e digite
   `firebase.auth().currentUser.uid` — o texto que aparecer é o seu uid.
   (Se preferir, no console do Firebase vá em **Build → Authentication →
   Users** e copie o UID da linha do seu e-mail.)
5. Clique no seu uid e veja se existe o campo **role** com o valor
   **admin**. Se existir, está certo — o botão "Painel do admin" aparece
   no menu depois do login. Se **não** existir (ou estiver com outro
   valor), crie/corrija:
   - Passe o mouse sobre o seu uid e clique no **+** (adicionar campo).
   - Nome do campo: `role` · Valor: `admin` · Tipo: **string**.
   - Clique em **Adicionar**.
6. Saia do site e entre de novo. O menu agora mostra "Painel do admin".

**Cuidado:** só promova a admin quem você confia — admin edita treinos,
métodos, módulos e vê dados dos alunos. Nunca promova um e-mail que você
não reconhece.

## Como testar (depois do merge)

1. Abra o site, clique em "Entrar / Meus treinos" e entre com o Gmail de
   admin. O menu hambúrguer deve mostrar **"Painel do admin"**.
2. Clique nele: deve abrir o painel (abas t6–t12). Volte pela vitrine no
   menu — a navegação de aluno continua igual.
3. Entre com uma conta de aluno comum: o menu NÃO mostra "Painel do admin".
4. Na vitrine, os cards de programas e combos mostram a foto gerada; na
   área do aluno, os cards de método mostram a foto com o selo
   "CAPA EM VALIDAÇÃO" (selo some só após aprovação).
5. Se alguma foto não carregar, o card volta para o desenho de palito —
   nada fica quebrado.

## Testes automatizados

`~/workspace/admin-routing-capas-push/test-admin-routing-capas.js`
(roda com `node`, sem rede, com mock do RTDB):
- [A] admin logado vê "Painel do admin" no menu;
- [B] aluno comum não vê; [C] logout remove a entrada;
- [D] em admin.html não há entrada duplicada;
- [E] usuário sem papel não vê a entrada;
- [F] `capa()` — foto por convenção, override `img` do admin, categoria;
- [G] fallback foto → SVG palito → categoria, em 2 estágios;
- [H] as 57 capas existem no repo, os JSONs apontam para elas e os
  wrappers SVG são válidos (SVG + JPEG embutido).
