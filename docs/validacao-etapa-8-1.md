# Validação — Etapa 8-1 (Painel Admin Real, parte 1: t9 salva no banco)

Data: 2026-12-05. Branch: `feature/admin-edicao-real` (a partir da main
`5cbc66bd`). Status: construído e validado localmente (mock do RTDB, sem
rede); **nada publicado; nada na main; nenhum PR aberto** (o coordenador
abre um PR único ao final das 3 etapas).

## O que mudou

- `montagem.js` (v11 → v12): camada de banco — `salvarTreinoBanco()`,
  `atribuirTreinoBanco()`, `revogarAtribuicaoBanco()`,
  `listarPrescricoesBanco()`, `mesclarModelosBanco()`,
  `carregarPrescricoesBanco()`, `treinoDePresc()`, `auditarBanco()`;
  `renderTreinosAluno()` e `abrirTreinoAtribuido()` leem do banco com
  fallback local.
- `admin.html`: aba t9 com "Salvar no banco" (principal), atribuição no
  banco (uid ou e-mail), lista de atribuições no banco com Revogar, selo
  "no banco vX" na lista de treinos; `montagem.js`/`dashboards.js` ?v=12.
- `cliente.html`: guarda contra chaves `presc-*` em `MEUS_IDS` (sem ele,
  "Meus programas" quebraria ao ler `o[k].titulo` de uma chave que não é
  produto); `montagem.js`/`dashboards.js` ?v=12.
- `dashboards.js` (v11 → v12): treino do dia, histórico e evolução
  incluem as prescrições do banco (cache de `montagem.js`).
- `montagem.md`, `README.md`: seção da Etapa 8-1.

## Modelo de dados no banco (database.rules.json NÃO muda)

| Nó | Quem escreve | Quem lê (regras atuais) |
|---|---|---|
| `conteudo/treino-estruturado-{id}` | admin | só admin na prática (aluno não tem concessão para a chave) |
| `conteudo/treino-estruturado-indice/{id}` | admin | só admin na prática |
| `prescricoes/{uid}/{id}` | admin | só admin |
| `conteudo/{prescId}` (espelho: presc + treino) | admin | o aluno com `acessosUid/{uid}/{prescId} = true` — e só ele |
| `acessosUid/{uid}/{prescId}` | admin | o próprio aluno (`acessosUid/{uid}`) + admin |
| `auditoria/` | admin | só admin |

Por que `conteudo/` e não `treinos/`? O nó `treinos/` não existe nas
regras e seria negado por padrão (`.read`/`.write` falsos na raiz).
`conteudo/` é o único nó que o aluno já lê por concessão e que o admin
já escreve. O prefixo `treino-estruturado-` evita colisão com ids de
produto em `conteudo/`; o espelho usa o próprio `prescId` (prefixo
`presc-`), que nunca é id de produto. A leitura direta de
`prescricoes/{uid}/{id}` pelo próprio aluno é a mudança de regra da
Etapa 3 desta Etapa 8 (junto com o guia de publicação) — sem ela
publicada, o aluno só vê a prescrição via espelho (fallback documentado
no código e em `montagem.md`).

## Testes executados

Harness: `/tmp/test-etapa-8-1.js` (cópia em
`~/workspace/admin-etapa-8-push/test-etapa-8-1.js`). Roda `montagem.js`
+ `dashboards.js` em Node com stubs de navegador e um mock do RTDB em
memória que registra TODAS as leituras e escritas e aplica a regra de
`conteudo/$p` para o aluno (só lê o espelho com concessão própria).
Não toca na rede nem no RTDB real.

Resultado: **52/52 verificações passaram** (log em
`~/workspace/admin-etapa-8-push/logs/test-etapa-8-1.log`).

| Grupo | Checks | Resultado |
|---|---|---|
| [1] Compatibilidade com `treinos.json` da main | 6 | 6 ok |
| [2] `salvarTreinoBanco` — escrita do modelo | 11 | 11 ok |
| [3] `atribuirTreinoBanco` — uid, e-mail, e-mail sem perfil | 10 | 10 ok |
| [4] `revogarAtribuicaoBanco` | 5 | 5 ok |
| [5] Leitura do aluno — isolamento por concessão | 8 | 8 ok |
| [6] `mesclarModelosBanco` — banco vence se versão maior | 3 | 3 ok |
| [7] `dashboards.js` — merge do cache | 3 | 3 ok |
| [8] `cliente.html` — guarda `MEUS_IDS` | 3 | 3 ok |
| [9] Funções puras da Etapa 5 preservadas | 4 | 4 ok |

Detalhes que os testes provam:

- **Compatibilidade**: 54 modelos (44 previa + 10 módulos), todos v1,
  `validarTreino` ok nos 54, 0 `metodoId` inválido, **669 itens com
  `exercicioId` null** (668 com nome vazio + 1 com nome, "Agachamento
  com apoio" em `inchaco-pernas-mobilidade` — pendência T-6, não
  inventado). Correção de contagem: os docs da Etapa 5 diziam 668
  itens com `exercicioId` null contando só os de nome vazio; o total
  real com `exercicioId` null é 669.
- **Escrita do modelo**: 1 update multi-caminho na raiz, só chaves
  `conteudo/…`; nenhuma escrita em `treinos/`; modelo salvo íntegro
  (só `+salvoNoBancoEm/Por`); índice com versão/autor; `auditoria/`
  com `treino.salvo-banco`; modelo inválido não escreve.
- **Atribuição**: uid direto + e-mail resolvido em `users/` escrevem
  `prescricoes/{uid}/{id}` + espelho `conteudo/{prescId}` (presc +
  treino, sem `historicoVersoes`) + concessão `acessosUid/{uid}/{id}`;
  e-mail sem perfil em `users/` volta no erro e não ganha nada;
  1 push de auditoria por atribuição; rascunho local mantido;
  versão diferente da atual é recusada.
- **Revogação**: `prescricoes/` vira `revogada` (registro fica),
  espelho e concessão apagados, auditoria registrada.
- **Isolamento do aluno**: aluno A lê só `acessosUid/uid-A` + o
  próprio espelho (2 leituras); nenhuma leitura de `prescricoes/` nem
  do espelho do aluno B; nenhuma escrita no fluxo do aluno.
- **Merge**: modelo v2 do banco sobrescreve o v1 do arquivo; os
  outros 53 continuam v1; sem `#mm9` (Área do aluno) o índice não é
  lido — a leitura seria negada pelas regras.
- **Dashboard**: `dashPrescricoesAluno` inclui a prescrição do banco;
  mesmo id em local+banco não duplica (banco vence).
- **Sintaxe**: `node --check` em `montagem.js`, `dashboards.js` e nos
  scripts inline extraídos de `admin.html` e `cliente.html` — todos ok.

## O que NÃO foi confirmado (pendente de teste com dados reais)

- **Conteúdo ao vivo do RTDB nunca foi lido** (o agente não tem acesso
  ao console Firebase do Jeronimo): não confirmado se já existe algum
  modelo em `conteudo/treino-estruturado-*`, alguma prescrição em
  `prescricoes/` ou algum aluno em `users/` — o primeiro "Salvar no
  banco" e a primeira atribuição real ainda não aconteceram.
- **Nenhum teste em navegador**: a renderização da aba t9 (botões,
  lista, selo "no banco") e da Área do aluno com a atribuição do banco
  não foi conferida visualmente — validação estática + mock.
- **Nenhuma atribuição real feita**: depende do Jeronimo testar com um
  aluno real (uid ou e-mail de alguém que já entrou ao menos uma vez,
  para existir em `users/`).
- **Leitura do espelho pelo aluno com as regras publicadas**: o mock
  aplica a regra de `conteudo/$p` como está no arquivo; a confirmação
  de que o aluno real lê o espelho (e-mail verificado + concessão)
  depende do teste ao vivo.
- **Auditoria da t12 continua local**: a lista de auditoria da aba t12
  lê só o log local (`ts_auditoria_admin`); os registros em
  `auditoria/` no banco ainda não têm tela — é trabalho da Etapa 2
  desta Etapa 8 (ou posterior).

## Pendências desta etapa (para o coordenador / Jeronimo)

- **P-8-1-1 (Etapa 3 desta Etapa 8)**: publicar a mudança de regra
  `prescricoes/{uid}/{id}` legível pelo próprio aluno, com o guia de
  publicação — sem ela, o aluno só vê a prescrição via espelho em
  `conteudo/` (fallback atual, funcional, mas indireto).
- **P-8-1-2**: Jeronimo valida ao vivo: salvar um treino no banco,
  atribuir a um aluno de teste e confirmar que o treino aparece na
  Área do aluno dele (e que outro aluno não o vê).
- **P-8-1-3**: `listarPrescricoesBanco()` lê `prescricoes/` inteiro
  (volume pequeno hoje); se o número de atribuições crescer muito,
  trocar por consulta por treino/aluno.
- **P-8-1-4**: salvar no banco é "último a escrever vence" para o
  mesmo id/versão (só há um admin — o Jeronimo — então é aceitável;
  documentado no código).
- **P-8-1-5**: o índice `treino-estruturado-indice` é lido pela aba t9
  a cada `carregarTreinos()`; é 1 leitura barata, mas se `conteudo/`
  crescer muito, o custo é só do índice (não dos modelos).
- **T-1/T-6** (herdadas): os 669 itens com `exercicioId` null
  continuam null; "Agachamento com apoio" continua sem id na
  biblioteca — nada inventado.
