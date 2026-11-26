var C={estetica:'Estética e transformação',emagrecimento:'Emagrecimento',casa:'Treino em casa',academia:'Academia',mulheres:'Mulheres e fases da vida',qualidade:'Qualidade de vida'};
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function R(n){return 'R$ '+Number(n||0).toFixed(2).replace('.',',')}
function DB(p){return firebase.database().ref(p)}
function capa(p){return p.img||'img/capa-'+(C[p.categoria]?p.categoria:'qualidade')+'.svg'}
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
 function a(h,t,m){return '<a href="'+h+'"'+(m.indexOf(pg)>=0?' class="on"':'')+'>'+t+'</a>'}
 document.body.insertAdjacentHTML('afterbegin','<header class="h"><div><a class="lg" href="index.html"><img src="img/logo.png?v=3" alt="Spancerski Team"></a><nav>'+a('index.html#programas','Programas',['x'])+a('index.html#quiz','Quiz',['x'])+a('cliente.html','Área do aluno',['cliente.html','cliente'])+a('admin.html','Treinador',['admin.html','admin'])+'</nav></div></header>');
 document.body.insertAdjacentHTML('beforeend','<footer class="ft"><p><b>Spancerski Team</b> · Pagamento processado pela plataforma de checkout; este site não recebe dados de cartão.</p><p>Conteúdo educativo, sem promessa de resultado individual. Consulte um profissional de saúde antes de iniciar qualquer programa de exercícios. Você pode pedir a exclusão dos seus dados pelo WhatsApp.</p><p><a href="admin.html">Acesso do treinador</a></p></footer>');
 try{firebase.auth().getRedirectResult().catch(function(e){say('lmsg',authMsg(e),'er')})}catch(e){}
});
