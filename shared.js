/* shared.js — utilitários compartilhados do Team Spancerski (Etapa 2 — Fundação).
   Antes, estas funções viviam duplicadas em app.js, index.html, produto.html e
   cliente.html. Nenhuma delas muda de comportamento; só o local da definição.
   Carregar ANTES de app.js e dos scripts inline das páginas:
     <script src="shared.js?v=11"></script>
   Ordem de carga: firebase-app-compat, firebase-database-compat,
   firebase-auth-compat, firebase-config.js, exercicios.js (onde houver),
   shared.js, app.js. */
var C={estetica:'Estética e transformação',emagrecimento:'Emagrecimento',casa:'Treino em casa',academia:'Academia',mulheres:'Mulheres e fases da vida',qualidade:'Qualidade de vida'};
var NV={iniciante:'Iniciante',intermediario:'Intermediário',avancado:'Avançado'};
var MD={casa:'Em casa',academia:'Academia',ambos:'Casa ou academia'};
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function R(n){return 'R$ '+Number(n||0).toFixed(2).replace('.',',')}
function DB(p){return firebase.database().ref(p)}
/* Capa do programa/combo: o admin pode fixar um caminho exato em
   produtos/{id}/img (campo "img" da aba t2 do painel); sem override, usa a
   capa de foto gerada img/capas-foto/{id}.svg (uma por programa/combo,
   status pendente de validação visual — ver docs/admin-routing-capas.md);
   sem id, usa a capa da categoria. Se a foto faltar, o ouvinte de erro
   abaixo troca pela capa SVG atual (o desenho de palito), que continua
   existindo como fallback. */
function capa(p){if(p.img)return p.img;return p.id?'img/capas-foto/'+encodeURIComponent(p.id)+'.svg?v=12':('img/capa-'+(C[p.categoria]?p.categoria:'qualidade')+'.svg')}
/* Fallback de capa em 2 estágios (não apaga o placeholder):
   1º a foto gerada que faltar vira a capa SVG do mesmo id;
   2º a SVG que faltar vira a capa da categoria. */
document.addEventListener('error',function(e){var t=e.target;if(!t||t.tagName!='IMG')return;var s=t.src||'',f=t.dataset.fb||'';var m=s.match(/img\/capas-foto(-metodos|-mulheres)?\/([^\/\?]+)\.svg/);if(m&&f!=='1'&&f!=='2'){t.dataset.fb='1';t.src=(m[1]==='-metodos'?'img/capas-metodos/':'img/capas/')+decodeURIComponent(m[2])+'.svg';return}if(f!=='2'&&(/img\/capas\//.test(s)||/img\/capas-metodos\//.test(s))){t.dataset.fb='2';var k=t.getAttribute('data-cat');t.src='img/capa-'+(C[k]?k:'qualidade')+'.svg'}},true);
function emailKey(e){return String(e||'').trim().toLowerCase().replace(/\./g,',')}
function utm(){var q=new URLSearchParams(location.search),o={};['utm_source','utm_medium','utm_campaign','ref'].forEach(function(k){try{if(q.get(k))localStorage.setItem(k,q.get(k));if(localStorage.getItem(k))o[k]=localStorage.getItem(k)}catch(e){}});return o}
function funil(t,id){try{var o=utm();o.tipo=t;o.id=id||'';o.t=Date.now();DB('funil').push(o)}catch(e){}}
function zap(m){return 'https://wa.me/'+ZAP+'?text='+encodeURIComponent(m)}

/* ---------- Papéis aluno/admin (Etapa 2) ----------
   O papel vive no servidor, em users/{uid}/role ('aluno' ou 'admin'), e é lido
   pelas regras do Realtime Database (database.rules.json). Esconder botão não
   é segurança: a barreira real são as regras.
   - O primeiro admin NÃO pode se autopromover pelo site: a promoção é feita
     no console do Firebase (ver docs/regras-migracao.md).
   - Todo usuário que entra ganha o perfil 'aluno' (ensurePerfil); o papel só
     muda por escrita de um admin (ou do console).
   - Acessos: a chave canônica nova é acessosUid/{uid}. A chave legada
     acessos/{emailKey} continua sendo escrita pelo Worker e lida em dupla
     leitura durante a transição (ver docs/regras-migracao.md). */
var TS={};
TS._papelCache={};
TS.ehAdmin=function(papel){return papel==='admin'};
TS.getPapel=function(uid){
  if(!uid)return Promise.resolve(null);
  if(TS._papelCache[uid])return Promise.resolve(TS._papelCache[uid]);
  return DB('users/'+uid+'/role').once('value').then(function(s){
    var r=s.val()||null;if(r)TS._papelCache[uid]=r;return r;
  }).catch(function(){return null});
};
/* Cria o perfil 'aluno' no primeiro login (ou atualiza e-mail/último login).
   Nunca altera role nem ativo: as regras negam isso para o próprio usuário.
   Resolve com o papel ('aluno' | 'admin') ou null se a leitura/escrita falhar. */
TS.ensurePerfil=function(u){
  if(!u||!u.uid)return Promise.resolve(null);
  var ref=DB('users/'+u.uid);
  return ref.once('value').then(function(s){
    var v=s.val();
    if(!v){
      return ref.set({email:u.email||'',role:'aluno',ativo:true,criadoEm:firebase.database.ServerValue.TIMESTAMP,ultimoLogin:firebase.database.ServerValue.TIMESTAMP}).then(function(){TS._papelCache[u.uid]='aluno';return 'aluno'});
    }
    return ref.update({email:u.email||'',ultimoLogin:firebase.database.ServerValue.TIMESTAMP}).then(function(){var r=v.role||'aluno';TS._papelCache[u.uid]=r;return r});
  }).catch(function(){return null});
};
/* Migração assistida (auto-cura) da chave de acesso por e-mail para a chave
   por uid, no login do aluno. Só espelha o que a chave legada já libera: a
   regra de acessosUid nega 'true' sem o correspondente legado, e a remoção
   (null) só apaga o espelho quando o legado não libera mais. Falha silenciosa
   de propósito: sem ela, a leitura legada continua valendo. */
TS.migrarAcessosParaUid=function(u){
  if(!u||!u.uid||!u.email)return Promise.resolve();
  var K=emailKey(u.email);
  return DB('acessos/'+K).once('value').then(function(a){
    return DB('acessosUid/'+u.uid).once('value').then(function(b){
      var leg=a.val()||{},atu=b.val()||{},up={},mudou=false;
      Object.keys(leg).forEach(function(p){if(leg[p]===true&&atu[p]!==true){up[p]=true;mudou=true}});
      Object.keys(atu).forEach(function(p){if(leg[p]!==true&&atu[p]===true){up[p]=null;mudou=true}});
      if(!mudou)return;
      return DB('acessosUid/'+u.uid).update(up).catch(function(){});
    });
  }).catch(function(){});
};
/* Dupla leitura da transição: une acessos legados (por e-mail) e novos (por uid).
   Resolve com um mapa {produtoId: true} — só entradas true entram. */
TS.lerAcessosUnificados=function(u){
  if(!u||!u.uid)return Promise.resolve({});
  var K=emailKey(u.email||'');
  return Promise.all([
    DB('acessos/'+K).once('value').then(function(s){return s.val()||{}}).catch(function(){return{}}),
    DB('acessosUid/'+u.uid).once('value').then(function(s){return s.val()||{}}).catch(function(){return{}})
  ]).then(function(r){
    var ac={};
    Object.keys(r[0]).forEach(function(k){if(r[0][k]===true)ac[k]=true});
    Object.keys(r[1]).forEach(function(k){if(r[1][k]===true)ac[k]=true});
    return ac;
  });
};
