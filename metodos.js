/* Métodos de treino — Team Spancerski (v11)
   Biblioteca pública dos 16 métodos definidos em exercicios.js (objeto MT,
   main 1203c78). Carrega metodos.json (metadados editoriais públicos) e
   renderiza a grade + a ficha de detalhe na vitrine (index.html) e na
   Área do aluno (cliente.html).
   REGRA DE OURO: a regra integral de cada método é copiada palavra por
   palavra de MT e NUNCA é editada por aqui nem pelo admin: mudanças passam
   por metodos.json num PR versionado (ver aba Métodos no admin.html).
   Os 17 métodos restantes (de 33) serão definidos pelo Jeronimo — nenhum
   nome, regra ou conteúdo foi inventado: eles aparecem só como contador.
   Preparação para a Etapa 5: linkFichaMetodo() e anotarMetodoId() expõem o
   metodoId explícito de cada bloco (hoje detectado por regex em metId(),
   em exercicios.js, que continua valendo até a migração). */
var METODOS = [], METODOS_MAP = {};

function carregarMetodos() {
  return fetch('metodos.json?v=11').then(function (r) { return r.json(); })
    .then(function (j) {
      METODOS = (j && j.metodos) || [];
      METODOS_MAP = {};
      METODOS.forEach(function (m) { METODOS_MAP[m.id] = m; });
      renderMetodos();
      return METODOS;
    })
    .catch(function () { METODOS = []; METODOS_MAP = {}; });
}

function seloCapa(m) {
  return (m.capa && m.capa.status === 'aprovado') ? '' :
    '<span class="bg2">Capa em validação</span>';
}

function cardMetodo(m) {
  var img = (m.capa && m.capa.arquivo) ? m.capa.arquivo : 'img/capas-metodos/' + m.id + '.svg';
  return '<article class="card pc"><div class="ph"><img loading="lazy" src="' + esc(img) + '?v=11" alt=""><span class="bg1">Método</span>' + seloCapa(m) + '</div>' +
    '<div class="bd"><div class="mt"><span>' + esc(m.tipoDeEstimulo || '') + '</span><span>' + esc(m.nivel || '') + '</span></div>' +
    '<h3>' + esc(m.nome) + '</h3><p class="ds">' + esc(m.descricaoCurta || '') + '</p>' +
    '<div class="bt"><button class="b s" data-metodo="' + esc(m.id) + '">Ver ficha do método</button></div></div></article>';
}

function fichaMetodoHTML(m) {
  var img = (m.capa && m.capa.arquivo) ? m.capa.arquivo : 'img/capas-metodos/' + m.id + '.svg';
  return '<div class="r"><a class="back" href="#metodos">← Voltar aos métodos</a>' +
    '<div class="pv"><div><div class="ph"><img src="' + esc(img) + '?v=11" alt=""></div></div>' +
    '<div><span class="lab">// Método de treino</span><h2 style="font-size:clamp(26px,4vw,40px);line-height:1.1;margin:6px 0 10px">' + esc(m.nome) + '</h2>' +
    '<div class="mt2"><span>' + esc(m.tipoDeEstimulo || '') + '</span><span>' + esc(m.nivel || '') + '</span><span>' + esc((m.capa && m.capa.status) || 'a validar') + '</span></div>' +
    '<p><b>' + esc(m.descricaoCurta || '') + '</b></p><p>' + esc(m.objetivo || '') + '</p></div></div>' +
    '<h3>Como funciona</h3><p style="white-space:pre-line">' + esc(m.regra || '') + '</p>' +
    '<p class="n">Regra integral conforme o treino (exercicios.js, objeto MT). Os placeholders {r} e {v} são preenchidos com o descanso entre voltas e o número de voltas do bloco, quando o método usa voltas.</p></div>';
}

function detalheBox() {
  return document.getElementById('metodo-detalhe') || document.getElementById('metodo-detalhe-aluno');
}

function mostrarDetalheMetodo(id) {
  var m = METODOS_MAP[id];
  var box = detalheBox();
  if (!m || !box) return false;
  box.innerHTML = fichaMetodoHTML(m);
  try { history.replaceState(null, '', '#metodo-' + id); } catch (e) {}
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}

function renderMetodos() {
  var grid = document.getElementById('metodos-grid') || document.getElementById('metodos-aluno-grid');
  var tot = document.getElementById('mtt');
  if (tot) tot.textContent = 'Total: 16 de 33 métodos · 17 a definir pelo treinador';
  if (!grid) return;
  grid.innerHTML = METODOS.length ? METODOS.filter(function (m) { return m.ativo !== false; }).map(cardMetodo).join('') +
    '<p class="n" style="grid-column:1/-1">16 de 33 métodos definidos. Os 17 restantes serão definidos pelo Jeronimo — nenhum método foi inventado nesta biblioteca.</p>'
    : '<p class="n">Os métodos serão publicados em breve.</p>';
  Array.prototype.forEach.call(grid.querySelectorAll('[data-metodo]'), function (b) {
    b.onclick = function () { mostrarDetalheMetodo(b.getAttribute('data-metodo')); };
  });
  var h = (location.hash || '').replace('#metodo-', '');
  if (h && METODOS_MAP[h]) mostrarDetalheMetodo(h);
}

/* Link "Ver ficha do método" para um bloco de treino (uso em cliente.html).
   Não muda exercicios.js: usa metId() (regex) só para descobrir o id e
   apontar para a ficha pública. Devolve '' se o método não estiver carregado. */
function linkFichaMetodo(bloco) {
  if (typeof metId !== 'function') return '';
  var id = metId(bloco), m = METODOS_MAP[id];
  if (!m) return '';
  return '<p class="n">Método do bloco: <a href="index.html#metodo-' + esc(id) + '" style="color:var(--ac)">' + esc(m.nome) + '</a> <small>(id: ' + esc(id) + ')</small></p>';
}

/* Preparação para a Etapa 5 (migração de metodoId): anota o metodoId
   explícito de cada item a partir do bloco, sem tocar em exercicios.js.
   Hoje é só dado de preparação; a detecção por regex continua valendo. */
function anotarMetodoId(itens) {
  return (itens || []).map(function (i) {
    var bloco = i.bloco || 'Treino';
    var id = null;
    try { if (typeof metId === 'function') id = metId(bloco); } catch (e) { id = null; }
    return { nome: i.nome, bloco: bloco, metodoId: id };
  });
}

document.addEventListener('DOMContentLoaded', function () { carregarMetodos(); });
