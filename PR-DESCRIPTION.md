# Etapa 3 — Biblioteca de métodos: 16 métodos migrados de MT, sem inventar nada

> **DRAFT — não mergear sem aprovação final do Jeronimo. Nada está publicado.**
> Esta branch não altera a main nem a produção.

## O que muda

- **Biblioteca pública dos métodos**: novo `metodos.json` com as 16 fichas
  migradas do objeto `MT` em `exercicios.js` (main `1203c78`): id, nome exato,
  descrição curta (primeira frase da regra), **regra integral copiada palavra
  por palavra**, objetivo, nível, tipo de estímulo, capa tipográfica e
  `ativo: true`. Nível vale "a definir pelo Jeronimo" nos 16 — MT não informa
  nível, e nada foi inventado.
- **Os 17 restantes (de 33) não foram inventados**: `metodos.json` guarda só
  o contador (`aDefinir: 17`) e a nota; não há nomes, regras nem ids
  reservados para eles.
- **Grade + ficha de detalhe**: novo `metodos.js` renderiza a seção "Métodos
  de treino" na vitrine (`index.html`, após os módulos para mulheres) e na
  Área do aluno (`cliente.html`), com deep-link `#metodo-{id}`. Cada bloco do
  treino aberto ganha o link "Ver ficha do método".
- **Capas tipográficas**: 16 SVGs novos em `img/capas-metodos/`, no mesmo
  padrão das capas dos módulos (fundo preto `#0A0C0E`, texto branco caixa alta
  condensada extra bold, sublinhado verde-limão `#04FF4A`, roxo `#8050f0` só
  na marca). Sem foto, sem desenho esquemático. Status `a validar`.
- **Admin**: nova aba `t7` "Métodos", somente leitura de `metodos.json` +
  gerador do trecho para o arquivo versionado. **Nenhuma escrita no banco e a
  regra integral nunca é editada ali** — mudanças passam por `metodos.json`
  num PR.
- **Preparação para a Etapa 5**: `linkFichaMetodo()` e `anotarMetodoId()`
  expõem o `metodoId` explícito por bloco. Até a migração, a detecção por
  regex em `metId()` continua valendo; `metodoCard`/`blocoInfo` funcionam
  como hoje.

## O que NÃO muda

- `exercicios.js` (16 métodos, textos integrais), `previa.json` (44 programas),
  `videos.json`, `database.rules.json`, `worker/index.js`,
  `firebase-config.js`, `modulos-mulheres.json`, `mulheres.js`, `shared.js`,
  `app.js`, `style.css`, `tema.css`.
- Nenhuma metodologia, prescrição ou conteúdo técnico criado/alterado.
- Nenhuma chave, credencial ou pagamento tocado.
- Sequenciamento: este PR assume `feature/fundacao-etapa-2` e
  `feature/modulos-mulheres` já mergeadas; rebasear antes de abrir (ver
  `COMMITS.md`). O diretório de build desta etapa carrega a união dos três
  trabalhos só para validação local.

## Testes

- **122/122 verificações passaram** (`docs/validacao-etapa-3.md`, validador em
  `validar-metodos-etapa-3.py`): JSON válido; regras comparadas
  automaticamente com MT (16/16 idênticas, palavra por palavra); nenhum
  método inventado; nenhuma capa com desenho genérico; `node --check` em
  `metodos.js`, `mulheres.js`, `shared.js`, `app.js` e nos scripts inline das
  4 páginas; referências conferidas (arquivos da main confirmados via
  conector GitHub); arquivos proibidos intocados.

## Pendências / riscos (ler antes de aprovar)

1. **M-1** Definir os 17 métodos restantes (nome + regra de cada um).
2. **M-2** Validar o `nivel` dos 16 métodos e os rótulos editoriais
   `objetivo` / `tipoDeEstimulo` (derivados só do texto da regra).
3. **M-3** Aprovar as 16 capas tipográficas (status `a validar`).
4. **M-4** Confirmar a migração de `metodoId` explícito por bloco na Etapa 5.
5. Renderização visual das capas e das páginas não foi conferida em navegador
   (validação estática nesta etapa); conferir os títulos longos (ex.: EMOM)
   antes de aprovar.
6. Push bloqueado (403 do GitHub App, sem escrita em Conteúdo): branch e PR
   ainda não criados no GitHub — nada foi enviado.
