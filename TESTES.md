# Testes finais — Etapa 7 (Team Spancerski)

Data: 2026-12-05. Base testada: `entrega-final-etapa-7-build/` (fusão das
Etapas 2–6 + docs da Etapa 7). Referência da main: `1203c78` de 2026-11-29 (referência usada na execução
destes testes; `exercicios.js`, `videos.json` e `previa.json` baixados via
conector GitHub, somente leitura). **Nada foi publicado em produção.** Nota:
as Etapas 2–6 foram mergeadas na main em 2026-12-05 (PRs #1–#6, HEAD
`01047f1e`) após a execução destes testes.

Validador: `/tmp/validar-etapa-7.py`.
Smoke test funcional: `/tmp/smoke-etapa-7.js`.
Backup pré-teste: `/tmp/backup-entrega-final-etapa-7/20261205-081633/` (6 builds,
3,6 MB).

## Resultado

| Suite | Resultado |
|---|---|
| Validador estático (`validar-etapa-7.py`) | **194/195** — 1 achado documentado (F-7-01), não corrigido (ver §5) |
| Smoke test funcional (`smoke-etapa-7.js`) | **56/56** |
| `node --check` em todos os JS + scripts inline das 4 páginas | OK (7 arquivos JS + 4 blocos inline) |
| Tentativa de `create_branch` (única, conforme a tarefa) | **403** "Resource not accessible by integration" — bloqueio confirmado também na Etapa 7 |

## 1. O que foi testado

### 1.1 Integridade do build (seção 1 do validador)

- Nenhum arquivo da base da Etapa 6 foi excluído (66 arquivos no build final).
- Arquivos novos são só os docs da Etapa 7: `TESTES.md`, `RELATORIO-FINAL.md`,
  `PR-DESCRIPTION-FINAL.md`, `COMMITS-FINAL.md`, `docs/validacao-etapa-7.md`.
- Os 11 arquivos congelados da Etapa 7 (`modulos-mulheres.json`, `mulheres.js`,
  `metodos.json`, `metodos.js`, `exercicios.json`, `biblioteca.js`,
  `treinos.json`, `montagem.js`, `dashboards.js`, `database.rules.json`,
  `database.rules.template.json`) são **byte a byte idênticos** à base da Etapa 6.
- Os 5 arquivos que vivem só na main (`exercicios.js`, `previa.json`,
  `videos.json`, `firebase-config.js`, `worker/index.js`) **não foram
  recriados nem modificados** no build — continuam ausentes dele, como em
  todas as etapas anteriores.
- Coerência entre builds: `metodos.json`/`metodos.js` idênticos ao build da
  Etapa 3; `exercicios.json`/`biblioteca.js` idênticos ao da Etapa 4;
  `treinos.json`/`montagem.js` idênticos ao da Etapa 5;
  `modulos-mulheres.json`/`mulheres.js` idênticos ao build de módulos;
  `shared.js`/`app.js`/`style.css`/`tema.css`/`database.rules.json` idênticos
  ao da Etapa 2; `dashboards.js` idêntico ao da Etapa 6.

### 1.2 JSONs válidos e contagens (seção 3)

- Todos os JSONs do build são válidos.
- `treinos.json`: 54 modelos (44 de `previa.json` + 10 módulos), `totalItensPrevia: 668`.
- `modulos-mulheres.json`: 10 módulos. `metodos.json`: 16 fichas + 17 a definir.
- `exercicios.json`: 106 exercícios (40 com vídeo pesquisado, 66 sem).

### 1.3 Regressão contra a main, com o código vivo (seção 5)

- O `exercicios.js` real da main foi executado em Node (vm): `MT` tem 16 métodos.
- `metodos.json`: ids na mesma ordem de MT, nomes exatos e **regras integrais
  verbatim** nos 16.
- **165 blocos** dos 44 programas: `metodoId` e `tempoEstimadoMin` conferem com
  `metId()` e `blocoInfo()` do código vivo — 0 erros.
- **668 itens**: a sequência série/reps/descanso de `treinos.json` é idêntica à
  de `previa.json`, em ordem, programa a programa.
- `videos.json` da main: 106 nomes, todos com URL vazia; `exercicios.json` tem
  os 106 nomes idênticos, na mesma ordem, com 106 ids únicos.
- `previa.json`: 44 programas, 668 linhas, **todas com nome vazio** (T-1
  herdada); `treinos.json` preserva os 668 com `exercicioId: null`.
- Os 16 métodos aparecem nos blocos de `treinos.json`.

### 1.4 Funcionais — navegação, busca, progresso, conclusão, atribuição (seção 6 + smoke)

Estatico + 56 testes funcionais com stubs (ver §2):

- **Navegação**: `index.html` tem `#programas`, `#mulheres`, `#metodos`,
  `#exercicios` e links do hero; `produto.html` tem o complemento de módulos
  (`mostrarModuloMulheres`/`complementoMulheres`); `cliente.html` tem
  `#dash-aluno`, `#mulheres-aluno`, `#metodos-aluno`, `#treinos-atribuidos` e a
  biblioteca, com `renderDashAluno()` em `carregar()`; `admin.html` tem as
  abas `t1`–`t12` (t6 módulos, t7 métodos, t8 exercícios, t9 montagem, t10
  alunos, t11 indicadores, t12 relatórios/auditoria) e carrega os 6 scripts
  `?v=11` (`mulheres.js` carregado na t6 — correção da Etapa 3 confirmada).
- **Busca/filtros**: `filtrarExercicios()` — "prancha" encontra 4,
  "agachamento" encontra 10, filtro com vídeo 40, sem vídeo 66, aprovado 0,
  busca inexistente 0; filtro por categoria nos módulos (`MULHERES_CAT`).
- **Progresso/conclusão**: `marcarExercicioMulheres`/`marcarDiaMulheres`
  (Desafio 7 dias) com round-trip em `ts_mulheres_{uid}_{id}`; `registrarExecucao`
  (feito/carga/RPE/observação) com round-trip em `ts_execucao_*`; o texto
  "(salvo neste aparelho)" está presente; o dashboard do aluno mostra o
  progresso do módulo (2 de 7 exercícios = 29%).
- **Atribuição/versionamento**: `novaVersao` v1→v2 arquivando v1;
  `duplicarTreino` gera `-copia` v1 em rascunho sem alterar o original;
  `atribuirTreino` gera 2 prescrições apontando `treinoId`+`versao` e guarda o
  rascunho local; rejeita versão desatualizada e lista vazia;
  `gerarTrechoTreino` produz JSON válido; `importarAtribuicaoAluno` +
  `lerAtribuicoesAluno` com round-trip; **o treino não muda ao registrar
  execução** (prescrição somente leitura — comparado byte a byte antes/depois).
- **Dashboards**: `dashEstado` cobre os 5 estados (carregando, vazio, erro,
  sem-permissão, offline); `calcularIndicadores` com dados de exemplo (alunos
  2, treinos entregues 5, adesão/evolução/inadimplência/retenção `null` +
  `nao-confirmado`, vendas líquidas 1, faturamento 100, conversão 50,0%);
  `dashCadastrarAluno` válido gera trecho JSON + rascunho e rejeita e-mail
  inválido; auditoria local com teto de 500; medidas com round-trip;
  `dashProximaSessao` pula a sessão concluída; treino do dia renderizado;
  evolução agrega carga 10 kg / RPE 7; CSVs de alunos e indicadores;
  `renderDashAluno` renderiza as 6 seções sem nenhum link para `admin.html`.
- **Métodos**: `linkFichaMetodo` aponta para `index.html#metodo-{id}`;
  `fichaMetodoHTML` contém a regra integral; `anotarMetodoId` anota via regex.

### 1.5 Segurança e permissões (seção 7 + smoke G)

- `database.rules.json`: template idêntico às regras; **sem e-mail literal**
  (nenhum `@` no arquivo); raiz nega leitura/escrita por padrão; nós `users`,
  `acessosUid`, `produtos`, `conteudo`, `acessos`, `vendas`, `leads`, `funil`,
  `exercicios`, `metodos`, `prescricoes`, `execucoes`, `medidas`, `auditoria`
  presentes; papel por `users/{uid}/role`; validação em `users/` (aluno não
  escreve `role`/`ativo`); `leads`/`funil` só criam (`!data.exists()`).
- `cliente.html`: nenhuma referência a `admin.html`, `leads`, `vendas`,
  `funil`, `auditoria` ou `users/`; não expõe nenhuma função admin.
- `dashboards.js` e `montagem.js`: **zero** ocorrências de `DB(`, `.set(`,
  `.update(`, `.remove(` ou `firebase.database` fora de comentários — e o
  smoke test prova em execução: **0 chamadas a `firebase.database()`** em
  todos os 56 testes; o `localStorage` usado só tem chaves `ts_*`.
- **Vídeos**: `videoAprovado` (`mulheres.js`) e `videoAprovadoEx`
  (`biblioteca.js`) só liberam embed com `status === "aprovado"` + youtubeId
  de 11 caracteres, rejeitando `/shorts/`; embed sempre em
  `youtube-nocookie`; **nenhuma URL `/shorts/`** em código/dados do build;
  **nenhum vídeo com status aprovado** (todos pendentes).
- Linguagem proibida ausente de código/dados (`cura linfedema`,
  `emagreça garantido`, `elimine celulite`, `resultado em 3 dias`,
  `sem esforço`, `tratamento definitivo`).
- WhatsApp: todas as ocorrências de `wa.me/` são `5549991901800`; não há
  `55499991901800` em nenhum arquivo.
- Avisos médicos dos módulos 8 e 9 **verbatim** em `modulos-mulheres.json` e
  em destaque em `cliente.html` e `dashboards.js`.
- Nenhum segredo/token no build (sem PAT, `SA_JSON` ou chave privada;
  `push-exercicios.py` sem token embutido).

### 1.6 Responsividade e acessibilidade (seção 8)

- Alvo mínimo de toque 44 px (`--tap: 44px` + `min-height: 44px` em
  botões/inputs); `:focus-visible` com anel visível; `prefers-reduced-motion`
  respeitado; utilitário `.sr-only` presente; todos os `<img>` das páginas
  têm atributo `alt`.
- Contraste calculado (WCAG, sobre `#0A0C0E`): `--tx` 21,00:1; `--tx2`
  15,16:1; `--mu` 6,53:1; `--ac-ink` sobre `--ac` 9,69:1; `--pu` 5,54:1 —
  todos ≥ 4,5:1, confirmando os valores da Etapa 2. `--dim` 3,58:1, abaixo de
  4,5:1 por desenho (só rótulos/texto grande, nunca corpo).
- Breakpoints: ver achado **F-7-01** (§5).

### 1.7 Referências (seção 9)

- Todas as referências locais (`src`/`href` estáticos) das 4 páginas resolvem
  no build ou na main (arquivos que vivem só na main: `exercicios.js`,
  `firebase-config.js`, `img/fotos/*`, `img/logo.*`, `img/icon-*`, `img/og.png`,
  `img/capa-*.svg`, `img/capas/*` (50), `img/metodos/*` (16)).
- `?v=10` só em `exercicios.js` (intocado); `?v=11` em 40 referências dos
  arquivos alterados; `shared.js` carregado antes de `app.js` e de todos os
  scripts de domínio nas 4 páginas.

## 2. Smoke test funcional (56/56)

`node /tmp/smoke-etapa-7.js` — carrega `shared.js`, `mulheres.js`,
`biblioteca.js`, `metodos.js`, `montagem.js`, `dashboards.js` e o
`exercicios.js` vivo da main em `vm`, com stubs de `localStorage`, `document`,
`window`, `navigator`, `firebase` (o stub de `firebase.database()` registra e
lança se chamado) e `fetch` (serve os JSONs do build). Dados reais do build
(10 módulos, 106 exercícios, 16 métodos, 54 treinos) injetados nos globals.

| Grupo | Testes | Resultado |
|---|---|---|
| A. Portas de vídeo (`videoAprovado`/`videoAprovadoEx`) | A1–A8 | 8/8 |
| B. Progresso dos módulos | B1–B4 | 4/4 |
| C. Busca e filtros da biblioteca | C1–C7 | 7/7 |
| D. Métodos (ficha/link/anotação) | D1–D3 | 3/3 |
| E. Montagem (validar/versionar/atribuir/executar) | E1–E15 | 15/15 |
| F. Dashboards (estados/indicadores/alunos/auditoria/CSV) | F1–F17 | 17/17 |
| G. Prova de não-escrita no banco | G1–G2 | 2/2 |

## 3. Correções feitas durante a validação

**Nenhum arquivo de produção foi alterado nesta etapa.** O build final é byte
a byte idêntico ao da Etapa 6, exceto pelos 5 documentos novos da Etapa 7.
As 4 correções feitas foram no **validador e no smoke test** (falsos positivos
dos próprios testes, não do código):

1. Validador 6.8: a comparação das abas `t1`–`t12` usava ordenação
   lexicográfica (`t10` antes de `t2`). Corrigido para ordenação numérica.
2. Validador 6.28: o texto "(salvo neste aparelho)" dos módulos vive no render
   inline de `cliente.html` (e em `montagem.js`/`dashboards.js`), não em
   `mulheres.js`. Checagem corrigida.
3. Validador 8.8: o token `--tx` é `#fff` (hex de 3 dígitos); o cálculo de
   contraste só aceitava 6 dígitos. Normalização corrigida — `--tx` 21,00:1.
4. Validador 9.1: a extração de `src`/`href` capturava concatenações de string
   dentro dos scripts inline (`'+esc(capa(p))+'`). Extração restrita ao HTML
   estático (fora de `<script>`).
5. Smoke D1/D3/F4/F10: expectativas erradas do teste — `linkFichaMetodo`
   devolve HTML com o link (não só o `#metodo-{id}`); `anotarMetodoId` com
   título contendo "voltas" resolve pela regex viva para `circuito` (ver
   F-7-02); a amostra de vendas do F4 tinha 1 venda ok e 1 estornada
   (líquido 0, não 1); o F10 devolvia o objeto `prox.atual` em vez de booleano.
   Testes corrigidos; nenhum código de produção mudou.

Revalidação após as correções: **194/195** no validador + **56/56** no smoke.

## 4. Falhas corrigidas

Nenhuma falha de produção foi encontrada e corrigida nesta etapa. Os 4
falsos positivos acima eram do ferramental de teste (§3).

## 5. Achados que ficaram (não corrigidos — fora do escopo seguro)

### F-7-01 — Breakpoints 1024/768/480 não consolidados (validador 8.2)

O CSS usa os breakpoints **1023/900/760/560/520** (os originais da main). A
auditoria (Etapa 1, cap. 15) sugeriu consolidar em 1024/768/480, mas a Etapa 2
adiou de propósito: "a consolidação mudaria layout sem QA visual; fica para
uma etapa com revisão de tela" — e o comentário está registrado no próprio
`style.css`. A Etapa 7 não tem navegador para QA visual, então trocar os
breakpoints aqui seria trocar layout às cegas. **Fica como pendência nova**
(ver `RELATORIO-FINAL.md`): consolidar os breakpoints numa etapa com revisão
visual em navegador.

### F-7-02 — Quirk da regex viva: "Tri-set (N voltas)" resolve para `circuito`

`metId()` testa as regex na ordem de `MR`; `/voltas/` (circuito) vem antes de
`/tri-?set/` (triset). Um título como "Tri-set (3 voltas)" resolve para
`circuito`, não `triset`. Isso é o comportamento original do
`exercicios.js` da main — **preservado por desenho** (não alterar regras nem
prescrições) — e a migração da Etapa 5 usou a mesma regex viva, então os 165
blocos de `treinos.json` são consistentes com ela (validador 5.1: 0 erros).
No editor, o treinador pode corrigir o `metodoId` (a regex é só sugestão).
Registrado como observação; mudar a ordem de `MR` exigiria tocar em
`exercicios.js` (congelado) e revalidar os 165 blocos — decisão do Jeronimo.

### Pendências herdadas que seguem abertas (não são falhas da Etapa 7)

- **D-6**: o comentário no cabeçalho de `montagem.js` (arquivo congelado) ainda
  diz que a escrita de `prescricoes/` "é a migração da Etapa 6" — desatualizado,
  pois a Etapa 6 não escreve no banco por decisão da tarefa. Corrigir o
  comentário quando a migração D-5 for feita.
- **D-2**: `renderDashAluno()` re-renderiza por tentativas (até 5×, 1,5 s) até
  `TREINOS`/`MULHERES` carregarem, porque `montagem.js` e `mulheres.js`
  (congelados) não oferecem gancho de "dados prontos".
- **T-1**: os 668 itens dos 44 programas seguem sem nome (`exercicioId: null`);
  o nome real vive em `conteudo/{id}.itens` no Realtime Database, fora do repo.
- **D-1 / E-6 / T-9**: renderização visual (vitrine, aluno, admin, biblioteca,
  editor) não conferida em navegador — ver §6.

## 6. Não testado nesta etapa (não confirmado)

- **Renderização visual em navegador** (layout, quebra de linha, comportamento
  real do Firebase Auth/RTDB, fluxo de login, polling): este subagente não
  opera navegador. Validação estática + smoke test com stubs apenas.
- **Permissões reais das regras** com emulador do Firebase ou console
  (leitura de `users/`, `prescricoes/`, `execucoes/`, `medidas/`, `auditoria/`):
  só verificação estática das regras — o runbook está em
  `docs/regras-migracao.md`.
- **Compra ponta a ponta** (Kiwify/Hotmart, webhook, liberação de acesso,
  e-mail): depende de ambiente e de compra de teste — não executado.
- **Vídeos no YouTube** (existência real, duração, embeddability, idioma, tom):
  só o `youtubeId` e os metadados do consolidado foram conferidos — pendência
  E-2 (validação manual do Jeronimo).
- **Publicação das regras e promoção do primeiro admin** no console do
  Firebase: passos manuais, fora do código — ver `docs/regras-migracao.md`.

## 7. Push / branch (bloqueio)

- 2026-12-05: 1 tentativa de `create_branch` (`feature/reconstrucao-completa`
  a partir de `main`) via conector GitHub → **403 "Resource not accessible by
  integration"**. Nenhuma outra tentativa foi feita, conforme o limite da
  tarefa. Nenhuma rota alternativa de autenticação foi usada (sem PAT/token).
- Na validação da Etapa 7, nada havia sido commitado, enviado, mergeado ou
  publicado. **Nota (2026-12-05): o bloqueio 403 foi resolvido com a instalação
  do app Meta Muse AI no GitHub (ElyonRise); as Etapas 2–6 foram enviadas e
  mergeadas (PRs #1–#6, main em `01047f1e`).** O roteiro de destrave e de
  execução dos pushes/PRs está em `RELATORIO-FINAL.md` (§7, nota histórica) e
  `COMMITS-FINAL.md`.
