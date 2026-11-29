// Webhook de pagamento (Kiwify/Hotmart) -> libera ou revoga acesso no Firebase.
// Variáveis do Worker (todas como Secret/Variable):
//   FB_URL  = endereço do Realtime Database, sem barra no final
//   TOKEN   = senha longa inventada por você (vai no final da URL do webhook: ?t=TOKEN)
//   SA_JSON = conteúdo inteiro do JSON da conta de serviço (recomendado)   OU
//   FB_SECRET = segredo antigo do banco (só se a sua conta ainda mostrar essa opção)
//   API_KEY  = (opcional) apiKey do firebase-config.js  } juntos, enviam o e-mail de acesso ao aluno
//   SITE_URL = (opcional) endereço do site, ex.: https://teamspancerski-microsaas.pages.dev  } após a compra aprovada

function b64u(buf) {
  let s = ''; const a = new Uint8Array(buf);
  for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const enc = (o) => b64u(new TextEncoder().encode(JSON.stringify(o)));

async function authQuery(env) {
  if (env.SA_JSON) {
    const sa = JSON.parse(env.SA_JSON), now = Math.floor(Date.now() / 1000);
    const head = enc({ alg: 'RS256', typ: 'JWT' });
    const claim = enc({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
    const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s/g, '');
    const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + claim));
    const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + head + '.' + claim + '.' + b64u(sig) });
    const j = await r.json();
    if (!j.access_token) throw new Error('token: ' + JSON.stringify(j));
    return 'access_token=' + j.access_token;
  }
  if (env.FB_SECRET) return 'auth=' + env.FB_SECRET;
  throw new Error('Configure SA_JSON ou FB_SECRET');
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.searchParams.get('t') !== env.TOKEN) return new Response('no', { status: 403 });
    if (req.method === 'GET') return new Response('webhook ativo');
    if (req.method !== 'POST') return new Response('no', { status: 405 });
    let b; try { b = await req.json(); } catch (e) { return new Response('json invalido', { status: 400 }); }
    const raw = JSON.stringify(b);
    const d = b.data || {};
    const email = String((b.Customer && b.Customer.email) || (d.buyer && d.buyer.email) || (b.customer && b.customer.email) || b.email || '').trim().toLowerCase();
    const st = [b.order_status, b.event, b.webhook_event_type, d.purchase && d.purchase.status].filter(Boolean).join(' ');
    const oid = String(b.order_id || (d.purchase && d.purchase.transaction) || email).replace(/[.#$\[\]\/]/g, '_');
    const no = /refund|chargeback|cancel|reembols|expired|dispute/i.test(st);
    const ok = !no && /paid|approved|aprovad|complete/i.test(st);
    const q = await authQuery(env);
    const put = async (path, v) => {
      const r = await fetch(env.FB_URL + '/' + path + '.json?' + q, { method: 'PUT', body: JSON.stringify(v) });
      if (!r.ok) throw new Error('firebase ' + r.status + ' ' + (await r.text()));
    };
    const log = (o) => put('logs/ultimo', Object.assign({ t: Date.now(), status: st, email }, o)).catch(() => {});
    if (!email) { await log({ res: 'sem email', raw: raw.slice(0, 3000) }); return new Response('sem email'); }
    if (!ok && !no) { await log({ res: 'ignorado', raw: raw.slice(0, 3000) }); return new Response('ignorado'); }
    const prods = (await (await fetch(env.FB_URL + '/produtos.json')).json()) || {};
    // produtos cujo gatilho aparece no aviso; se um gatilho contém outro (ex.: "Treino ABCDE" e "Treino ABC"), vale o mais específico
    const hit = Object.keys(prods).filter((id) => prods[id].gatilho && raw.includes(prods[id].gatilho));
    const win = hit.filter((id) => !hit.some((o) => o !== id && prods[o].gatilho.length > prods[id].gatilho.length && prods[o].gatilho.includes(prods[id].gatilho)));
    const K = email.replace(/\./g, ',').replace(/[#$\[\]\/]/g, '_');
    for (const id of win) {
      const ids = [id].concat(String(prods[id].inclui || '').split(',').map((s) => s.trim()).filter(Boolean));
      for (const x of ids) await put('acessos/' + K + '/' + x, ok);
      await put('vendas/' + oid + '_' + id + '_' + (ok ? 'ok' : 'no'), { email, produto: id, preco: prods[id].preco || 0, status: ok ? 'ok' : 'no', t: Date.now() });
    }
    if (ok && win.length && env.API_KEY && env.SITE_URL) {
      try {
        const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=' + env.API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ requestType: 'EMAIL_SIGNIN', email, continueUrl: env.SITE_URL.replace(/\/$/, '') + '/cliente.html', canHandleCodeInApp: true }) });
        if (!r.ok) await log({ res: 'liberado, mas e-mail falhou: ' + (await r.text()).slice(0, 300) });
      } catch (e) {}
    }
    await log({ res: win.length ? 'liberado: ' + win.join(',') : 'NENHUM GATILHO BATEU', raw: raw.slice(0, 3000) });
    return new Response(win.length ? 'ok' : 'nenhum produto com esse gatilho');
  }
};
