// Webhook de pagamento (Kiwify/Hotmart) -> libera ou revoga acesso no Firebase.
// Variaveis do Worker: FB_URL, FB_SECRET, TOKEN
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method !== 'POST' || u.searchParams.get('t') !== env.TOKEN) return new Response('no', { status: 403 });
    const b = await req.json(), raw = JSON.stringify(b);
    const email = String((b.Customer && b.Customer.email) || (b.data && b.data.buyer && b.data.buyer.email) || (b.customer && b.customer.email) || '').toLowerCase();
    const st = String(b.order_status || b.event || b.webhook_event_type || '');
    const oid = String(b.order_id || (b.data && b.data.purchase && b.data.purchase.transaction) || email).replace(/[.#$\[\]\/]/g, '_');
    if (!email) return new Response('sem email');
    const no = /refund|chargeback|cancel|reembols|expired/i.test(st);
    const ok = !no && /paid|approved|aprovad|complete/i.test(st);
    if (!ok && !no) return new Response('ignorado');
    const prods = (await (await fetch(env.FB_URL + '/produtos.json')).json()) || {};
    const K = email.replace(/\./g, ',');
    const put = (path, v) => fetch(env.FB_URL + '/' + path + '.json?auth=' + env.FB_SECRET, { method: 'PUT', body: JSON.stringify(v) });
    for (const id in prods) {
      const g = prods[id].gatilho;
      if (!g || !raw.includes(g)) continue;
      await put('acessos/' + K + '/' + id, ok);
      await put('vendas/' + oid + '_' + id + '_' + (ok ? 'ok' : 'no'), { email, produto: id, preco: prods[id].preco || 0, status: ok ? 'ok' : 'no', t: Date.now() });
    }
    return new Response('ok');
  }
}
