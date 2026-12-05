# Etapa 4 — Biblioteca de exercícios: os 106 exercícios de videos.json, sem inventar nada

Branch: `feature/exercicios-etapa-4` (a partir da main `cce200fb`).
PR: draft de `feature/exercicios-etapa-4` → `main` (a abrir após o push dos 7 commits).

> **DRAFT — não mergear sem aprovação final do Jeronimo. Nada está publicado.**
> Esta branch não altera a main nem a produção.

> **Nota histórica (2026-12-05)**: o bloqueio 403 do GitHub App existia no
> build local e foi resolvido com a instalação do app Meta Muse AI; branch e
> PR criados em 2026-12-05.

## O que muda

- **Biblioteca pública dos exercícios**: novo `exercicios.json` com os 106
  exercícios listados em `videos.json` (main `cce200fb`): id (slug), nome
  exato, `modulos` (onde o exercício aparece nos 10 módulos para mulheres,
  derivado de `modulos-mulheres.json`) e `video`. Os campos de classificação
  que **não existem no repositório** — grupo muscular, padrão de movimento,
  equipamento, nível, instruções, erros comuns — nascem como
  "não confirmado" / "a validar pelo Jeronimo". **Nada foi inventado.**
- **Vídeos**: 40 dos 106 exercícios já têm vídeo pesquisado (youtubeId, URL,
  thumb, canal, duração e observação, da tabela completa de
  `modulos-mulheres-consolidado.md`), **todos com `status: "pendente"`** —
  nenhum embed aparece até a validação manual do Jeronimo. Os outros 66
  ficam com `video` vazio, sem URL inventada.
- **Dois nomes reconciliados**: `modulos-mulheres.json` grafa "Agachamento
  sumo" e "Cachorro-passaro (bird dog)"; `videos.json` grafa "Agachamento
  sumô" e "Cachorro-pássaro (bird dog)". O nome canônico é o de
  `videos.json`; o vídeo é o mesmo exercício. A divergência está
  documentada em `exercicios.json` (`aliases`) e em `exercicios.md`.
- **Listagem + ficha de detalhe**: novo `biblioteca.js` renderiza a seção
  "Exercícios" na vitrine (`index.html`, após os métodos) e na Área do
  aluno (`cliente.html`), com busca e filtros por grupo muscular,
  equipamento, nível e status de vídeo, e ficha de detalhe com deep-link
  `#exercicio-{id}` (instruções, erros comuns, variações, módulos onde o
  exercício aparece e vídeo — embed youtube-nocookie **só** se
  `status==="aprovado"` e youtubeId válido, rejeitando `/shorts/`; enquanto
  pendente, cartão "vídeo pendente"). Cada exercício do treino aberto ganha
  o link "Ver ficha do exercício".
- **Admin**: nova aba `t8` "Exercícios" — lista de `exercicios.json` com
  busca e filtro por status de vídeo, editor de campos e seletor de status
  do vídeo, com botão "Gerar trecho" que produz o objeto JSON para colar em
  `exercicios.json` num PR (e botão "Novo exercício…" para gerar o trecho
  de um exercício novo). **Nenhuma escrita no banco; a aprovação final de
  vídeo é manual do Jeronimo.**

## O que NÃO muda

- `exercicios.js` (16 métodos, textos integrais), `previa.json` (44 programas),
  `videos.json` (não modificado — os vídeos novos vivem em `exercicios.json`),
  `database.rules.json`, `worker/index.js`, `firebase-config.js`,
  `modulos-mulheres.json`, `mulheres.js`, `metodos.json`, `metodos.js`,
  `shared.js`, `app.js`, `style.css`, `tema.css`, `produto.html`.
- Nenhuma prescrição, grupo muscular, instrução ou vídeo criado/alterado.
- Nenhuma chave, credencial ou pagamento tocado.
- Sequenciamento: `feature/fundacao-etapa-2`, `feature/modulos-mulheres` e
  `feature/metodos-etapa-3` já estão mergeadas na main (`cce200fb`); esta
  branch foi criada a partir dela (ver `COMMITS.md`). O diretório de build
  desta etapa carrega a união dos quatro trabalhos só para validação local.

## Testes

- **Verificações automatizadas** (`docs/validacao-etapa-4.md`, validador em
  `validar-exercicios-etapa-4.py`): JSON válido; 106 nomes comparados
  automaticamente com `videos.json` (idênticos, na mesma ordem); nenhum
  vídeo com status diferente de "pendente"; nenhuma URL com `/shorts/`;
  40 vídeos conferidos contra o mapa primário de `modulos-mulheres.json`;
  campo `modulos` conferido nos 106; `node --check` em `biblioteca.js`,
  `mulheres.js`, `metodos.js`, `shared.js`, `app.js` e nos scripts inline
  das 3 páginas; referências conferidas; arquivos proibidos intocados
  (comparação byte a byte com a main `cce200fb`).

## Pendências / riscos (ler antes de aprovar)

1. **E-1** Validar grupo muscular, padrão de movimento, equipamento, nível,
   instruções e erros comuns dos 106 (hoje "não confirmado" / "a validar
   pelo Jeronimo" — nada inventado).
2. **E-2** Validar os 40 vídeos pesquisados (vários fora da faixa de 15 s–2
   min, alguns com tom/idioma a confirmar). Só após a validação manual o
   status vira `aprovado` e o embed aparece.
3. **E-3** "Agachamento com apoio" (M8) não está entre os 106 de
   `videos.json`: decidir se entra na biblioteca (e em `videos.json`) ou se
   o módulo 8 usa "Agachamento profundo com apoio". O vídeo pesquisado
   (bfSstlRtEQ0) vive só em `modulos-mulheres.json` por enquanto.
4. **E-4** Pesquisar vídeos para os 66 exercícios sem vídeo (ou decidir que
   ficam sem vídeo). Nenhuma URL foi inventada.
5. **E-5** Confirmar a grafia canônica dos 2 nomes reconciliados
   (Agachamento sumô / Cachorro-pássaro).
6. Renderização visual da biblioteca não foi conferida em navegador
   (validação estática nesta etapa).
