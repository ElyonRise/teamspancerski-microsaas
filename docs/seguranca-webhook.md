# Endurecimento do webhook — PROPOSTA (Etapa 2 — Fundação)

**Status: proposta documentada, NÃO implementada.** Mexe em configuração
sensível (segredos do Worker e da plataforma de pagamento); só será
implementada com aprovação explícita do proprietário (decisão nº 6 da
auditoria). O `worker/index.js` está **intacto** nesta etapa.

## Problema (S-02, crítico)

O webhook valida só `?t=TOKEN` (comparação `!==` com um segredo estático na
query string). Quem obtiver a URL do Worker concede/revoga acessos e forja
vendas. Além disso, `logs/ultimo` guarda o payload bruto (até 3000 caracteres,
com dados pessoais).

## Proposta

1. **Validar a assinatura da plataforma** em cada POST, antes de qualquer
   escrita: comparar o HMAC do corpo com a assinatura enviada no cabeçalho,
   usando um segredo por plataforma guardado como Secret do Worker
   (nunca na URL nem no repositório). Rejeitar com 403 quando ausente ou
   divergente; manter o `?t=TOKEN` só como segunda camada durante a transição
   (e removê-lo depois).
2. **Detalhe não confirmado**: os nomes exatos dos cabeçalhos de assinatura e
   o algoritmo de cada plataforma (Kiwify e Hotmart) não estão no repositório
   nem foram verificados na documentação oficial nesta etapa. Antes de
   implementar, confirmar na documentação de cada plataforma qual cabeçalho
   assina o payload e como o segredo é gerado/rotacionado — sem isso, não
   escrever código de validação.
3. **Rotação de segredo**: gerar um novo TOKEN, atualizar o webhook nas duas
   plataformas e só então invalidar o antigo. Sem janela em que o webhook
   fique fora do ar para compras aprovadas.
4. **Logs sem dados pessoais**: registrar só `status`, `produto`, `res`
   e `t` em `logs/ultimo`; nunca o payload bruto nem o e-mail completo.
   (As regras novas já restringem `logs` a leitura de admin e escrita só por
   conta de serviço.)
5. **Testes antes de ativar**: POST sem assinatura → 403; POST com assinatura
   inválida → 403; POST válido de compra aprovada → acesso liberado e venda
   registrada; POST de reembolso → acesso revogado.

## O que NÃO muda sem aprovação

- Nenhum segredo (`TOKEN`, `SA_JSON`, `FB_SECRET`, `API_KEY`) é alterado,
  rotacionado ou lido nesta etapa.
- Nenhuma linha de `worker/index.js` foi tocada.
