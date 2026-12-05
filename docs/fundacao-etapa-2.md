# Etapa 2 — Fundação (Team Spancerski)

Data: 2026-12-05. Branch: `feature/fundacao-etapa-2` (a partir da main `1203c78`).
Nada desta etapa vai para a main nem para produção sem aprovação final no PR.
Base: auditoria da Etapa 1 (21 páginas) e decisão do proprietário de seguir as
Etapas 2→7 sem paradas intermediárias.

## 1. O que esta etapa entrega

1. **Design system unificado** — um único conjunto de tokens em `style.css`
   (`:root`); `tema.css` consome e não redefine nenhum token.
2. **Arquitetura/rotas/componentes** — JS repetido modularizado em `shared.js`,
   sem mudança de comportamento; páginas passam a carregar `shared.js?v=11`
   antes de `app.js`.
3. **Autenticação e papéis aluno/admin** — modelo `users/{uid}` com `role`
   (`aluno` | `admin`), lido pelas regras; regras do RTDB reescritas
   (`database.rules.json` + `database.rules.template.json`).
4. **Higiene do versionamento** — `.gitignore` passa a ignorar `.wrangler/`,
   `*.zip`, `catalogo*.json`, `.env*`, `*.log`, `node_modules/`, `.DS_Store`;
   `.wrangler/cache/wrangler-account.json` e `teamspancerski-microsaas.zip`
   saem da árvore (o histórico os mantém — ver §7).
5. **Fonte do catálogo unificada** — documentada em `docs/catalogo.md`
   (não foi improvisado nenhum `catalogo.json`).

## 2. Design system (tokens canônicos)

Fonte única: `:root` em `style.css`. `tema.css` não tem mais `:root`.

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#0A0C0E` | Fundo principal (antes divergia: `#121416` em `tema.css`) |
| `--s1` / `--s2` | `#111418` / `#181C22` | Cards e painéis |
| `--bd` / `--bd2` | `#242B35` / `#2D3744` | Bordas |
| `--tx` / `--tx2` | `#FFFFFF` / `#E2E2E5` | Texto principal / corpo |
| `--mu` | `#8A96A6` | Texto secundário (~6,5:1 sobre `#0A0C0E`) |
| `--dim` | `#5C6B7A` | Só rótulos/texto grande (~3,6:1 — nunca corpo) |
| `--ac` | `#04FF4A` | Verde primário (ação, método, progresso) |
| `--ac2` | `#00F040` | Verde destaque (preço, realce — padrão Instagram) |
| `--ac-ink` | `#00390A` | Texto escuro sobre verde (~9,7:1 sobre `#04FF4A`) |
| `--pu` / `--pu2` | `#9B6EF5` / `#C3A6FF` | Roxo legível (texto/UI; `--pu` ~5,5:1 sobre preto) |
| `--pu-brand` | `#8050F0` | Roxo da marca (só marca/títulos grandes, nunca corpo) |
| `--pu-dark` | `#5722AE` | Roxo escuro (admin, fundos) |
| `--ok` / `--warn` / `--err` | `#04FF4A` / `#FFC857` / `#FF6B6B` | Estados |
| `--side` | `264px` | Largura do menu lateral |
| `--tap` | `44px` | Alvo mínimo de toque |
| `--font-titulo` / `--font-corpo` | Space Grotesk / Inter | Títulos / corpo e botões |

Mudanças visuais intencionais: o verde primário passa de `#10E548` para
`#04FF4A` (verde-limão do Instagram) e o `--ac2` de `#00FF41`/`#6FFF77` para
`#00F040`; os literais `rgba(16,229,72,·)` viraram `rgba(4,255,74,·)` nos dois
CSS. O roxo claro de texto passa a ser `#9B6EF5`/`#C3A6FF` (antes `#B084F8`
em `style.css` e `#D2BBFF`/`#C3A6FF` em `tema.css`).

### Acessibilidade (novo bloco no fim de `tema.css`)

- `:focus-visible` com anel verde de 3px (`--focus`).
- Alvo mínimo de 44px em `button`, `.b`, `input`, `select`, `textarea`,
  links do menu lateral e botões de chips/tabs (`.sm` incluído).
- `prefers-reduced-motion: reduce` desliga transições e rolagem suave.
- Utilitário `.sr-only` para texto só de leitor de tela.

### Adiado de propósito

- **Breakpoints**: os atuais (1023/900/760/560/520) foram mantidos. A
  consolidação para 1024/768/480 (sugerida na auditoria) mudaria layout sem
  QA visual; fica para uma etapa com revisão de tela.
- **Versão clara** (fundo off-white `#F7F5EF` dos posts claros): uso pontual
  futuro (impressão/compartilhamento); não implementada aqui.

## 3. Arquitetura

```
raiz/
  index.html · produto.html · cliente.html · admin.html   (páginas)
  shared.js      NOVO — utilitários + papéis (TS.*)
  app.js         casca + auth (sem os utilitários, agora em shared.js)
  exercicios.js  INTOCADO — 16 métodos (MT) preservados integralmente
  style.css      tokens canônicos (:root) + base
  tema.css       tema + acessibilidade (consome tokens, não redefine)
  firebase-config.js  INTOCADO
  database.rules.json / .template.json  REESCRITOS (papel por uid)
  worker/index.js  INTOCADO (endurecimento do webhook é proposta, não código)
  docs/          NOVO — esta documentação
```

Ordem de carga dos scripts (todas as páginas): Firebase compat 9.23.0 (CDN) →
`firebase-config.js` → `exercicios.js` (onde houver) → `shared.js?v=11` →
`app.js?v=11`. Versionamento por query string mantido (`?v=11` nos arquivos
alterados; `exercicios.js` segue `?v=10` porque não mudou).

### O que foi modularizado (sem mudar comportamento)

De `app.js` para `shared.js`: `C`, `$`, `esc`, `R`, `DB`, `capa`,
`emailKey`, `utm`, `funil`, `zap` + o listener de fallback de imagem de capa.
De `index.html` e `produto.html` para `shared.js`: `NV`, `MD`.
Novo em `shared.js` (aditivo, sem alterar os anteriores): `TS.*`
(`getPapel`, `ensurePerfil`, `migrarAcessosParaUid`, `lerAcessosUnificados`).

### Rotas e componentes (estado atual, sem mudança de fluxo)

- Vitrine/quiz/captura (`index.html`), detalhe do programa (`produto.html`),
  área do aluno (`cliente.html`) e painel (`admin.html`) mantêm as mesmas
  rotas, abas e fluxos. O menu lateral/topo (`app.js`) não muda.
- `admin.html` ganha só: exibição de papel + uid no cabeçalho de login,
  mensagem de falta de permissão com o uid e o caminho de promoção, e o card
  de catálogo corrigido (ver `docs/catalogo.md`).

## 4. Autenticação e papéis

Modelo (ver `docs/regras-migracao.md` para o passo a passo):

| Nó | Conteúdo |
|---|---|
| `users/{uid}` | `{email, role: 'aluno' \| 'admin', ativo: boolean, criadoEm, ultimoLogin}` |
| `acessos/{emailKey}` | Legado, escrito pelo Worker. Leitura em dupla com o novo nó. |
| `acessosUid/{uid}/{produtoId}` | Novo, canônico. Espelho do legado, criado no login do aluno. |

Regras de papel (resumo; o arquivo é a fonte):

- **Admin** = `users/{uid}/role == 'admin'`, lido pelas regras em toda
  escrita sensível. Não existe mais e-mail literal nas regras (S-01 corrigido).
- **Aluno** cria o próprio `users/{uid}` só com `role: 'aluno'` e o próprio
  e-mail; depois só atualiza `email`/`ultimoLogin` — nunca `role`/`ativo`.
- **Primeiro admin**: ninguém pode se autopromover pelo site. A promoção é
  feita no console do Firebase (ou via Admin SDK) — ver runbook.
- **Aluno lê** só os próprios dados e os conteúdos que comprou
  (`acessosUid` ou legado). **Admin lê/escreve** produtos, conteúdos,
  acessos, vendas, leads, funil e usuários. O Worker (conta de serviço)
  ignora as regras (Admin SDK) e continua escrevendo `acessos`/`vendas`/
  `logs` como antes.

### O que as regras novas fazem (e o que ainda depende de App Check)

- Fecham a escrita pública anônima irrestrita em `leads`/`funil` (P-01):
  criação só com validação estrita de campos (nome 2–80, WhatsApp só dígitos
  10–15, `tipo` em `view|checkout|quiz`, sem campos extras) e só para criar
  (`!data.exists()` — sem atualizar nem apagar). A criação anônima continua
  existindo de propósito: o funil da vitrine não exige login.
- O que **ainda depende de App Check**: limitar abuso/robôs na criação
  anônima (não há limite por IP nas regras). Ver `docs/app-check.md`.
- O bug da chave de e-mail: as regras agora encadeiam o `replace` 4 vezes
  (cobre até 4 pontos no e-mail) e o caminho canônico por uid não usa e-mail.
  Ver `docs/regras-migracao.md`.

### Nós reservados (sem dados ainda — Etapas 3–6)

`exercicios` e `metodos` (leitura pública, escrita admin),
`prescricoes` (admin; leitura por aluno a refinar na Etapa 5),
`execucoes/{uid}` e `medidas/{uid}` (só o próprio aluno escreve/lê; admin lê),
`auditoria` (só admin). Nenhum deles é usado pelo código desta etapa.

## 5. O que NÃO foi alterado

- `exercicios.js` (16 métodos, textos integrais), `previa.json` (44 programas),
  `videos.json` (106 nomes), `worker/index.js`, `firebase-config.js`,
  `img/` (incluindo `img/logo.svg` divergente — não usado, não apagado),
  `LEIA-ME.txt`, `PLANO-30-DIAS.md`, `*.ps1` (exceto `configurar.ps1`),
  `index.html` (fluxo de vitrine/quiz/leads), `produto.html` (prévia/compra),
  `cliente.html` (sessão de treino, "Feito" ainda só em `localStorage`).
- Nenhuma metodologia, prescrição ou conteúdo técnico foi criado ou alterado.
- Nenhuma chave, credencial, pagamento ou segredo foi tocado (TOKEN do
  webhook, SA_JSON, API keys). O endurecimento do webhook é só proposta
  (`docs/seguranca-webhook.md`).
- Os 10 módulos para mulheres são trabalho de outra branch
  (`feature/modulos-mulheres`); esta etapa não toca em `modulos-mulheres.json`,
  `mulheres.js` nem nas capas dos módulos. A integração acontece na Etapa 5.

## 6. Testes realizados (nesta etapa)

Ver `docs/validacao-etapa-2.md`. Resumo:

- JSON válido (`database.rules.json`, `database.rules.template.json`).
- Sintaxe JS (`node --check`) em `shared.js`, `app.js` e nos scripts inline
  extraídos das 4 páginas.
- Checagem de referências: todo `src`/`href` local das páginas existe no repo
  ou no build; `shared.js?v=11` carregado antes de `app.js` nas 4 páginas.
- Revisão de diff arquivo a arquivo contra o backup da main (`1203c78`).
- Regras: verificação estática (parênteses, identificadores permitidos,
  ausência de e-mail literal). **Não** foi executado o emulador do Firebase
  (sem acesso ao projeto Firebase nesta etapa) — teste de permissões com
  emulador é pendência do runbook (`docs/regras-migracao.md`).

## 7. Pendências e riscos

1. **Push barrado (403)** — a instalação do Muse GitHub App não tem escrita
   em Conteúdo no repositório; branch e PR dependem de destravar a permissão
   (ver `COMMITS.md` e o relatório da etapa).
2. **Publicar as regras** — as regras novas só valem depois de colar no
   console do Firebase (ou `firebase deploy --only database`) numa janela de
   manutenção (ver `docs/regras-migracao.md`). Até lá, valem as regras antigas.
3. **Primeiro admin** — promover o uid da conta administradora atual no
   console; sem isso, ninguém administra (nem o painel abre os dados).
4. **`.wrangler/` e `.zip` no histórico** — saíram da árvore, mas continuam
   nos commits antigos (incluindo o id da conta Cloudflare). Remover do
   histórico exige reescrita (`filter-repo`) com aprovação explícita.
5. **App Check** — pendente de ativação no console (ver `docs/app-check.md`).
6. **Assinatura do webhook (S-02)** — proposta documentada, não implementada.
7. **Migração da chave de acesso por uid** — a auto-cura no login cobre os
   alunos que entram; alunos que nunca mais entram seguem pela chave legada.
8. **`ytId` aceita Shorts** (Q-01) — deixado como está; a regra de vídeo
   (bloquear `/shorts/`) pertence à Etapa 4.
9. **Validação de `produtos`** — as regras novas exigem tipos (`preco` número,
   `ativo` booleano). Se algum produto antigo estiver com tipo divergente no
   banco, a próxima edição dele falha até o dado ser corrigido (ver runbook).
10. **Polling de 8 s** na área do aluno e **prévia pública completa** (S-05)
    continuam como antes; pertencem às Etapas 6 e 3/8, respectivamente.
