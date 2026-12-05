/* Biblioteca de exercícios — Team Spancerski (v12)
   Carrega exercicios.json (os 106 exercícios de videos.json, main 1203c78)
   e renderiza a listagem com busca e filtros + a ficha de detalhe na
   vitrine (index.html) e na Área do aluno (cliente.html).
   REGRA DE OURO: os campos grupoMuscular, padraoMovimento, equipamento,
   nivel, instrucoes e errosComuns NÃO existem no repositório: nascem como
   "não confirmado" / "a validar pelo Jeronimo" e NADA foi inventado. A
   validação desses campos e dos vídeos é manual, pelo Jeronimo, via
   exercicios.json num PR versionado (ver aba Exercícios no admin.html).
   Vídeo só é incorporado quando video.status === 'aprovado' e o youtubeId
   é válido; URLs /shorts/ são sempre rejeitadas. Enquanto pendente, a
   ficha mostra o cartão "vídeo pendente" — nunca o embed e nunca a
   miniatura de um vídeo não aprovado.
   ETAPA 8-2: a vitrine e a Área do aluno leem os overrides do banco
   (nó exercicios/, leitura pública, escrita só admin) e mesclam sobre o
   arquivo, por id — o banco vence. Sem banco (ou sem rede), o arquivo
   continua valendo sozinho. O banco nunca cria exercício novo: overrides
   de ids fora do arquivo são ignorados; o nome sempre vem do arquivo
   (videos.json). */
var EXERCICIOS = [], EXERCICIOS_MAP = {};
var EX_Q = '', EX_GRUPO = '', EX_EQUIP = '', EX_NIVEL = '', EX_VIDEO = '';
var EX_HASH_LIDO = false;
var EX_BANCO_IDS = {};

function ytIdValidoEx(s) { return /^[\w-]{11}$/.test(String(s || '')); }
/* Só aprova embed quando o vídeo foi validado manualmente (status aprovado),
   com youtubeId válido e sem /shorts/ na URL. */
function videoAprovadoEx(e) {
  var v = e && e.video;
  if (!v || v.status !== 'aprovado') return false;
  if (!ytIdValidoEx(v.youtubeId)) return false;
  if (/shorts\//i.test(String(v.url || ''))) return false;
  return true;
}
function videoThumbEx(e) {
  return (e.video && e.video.thumb) ||
    'https://i.ytimg.com/vi/' + e.video.youtubeId + '/hqdefault.jpg';
}

function carregarExercicios() {
  return fetch('exercicios.json?v=12').then(function (r) { return r.json(); })
    .then(function (j) {
      EXERCICIOS = (j && j.exercicios) || [];
      EXERCICIOS_MAP = {};
      EXERCICIOS.forEach(function (e) { EXERCICIOS_MAP[e.id] = e; });
      renderFiltrosEx('');
      renderFiltrosEx('-aluno');
      renderExercicios();
      /* Etapa 8-2: overrides do banco (t8) vencem o arquivo por id. */
      return lerExerciciosBanco().then(function () { return EXERCICIOS; });
    })
    .catch(function () { EXERCICIOS = []; EXERCICIOS_MAP = {}; });
}

/* Mescla os overrides do banco sobre a lista do arquivo, por id. O banco
   vence por campo; `video` mescla por campo; id e nome NUNCA vêm do banco
   (o nome vem de videos.json). Ids fora do arquivo são ignorados: o banco
   nunca cria exercício novo na vitrine. Devolve quantos foram mesclados. */
function mesclarExerciciosBanco(overrides) {
  var ov = overrides || {}, n = 0;
  EXERCICIOS = EXERCICIOS.map(function (e) {
    var o = ov[e.id];
    if (!o) return e;
    var m = Object.assign({}, e, o);
    m.id = e.id; m.nome = e.nome;
    m.video = Object.assign({}, e.video || {}, o.video || {});
    EX_BANCO_IDS[e.id] = true; n++;
    return m;
  });
  EXERCICIOS_MAP = {};
  EXERCICIOS.forEach(function (e) { EXERCICIOS_MAP[e.id] = e; });
  return n;
}

function bancoLeituraEx() {
  try { return typeof firebase !== 'undefined' && firebase.database && typeof DB === 'function'; }
  catch (e) { return false; }
}

/* Lê exercicios/ (leitura pública) e mescla. Falha silenciosa de propósito:
   sem banco, o arquivo continua valendo sozinho. */
function lerExerciciosBanco() {
  if (!bancoLeituraEx()) return Promise.resolve(0);
  return DB('exercicios').once('value').then(function (s) {
    var n = mesclarExerciciosBanco(s.val() || {});
    if (n) { renderFiltrosEx(''); renderFiltrosEx('-aluno'); renderExercicios(); }
    return n;
  }).catch(function () { return 0; });
}

function seloVideoEx(e) {
  if (!e.video || !e.video.youtubeId) return '<span class="bg2">Sem vídeo pesquisado</span>';
  return videoAprovadoEx(e) ? '<span class="bg1">Vídeo aprovado</span>'
    : '<span class="bg2">Vídeo pendente de validação</span>';
}

function cardExercicio(e) {
  var mods = (e.modulos || []).length ? (e.modulos || []).length + ' módulo(s) para mulheres' : '';
  return '<article class="card pc"><div class="bd"><div class="mt"><span>' + esc(e.grupoMuscular || '') + '</span><span>' + esc(e.equipamento || '') + '</span><span>' + esc(e.nivel || '') + '</span></div>' +
    '<h3>' + esc(e.nome) + '</h3><p class="ds">' + esc(mods) + '</p>' + seloVideoEx(e) +
    '<div class="bt"><button class="b s" data-exercicio="' + esc(e.id) + '">Ver ficha do exercício</button></div></div></article>';
}

function fichaExercicioHTML(e) {
  var v = e.video || {};
  var videoHtml;
  if (videoAprovadoEx(e)) {
    videoHtml = '<div class="vdo"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(v.youtubeId) + '" allowfullscreen loading="lazy"></iframe></div>' +
      '<p class="n">Vídeo aprovado por validação manual do treinador.</p>';
  } else if (v.youtubeId) {
    videoHtml = '<div class="r"><p><b>Vídeo pendente de validação.</b></p><p class="n">O vídeo de demonstração deste exercício já foi pesquisado' +
      (v.canal ? ' (' + esc(v.canal) + (v.duracao && v.duracao !== 'não confirmado' ? ' · ' + esc(v.duracao) : '') + ')' : '') +
      ', mas ainda não foi validado pelo treinador — por isso não aparece aqui. ' +
      (v.observacao ? esc(v.observacao) : '') + '</p></div>';
  } else {
    videoHtml = '<div class="r"><p><b>Sem vídeo pesquisado.</b></p><p class="n">Nenhum vídeo foi pesquisado para este exercício ainda. Nenhuma URL foi inventada.</p></div>';
  }
  var erros = (e.errosComuns || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
  var vars = (e.variacoes || []).length
    ? '<ul>' + e.variacoes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
    : '<p class="n">Variações a validar pelo Jeronimo.</p>';
  var mods = (e.modulos || []).length
    ? '<p>Usado nos módulos para mulheres: ' + e.modulos.map(function (m) { return '<a href="produto.html?id=' + esc(m) + '" style="color:var(--ac)">' + esc(m) + '</a>'; }).join(', ') + '</p>'
    : '';
  return '<div class="r"><a class="back" href="#exercicios">← Voltar à biblioteca</a>' +
    '<span class="lab">// Exercício</span><h2 style="font-size:clamp(26px,4vw,40px);line-height:1.1;margin:6px 0 10px">' + esc(e.nome) + '</h2>' +
    '<div class="mt2"><span>' + esc(e.grupoMuscular || '') + '</span><span>' + esc(e.padraoMovimento || '') + '</span><span>' + esc(e.equipamento || '') + '</span><span>' + esc(e.nivel || '') + '</span></div>' +
    '<h3>Como executar</h3><p style="white-space:pre-line">' + esc(e.instrucoes || '') + '</p>' +
    '<h3>Erros comuns</h3><ul>' + erros + '</ul>' +
    '<h3>Variações</h3>' + vars + mods + '<h3>Vídeo de demonstração</h3>' + videoHtml +
    '<p class="n">Fonte do nome: videos.json (main 1203c78). Classificação e instruções a validar pelo Jeronimo — nada foi inventado nesta ficha.</p></div>';
}

function detalheBoxEx() {
  return document.getElementById('exercicio-detalhe') || document.getElementById('exercicio-detalhe-aluno');
}

function mostrarDetalheExercicio(id) {
  var e = EXERCICIOS_MAP[id];
  var box = detalheBoxEx();
  if (!e || !box) return false;
  box.innerHTML = fichaExercicioHTML(e);
  try { history.replaceState(null, '', '#exercicio-' + id); } catch (err) {}
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}

function filtrarExercicios() {
  return EXERCICIOS.filter(function (e) {
    var q = EX_Q;
    if (q && e.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(q) < 0) return false;
    if (EX_GRUPO && (e.grupoMuscular || '') !== EX_GRUPO) return false;
    if (EX_EQUIP && (e.equipamento || '') !== EX_EQUIP) return false;
    if (EX_NIVEL && (e.nivel || '') !== EX_NIVEL) return false;
    if (EX_VIDEO === 'com') return !!(e.video && e.video.youtubeId);
    if (EX_VIDEO === 'sem') return !(e.video && e.video.youtubeId);
    if (EX_VIDEO === 'aprovado') return videoAprovadoEx(e);
    return true;
  });
}

function opcoesFiltro(campo) {
  var vistos = {};
  EXERCICIOS.forEach(function (e) { vistos[e[campo] || ''] = 1; });
  return Object.keys(vistos).sort();
}

function renderFiltrosEx(sufixo) {
  var bar = document.getElementById('exercicios-filtros' + sufixo);
  if (!bar) return;
  function sel(id, rotulo, valores, atual) {
    return '<select id="' + id + '" aria-label="' + rotulo + '" style="flex:1 1 160px;min-width:160px"><option value="">' + rotulo + ': todos</option>' +
      valores.map(function (v) { return '<option value="' + esc(v) + '"' + (atual === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') + '</select>';
  }
  bar.innerHTML = '<input id="exq' + sufixo + '" placeholder="Buscar exercício" value="' + esc(EX_Q) + '" style="flex:2 1 200px;min-width:200px">' +
    sel('exgrupo' + sufixo, 'Grupo muscular', opcoesFiltro('grupoMuscular'), EX_GRUPO) +
    sel('exequip' + sufixo, 'Equipamento', opcoesFiltro('equipamento'), EX_EQUIP) +
    sel('exnivel' + sufixo, 'Nível', opcoesFiltro('nivel'), EX_NIVEL) +
    '<select id="exvideo' + sufixo + '" aria-label="Status de vídeo" style="flex:1 1 160px;min-width:160px"><option value="">Vídeo: todos</option>' +
    '<option value="com"' + (EX_VIDEO === 'com' ? ' selected' : '') + '>Com vídeo pesquisado</option>' +
    '<option value="sem"' + (EX_VIDEO === 'sem' ? ' selected' : '') + '>Sem vídeo pesquisado</option>' +
    '<option value="aprovado"' + (EX_VIDEO === 'aprovado' ? ' selected' : '') + '>Vídeo aprovado</option></select>';
  var q = document.getElementById('exq' + sufixo);
  if (q) q.oninput = function () { EX_Q = q.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); renderExercicios(); };
  [['exgrupo', 'GRUPO'], ['exequip', 'EQUIP'], ['exnivel', 'NIVEL'], ['exvideo', 'VIDEO']].forEach(function (par) {
    var el = document.getElementById(par[0] + sufixo);
    if (!el) return;
    el.onchange = function () {
      if (par[1] === 'GRUPO') EX_GRUPO = el.value;
      if (par[1] === 'EQUIP') EX_EQUIP = el.value;
      if (par[1] === 'NIVEL') EX_NIVEL = el.value;
      if (par[1] === 'VIDEO') EX_VIDEO = el.value;
      renderExercicios();
    };
  });
}

function renderExercicios() {
  var grid = document.getElementById('exercicios-grid') || document.getElementById('exercicios-aluno-grid');
  var tot = document.getElementById('extt');
  var comVideo = EXERCICIOS.filter(function (e) { return e.video && e.video.youtubeId; }).length;
  if (tot) tot.textContent = 'Total: ' + EXERCICIOS.length + ' exercícios · ' + comVideo + ' com vídeo pesquisado (todos pendentes) · ' + (EXERCICIOS.length - comVideo) + ' sem vídeo';
  if (!grid) return;
  var L = filtrarExercicios();
  grid.innerHTML = L.length ? L.map(cardExercicio).join('') +
    '<p class="n" style="grid-column:1/-1">Grupo muscular, padrão de movimento, equipamento, nível, instruções e erros comuns ainda não foram validados pelo treinador — aparecem como "não confirmado" / "a validar pelo Jeronimo". Nenhum conteúdo técnico foi inventado nesta biblioteca.</p>'
    : '<p class="n">Nenhum exercício encontrado para esses filtros.</p>';
  Array.prototype.forEach.call(grid.querySelectorAll('[data-exercicio]'), function (b) {
    b.onclick = function () { mostrarDetalheExercicio(b.getAttribute('data-exercicio')); };
  });
  /* Deep-link #exercicio-{id}: processado só uma vez, no carregamento — sem
     ele, cada tecla na busca reabriria a ficha e rolaria a página. */
  if (!EX_HASH_LIDO) {
    EX_HASH_LIDO = true;
    var h = (location.hash || '').replace('#exercicio-', '');
    if (h && EXERCICIOS_MAP[h]) mostrarDetalheExercicio(h);
  }
}

/* Link "Ver ficha do exercício" para um exercício do treino aberto (uso em
   cliente.html). Não muda exercicios.js nem o conteúdo do treino: aponta
   para a ficha pública. Devolve '' se a biblioteca não estiver carregada. */
function linkFichaExercicio(nome) {
  var e = null, i;
  for (i = 0; i < EXERCICIOS.length; i++) {
    if (EXERCICIOS[i].nome === nome) { e = EXERCICIOS[i]; break; }
  }
  if (!e) return '';
  return '<a href="index.html#exercicio-' + esc(e.id) + '" style="color:var(--ac)">Ver ficha do exercício</a>';
}

document.addEventListener('DOMContentLoaded', function () { carregarExercicios(); });
