var C={estetica:'Estética e transformação',emagrecimento:'Emagrecimento',casa:'Treino em casa',academia:'Academia',mulheres:'Mulheres e fases da vida',qualidade:'Qualidade de vida'};
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function R(n){return 'R$ '+Number(n||0).toFixed(2).replace('.',',')}
function DB(p){return firebase.database().ref(p)}
function capa(p){return p.img||'img/fotos/'+(C[p.categoria]?p.categoria:'qualidade')+'.jpg'}
document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName=='IMG'&&!t.dataset.pg){var pm=String(t.src).match(/img\/programas\/([\w-]+)\.jpg/);if(pm){t.dataset.pg='1';t.dataset.fb='1';t.src='img/capas/'+pm[1]+'.svg';return}}if(t&&t.tagName=='IMG'&&!t.dataset.fb&&/img\/fotos\//.test(t.src)){t.dataset.fb='1';var m=t.src.match(/fotos\/([a-z]+)\.jpg/);var k=m&&/^(estetica|emagrecimento|casa|academia|mulheres|qualidade)$/.test(m[1])?m[1]:'academia';t.src='img/capa-'+k+'.svg'}},true);
function emailKey(e){return String(e||'').trim().toLowerCase().replace(/\./g,',')}
function utm(){var q=new URLSearchParams(location.search),o={};['utm_source','utm_medium','utm_campaign','ref'].forEach(function(k){try{if(q.get(k))localStorage.setItem(k,q.get(k));if(localStorage.getItem(k))o[k]=localStorage.getItem(k)}catch(e){}});return o}
function funil(t,id){try{var o=utm();o.tipo=t;o.id=id||'';o.t=Date.now();DB('funil').push(o)}catch(e){}}
function zap(m){return 'https://wa.me/'+ZAP+'?text='+encodeURIComponent(m)}
/* ---------- mensagens de erro de login em português ---------- */
function authMsg(e){var c=(e&&e.code)||'',h=location.hostname;
 var m={'auth/unauthorized-domain':'Domínio não autorizado no Firebase. Vá em Firebase → Authentication → Configurações → Domínios autorizados → Adicionar domínio e inclua: '+h,
 'auth/operation-not-allowed':'Este método de login ainda não foi ativado. Firebase → Authentication → Método de login → ative “Google” (e “E-mail/senha” com “Link por e-mail”).',
 'auth/configuration-not-found':'O Authentication ainda não foi iniciado. Firebase → Authentication → clique em “Vamos começar”.',
 'auth/popup-closed-by-user':'A janela de login foi fechada antes de terminar. Tente novamente.',
 'auth/cancelled-popup-request':'Login cancelado. Tente novamente.',
 'auth/network-request-failed':'Falha de rede. Verifique a internet e tente novamente.',
 'auth/invalid-email':'E-mail inválido.','auth/wrong-password':'Senha incorreta.','auth/invalid-credential':'E-mail ou senha incorretos.','auth/user-not-found':'Conta não encontrada. Use “Receber link de acesso” ou crie uma conta.','auth/email-already-in-use':'Este e-mail já tem conta. Use “Entrar”, o link por e-mail ou “Esqueci a senha”.','auth/weak-password':'Senha fraca (mínimo 6 caracteres).','auth/invalid-action-code':'Link expirado ou já usado. Peça um novo link.','auth/too-many-requests':'Muitas tentativas. Aguarde alguns minutos.',
 'auth/invalid-api-key':'Chave do Firebase inválida. Rode .\\configurar.ps1 novamente e publique.','auth/api-key-not-valid':'Chave do Firebase inválida. Rode .\\configurar.ps1 novamente e publique.'};
 return (m[c]||('Erro: '+(c||(e&&e.message)||'desconhecido')))}
function say(id,txt,tipo){var el=$(id);if(!el)return;el.className='msg'+(tipo?' '+tipo:'');el.textContent=txt;el.style.display=txt?'block':'none'}
function loginGoogle(out){var A=firebase.auth(),p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
 return A.signInWithPopup(p).catch(function(e){
  if(e.code=='auth/popup-blocked'){return A.signInWithRedirect(p)}
  say(out,authMsg(e),'er')})}
function enviarLink(email,out){email=String(email||'').trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(email)){say(out,'Digite um e-mail válido.','er');return Promise.resolve()}
 try{localStorage.setItem('ts_email',email)}catch(e){}
 return firebase.auth().sendSignInLinkToEmail(email,{url:location.origin+location.pathname,handleCodeInApp:true}).then(function(){say(out,'Link enviado para '+email+'. Abra o e-mail (confira o spam) e clique no link para entrar neste mesmo aparelho.','ok')},function(e){say(out,authMsg(e),'er')})}
function completarLink(out){var A=firebase.auth();if(!A.isSignInWithEmailLink(location.href))return;
 var em='';try{em=localStorage.getItem('ts_email')||''}catch(e){}
 if(!em)em=(prompt('Para concluir, confirme o e-mail que recebeu o link:')||'').trim().toLowerCase();
 if(!em)return;
 A.signInWithEmailLink(em,location.href).then(function(){try{localStorage.removeItem('ts_email')}catch(e){}history.replaceState({},'',location.pathname+(location.search.indexOf('compra=ok')>=0?'?compra=ok':''))},function(e){say(out,authMsg(e),'er')})}
/* ---------- cabeçalho e rodapé ---------- */
document.addEventListener('DOMContentLoaded',function(){
 var pg=location.pathname.split('/').pop()||'index.html';
  var ic={s:'<svg viewBox="0 0 24 24"><path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/></svg>',q:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 0c0 1.7-2.5 2-2.5 4M12 17h.01"/></svg>',d:'<svg viewBox="0 0 24 24"><path d="M6 7v10M3.5 9v6M18 7v10M20.5 9v6M6 12h12"/></svg>',t:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>'};
 var home=['','index.html','index','produto.html','produto'].indexOf(pg)>=0,wz='#';try{wz=zap('Oi! Quero conhecer os programas do Spancerski Team.')}catch(e){}
 function a2(h,t,on,i){return '<a href="'+h+'"'+(on?' class="on"':'')+'>'+ic[i]+'<span>'+t+'</span></a>'}
 document.body.classList.add('has-side');
 document.body.insertAdjacentHTML('afterbegin','<div class="shbk" id="shbk"></div><aside class="sd" id="shsd"><a class="brand" href="index.html"><img src="img/logo.png?v=9" alt="Spancerski Team"></a><div class="mn">PLATAFORMA</div><nav>'+a2('index.html#programas','Vitrine de programas',home,'s')+a2('index.html#quiz','Quiz: programa ideal',false,'q')+a2('cliente.html','Área do aluno',['cliente.html','cliente'].indexOf(pg)>=0,'d')+a2('admin.html','Treinador',['admin.html','admin'].indexOf(pg)>=0,'t')+'</nav><div class="sf"><a class="b" href="'+wz+'" target="_blank" rel="noopener">Falar no WhatsApp</a></div></aside><header class="tp"><button class="mb" id="shmb" aria-label="Abrir menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><a class="tl" href="index.html"><img src="img/logo.png?v=9" alt="Spancerski Team"></a>'+(pg==''||pg=='index.html'||pg=='index'?'<div class="sr"><input id="shq" type="search" placeholder="Buscar programa..." aria-label="Buscar programa"></div><div class="sp"></div>':'<div class="sp"></div>')+'<a class="b s" href="cliente.html">Área do aluno</a></header>');
 $('shmb').onclick=function(){document.body.classList.toggle('mo')};$('shbk').onclick=function(){document.body.classList.remove('mo')};
 Array.prototype.forEach.call(document.querySelectorAll('#shsd nav a'),function(l){l.addEventListener('click',function(){document.body.classList.remove('mo')})});
 document.body.insertAdjacentHTML('beforeend','<footer class="ft"><p><b>Spancerski Team</b> · Pagamento processado pela plataforma de checkout; este site não recebe dados de cartão.</p><p>Conteúdo educativo, sem promessa de resultado individual. Consulte um profissional de saúde antes de iniciar qualquer programa de exercícios. Você pode pedir a exclusão dos seus dados pelo WhatsApp.</p><p><a href="admin.html">Acesso do treinador</a></p></footer>');
 try{firebase.auth().getRedirectResult().catch(function(e){say('lmsg',authMsg(e),'er')})}catch(e){}
});
