# Validação — Etapa 8-2 (Painel Admin Real, parte 2: t8, t7 e t6 salvam no banco)

Data: 2026-12-05. Branch: `feature/admin-edicao-real` (a partir do head
`1baab945`, fim da Etapa 8-1). Status: construído e validado localmente
(mock do RTDB, sem rede); **nada publicado; nada na main; nenhum PR aberto**
(o coordenador abre um PR único ao final das 3 etapas).

## O que mudou

- `admin-banco.js` (novo, v12): camada de banco das abas t6/t7/t8 —
  `salvarExercicioBanco82()`, `salvarMetodoBanco82()`,
  `salvarModuloBanco82()`, `reverterOverrideBanco82()`,
  `carregarOverridesBanco82()`, `lerAuditoriaBanco82()`,
  `mesclarComBanco82()`, `diffAntesDepois82()`/`resumoDiff82()`,
  `validarVideoExercicio82()` (rejeita `/shorts/`, youtubeId inválido,
  aprovado sem vídeo) e `validarTextoModulo82()` (frases proibidas, por
  palavra inteira — "procura" não casa com "cura"). Reusa `auditarBanco()`,
  `bancoDisponivel()` e `emailAdminBanco()` da Etapa 8-1.
- `biblioteca.js` (v11 → v12): `carregarExercicios()` lê `exercicios/` no
  banco e mescla sobre o arquivo por id (`mesclarExerciciosBanco()`); o
  banco vence por campo, `video` mescla por campo, id e nome nunca vêm do
  banco; ids fora do arquivo são ignorados. Sem banco, o arquivo vale
  sozinho. `videoAprovadoEx()` inalterado (embed só se aprovado).
- `metodos.js` (v11 → v12): idem para `metodos/` (`mesclarMetodosBanco()`),
  com uma trava a mais: a `regra` integral **sempre** vem do arquivo,
  mesmo que o banco a tenha.
- `mulheres.js` (v11 → v12): `carregarModulos()` tenta a mescla de
  `conteudo/modulos-mulheres` só com usuário autenticado
  (`lerModulosBanco()`); a vitrine anônima não lê `conteudo/` (a regra
  negaria) e o arquivo continua sendo a fonte pública.
- `admin.html`: abas t6/t7/t8 agora escrevem no banco ("Salvar no banco" +
  "Reverter ao arquivo" + "Gerar trecho" mantido como exportação); lista
  com selo "no banco"/"só arquivo"; edição mostra antes/depois e quem fez;
  t8 pede confirmação de validação manual antes de aprovar um vídeo e
  trava exercício novo (só por PR); t7 não tem campo de `regra`; t6 exibe
  (sem editar) o aviso médico e os avisos de segurança; t12 mostra a
  auditoria do banco (últimas 50) além da lista local.
- `index.html`, `cliente.html`, `produto.html`: só o bump
  `mulheres.js`/`metodos.js`/`biblioteca.js` `?v=11` → `?v=12`.
- `exercicios.md`, `metodos.md`, `modulos-mulheres.md`, `README.md`:
  seção da Etapa 8-2.
- `montagem.js`, `dashboards.js`, `database.rules.json`: **não mudam**.

## Modelo de dados no banco (database.rules.json NÃO muda)

| Nó | Quem escreve | Quem lê (regras atuais) |
|---|---|---|
| `exercicios/{id}` | admin | **público** (`.read: true`) — é a biblioteca pública |
| `metodos/{id}` | admin | **público** (`.read: true`) — é a biblioteca pública |
| `conteudo/modulos-mulheres/{id}` | admin | só admin |
| `auditoria/` | admin | só admin |

Por que `conteudo/modulos-mulheres/` e não `modulos-mulheres/`? Não existe
um nó `modulos-mulheres/` nas regras e um nó novo seria negado por padrão
(raiz `.read`/`.write` falsos); criar o nó é mudança de regra, que fica
para a Etapa 3 desta Etapa 8 (junto com o guia de publicação).
`conteudo/` é o nó que o admin já escreve (Etapa 8-1) e o prefixo
`modulos-mulheres/` nunca colide com id de produto nem com
`treino-estruturado-*`. Consequência assumida: a vitrine pública (anônima)
**não** lê os overrides de módulos — continua lendo
`modulos-mulheres.json` até a mudança de regra da Etapa 3; o painel
(admin) lê e escreve. A ativação para venda continua em t2
(`produtos/{id}.ativo`); o `ativo` editado em t6 é o flag editorial.
`produtos/` foi descartado como nó dos módulos: o editor de t2 faz
`.set()` no produto e apagaria os metadados editoriais.

Detalhes de cada escrita:

- **t8 — exercício**: objeto completo (mesmo formato de
  `exercicios.json`) + `atualizadoEm`/`atualizadoPor`; quando o vídeo é
  aprovado, `video.aprovadoPor`/`video.aprovadoEm` registram quem aprovou
  e quando. O nome e o id são forçados aos do original (o nome nunca é
  editado — vem de `videos.json`). Exercício novo: o botão "Salvar no
  banco" recusa (só por PR); o banco só guarda edições dos 106.
- **t7 — método**: objeto completo **sem** o campo `regra` (removido antes
  de escrever; a validação recusa qualquer `regra` no objeto). A leitura
  sempre usa a `regra` do arquivo. Editáveis: `descricaoCurta`,
  `objetivo`, `nivel`, `tipoDeEstimulo`, `capa.status`, `ativo`.
- **t6 — módulo**: objeto completo em
  `conteudo/modulos-mulheres/{id}` + `atualizadoEm`/`atualizadoPor`.
  Editáveis: `titulo`, `subtitulo`, `descricao`, `publicoAlvo`,
  `objetivo`, `nivel`, `duracao`, `duracaoMin`, `equipamento`,
  `frequencia`, `categoriasMulheres`, `inclui`, `capa.status`, `ativo`.
  Imutáveis no painel (validação recusa qualquer mudança): `avisoMedico`,
  `avisosSeguranca`, `exercicios` (com os vídeos pendentes), `video`,
  `capa.arquivo`/`capa.tipo`. Textos com frase proibida são recusados
  antes de escrever.
- **Reversão** ("Reverter ao arquivo", t6/t7/t8): apaga **só** o override
  do banco; o arquivo continua intacto e volta a valer. Exige `confirm()`
  explícito no painel e registra em `auditoria/`.
- **Auditoria**: cada ação grava em `auditoria/` (mesmo padrão da Etapa
  8-1: `auditarBanco()`) com `acao`, `detalhe`, `por` (e-mail admin), `em`
  (timestamp) e os campos alterados com antes/depois; o log local da t12
  (`auditarAdmin`) continua, e a t12 agora também lista os últimos 50
  registros do banco.

## Testes executados

Harness: `/tmp/test-etapa-8-2.js` (cópia em
`~/workspace/admin-etapa-8-push/test-etapa-8-2.js`). Roda
`admin-banco.js` + `biblioteca.js` + `metodos.js` + `mulheres.js` (+
`montagem.js`, só para reuso de `auditarBanco`) em Node com stubs de
navegador e um mock do RTDB em memória que registra TODAS as leituras,
escritas e tentativas negadas e aplica as regras de
`database.rules.json` (leitura pública de `exercicios/` e `metodos/`;
`conteudo/` só com concessão; `auditoria/` só admin; escrita só admin).
Não toca na rede nem no RTDB real.

Resultado: **115/115 verificações passaram** (log em
`~/workspace/admin-etapa-8-push/logs/test-etapa-8-2.log`).

| Grupo | Checks | Resultado |
|---|---|---|
| [1] Preservação dos arquivos (106/16/10) | 9 | 9 ok |
| [2] Validação de vídeo (`/shorts/`, youtubeId, status) | 9 | 9 ok |
| [3] Frases proibidas (linguagem responsável) | 14 | 14 ok |
| [4] `salvarExercicioBanco82` | 10 | 10 ok |
| [5] `salvarMetodoBanco82` (regra nunca escrita) | 6 | 6 ok |
| [6] `salvarModuloBanco82` (avisos imutáveis) | 12 | 12 ok |
| [7] `reverterOverrideBanco82` | 4 | 4 ok |
| [8] Isolamento do aluno (mock com regras) | 7 | 7 ok |
| [9] Merge banco-sobre-arquivo e regras de embed | 22 | 22 ok |
| [10] Fallback (banco vazio / leitura falhando) | 3 | 3 ok |
| [11] `lerAuditoriaBanco82` (t12) | 4 | 4 ok |
| [12] `diffAntesDepois82` e `mesclarComBanco82` | 5 | 5 ok |
| [13] Checagens estáticas (admin.html, páginas, regras) | 10 | 10 ok |

Detalhes que os testes provam:

- **Preservação**: 106 exercícios (40 com vídeo, 66 sem), 16 métodos
  (17 a definir, sem nomes inventados), 10 módulos (todos `ativo=false`);
  avisos médicos dos módulos 8 e 9 com o texto exato aprovado; nenhum
  módulo com vídeo aprovado; nenhuma URL `/shorts/` no arquivo.
- **Validação de vídeo**: `/shorts/` rejeitado nas 3 formas (watch,
  youtu.be, embed); youtubeId com 10 chars rejeitado; aprovado sem
  youtubeId rejeitado; status inválido rejeitado; pendente/aprovado/
  desativado com vídeo válido aceitos.
- **Frases proibidas**: 11 expressões rejeitadas (cura, garantido,
  resultado em 3 dias, sem esforço, tratamento definitivo, elimine/
  eliminar celulite, derreta a gordura, etc., com caixa e acentos
  ignorados); texto limpo aceito; "Procure avaliação…" e "Recuperação…"
  **não** são falsos positivos de "cura" (casamento por palavra inteira).
- **t8**: escreve `exercicios/{id}` com nome/id preservados do original
  (nome trocado no formulário não vai ao banco); `atualizadoEm/Por`
  carimbados; aprovação carimba `video.aprovadoPor/Em`; pendente não
  carimba; auditoria com antes/depois (ex.: `grupoMuscular`:
  "não confirmado" → "Abdômen"); `/shorts/` não escreve.
- **t7**: escreve `metodos/{id}` sem o campo `regra`; mesmo com `regra`
  adulterada no formulário ela é descartada antes de escrever; a leitura
  usa sempre a `regra` do arquivo; auditoria registrada.
- **t6**: escreve `conteudo/modulos-mulheres/{id}` (nunca em
  `modulos-mulheres/`); `ativo` e `capa.status` salvos; `avisoMedico`,
  `avisosSeguranca`, `exercicios` e `video` alterados são recusados sem
  escrever (módulos 8 e 9); frase proibida recusada sem escrever.
- **Reversão**: sem confirmação não apaga; com confirmação apaga o
  override e registra `*.revertido-banco`; tipo inválido recusado.
- **Isolamento do aluno**: aluno lê `exercicios/` e `metodos/` (bibliotecas
  públicas, por desenho) e **não** lê `conteudo/modulos-mulheres` nem
  `auditoria/`; escrita do aluno em `exercicios/` é negada pela regra e
  nada entra na árvore.
- **Merge/vitrine**: banco vence por campo; nome/id/`regra` sempre do
  arquivo; `video`/`capa` mesclam por campo; override de id fora do
  arquivo é ignorado (vitrine continua com 106/16/10); embed só com
  aprovado (desativado/pendente/`/shorts/` não incorporam); ficha
  pendente sem `<iframe>` e com aviso; ficha aprovada com `<iframe>`
  youtube-nocookie; módulos anônimos fazem **zero** leituras de
  `conteudo/`; módulos autenticados mesclam o override.
- **Fallback**: banco vazio ou leitura falhando → arquivo vale sozinho
  (106/16 intactos).
- **t12**: `lerAuditoriaBanco82` devolve os mais recentes primeiro e
  respeita o limite; auditoria vazia não é erro.
- **Estático**: `admin-banco.js?v=12` carregado; trava de exercício novo
  e confirmação de aprovação manual no handler s8; formulário t7 sem
  campo de `regra`; formulário t6 sem campo de `avisoMedico`; t12 com
  bloco `mm12b`; páginas com `?v=12`; `database.rules.json` sem nó
  `modulos-mulheres` (não mudou).
- **Regressão Etapa 8-1**: harness da Etapa 8-1 re-rodado — **52/52 ok**
  (`montagem.js`/`dashboards.js` byte a byte idênticos aos da Etapa 8-1;
  `cliente.html`/`index.html`/`produto.html` diferem só no bump `?v=12`).
- **Sintaxe**: `node --check` em `admin-banco.js`, `biblioteca.js`,
  `metodos.js`, `mulheres.js`, `montagem.js`, `dashboards.js`, `shared.js`,
  `app.js` e nos scripts inline extraídos de `admin.html`,
  `cliente.html`, `index.html` e `produto.html` — todos ok.

## O que NÃO foi confirmado (pendente de teste com dados reais)

- **Conteúdo ao vivo do RTDB nunca foi lido** (o agente não tem acesso
  ao console Firebase do Jeronimo): não confirmado se já existe algum
  override em `exercicios/`, `metodos/` ou
  `conteudo/modulos-mulheres/`, nem registro em `auditoria/` — a primeira
  edição real em t6/t7/t8 ainda não aconteceu.
- **Nenhum teste em navegador**: a renderização das abas t6/t7/t8 (listas,
  selo "no banco", formulários, antes/depois) e da vitrine/Área do aluno
  com overrides do banco não foi conferida visualmente — validação
  estática + mock.
- **Nenhuma edição real feita**: depende do Jeronimo testar com um
  exercício/método/módulo e confirmar que a vitrine e a Área do aluno
  refletem a edição (e que outro aluno não vê dado admin).
- **Leitura pública de `exercicios/`/`metodos/` ao vivo**: o mock aplica
  as regras como estão no arquivo; a confirmação de que a vitrine real
  lê os overrides depende do teste ao vivo (as regras já estão publicadas
  desde a Etapa 2).

## Pendências desta etapa (para o coordenador / Jeronimo)

- **P-8-2-1 (Etapa 3 desta Etapa 8)**: publicar a mudança de regra que
  deixa a vitrine pública ler os overrides de módulos (ex.: nó
  `modulos-mulheres/` com `.read: true`, ou equivalente) — sem ela, a
  vitrine continua lendo `modulos-mulheres.json` e o `ativo` editado em
  t6 só aparece no painel. A regra de `prescricoes/{uid}/{id}` legível
  pelo próprio aluno (P-8-1-1) continua pendente na mesma etapa.
- **P-8-2-2**: Jeronimo valida ao vivo: editar um exercício em t8 (ex.:
  grupo muscular), aprovar um vídeo com confirmação, editar um método
  em t7 e ativar um módulo em t6 — e confirmar que a vitrine/Área do
  aluno refletem t8/t7 e que t6 aparece no painel.
- **P-8-2-3**: "Salvar no banco" é "último a escrever vence" para o mesmo
  id (só há um admin — o Jeronimo — então é aceitável; documentado no
  código). Não há controle de concorrência nem histórico de versões dos
  overrides — o antes/depois vive em `auditoria/`.
- **P-8-2-4**: `carregarOverridesBanco82()` lê `exercicios/`, `metodos/`
  e `conteudo/modulos-mulheres` inteiros (volume pequeno hoje: 106/16/10
  registros); se o volume crescer muito, trocar por leitura por id.
- **P-8-2-5**: o validador de frases proibidas cobre as expressões do
  spec consolidado e variantes próximas; expressões novas precisam ser
  acrescentadas a `FRASES_PROIBIDAS_MODULOS` em `admin-banco.js`.
- **E-1/E-2, M-1–M-4, P-1–P-8** (herdadas): nada mudou — classificação e
  vídeos dos 106 exercícios, `nivel` dos métodos, preços/gatilhos dos
  módulos e os 17 métodos a definir continuam pendentes de validação e
  definição do Jeronimo.
