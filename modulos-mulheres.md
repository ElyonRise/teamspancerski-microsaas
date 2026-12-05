# Módulos para Mulheres — ficha editorial (Team Spancerski)

Data: 2026-12-05. Branch: `feature/modulos-mulheres`. Status: **nada publicado em produção; todos os módulos com `ativo: false`; todos os vídeos com status `pendente` até validação manual do Jeronimo.**

## O que são

10 módulos novos, nascidos como produtos + conteúdo novos (ids novos), exatamente como os 44 programas atuais — vitrine, detalhe, área do aluno, webhook e liberação manual funcionam sem mudança no fluxo de dados. Nada existente foi alterado, substituído ou desativado.

| # | id | Título | Duração | Equipamento | Nível |
|---|---|---|---|---|---|
| 1 | emagrecimento-15-mulheres | Emagrecimento em 15 minutos — treino em casa para mulheres | 15 min | nenhum ou garrafa d'água | iniciante a intermediário |
| 2 | baixo-impacto-iniciantes-mulheres | Treino de baixo impacto para mulheres iniciantes | 10 a 15 min | nenhum | iniciante |
| 3 | mobilidade-bem-estar-10-mulheres | Mobilidade e bem-estar para mulheres — 10 minutos | 10 min | tapete ou superfície confortável | iniciante |
| 4 | pernas-gluteos-casa-15-mulheres | Fortalecimento de pernas e glúteos em casa — 15 minutos | 15 min | nenhum, elástico ou garrafa d'água | iniciante a intermediário |
| 5 | bracos-postura-10-mulheres | Braços firmes e postura — treino de 10 minutos para mulheres | 10 min | garrafa d'água, mochila ou sem carga | iniciante |
| 6 | barriga-core-10-sem-pular | Treino para barriga e core — 10 minutos sem pular | 10 min | tapete | iniciante |
| 7 | disposicao-energia-15 | Rotina de 15 minutos para disposição e energia | 15 min | nenhum | iniciante |
| 8 | inchaco-pernas-mobilidade | Mobilidade e fortalecimento para mulheres com inchaço e sensação de peso nas pernas | 10 a 15 min | nenhum | iniciante |
| 9 | linfedema-orientacao-geral | Mobilidade e bem-estar para mulheres com linfedema — orientação geral | 10 a 15 min | nenhum | iniciante |
| 10 | desafio-7-dias-mulheres | Desafio de 7 dias para mulheres — treino em casa | 10 a 15 min/dia | nenhum ou garrafa d'água | iniciante |

Categorias (9): emagrecimento-condicionamento, iniciantes, mobilidade-bem-estar, pernas-gluteos, bracos-postura, core-barriga, disposicao-energia, baixo-impacto, desafios. `categoria` = `mulheres` para todos; `modalidade: casa`; `preco: 0` (a definir); `gatilho: a definir pelo Jeronimo` (só liberação manual).

## Arquivos desta entrega

- `modulos-mulheres.json` — metadados editoriais (públicos por desenho) dos 10 módulos. Séries, reps, tempo, intervalo, observações e frequência valem literalmente **"a validar pelo Jeronimo"** em todos os campos quantitativos. A sessão completa não está nesse arquivo.
- `mulheres.js` — mapa das 9 categorias, `carregarModulos()`, render da seção + filtros, `videoAprovado()` (só incorpora embed youtube-nocookie com `status === "aprovado"` e youtubeId válido, rejeitando `/shorts/`), CTA consultoria e progresso local `ts_mulheres_{uid}_{id}` com o texto "(salvo neste aparelho)".
- `img/capas/{id}.svg` (10) — capas tipográficas: fundo preto `#0A0C0E`, texto branco em caixa alta condensada extra bold, sublinhado verde-limão `#04FF4A`, roxo `#8050f0` só na marca TEAM SPANCERSKI. Sem foto, sem desenho esquemático. Status `a validar`.
- `index.html` — script `mulheres.js?v=11` + seção `id="mulheres"` após `#programas`, cards para `produto.html?id={novoId}`.
- `produto.html` — complemento via `modulos-mulheres.json` quando o id é um dos 10: subtítulo, categorias, avisos, CTA e selo de vídeo pendente. Se o módulo ainda não estiver cadastrado no banco, mostra a página editorial com o aviso "Em breve — aguardando liberação" em vez de "não encontrado".
- `cliente.html` — seção "Módulos para Mulheres" na área do aluno, com filtro por categoria e `avisoMedico` em destaque nos módulos 8 e 9 antes da sessão.
- `admin.html` — aba `t6` "Módulos Mulheres", somente leitura de `modulos-mulheres.json` + produtos (título, categorias, `video.status`, `capa.status`, link Editar em t2). Sem escrita nova.

Não tocados: `exercicios.js` (16 métodos preservados integralmente), `app.js`, `firebase-config.js`, `database.rules.json`, `worker/index.js`, `style.css`, `tema.css`, `previa.json`, `videos.json`.

## Avisos médicos obrigatórios (texto exato)

**Módulo 8:** "Conteúdo educativo e geral. Inchaço e sensação de peso nas pernas podem ter várias causas — procure avaliação de um profissional de saúde antes de iniciar e interrompa se houver dor, piora do inchaço ou desconforto. Este módulo não diagnostica nem trata nenhuma condição."

**Módulo 9:** "Orientação geral e educativa sobre mobilidade e bem-estar. Linfedema exige acompanhamento de profissional de saúde habilitado. Não inicie, não altere e não interrompa nenhum tratamento por causa deste conteúdo. Em caso de dor, vermelhidão, calor local, febre ou piora do inchaço, procure atendimento de saúde."

Linguagem proibida em todo o conteúdo (verificado nesta entrega): qualquer promessa de cura, tratamento ou resultado garantido, incluindo as expressões listadas no spec consolidado (`modulos-mulheres-consolidado.md`).

## Vídeos

Um vídeo YouTube por exercício (deduplicado), todos com status `pendente`. Nenhum é Shorts. Duração, canal e embeddability não confirmados salvo indicação no spec — verificar na validação manual. Vídeo do módulo = vídeo do primeiro exercício. Thumb derivada: `https://i.ytimg.com/vi/{youtubeId}/hqdefault.jpg`.

Observações registradas no spec (a validar): Agachamento livre (~10 min, fora da faixa); Agachamento profundo com apoio (~5 min); Alongamento do flexor do quadril (~14 min); Agachamento búlgaro (~5 min); Coice de glúteo (~8 min); Mergulho de tríceps (~4–5 min); Caminhada leve (~18 min, rotina inteira); Marcha com joelho alto (~15 min); Caminhada lateral com mini band (~6 min); Agachamento com apoio (~13 min, só nível 1 corresponde); Elevação de panturrilha (título com tom inadequado — validar); Elevação de pernas deitada (canal voltado a homens — validar tom); Cachorro-passaro (vídeo antigo, em inglês — validar idioma); Alongamento do pombo (adaptação não demonstrada — validar); Remada curvada (cobre mochila, não garrafas — validar); Afundo reverso (versão com step — validar se é aceitável); Agachamento com apoio é exercício NOVO, fora da lista de 106 — a validar pelo Jeronimo.

## Cadastro no banco (Camada A — NÃO feito nesta entrega de código)

`produtos/{id}` com os 12 campos atuais + `conteudo/{id}` com `{titulo, itens: [{nome, series, reps, descanso, yt, bloco, dica}], prescricao: [["Frequência", "a validar pelo Jeronimo"], ["Progressão", "a validar pelo Jeronimo"]]}`. Itens usam os mesmos exercícios da camada B; `yt` = youtubeId do vídeo (status pendente — não renderiza embed até aprovado). Sugestão de blocos (títulos reconhecidos pela regex de `metId()` em `exercicios.js`): `Aquecimento (3 min)`, `Circuito (2 voltas)`, `Volta à calma (3 min)`.

## Pendências para o Jeronimo (P-1 a P-8)

- **P-1 Posicionamento:** os 10 módulos são produtos distintos dos programas similares existentes (baixo-impacto-mulheres, treino-15, mobilidade-flex, alongamento-10, pernas-gluteos-15, abdomen-10, lipedema, emagrecimento-10, desafio-prancha, cardio-sem-impacto)? Regra: distintos; nada existente muda.
- **P-2 Prévia:** entram em `previa.json` ou a prévia é só editorial? Recomendação: só editorial.
- **P-3 Preços + gatilho de cada módulo + `ativo: false` até aprovação.**
- **P-4 Séries/reps/tempo/intervalo/frequência de cada exercício + dias do Desafio 7 dias (proposta: dias por exercícios, a validar).**
- **P-5 Textos finais de `avisoMedico` (8 e 9) + `descricao`/`publicoAlvo` de cada módulo.**
- **P-6 Vídeos:** um por exercício ou um por módulo, e quem valida (status aprovado só com validação manual).
- **P-7 Capas tipográficas:** aprovar padrão e logo real; foto real só depois.
- **P-8 Confirmar WhatsApp do CTA (5549991901800 vs 55499991901800 citado num relatório de teste).** O CTA desta entrega usa `wa.me/5549991901800`, igual ao ZAP em `firebase-config.js`.

## Etapa 8-2 — Módulos editáveis no painel (t6 salva no banco)

- `admin-banco.js` — `salvarModuloBanco82()` grava os metadados em
  `conteudo/modulos-mulheres/{id}` (só admin lê/escreve). Não existe um nó
  `modulos-mulheres/` nas regras (seria negado por padrão); criar o nó é
  mudança de regra da Etapa 3 desta Etapa 8. `conteudo/` é o nó que o
  admin já escreve, com prefixo próprio para não colidir com produtos.
- `mulheres.js` (v12) — a mescla do banco só é tentada com usuário
  autenticado; a vitrine anônima não lê `conteudo/` e continua lendo
  `modulos-mulheres.json` até a mudança de regra da Etapa 3.
  `modulos-mulheres.json` segue como fallback e não foi apagado.
- `admin.html` — aba t6 escreve no banco: "Salvar no banco" (principal),
  selo "no banco"/"só arquivo", antes/depois + quem fez. Editáveis:
  `titulo`, `subtitulo`, `descricao`, `publicoAlvo`, `objetivo`, `nivel`,
  `duracao`, `duracaoMin`, `equipamento`, `frequencia`,
  `categoriasMulheres`, `inclui`, `capa.status`, `ativo` (flag editorial —
  a venda é ativada em t2, `produtos/{id}.ativo`).
- Imutáveis no painel (a validação recusa qualquer mudança, sem escrever):
  `avisoMedico` e `avisosSeguranca` (texto exato aprovado, módulos 8 e 9
  incluídos), `exercicios` (com os vídeos pendentes), `video` e
  `capa.arquivo`/`capa.tipo`. Textos com frase proibida (cura, garantido,
  resultado em 3 dias, sem esforço, tratamento definitivo, elimine
  celulite etc.) são recusados antes de salvar.
- Os vídeos dos módulos continuam pendentes até validação manual do
  Jeronimo; os 10 módulos seguem com `ativo=false` no arquivo.
- `docs/validacao-etapa-8-2.md` — 115/115 verificações com mock do RTDB;
  conteúdo ao vivo do RTDB nunca lido ("não confirmado").
