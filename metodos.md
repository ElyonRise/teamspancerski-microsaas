# Biblioteca de métodos — ficha editorial (Team Spancerski)

Data: 2026-12-05. Branch: `feature/metodos-etapa-3`. Status: **nada publicado em produção; nada mergeado na main.**

## O que é

Biblioteca pública dos 16 métodos de treino definidos hoje no código (`exercicios.js`, objeto `MT`, main `1203c78` de 2026-11-29). A regra integral de cada método foi migrada **palavra por palavra** de MT para `metodos.json`; `exercicios.js` não foi tocado e `metodoCard`/`blocoInfo` continuam funcionando como hoje (detecção por regex em `metId()` até a migração de `metodoId` na Etapa 5).

## Arquivos desta entrega

- `metodos.json` — as 16 fichas + espaço reservado documentado para os 17 a definir (só contador + nota, sem nomes nem regras inventadas).
- `metodos.js` — `carregarMetodos()`, grade de cards, ficha de detalhe (deep-link `#metodo-{id}`), `linkFichaMetodo()` e `anotarMetodoId()` como preparação para a Etapa 5.
- `img/capas-metodos/{id}.svg` (16) — capas tipográficas: fundo preto `#0A0C0E`, texto branco em caixa alta condensada extra bold, sublinhado verde-limão `#04FF4A`, roxo `#8050f0` só na marca TEAM SPANCERSKI. Sem foto, sem desenho esquemático. Status `a validar`.
- `index.html` — seção `id="metodos"` após a seção de módulos para mulheres, com grade + detalhe; link "Ver métodos" no hero.
- `cliente.html` — seção "Métodos de treino" na Área do aluno (grade + detalhe) e link "Ver ficha do método" em cada bloco do treino aberto.
- `admin.html` — aba `t7` "Métodos", somente leitura de `metodos.json` + gerador do trecho para o arquivo versionado. Sem escrita no banco; a regra integral nunca é editada ali.

## Campos da ficha

| Campo | Origem | Editável pelo admin? |
|---|---|---|
| `id` | chave de MT | Não |
| `nome` | MT, exato | Não |
| `regra` | MT, integral, palavra por palavra | **Nunca** — só por PR com aprovação do Jeronimo |
| `descricaoCurta` | primeira frase da regra (substring verbatim) | Sim, via arquivo versionado |
| `objetivo` | rótulo editorial derivado somente do texto da regra | Sim, via arquivo versionado |
| `nivel` | MT não informa nível — vale "a definir pelo Jeronimo" | Sim, via arquivo versionado |
| `tipoDeEstimulo` | rótulo editorial do mecanismo descrito na regra | Sim, via arquivo versionado |
| `capa` | capa tipográfica nova, status `a validar` | Status via arquivo versionado |
| `ativo` | `true` nos 16 | Sim, via arquivo versionado |

Nenhum campo quantitativo novo foi criado: séries, repetições, tempo e descanso continuam vivendo no conteúdo de cada programa, e os placeholders `{r}` (descanso entre voltas) e `{v}` (número de voltas) são preenchidos por bloco, como já faz `blocoInfo()`.

## Os 16 métodos (regra integral, verbatim de MT)

### 1. Aquecimento (`aquecimento`)

- **Descrição curta:** Movimentos leves para aquecer articulações e músculos.
- **Objetivo:** Preparar o corpo para o treino, sem cansar
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** preparação — movimentos leves
- **Capa:** `img/capas-metodos/aquecimento.svg` (status: a validar)
- **Regra integral:** Movimentos leves para aquecer articulações e músculos. Faça sem pressa e sem carga pesada; o objetivo é preparar o corpo, não cansar.

### 2. Alongamento e mobilidade (`alongamento`)

- **Descrição curta:** Alongue até sentir tensão leve, nunca dor.
- **Objetivo:** Alongar até tensão leve, com respiração lenta
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** mobilidade — alongamento sustentado
- **Capa:** `img/capas-metodos/alongamento.svg` (status: a validar)
- **Regra integral:** Alongue até sentir tensão leve, nunca dor. Respire fundo e devagar em cada posição e mantenha o tempo indicado.

### 3. Fluxo de mobilidade (`fluxo`)

- **Descrição curta:** Sequência contínua guiada pela respiração: inspire ao abrir o movimento e solte o ar devagar ao aprofundar.
- **Objetivo:** Mover em sequência contínua guiada pela respiração
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** mobilidade — fluxo contínuo
- **Capa:** `img/capas-metodos/fluxo.svg` (status: a validar)
- **Regra integral:** Sequência contínua guiada pela respiração: inspire ao abrir o movimento e solte o ar devagar ao aprofundar. Movimentos lentos, sem forçar a amplitude e sem dor.

### 4. Cardio contínuo (`cardio`)

- **Descrição curta:** Mantenha um ritmo constante e moderado, em que você ainda consegue conversar.
- **Objetivo:** Manter ritmo constante e moderado
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** aeróbio contínuo
- **Capa:** `img/capas-metodos/cardio.svg` (status: a validar)
- **Regra integral:** Mantenha um ritmo constante e moderado, em que você ainda consegue conversar. Pare se sentir tontura ou mal-estar.

### 5. Circuito (`circuito`)

- **Descrição curta:** Faça os exercícios na ordem, um logo após o outro, sem parar.
- **Objetivo:** Encadear os exercícios sem parar até completar as voltas
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** resistência — circuito com voltas
- **Capa:** `img/capas-metodos/circuito.svg` (status: a validar)
- **Regra integral:** Faça os exercícios na ordem, um logo após o outro, sem parar. Ao terminar o último, descanse {r} segundos e recomece do primeiro, até completar {v} voltas. Se precisar, reduza o ritmo, mas mantenha a técnica.

### 6. Intervalado (`intervalado`)

- **Descrição curta:** Trabalho e descanso cronometrados: faça cada exercício pelo tempo indicado e descanse o tempo seguinte antes de ir ao próximo.
- **Objetivo:** Alternar trabalho e descanso cronometrados
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** intervalos cronometrados
- **Capa:** `img/capas-metodos/intervalado.svg` (status: a validar)
- **Regra integral:** Trabalho e descanso cronometrados: faça cada exercício pelo tempo indicado e descanse o tempo seguinte antes de ir ao próximo. Ao terminar o último, descanse {r} segundos e recomece, até completar {v} voltas.

### 7. AMRAP (máximo de rodadas) (`amrap`)

- **Descrição curta:** Faça o máximo de rodadas possível dentro do tempo do bloco, na ordem, sem pressa e sem perder a técnica.
- **Objetivo:** Completar o máximo de rodadas no tempo do bloco
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** volume máximo em tempo fixo
- **Capa:** `img/capas-metodos/amrap.svg` (status: a validar)
- **Regra integral:** Faça o máximo de rodadas possível dentro do tempo do bloco, na ordem, sem pressa e sem perder a técnica. Anote quantas rodadas completou para tentar superar na próxima sessão.

### 8. EMOM (um exercício por minuto) (`emom`)

- **Descrição curta:** No início de cada minuto faça o exercício da vez e descanse no tempo que sobrar.
- **Objetivo:** Fazer um exercício por minuto, descansando o restante
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** densidade — um exercício por minuto
- **Capa:** `img/capas-metodos/emom.svg` (status: a validar)
- **Regra integral:** No início de cada minuto faça o exercício da vez e descanse no tempo que sobrar. Os exercícios se alternam minuto a minuto até completar o tempo do bloco. Se não terminar as repetições em cerca de 45 segundos, reduza o número.

### 9. Tri-set (`triset`)

- **Descrição curta:** Três exercícios em sequência, sem pausa entre eles.
- **Objetivo:** Encadear três exercícios sem pausa
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** sequência de três exercícios
- **Capa:** `img/capas-metodos/triset.svg` (status: a validar)
- **Regra integral:** Três exercícios em sequência, sem pausa entre eles. Ao terminar o terceiro, descanse o tempo indicado e repita o trio até completar as séries.

### 10. Bi-set (`biset`)

- **Descrição curta:** Dois exercícios seguidos, sem descanso entre eles (um par).
- **Objetivo:** Encadear dois exercícios sem pausa
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** sequência de dois exercícios
- **Capa:** `img/capas-metodos/biset.svg` (status: a validar)
- **Regra integral:** Dois exercícios seguidos, sem descanso entre eles (um par). Ao terminar o segundo, descanse o tempo indicado e repita o par até completar as séries. Depois passe para o próximo par.

### 11. Pirâmide (`piramide`)

- **Descrição curta:** O mesmo exercício em séries com repetições que diminuem e carga que aumenta (ex.: 12, 10, 8).
- **Objetivo:** Variar repetições e carga no mesmo exercício
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** progressão de carga com repetições decrescentes
- **Capa:** `img/capas-metodos/piramide.svg` (status: a validar)
- **Regra integral:** O mesmo exercício em séries com repetições que diminuem e carga que aumenta (ex.: 12, 10, 8). Descanse o tempo indicado entre as séries e escolha cargas que deixem 1 a 2 repetições sobrando.

### 12. Isometria (`isometria`)

- **Descrição curta:** Segure a posição pelo tempo indicado, com respiração contínua (sem prender o ar).
- **Objetivo:** Sustentar a posição pelo tempo indicado
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** contração sustentada
- **Capa:** `img/capas-metodos/isometria.svg` (status: a validar)
- **Regra integral:** Segure a posição pelo tempo indicado, com respiração contínua (sem prender o ar). Se a técnica falhar, encerre a série e descanse. Para evoluir, aumente o tempo em 5 a 10 segundos.

### 13. Tempo sob tensão (`tempo`)

- **Descrição curta:** Controle a velocidade: cerca de 3 segundos para descer (ou alongar o elástico), 1 segundo de pausa e 1 a 2 segundos para voltar.
- **Objetivo:** Controlar a velocidade de cada repetição
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** velocidade controlada
- **Capa:** `img/capas-metodos/tempo.svg` (status: a validar)
- **Regra integral:** Controle a velocidade: cerca de 3 segundos para descer (ou alongar o elástico), 1 segundo de pausa e 1 a 2 segundos para voltar. Use uma carga menor que a habitual; o esforço vem da lentidão.

### 14. Pausa no pico (`pico`)

- **Descrição curta:** Em cada repetição, segure a contração máxima por 2 segundos no ponto mais alto, apertando o músculo trabalhado, e desça devagar.
- **Objetivo:** Segurar a contração máxima no ponto mais alto
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** pausa na contração máxima
- **Capa:** `img/capas-metodos/pico.svg` (status: a validar)
- **Regra integral:** Em cada repetição, segure a contração máxima por 2 segundos no ponto mais alto, apertando o músculo trabalhado, e desça devagar. Use carga leve a moderada.

### 15. Unilateral (`unilateral`)

- **Descrição curta:** Trabalhe um lado de cada vez: faça todas as repetições de um lado e depois do outro, começando pelo lado mais fraco.
- **Objetivo:** Trabalhar um lado de cada vez, começando pelo mais fraco
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** um lado por vez
- **Capa:** `img/capas-metodos/unilateral.svg` (status: a validar)
- **Regra integral:** Trabalhe um lado de cada vez: faça todas as repetições de um lado e depois do outro, começando pelo lado mais fraco. Iguale o número de repetições nos dois lados.

### 16. Séries tradicionais (`series`)

- **Descrição curta:** Faça todas as séries de um exercício, descansando o tempo indicado entre elas, antes de passar para o próximo.
- **Objetivo:** Completar as séries de um exercício antes do próximo
- **Nível:** a definir pelo Jeronimo
- **Tipo de estímulo:** séries por exercício
- **Capa:** `img/capas-metodos/series.svg` (status: a validar)
- **Regra integral:** Faça todas as séries de um exercício, descansando o tempo indicado entre elas, antes de passar para o próximo. Escolha uma carga com a qual você termine cada série com 1 a 2 repetições sobrando.

## Os 17 métodos a definir (de 33)

A auditoria (Etapa 1) localizou 16 métodos no código, não 33. Os 17 restantes serão definidos pelo Jeronimo (nome + regra). **Nenhum nome, regra, id ou conteúdo foi inventado** — `metodos.json` guarda só o contador (`aDefinir: 17`) e a nota. Quando o Jeronimo definir um método novo, ele entra como ficha nova em `metodos.json` + capa tipográfica, num PR próprio.

## Não tocados nesta etapa

`exercicios.js` (MT preservado integralmente), `database.rules.json`, `worker/index.js`, `firebase-config.js`, `previa.json` (44 programas intactos), `videos.json`, `modulos-mulheres.json`, `mulheres.js`, `shared.js`, `app.js`, `style.css`, `tema.css`.

## Pendências para o Jeronimo

- **M-1** Definir os 17 métodos restantes (nome + regra de cada um).
- **M-2** Validar `nivel` de cada método (hoje "a definir pelo Jeronimo" nos 16) e os rótulos editoriais `objetivo` / `tipoDeEstimulo`.
- **M-3** Aprovar as 16 capas tipográficas (status `a validar`).
- **M-4** Confirmar a migração de `metodoId` explícito por bloco na Etapa 5 (hoje a detecção por regex continua valendo).
## Etapa 8-2 — Métodos editáveis no painel (t7 salva no banco)

- `admin-banco.js` — `salvarMetodoBanco82()` grava a ficha em `metodos/{id}`
  (leitura pública, escrita só admin) **sem** o campo `regra`: a regra
  integral é removida antes de escrever e a validação recusa qualquer
  `regra` no objeto. `reverterOverrideBanco82()` apaga só o override
  (com `confirm()` + auditoria).
- `metodos.js` (v12) — a vitrine e a Área do aluno leem `metodos/` no banco
  e mesclam sobre `metodos.json` por id; a `regra` sempre vem do arquivo,
  mesmo que o banco a tenha. Sem banco, o arquivo vale sozinho.
- `admin.html` — aba t7 escreve no banco: "Salvar no banco" (principal),
  selo "no banco"/"só arquivo", antes/depois + quem fez. Editáveis:
  `descricaoCurta`, `objetivo`, `nivel`, `tipoDeEstimulo`, `capa.status`,
  `ativo`. **Não há campo de `regra` no formulário** — ela só muda via PR
  versionado em `metodos.json`. "Gerar trecho" continua como exportação
  (e traz a regra intacta).
- Os 17 métodos restantes continuam "a definir pelo Jeronimo", sem nada
  inventado; os 16 métodos e as 16 regras integrais estão preservados.
- `docs/validacao-etapa-8-2.md` — 115/115 verificações com mock do RTDB;
  conteúdo ao vivo do RTDB nunca lido ("não confirmado").
