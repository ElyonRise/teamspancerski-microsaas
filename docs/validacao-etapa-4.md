# Validação — Etapa 4: Biblioteca de exercícios

Data: 2026-12-05. Validador: `validar-exercicios-etapa-4.py` (na raiz do
workspace). Gerador: `gen-exercicios-etapa-4.py`.

## Resultado

**78/78 verificações passaram** (rodado em 2026-12-05, após a correção do
foco da busca — ver "Correção durante a validação" abaixo).

## O que foi verificado

### exercicios.json (fonte: videos.json do repo, main cce200fb)
- JSON válido; 106 exercícios; `total: 106`, `comVideoPesquisado: 40`,
  `semVideoPesquisado: 66`.
- 106 nomes **idênticos** aos de `videos.json`, na mesma ordem e como
  conjunto (comparação automática com o arquivo baixado do repo via
  conector GitHub).
- 106 ids (slugs) únicos e válidos.
- `grupoMuscular` / `padraoMovimento` / `equipamento` = "não confirmado"
  nos 106; `nivel` / `instrucoes` = "a validar pelo Jeronimo" nos 106;
  `errosComuns` = ["a validar pelo Jeronimo"] nos 106; `variacoes` = []
  nos 106 — nada inventado.
- Todos os vídeos com `status: "pendente"`; nenhuma URL com `/shorts/`; todo
  youtubeId presente tem 11 caracteres; toda URL é
  `https://www.youtube.com/watch?v={youtubeId}`; toda thumb é
  `https://i.ytimg.com/vi/{id}/hqdefault.jpg`; vídeo vazio é totalmente
  vazio (sem URL inventada).
- Os 40 vídeos conferem com o mapa primário de `modulos-mulheres.json`
  (youtubeId por exercício); o campo `modulos` confere com
  `modulos-mulheres.json` em todos os 106.
- "Agachamento com apoio" (fora dos 106) **não** está na biblioteca.

### JavaScript (node --check)
- `biblioteca.js`, `mulheres.js`, `metodos.js`, `shared.js`, `app.js`: OK.
- Scripts inline de `index.html`, `cliente.html` e `admin.html`: OK.

### Referências e integração
- `index.html` carrega `biblioteca.js`, tem a seção `#exercicios` (grade,
  filtros, detalhe, total) e o link "Ver exercícios" no hero.
- `cliente.html` carrega `biblioteca.js`, tem a seção Biblioteca na Área do
  aluno e liga cada exercício do treino aberto à ficha
  (`linkFichaExercicio`).
- `admin.html` carrega `biblioteca.js` e tem a aba `t8` Exercícios com lista
  (`mm8`), editor (`ed8`) e gerador de trecho (`tx8`).
- `biblioteca.js` só faz embed youtube-nocookie se aprovado e rejeita
  `/shorts/`; expõe `videoAprovadoEx`, `linkFichaExercicio` e
  `carregarExercicios`; carrega `exercicios.json?v=11`; renderiza os filtros
  só no carregamento e lê o deep-link `#exercicio-{id}` uma única vez.

### Arquivos proibidos intocados
- Byte a byte idênticos à base da Etapa 3: `modulos-mulheres.json`,
  `mulheres.js`, `metodos.json`, `metodos.js`, `shared.js`, `app.js`,
  `database.rules.json`, `database.rules.template.json`, `style.css`,
  `tema.css`, `produto.html`, `configurar.ps1`.
- Não tocados/ausentes no build: `exercicios.js`, `videos.json`,
  `previa.json`, `firebase-config.js`, `worker/`.
- Conteúdo anterior preservado nas 3 páginas editadas (snippets) e diff
  pequeno (similaridade 0.99/0.99/0.86 — o admin é menor porque a aba t8
  adiciona ~7 KB a um arquivo de ~22 KB).

### exercicios.md, COMMITS.md, PR-DESCRIPTION.md
- `exercicios.md` lista os 106 nomes, tem pendências E-1 a E-6 e registra a
  pendência do "Agachamento com apoio" (bfSstlRtEQ0).
- `PR-DESCRIPTION.md` registra a branch `feature/exercicios-etapa-4` e a
  necessidade de rebase sobre as branches anteriores mergeadas.

## Correção durante a validação
- A primeira versão de `biblioteca.js` re-renderizava a barra de filtros a
  cada tecla digitada na busca — o campo perdia o foco após o primeiro
  caractere — e reprocessava o deep-link `#exercicio-{id}` a cada render,
  rolando a página. Corrigido: filtros renderizados só no carregamento e
  deep-link lido uma única vez (`EX_HASH_LIDO`). Revalidado: 78/78.

## Não verificado nesta etapa
- Renderização visual em navegador (vitrine, aluno e admin): validação
  estática apenas — pendência E-6.
- Existência real/embebedabilidade dos 40 vídeos no YouTube: só o youtubeId
  e os metadados do consolidado foram conferidos — pendência E-2.
