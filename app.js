var C={estetica:'Estética e transformação',emagrecimento:'Emagrecimento',casa:'Treino em casa',academia:'Academia',mulheres:'Mulheres e fases da vida',qualidade:'Qualidade de vida'};
function $(i){return document.getElementById(i)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function R(n){return 'R$ '+Number(n||0).toFixed(2).replace('.',',')}
function DB(p){return firebase.database().ref(p)}
function capa(p){return p.img||'img/capa-'+(C[p.categoria]?p.categoria:'qualidade')+'.svg'}
function utm(){var q=new URLSearchParams(location.search),o={};['utm_source','utm_medium','utm_campaign','ref'].forEach(function(k){try{if(q.get(k))localStorage.setItem(k,q.get(k));if(localStorage.getItem(k))o[k]=localStorage.getItem(k)}catch(e){}});return o}
function funil(t,id){var o=utm();o.tipo=t;o.id=id||'';o.t=Date.now();DB('funil').push(o)}
function login(){return firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider())}
document.addEventListener('DOMContentLoaded',function(){var f=document.createElement('footer');f.className='ft';f.innerHTML='<a href="admin.html">Acesso do treinador</a> &nbsp;·&nbsp; © Team Spancerski';document.body.appendChild(f)});
function zap(m){return 'https://wa.me/'+ZAP+'?text='+encodeURIComponent(m)}
