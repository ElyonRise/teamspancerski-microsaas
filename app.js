/* app.js — casca (menu lateral/topo), auth e mensagens de erro.
   Etapa 2 — Fundação: os utilitários compartilhados (C, NV, MD, $, esc, R, DB,
   capa, emailKey, utm, funil, zap) e os papéis (TS.*) vivem em shared.js,
   carregado ANTES deste arquivo em todas as páginas. Nada aqui muda de
   comportamento; só o local da definição mudou. */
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
 var ADMIN=(pg=='admin.html'||pg=='admin');
 var ic={s:'<svg viewBox="0 0 24 24"><path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/></svg>',q:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 0c0 1.7-2.5 2-2.5 4M12 17h.01"/></svg>',d:'<svg viewBox="0 0 24 24"><path d="M6 7v10M3.5 9v6M18 7v10M20.5 9v6M6 12h12"/></svg>',t:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/></svg>'};
 var home=['','index.html','index','produto.html','produto'].indexOf(pg)>=0,wz='#';try{wz=zap('Oi! Quero conhecer os programas do Spancerski Team.')}catch(e){}
 function a2(h,t,on,i,tab){return '<a href="'+h+'"'+(on?' class="on"':'')+(tab?' data-tab="'+tab+'"':'')+'>'+ic[i]+'<span>'+t+'</span></a>'}
 document.body.classList.add('has-side');
 var nav,foot,lab,brand,topbtn;
 if(ADMIN){
  document.body.classList.add('adm');
  nav=a2('#','Resumo',true,'t','t1')+a2('#','Programas',false,'s','t2')+a2('#','Acessos',false,'d','t3')+a2('#','Leads',false,'q','t4')+a2('#','Integração',false,'t','t5');
  foot='<a class="b s" href="index.html" target="_blank" rel="noopener">Ver vitrine</a><a class="b" href="#" id="shout" style="margin-top:8px;display:none">Sair do painel</a>';
  lab='MODO ADMINISTRADOR';brand='admin.html';topbtn='<span class="tg v" style="margin:0">Administrador</span>';
 }else{
  nav=a2('index.html#programas','Vitrine de programas',home,'s')+a2('index.html#quiz','Quiz: programa ideal',false,'q')+a2('cliente.html','Meus treinos (aluno)',['cliente.html','cliente'].indexOf(pg)>=0,'d');
  foot='<a class="b" href="'+wz+'" target="_blank" rel="noopener">Falar no WhatsApp</a>';
  lab='ÁREA DO ALUNO';brand='index.html';topbtn='<a class="b s" href="cliente.html">Entrar / Meus treinos</a>';
 }
 document.body.insertAdjacentHTML('afterbegin','<div class="shbk" id="shbk"></div><aside class="sd" id="shsd"><a class="brand" href="'+brand+'"><img src="img/logo.png?v=11" alt="Spancerski Team"></a><div class="mn">'+lab+'</div><nav>'+nav+'</nav><div class="sf">'+foot+'</div></aside><header class="tp"><button class="mb" id="shmb" aria-label="Abrir menu"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><a class="tl" href="'+brand+'"><img src="img/logo.png?v=11" alt="Spancerski Team"></a>'+(!ADMIN&&(pg==''||pg=='index.html'||pg=='index')?'<div class="sr"><input id="shq" type="search" placeholder="Buscar programa..." aria-label="Buscar programa"></div><div class="sp"></div>':'<div class="sp"></div>')+topbtn+'</header>');
 $('shmb').onclick=function(){document.body.classList.toggle('mo')};$('shbk').onclick=function(){document.body.classList.remove('mo')};
 Array.prototype.forEach.call(document.querySelectorAll('#shsd nav a'),function(l){l.addEventListener('click',function(ev){document.body.classList.remove('mo');var t=l.getAttribute('data-tab');if(t){ev.preventDefault();var b=document.querySelector('#tabs [data-t="'+t+'"]');if(b)b.click();Array.prototype.forEach.call(document.querySelectorAll('#shsd nav a'),function(x){x.classList.toggle('on',x===l)});window.scrollTo(0,0)}})});
 /* Entrada do admin no menu, por papel (não por página).
    Antes, o menu era decidido só pelo nome da página: quem entrava por
    "Entrar / Meus treinos" com o Gmail de admin caía na Área do aluno e
    não via nenhuma entrada para o painel — era preciso digitar admin.html
    na mão. Agora, com o usuário logado, lemos users/{uid}/role (o próprio
    usuário pode ler o próprio papel, pelas regras do banco) e, se for
    'admin', injetamos "Painel do admin" no menu lateral de TODAS as
    páginas. O aluno comum não vê nada diferente. A barreira real continua
    sendo o /admin e as regras do banco: mostrar o botão não é segurança. */
 function mostrarEntradaAdmin(on){
   var ex=document.getElementById('shadmin');
   if(ADMIN){if(ex)ex.remove();return}
   if(on){
     if(ex)return;
     var nav=document.querySelector('#shsd nav');
     if(!nav)return;
     var a=document.createElement('a');
     a.id='shadmin';a.href='admin.html';
     a.innerHTML=ic.t+'<span>Painel do admin</span>';
     nav.appendChild(a);
   }else if(ex){ex.remove()}
 }
 try{
   firebase.auth().onAuthStateChanged(function(u){
     if(!u||!u.uid){mostrarEntradaAdmin(false);return}
     if(typeof TS!=='undefined'&&TS.getPapel){TS.getPapel(u.uid).then(function(p){mostrarEntradaAdmin(p==='admin')}).catch(function(){mostrarEntradaAdmin(false)})}
   });
 }catch(e){}
 if(!ADMIN)document.body.insertAdjacentHTML('beforeend','<footer class="ft"><p><b>Spancerski Team</b> · Pagamento processado pela plataforma de checkout; este site não recebe dados de cartão.</p><p>Conteúdo educativo, sem promessa de resultado individual. Consulte um profissional de saúde antes de iniciar qualquer programa de exercícios. Você pode pedir a exclusão dos seus dados pelo WhatsApp.</p></footer>');
 try{firebase.auth().getRedirectResult().catch(function(e){say('lmsg',authMsg(e),'er')})}catch(e){}
});
