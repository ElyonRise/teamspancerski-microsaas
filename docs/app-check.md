# App Check (Etapa 2 — Fundação)

## Situação

- **Não implementado nesta etapa.** Não há código de App Check no site e a
  execução (enforcement) para o Realtime Database não é feita no arquivo
  `database.rules.json` — ela é uma configuração do projeto Firebase.
- O `firebase-config.js` não foi alterado: o App Check exige uma chave de
  site reCAPTCHA (Enterprise ou v3), que **não existe** no repositório e não
  foi inventada aqui.

## O que as regras novas já fazem sem App Check

`leads` e `funil` aceitam criação anônima (o funil da vitrine não exige
login), mas agora só com validação estrita: campos obrigatórios, tipos,
tamanhos máximos, valores permitidos (`tipo` em `view|checkout|quiz`),
rejeição de campos extras (`$other: {".validate": false}`) e só-criação
(`!data.exists()` — sem atualizar nem apagar). Isso impede lixo estruturado
e sobrescrita, mas **não** impede volume (spam/robôs).

## O que ainda depende do App Check

- Limitar a criação anônima a clientes legítimos do site (token de App Check
  anexado às requisições do SDK).
- Reduzir custo/lixo no plano Spark por escrita automatizada em `leads`/`funil`.

## Passo a passo (console do Firebase, precisa do proprietário)

1. Firebase Console → Build → **App Check** → registrar o app web com
   **reCAPTCHA Enterprise** (ou v3) e copiar a chave de site.
2. No código (etapa futura, com aprovação): registrar o provider no
   `firebase-config.js` (ex.: `firebase.appCheck().activate(new
   firebase.appCheck.ReCaptchaEnterpriseProvider(chave))`) e carregar o SDK
   `firebase-app-check-compat.js` antes dele.
3. Firebase Console → App Check → Realtime Database → **Enforce** (aplicar).
4. Testar: vitrine/quiz/lead continuam funcionando no navegador normal;
   requisição sem token passa a ser negada.
5. Monitorar por alguns dias antes de considerar o assunto fechado: o
   enforcement nega também clientes antigos em cache e ferramentas sem token.

## Risco se não for feito

A criação anônima validada continua aberta a volume. O dano é limitado a
lixo em `leads`/`funil` (sem acesso a dados de alunos), mas pode gerar custo
de escrita/leitura no Spark. Por isso o item segue como pendência do PR.
