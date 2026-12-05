/* Módulos para Mulheres — Team Spancerski (v11)
   Carrega modulos-mulheres.json (metadados editoriais públicos), renderiza a
   seção da vitrine com filtros por categoria e guarda o progresso da aluna
   só neste aparelho (localStorage). Nada aqui publica um módulo: todos nascem
   com ativo=false e todos os vídeos com status pendente até validação manual.
   Vídeo só é incorporado quando video.status === 'aprovado' e o youtubeId é
   válido; URLs /shorts/ são sempre rejeitadas. */
var CATEGORIAS_MULHERES = {
 'emagrecimento-condicionamento': 'Emagrecimento e condicionamento',
 'iniciantes': 'Iniciantes',
 'mobilidade-bem-estar': 'Mobilidade e bem-estar',
 'pernas-gluteos': 'Pernas e glúteos',
 'bracos-postura': 'Braços e postura',
 'core-barriga': 'Core e barriga',
 'disposicao-energia': 'Disposição e energia',
 'baixo-impacto': 'Baixo impacto',
 'desafios': 'Desafios'
};
var MULHERES = [], MULHERES_CAT = '';
var ZAP_MULHERES = 'https://wa.me/5549991901800';

function ytIdValido(s) { return /^[\w-]{11}$/.test(String(s || '')); }
/* Só aprova embed quando o vídeo foi validado manualmente (status aprovado),
   com youtubeId válido e sem /shorts/ na URL. */
function videoAprovado(m) {
  var v = m && m.video;
  if (!v || v.status !== 'aprovado') return false;
  if (!ytIdValido(v.youtubeId)) return false;
  if (/shorts\//i.test(String(v.url || ''))) return false;
  return true;
}
function videoEmbedUrl(m) {
  return 'https://www.youtube-nocookie.com/embed/' + m.video.youtubeId;
}
function progressoKey(uid, id) { return 'ts_mulheres_' + (uid || 'anonimo') + '_' + id; }
function lerProgresso(uid, id) {
  try { return JSON.parse(localStorage.getItem(progressoKey(uid, id)) || '{}'); }
  catch (e) { return {}; }
}
function salvarProgresso(uid, id, p) {
  try { localStorage.setItem(progressoKey(uid, id), JSON.stringify(p)); } catch (e) {}
}
function marcarExercicioMulheres(uid, id, indice, feito) {
  var p = lerProgresso(uid, id);
  p.exercicios = p.exercicios || {};
  p.exercicios[indice] = !!feito;
  if (!p.iniciadoEm) p.iniciadoEm = Date.now();
  salvarProgresso(uid, id, p);
  return p;
}
function marcarDiaMulheres(uid, id, dia, feito) {
  var p = lerProgresso(uid, id);
  p.dias = p.dias || {};
  p.dias[dia] = !!feito;
  if (!p.iniciadoEm) p.iniciadoEm = Date.now();
  salvarProgresso(uid, id, p);
  return p;
}
function uidAtual() {
  try {
    if (typeof firebase !== 'undefined' && firebase.auth().currentUser) return firebase.auth().currentUser.uid;
  } catch (e) {}
  return 'anonimo';
}

function carregarModulos() {
  return fetch('modulos-mulheres.json?v=11').then(function (r) { return r.json(); })
    .then(function (j) {
      MULHERES = (j && j.modulos) || [];
      renderMulheres();
      if (typeof renderMulheresAluno === 'function') renderMulheresAluno();
      return MULHERES;
    })
    .catch(function () { MULHERES = []; });
}

function cardMulheres(m) {
  var u = 'produto.html?id=' + encodeURIComponent(m.id);
  var cats = (m.categoriasMulheres || []).map(function (c) { return esc(CATEGORIAS_MULHERES[c] || c); }).join(', ');
  var selo = m.ativo ? '' : '<span class="bg2">Em breve — aguardando liberação</span>';
  var pend = m.video && m.video.status !== 'aprovado'
    ? '<p class="n">Vídeo de demonstração em análise — aguardando validação.</p>' : '';
  return '<article class="card pc"><div class="ph"><img loading="lazy" src="' + esc(m.capa.arquivo) + '?v=11" alt=""><span class="bg1">' + esc(cats) + '</span>' + selo + '</div>' +
    '<div class="bd"><div class="mt"><span>' + esc(m.nivel || '') + '</span><span>Em casa</span><span>' + esc(m.duracao || '') + '</span></div>' +
    '<h3>' + esc(m.titulo) + '</h3><p class="ds">' + esc(m.subtitulo || '') + '</p>' + pend +
    '<div class="bt"><a class="b s" href="' + u + '">Ver detalhes</a>' +
    '<a class="b" target="_blank" rel="noopener" href="' + ZAP_MULHERES + '?text=' + encodeURIComponent('Oi! Quero saber mais sobre o módulo "' + m.titulo + '".') + '">Falar no WhatsApp</a></div></div></article>';
}

function renderMulheres() {
  var grid = document.getElementById('mulheres-grid');
  var filtros = document.getElementById('mulheres-filtros');
  if (!grid) return;
  var L = MULHERES.filter(function (m) { return !MULHERES_CAT || (m.categoriasMulheres || []).indexOf(MULHERES_CAT) >= 0; });
  if (filtros) {
    var cats = Object.keys(CATEGORIAS_MULHERES).filter(function (k) {
      return MULHERES.some(function (m) { return (m.categoriasMulheres || []).indexOf(k) >= 0; });
    });
    filtros.innerHTML = '<button class="' + (MULHERES_CAT ? '' : 'on') + '" data-c="">Todos<i>' + MULHERES.length + '</i></button>' +
      cats.map(function (k) {
        var n = MULHERES.filter(function (m) { return (m.categoriasMulheres || []).indexOf(k) >= 0; }).length;
        return '<button class="' + (MULHERES_CAT === k ? 'on' : '') + '" data-c="' + k + '">' + CATEGORIAS_MULHERES[k] + '<i>' + n + '</i></button>';
      }).join('');
    Array.prototype.forEach.call(filtros.children, function (b) {
      b.onclick = function () { MULHERES_CAT = b.getAttribute('data-c'); renderMulheres(); };
    });
  }
  grid.innerHTML = L.length ? L.map(cardMulheres).join('') :
    '<p class="n">Os módulos para mulheres serão publicados em breve. Fale comigo no WhatsApp para saber mais.</p>';
}

document.addEventListener('DOMContentLoaded', function () { carregarModulos(); });
