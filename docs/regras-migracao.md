# Migração das regras — runbook (Etapa 2 — Fundação)

## 1. Antes de tudo: backup

1. Exporte o JSON do Realtime Database (Console → Realtime Database → ⋮ →
   Exportar JSON) e guarde com data/hora. O backup local dos arquivos desta
   etapa está em `/tmp/backup-fundacao-etapa-2/` (na máquina do agente).
2. Anote as regras atuais (estão no histórico do git: `database.rules.json`
   da main `1203c78`) — é o rollback.

## 2. Publicar as regras novas

1. Faça o merge do PR para a main (só após aprovação final).
2. Copie o conteúdo de `database.rules.json` para Firebase Console →
   Realtime Database → Regras → **Publicar**. (Ou `firebase deploy --only
   database`, se o projeto tiver CLI configurada — não confirmado.)
3. **Janela de manutenção sugerida**: publicar fora do horário de pico de
   vendas e avisar no WhatsApp. A troca é imediata; sessões abertas
   continuam, mas a próxima leitura/escrita já usa as regras novas.

## 3. Promover o primeiro admin (obrigatório — sem isso, ninguém administra)

O site não permite autopromoção. Passos:

1. A conta administradora atual entra em `admin.html` com o Google. O painel
   mostra "Sem permissão" com o **uid** dela (a mensagem `nope()` exibe o
   uid) — copie esse uid.
2. Console → Realtime Database → Dados → crie/edite o nó
   `users/{uid}` com:
   ```json
   {"email": "<e-mail da conta>", "role": "admin", "ativo": true}
   ```
   (`criadoEm`/`ultimoLogin` são preenchidos pelo site no próximo login.)
3. A conta entra de novo em `admin.html`: o cabeçalho mostra
   "papel: admin" e os dados carregam.
4. Atenção: se a conta já entrou em `cliente.html` antes da promoção, o
   perfil dela foi criado como `role: "aluno"` — a promoção no console
   sobrescreve o papel; nada mais precisa ser feito.

## 4. O bug da chave de e-mail (o que muda e o que não muda)

**O bug**: o Worker grava `acessos` com `email.replace(/\./g, ',')` (todos os
pontos viram vírgula), mas a regra antiga de leitura de `conteudo` usava
`auth.token.email.replace('.', ',')` — nas regras do RTDB, `replace` troca
só a **primeira** ocorrência. E-mails com 2+ pontos (ex.:
`nome.sobrenome@gmail.com`) liberavam o acesso em `acessos` e falhavam na
leitura do conteúdo (e na leitura do próprio nó `acessos`).

**O que muda nesta etapa**:

- As regras novas encadeiam o `replace` 4 vezes, cobrindo e-mails com até 4
  pontos no caminho legado (`acessos` e `conteudo`).
- O caminho canônico novo é por uid: `acessosUid/{uid}/{produtoId}`. A
  leitura de conteúdo aceita **qualquer** dos dois (`acessosUid` OU legado).
- No login, `cliente.html` executa a auto-cura (`TS.migrarAcessosParaUid`):
  espelha para `acessosUid` tudo o que o legado já libera, e apaga do
  espelho o que o legado revogou. A regra de `acessosUid` só aceita `true`
  quando o legado também libera — ou seja, ninguém consegue se autoconceder
  acesso.

**O que NÃO muda**: o Worker continua escrevendo `acessos/{emailKey}` com
o `replace` global (não foi tocado), e a liberação manual do painel continua
escrevendo na chave por e-mail. A migração completa (Worker passar a
escrever por uid) é trabalho futuro e exige o uid do aluno no momento do
webhook — hoje o webhook só conhece o e-mail.

## 5. Matriz de permissões (resumo das regras novas)

| Recurso | Visitante | Aluno | Admin | Worker (conta de serviço) |
|---|---|---|---|---|
| `produtos` | ler | ler | ler/escrever | — (lê via REST pública) |
| `conteudo` | — | ler só o comprado/atribuído | total | — |
| `acessos` | — | ler o seu nó | total | escrever (ignora regras) |
| `acessosUid` | — | ler o seu; espelhar o legado | total | — |
| `vendas` / `logs` | — | — | ler (`logs`: só admin) | escrever (ignora regras) |
| `leads` / `funil` | criar (validado) | criar (validado) | ler | — |
| `users` | — | ler/criar o próprio (aluno) | total | — |
| `exercicios` / `metodos` | ler | ler | total | — |
| `prescricoes` | — | — (a refinar na Etapa 5) | total | — |
| `execucoes` / `medidas` | — | ler/escrever só as suas | ler | — |
| `auditoria` | — | — | total | — |

## 6. Testes de permissão (executar após publicar, com o emulador ou contas reais)

- [ ] Aluno tenta ler `conteudo` de programa não comprado → negado.
- [ ] Aluno tenta escrever em `produtos` → negado.
- [ ] Aluno tenta ler `leads` → negado.
- [ ] Aluno tenta ler `acessosUid` de outro aluno → negado.
- [ ] Aluno tenta escrever `acessosUid/{seuUid}/{produtoSemCompra} = true` → negado.
- [ ] Aluno com e-mail de 2+ pontos compra (ou recebe acesso) e abre o conteúdo → liberado.
- [ ] Visitante cria lead válido → aceito; lead sem `nome` ou com WhatsApp inválido → negado.
- [ ] Compra de teste: venda registrada, acesso liberado, e-mail recebido, revogação em reembolso.
- [ ] Admin sem papel (conta comum) abre `admin.html` → vê a mensagem com o uid e nenhum dado.

## 7. Rollback

Se algo falhar: cole as regras antigas (main `1203c78`) no console e publique.
O site antigo (main) continua compatível com as regras antigas. Os nós novos
(`users`, `acessosUid`) ficam órfãos no banco sem efeito — podem ser apagados
depois, com aprovação. O código novo da branch é compatível com as regras
antigas? **Não totalmente**: `TS.ensurePerfil` falharia (sem nó `users`
permitido) e a dupla leitura cairia para o legado — o que é seguro, mas o
login do aluno mostraria erro de perfil? Não: `ensurePerfil` tem `.catch`
que resolve `null`, e `carregar()` usa a dupla leitura com `.catch` por nó —
o legado continua respondendo. Mesmo assim, **rollback = regras antigas +
código da main**; não misturar.
