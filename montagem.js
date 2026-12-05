/* Montagem de treinos — Team Spancerski (v11)
   Editor estruturado de treinos (Etapa 5):
     Programa -> semanas -> sessões (A/B/C) -> blocos (metodoId explícito,
     um dos 16) -> itens de exercício (exercicioId da biblioteca da Etapa 4).
   - metodoId é CAMPO EXPLÍCITO. A detecção por regex (metId(), de
     exercicios.js) continua existindo, mas só como SUGESTÃO na migração e
     no editor (sugerirMetodoId): o valor gravado é o escolhido pelo
     treinador, nunca a regex sozinha.
   - Campos novos do item (cargaAlvo, tempoSobTensao, cadencia, rirRpe)
     nascem VAZIOS — nunca preenchidos por inferência.
   - Versionamento: cada salvamento gera uma versão; a atribuição aponta
     para UMA versão; o aluno vê a versão atribuída.
   - Atribuição: individual ou em lote. Nesta fase a atribuição é um
     RASCUNHO LOCAL (localStorage) + trecho JSON versionado para o PR — a
     escrita de prescricoes/ no Realtime Database é a migração da Etapa 6
     (database.rules.json NÃO muda aqui). Nada neste arquivo escreve no
     banco: não há nenhuma chamada a firebase.database().
   - Execução (aluno): feito, carga usada, RPE e observação por
     série/exercício, guardados SÓ neste aparelho (localStorage, mesmo
     padrão da Etapa 2). A PRESCRIÇÃO É SOMENTE LEITURA para o aluno: o
     aluno nunca edita a prescrição — registrarExecucao() só escreve nas
     chaves ts_execucao_* e nunca toca no treino.
   - Os 10 módulos para mulheres entram como programas-modelo v1 em
     treinos.json (origem 'modulos-mulheres'), com exercícios, métodos e
     vídeos pendentes herdados de modulos-mulheres.json. */
var TREINOS = [], TREINOS_MAP = {};
var METODO_IDS_16 = ['aquecimento', 'alongamento', 'fluxo', 'cardio', 'circuito',
  'intervalado', 'amrap', 'emom', 'triset', 'biset', 'piramide', 'isometria',
  'tempo', 'pico', 'unilateral', 'series'];

function carregarTreinos() {
  return fetch('treinos.json?v=11').then(function (r) { return r.json(); })
    .then(function (j) {
      TREINOS = (j && j.treinos) || [];
      TREINOS_MAP = {};
      TREINOS.forEach(function (t) { TREINOS_MAP[t.id] = t; });
      if (typeof renderListaTreinosAdmin === 'function') renderListaTreinosAdmin();
      if (typeof renderTreinosAluno === 'function') renderTreinosAluno();
      return TREINOS;
    })
    .catch(function () { TREINOS = []; TREINOS_MAP = {}; });
}

function metodoValido(id) { return METODO_IDS_16.indexOf(id) >= 0; }

/* Sugestão de metodoId a partir do título do bloco — SÓ sugestão. Usa a
   regex atual (metId(), exercicios.js) quando disponível; sem ela, devolve
   'series' (o padrão da própria regex) e registra a fonte. O editor grava
   o valor escolhido pelo treinador, nunca esta sugestão sozinha. */
function sugerirMetodoId(tituloBloco) {
  var id = 'series', fonte = 'padrão (metId indisponível nesta página)';
  try {
    if (typeof metId === 'function') { id = metId(tituloBloco); fonte = 'regex metId() de exercicios.js — sugestão'; }
  } catch (e) { id = 'series'; }
  if (!metodoValido(id)) id = 'series';
  return { id: id, fonte: fonte };
}

/* ---------- fábricas (campos novos nascem vazios) ---------- */
function novoItem(exercicioId) {
  return { exercicioId: exercicioId || null, nome: '', series: '', reps: '',
    descanso: '', cargaAlvo: '', tempoSobTensao: '', cadencia: '', rirRpe: '',
    observacao: '' };
}
function novoBloco(titulo, metodoId) {
  var s = sugerirMetodoId(titulo || '');
  return { titulo: titulo || '', metodoId: metodoValido(metodoId) ? metodoId : s.id,
    metodoSugeridoPor: s.fonte, tempoEstimadoMin: null, itens: [novoItem(null)] };
}
function novaSessao(id, titulo) {
  return { id: id || 'unica', titulo: titulo || 'Sessão única',
    derivacao: 'criada no editor', blocos: [novoBloco('', null)] };
}
function novaSemana(numero) {
  return { numero: numero || 1, titulo: 'Semana base',
    observacao: 'Divisão semanal a validar pelo Jeronimo.',
    sessoes: [novaSessao('unica', 'Sessão única')] };
}
function novoTreino(id, titulo) {
  return { id: id || '', origem: 'editor', titulo: titulo || '',
    modelo: false, versao: 1, status: 'rascunho',
    semanas: [novaSemana(1)], totalBlocos: 1, totalItens: 1,
    tempoTotalEstimadoMin: null, prescricao: [], historicoVersoes: [] };
}

/* ---------- validação estrutural (não valida prescrição) ---------- */
function validarTreino(t) {
  var erros = [];
  if (!t || typeof t !== 'object') return { ok: false, erros: ['treino vazio'] };
  if (!t.id || !/^[a-z0-9-]+$/.test(t.id)) erros.push('id inválido (letras minúsculas, números e hífen)');
  if (!t.semanas || !t.semanas.length) erros.push('treino sem semanas');
  (t.semanas || []).forEach(function (sem, si) {
    if (!sem.sessoes || !sem.sessoes.length) erros.push('semana ' + (si + 1) + ' sem sessões');
    (sem.sessoes || []).forEach(function (ses, ji) {
      if (!ses.blocos || !ses.blocos.length) erros.push('sessão ' + (ses.id || (ji + 1)) + ' sem blocos');
      (ses.blocos || []).forEach(function (b, bi) {
        if (!b.titulo) erros.push('bloco ' + (bi + 1) + ' da sessão ' + (ses.id || (ji + 1)) + ' sem título');
        if (!metodoValido(b.metodoId)) erros.push('bloco "' + (b.titulo || '?') + '" com metodoId inválido: ' + b.metodoId);
        if (!b.itens || !b.itens.length) erros.push('bloco "' + (b.titulo || '?') + '" sem itens');
        (b.itens || []).forEach(function (it, ii) {
          if (it.exercicioId && typeof EXERCICIOS_MAP !== 'undefined' && EXERCICIOS_MAP &&
              Object.keys(EXERCICIOS_MAP).length && !EXERCICIOS_MAP[it.exercicioId])
            erros.push('item ' + (ii + 1) + ' do bloco "' + (b.titulo || '?') + '" com exercicioId fora da biblioteca: ' + it.exercicioId);
        });
      });
    });
  });
  if (!(t.versao >= 1)) erros.push('versão inválida');
  return { ok: !erros.length, erros: erros };
}

function contarTreino(t) {
  var b = 0, it = 0;
  (t.semanas || []).forEach(function (sem) {
    (sem.sessoes || []).forEach(function (ses) {
      (ses.blocos || []).forEach(function (bl) { b++; it += (bl.itens || []).length; });
    });
  });
  return { blocos: b, itens: it };
}

/* ---------- duplicar / versionar ---------- */
function duplicarTreino(t) {
  var c = JSON.parse(JSON.stringify(t));
  c.id = (t.id || 'treino') + '-copia';
  c.origem = 'copia-de:' + t.id;
  c.modelo = false;
  c.versao = 1;
  c.status = 'rascunho';
  c.historicoVersoes = [];
  return c;
}
/* Cada salvamento gera uma versão: incrementa e registra o instantâneo
   anterior no histórico. A atribuição aponta para UMA versão. */
function novaVersao(t, autor) {
  var v = validarTreino(t);
  if (!v.ok) return { ok: false, erros: v.erros };
  var anterior = JSON.parse(JSON.stringify(t));
  delete anterior.historicoVersoes;
  t.historicoVersoes = t.historicoVersoes || [];
  t.historicoVersoes.push({ versao: t.versao, em: new Date().toISOString(),
    por: autor || '', resumo: 'versão ' + t.versao + ' arquivada ao salvar a versão ' + (t.versao + 1),
    treino: anterior });
  t.versao = (t.versao || 1) + 1;
  var c = contarTreino(t);
  t.totalBlocos = c.blocos; t.totalItens = c.itens;
  return { ok: true, versao: t.versao };
}

/* ---------- atribuição (rascunho local + trecho versionado) ----------
   Nesta fase NÃO escreve no Realtime Database (Etapa 6). Gera as
   prescrições como objetos + trecho JSON para o PR, e guarda um rascunho
   local no aparelho do admin. A prescrição aponta para treinoId+versão. */
function atribuirTreino(treinoId, versao, alunoUids, atribuidoPor) {
  var t = TREINOS_MAP[treinoId];
  if (!t) return { ok: false, erros: ['treino não encontrado: ' + treinoId] };
  if (t.versao !== versao) return { ok: false, erros: ['versão ' + versao + ' não é a atual do treino (atual: ' + t.versao + ')'] };
  var uids = (alunoUids || []).map(function (u) { return String(u || '').trim(); }).filter(Boolean);
  if (!uids.length) return { ok: false, erros: ['informe ao menos um aluno (uid ou e-mail)'] };
  var agora = new Date().toISOString();
  var prescricoes = uids.map(function (uid) {
    return { id: 'presc-' + treinoId + '-v' + versao + '-' + uid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12),
      treinoId: treinoId, versao: versao, alunoUid: uid,
      atribuidoPor: atribuidoPor || '', atribuidoEm: agora, status: 'ativa' };
  });
  try {
    var rasc = JSON.parse(localStorage.getItem('ts_atribuicoes_rascunho') || '[]');
    prescricoes.forEach(function (p) {
      var i = -1;
      for (var k = 0; k < rasc.length; k++) if (rasc[k].id === p.id) i = k;
      if (i >= 0) rasc[i] = p; else rasc.push(p);
    });
    localStorage.setItem('ts_atribuicoes_rascunho', JSON.stringify(rasc));
  } catch (e) {}
  return { ok: true, prescricoes: prescricoes };
}
function gerarTrechoTreino(t) {
  var v = validarTreino(t);
  if (!v.ok) return { ok: false, erros: v.erros };
  return { ok: true, trecho: JSON.stringify(t, null, 1) };
}
/* O aluno importa a atribuição no próprio aparelho (rascunho local até a
   migração para o servidor na Etapa 6): cola o trecho gerado pelo admin. */
function importarAtribuicaoAluno(trechoJson, uid) {
  var p;
  try { p = JSON.parse(trechoJson); } catch (e) { return { ok: false, erros: ['trecho inválido: ' + e.message] }; }
  var lista = Array.isArray(p) ? p : [p];
  if (!lista.length || !lista[0].treinoId || !lista[0].alunoUid) return { ok: false, erros: ['trecho não é uma atribuição (falta treinoId/alunoUid)'] };
  try {
    var chave = 'ts_atribuicoes_' + uid;
    var atual = JSON.parse(localStorage.getItem(chave) || '[]');
    lista.forEach(function (x) {
      var i = -1;
      for (var k = 0; k < atual.length; k++) if (atual[k].id === x.id) i = k;
      if (i >= 0) atual[i] = x; else atual.push(x);
    });
    localStorage.setItem(chave, JSON.stringify(atual));
  } catch (e) { return { ok: false, erros: ['não foi possível salvar neste aparelho'] }; }
  return { ok: true, total: lista.length };
}
function lerAtribuicoesAluno(uid) {
  try { return JSON.parse(localStorage.getItem('ts_atribuicoes_' + uid) || '[]'); }
  catch (e) { return []; }
}

/* ---------- execução do aluno (somente leitura da prescrição) ----------
   A execução vive em localStorage (mesmo padrão da Etapa 2), na chave
   ts_execucao_{uid}_{prescricaoId}. A prescrição (treino) NUNCA é escrita
   por aqui: estas funções só leem o treino e só escrevem a execução. */
function chaveExecucao(uid, prescricaoId) { return 'ts_execucao_' + uid + '_' + prescricaoId; }
function lerExecucao(uid, prescricaoId) {
  try { return JSON.parse(localStorage.getItem(chaveExecucao(uid, prescricaoId)) || '{}'); }
  catch (e) { return {}; }
}
function registrarExecucao(uid, prescricaoId, refItem, registro) {
  var ex = lerExecucao(uid, prescricaoId);
  ex[refItem] = { feito: !!registro.feito, cargaUsada: registro.cargaUsada || '',
    rpe: registro.rpe || '', observacao: registro.observacao || '',
    series: registro.series || {}, atualizadoEm: new Date().toISOString() };
  try { localStorage.setItem(chaveExecucao(uid, prescricaoId), JSON.stringify(ex)); }
  catch (e) { return { ok: false, erros: ['não foi possível salvar neste aparelho'] }; }
  return { ok: true };
}
function uidAtualMontagem() {
  try {
    if (typeof firebase !== 'undefined' && firebase.auth().currentUser) return firebase.auth().currentUser.uid;
  } catch (e) {}
  return 'anonimo';
}

/* ---------- renderização do treino atribuído (aluno, só leitura) ---------- */
function refItem(semana, sessao, bloco, item) { return semana + '|' + sessao + '|' + bloco + '|' + item; }
function treinoAtribuidoHTML(presc, treino, execucao) {
  var h = '<div class="r"><a class="back" href="#" data-voltar-treinos>← Voltar aos meus treinos</a>' +
    '<span class="lab">// Treino atribuído — versão ' + esc(String(presc.versao)) + '</span>' +
    '<h2 style="font-size:clamp(26px,4vw,38px);line-height:1.1;margin:6px 0 10px">' + esc(treino.titulo && treino.titulo !== 'a validar pelo Jeronimo' ? treino.titulo : treino.id) + '</h2>' +
    '<p class="n">Atribuído em ' + esc((presc.atribuidoEm || '').slice(0, 10)) + (presc.atribuidoPor ? ' por ' + esc(presc.atribuidoPor) : '') +
    ' · versão ' + esc(String(presc.versao)) + ' · prescrição somente leitura — o registro abaixo não altera o treino.</p>';
  (treino.prescricao || []).forEach(function (x) {
    h += '<p><b>' + esc(x[0]) + ':</b> ' + esc(x[1]) + '</p>';
  });
  var total = 0, feitos = 0;
  (treino.semanas || []).forEach(function (sem) {
    h += '<h3>Semana ' + esc(String(sem.numero)) + ' — ' + esc(sem.titulo || '') + '</h3>';
    if (sem.observacao) h += '<p class="n">' + esc(sem.observacao) + '</p>';
    (sem.sessoes || []).forEach(function (ses) {
      h += '<h3 style="margin-top:14px">Sessão ' + esc(ses.id) + ' — ' + esc(ses.titulo || '') + '</h3>';
      (ses.blocos || []).forEach(function (bl, bi) {
        h += '<div class="bl">' + esc(bl.titulo) + '</div>';
        var m = (typeof METODOS_MAP !== 'undefined' && METODOS_MAP[bl.metodoId]) ? METODOS_MAP[bl.metodoId] : null;
        h += '<p class="n">Método: ' + esc(m ? m.nome : bl.metodoId) + (bl.tempoEstimadoMin ? ' · cerca de ' + esc(String(bl.tempoEstimadoMin)) + ' min' : '') + '</p>';
        (bl.itens || []).forEach(function (it, ii) {
          total++;
          var ref = refItem(sem.numero, ses.id, bi, ii);
          var reg = execucao[ref] || {};
          if (reg.feito) feitos++;
          var nome = it.nome || (it.exercicioId && typeof EXERCICIOS_MAP !== 'undefined' && EXERCICIOS_MAP[it.exercicioId] ? EXERCICIOS_MAP[it.exercicioId].nome : '');
          var nSeries = parseInt(it.series, 10);
          h += '<div class="xr' + (reg.feito ? ' done' : '') + '"><div class="no">' + (ii + 1 < 10 ? '0' : '') + (ii + 1) + '</div><div class="tx">' +
            '<h4>' + esc(nome || 'Exercício a validar pelo Jeronimo') + '</h4>' +
            '<div><span class="chp g">' + esc(String(it.series || '')) + (String(it.series) === '1' ? ' série' : ' séries') + '</span>' +
            '<span class="chp g">' + esc(String(it.reps || '')) + '</span>' +
            (it.descanso && it.descanso !== '0s' ? '<span class="chp v">descanso ' + esc(it.descanso) + '</span>' : '') +
            (it.cargaAlvo ? '<span class="chp v">carga-alvo ' + esc(it.cargaAlvo) + '</span>' : '') +
            (it.tempoSobTensao ? '<span class="chp v">TUT ' + esc(it.tempoSobTensao) + '</span>' : '') +
            (it.cadencia ? '<span class="chp v">cadência ' + esc(it.cadencia) + '</span>' : '') +
            (it.rirRpe ? '<span class="chp v">RIR/RPE ' + esc(it.rirRpe) + '</span>' : '') + '</div>' +
            (it.observacao ? '<p class="dica">' + esc(it.observacao) + '</p>' : '') +
            (it.exercicioId && typeof linkFichaExercicio === 'function' ? '<p class="n">' + linkFichaExercicio(nome) + '</p>' : '') +
            '<div class="exec" data-ref="' + esc(ref) + '">' +
            '<label class="dn"><input type="checkbox" data-exec="feito"' + (reg.feito ? ' checked' : '') + '><span>Feito</span></label> ' +
            '<input data-exec="carga" placeholder="Carga usada" value="' + esc(reg.cargaUsada || '') + '" style="max-width:130px"> ' +
            '<input data-exec="rpe" placeholder="RPE (0–10)" value="' + esc(reg.rpe || '') + '" style="max-width:90px"> ' +
            '<input data-exec="obs" placeholder="Observação" value="' + esc(reg.observacao || '') + '" style="max-width:220px"> ' +
            '<button class="s sm" data-salvar-exec>Salvar registro</button></div>';
          if (nSeries >= 2 && nSeries <= 12) {
            h += '<div class="exec-series" data-ref-series="' + esc(ref) + '">';
            for (var s = 1; s <= nSeries; s++) {
              var rs = (reg.series || {})[s] || {};
              h += '<div><small class="n">Série ' + s + ':</small> <label class="dn"><input type="checkbox" data-serie="' + s + '" data-exec="feito"' + (rs.feito ? ' checked' : '') + '><span>Feita</span></label> ' +
                '<input data-serie="' + s + '" data-exec="carga" placeholder="Carga" value="' + esc(rs.cargaUsada || '') + '" style="max-width:90px"> ' +
                '<input data-serie="' + s + '" data-exec="rpe" placeholder="RPE" value="' + esc(rs.rpe || '') + '" style="max-width:70px"></div>';
            }
            h += '</div>';
          }
          h += '</div></div>';
        });
      });
    });
  });
  h += '<div class="bar"><i style="width:' + (total ? Math.round(feitos / total * 100) : 0) + '%"></i></div>' +
    '<p class="n">' + feitos + ' de ' + total + ' exercícios registrados (salvo neste aparelho)</p></div>';
  return h;
}

/* ---------- lista de treinos atribuídos na Área do aluno ---------- */
function renderTreinosAluno() {
  var box = document.getElementById('treinos-atribuidos');
  if (!box) return;
  var uid = uidAtualMontagem();
  var atribuicoes = lerAtribuicoesAluno(uid);
  var meus = window.MEUS_IDS || [];
  var modelosAcesso = TREINOS.filter(function (t) {
    return t.origem === 'previa' && meus.indexOf(t.id) >= 0;
  });
  var h = '<h2 style="margin-top:26px">Meus treinos (montagem estruturada)</h2>' +
    '<p class="n">Versão estruturada dos treinos: semanas, sessões, blocos com método e itens. ' +
    'A prescrição é somente leitura; o registro de execução fica salvo neste aparelho. ' +
    'Atribuições individuais chegam por trecho gerado pelo treinador (migração para o servidor na Etapa 6).</p>';
  if (!atribuicoes.length && !modelosAcesso.length) {
    h += '<p class="n">Nenhum treino estruturado atribuído ainda. Os programas liberados para você aparecem aqui com a versão estruturada (modelo v1) quando houver.</p>';
  }
  if (atribuicoes.length) {
    h += '<h3>Atribuídos a você</h3><div class="pgs">' + atribuicoes.map(function (p) {
      var t = TREINOS_MAP[p.treinoId];
      return '<div class="pgc"><div class="bd3"><span class="tg g">versão ' + esc(String(p.versao)) + '</span>' +
        '<h3 style="margin:4px 0">' + esc(t ? (t.titulo !== 'a validar pelo Jeronimo' ? t.titulo : t.id) : p.treinoId) + '</h3>' +
        '<small class="n">atribuído em ' + esc((p.atribuidoEm || '').slice(0, 10)) + ' · ' + esc(p.status || '') + '</small>' +
        '<button data-abrir-presc="' + esc(p.id) + '">Abrir treino atribuído</button></div></div>';
    }).join('') + '</div>';
  }
  if (modelosAcesso.length) {
    h += '<h3>Versão estruturada dos seus programas (modelo v1)</h3><div class="pgs">' + modelosAcesso.map(function (t) {
      return '<div class="pgc"><div class="bd3"><span class="tg g">modelo v1 · ' + esc(String(t.totalItens)) + ' itens</span>' +
        '<h3 style="margin:4px 0">' + esc(t.id) + '</h3>' +
        '<small class="n">' + esc(String(t.totalBlocos)) + ' blocos · cerca de ' + esc(String(t.tempoTotalEstimadoMin)) + ' min · exercícios a validar pelo treinador</small>' +
        '<button data-abrir-modelo="' + esc(t.id) + '">Ver versão estruturada</button></div></div>';
    }).join('') + '</div>';
  }
  h += '<details style="margin-top:10px"><summary class="n" style="cursor:pointer">Receber atribuição por trecho (rascunho local)</summary>' +
    '<p class="n">Cole o trecho JSON gerado pelo treinador na aba Montagem do painel. Ele fica salvo só neste aparelho até a migração para o servidor (Etapa 6).</p>' +
    '<textarea id="imp-presc" rows="4" placeholder=\'[{"id":"presc-...","treinoId":"...","versao":1,"alunoUid":"..."}]\'></textarea>' +
    '<button class="s" id="imp-presc-btn">Importar atribuição</button> <span class="n" id="imp-presc-msg"></span></details>' +
    '<div id="treino-atribuido-detalhe"></div>';
  box.innerHTML = h;
  Array.prototype.forEach.call(box.querySelectorAll('[data-abrir-presc]'), function (b) {
    b.onclick = function () { abrirTreinoAtribuido(b.getAttribute('data-abrir-presc')); };
  });
  Array.prototype.forEach.call(box.querySelectorAll('[data-abrir-modelo]'), function (b) {
    b.onclick = function () {
      var t = TREINOS_MAP[b.getAttribute('data-abrir-modelo')];
      if (!t) return;
      abrirTreinoModelo(t);
    };
  });
  var imp = document.getElementById('imp-presc-btn');
  if (imp) imp.onclick = function () {
    var r = importarAtribuicaoAluno(document.getElementById('imp-presc').value, uid);
    document.getElementById('imp-presc-msg').textContent = r.ok ? r.total + ' atribuição(ões) importada(s).' : 'Erro: ' + (r.erros || []).join('; ');
    if (r.ok) renderTreinosAluno();
  };
}

function abrirTreinoAtribuido(prescId) {
  var uid = uidAtualMontagem();
  var presc = lerAtribuicoesAluno(uid).filter(function (p) { return p.id === prescId; })[0];
  if (!presc) return;
  var treino = TREINOS_MAP[presc.treinoId];
  if (!treino) { alert('Treino ' + presc.treinoId + ' (versão ' + presc.versao + ') não encontrado em treinos.json.'); return; }
  mostrarTreinoAtribuido(presc, treino);
}
function abrirTreinoModelo(t) {
  var uid = uidAtualMontagem();
  var presc = { id: 'modelo-' + t.id + '-v' + t.versao, treinoId: t.id, versao: t.versao,
    alunoUid: uid, atribuidoPor: '', atribuidoEm: '', status: 'modelo v1 (programa liberado)' };
  mostrarTreinoAtribuido(presc, t);
}
function mostrarTreinoAtribuido(presc, treino) {
  var box = document.getElementById('treino-atribuido-detalhe');
  if (!box) return;
  var uid = uidAtualMontagem();
  var ex = lerExecucao(uid, presc.id);
  box.innerHTML = treinoAtribuidoHTML(presc, treino, ex);
  var voltar = box.querySelector('[data-voltar-treinos]');
  if (voltar) voltar.onclick = function (ev) { ev.preventDefault(); box.innerHTML = ''; box.scrollIntoView({ behavior: 'smooth' }); };
  Array.prototype.forEach.call(box.querySelectorAll('[data-salvar-exec]'), function (btn) {
    btn.onclick = function () {
      var wrap = btn.parentElement;
      var ref = wrap.getAttribute('data-ref');
      var reg = { feito: false, cargaUsada: '', rpe: '', observacao: '', series: {} };
      Array.prototype.forEach.call(wrap.querySelectorAll('[data-exec]'), function (el) {
        if (el.getAttribute('data-exec') === 'feito') reg.feito = el.checked;
        if (el.getAttribute('data-exec') === 'carga') reg.cargaUsada = el.value.trim();
        if (el.getAttribute('data-exec') === 'rpe') reg.rpe = el.value.trim();
        if (el.getAttribute('data-exec') === 'obs') reg.observacao = el.value.trim();
      });
      var serieBox = box.querySelector('[data-ref-series="' + ref.replace(/"/g, '') + '"]');
      if (serieBox) {
        Array.prototype.forEach.call(serieBox.querySelectorAll('[data-serie]'), function (el) {
          var n = el.getAttribute('data-serie');
          reg.series[n] = reg.series[n] || {};
          if (el.getAttribute('data-exec') === 'feito') reg.series[n].feito = el.checked;
          if (el.getAttribute('data-exec') === 'carga') reg.series[n].cargaUsada = el.value.trim();
          if (el.getAttribute('data-exec') === 'rpe') reg.series[n].rpe = el.value.trim();
        });
      }
      var r = registrarExecucao(uid, presc.id, ref, reg);
      btn.textContent = r.ok ? 'Registro salvo ✓' : 'Erro ao salvar';
      setTimeout(function () { mostrarTreinoAtribuido(presc, treino); }, 600);
    };
  });
  box.scrollIntoView({ behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', function () { carregarTreinos(); });
