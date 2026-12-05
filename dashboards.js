/* Dashboards — Team Spancerski (v13) — Etapas 6 + 8-1 + 8-3
   Dashboard do ALUNO (cliente.html) e dashboard ADMINISTRATIVO (admin.html).
   - O aluno vê: treino do dia, módulos em andamento, histórico, evolução
     (cargas, medidas, RPE), biblioteca, avisos de segurança, perfil/suporte.
     Etapa 8-3: os registros de execução e as medidas vivem no banco
     (execucoes/{uid} e medidas/{uid}, escrita só do próprio aluno) com
     cópia local neste aparelho como fallback/offline; a sincronização sobe
     o que já estava salvo localmente sem duplicar. O progresso dos módulos
     para mulheres (ts_mulheres_*) continua só neste aparelho — não faz
     parte desta migração. A prescrição continua somente leitura.
     Nenhuma função da parte do aluno toca em leads, vendas, funil, users
     ou auditoria — a barreira real continua sendo o papel em
     users/{uid}/role e as regras do banco.
   - O admin vê: gestão de alunos (t10, com a visão do aluno lida do banco
     desde a Etapa 8-3: treinos atribuídos, feitos, última carga/RPE por
     exercício, medidas e adesão), indicadores (t11, com adesão/evolução do
     servidor quando houver dado), relatórios (CSV) e trilha de auditoria
     (t12, local + banco, com filtro e paginação desde a Etapa 8-3).
   - Estados de tela obrigatórios em toda seção: carregando, vazio, erro
     (com ação de repetir), sem permissão e offline.
   - Escrita no banco neste arquivo, desde a Etapa 8-3: só a medida do
     próprio aluno (medidas/{uid}), via registrarMedidaBanco83() de
     montagem.js. Todo o resto é leitura. */
var DASH_VERSAO = 'Etapa 6 + 8-1 + 8-3 (v13)';
var ZAP_DASH = 'https://wa.me/5549991901800';

/* ================= estados de tela ================= */
function dashEstaOffline() { try { return typeof navigator !== 'undefined' && navigator.onLine === false; } catch (e) { return false; } }
/* tipo: 'carregando' | 'vazio' | 'erro' | 'sem-permissao' | 'offline'
   opts: {titulo, texto, retry: 'id-ou-funcao-global', acao} */
function dashEstado(tipo, opts) {
  var o = opts || {};
  var t = o.titulo || '', x = o.texto || '';
  if (tipo === 'carregando') return '<div class="r"><p class="n">' + esc(t || 'Carregando…') + '</p></div>';
  if (tipo === 'vazio') return '<div class="r"><h3>' + esc(t || 'Nada por aqui ainda') + '</h3><p class="n">' + esc(x) + '</p></div>';
  if (tipo === 'erro') return '<div class="r"><h3>' + esc(t || 'Não foi possível carregar') + '</h3><p class="n">' + esc(x || 'Verifique a conexão e tente de novo.') + '</p>' + (o.retry ? '<button class="s" data-dash-retry="' + esc(o.retry) + '">Tentar novamente</button>' : '') + '</div>';
  if (tipo === 'sem-permissao') return '<div class="r"><h3>' + esc(t || 'Sem permissão') + '</h3><p class="n">' + esc(x || 'Esta área exige o papel correspondente em users/{uid}/role. A barreira real são as regras do banco; esta mensagem é só o aviso.') + '</p></div>';
  if (tipo === 'offline') return '<div class="r"><h3>' + esc(t || 'Você está offline') + '</h3><p class="n">' + esc(x || 'Os dados salvos neste aparelho continuam visíveis; o que depende do servidor volta quando a conexão voltar.') + '</p>' + (o.retry ? '<button class="s" data-dash-retry="' + esc(o.retry) + '">Tentar novamente</button>' : '') + '</div>';
  return '';
}
function dashLigarRetry(box, fn) {
  if (!box || !fn) return;
  Array.prototype.forEach.call(box.querySelectorAll('[data-dash-retry]'), function (b) { b.onclick = fn; });
}
function dashBannerOffline() {
  if (!dashEstaOffline()) return '';
  return '<div class="msg er">Você está offline. O que está salvo neste aparelho continua visível; o servidor volta quando a conexão voltar.</div>';
}
/* Re-renderiza os dashboards visíveis quando a conexão muda. */
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('online', function () { if (typeof renderDashAluno === 'function') renderDashAluno(); if (typeof renderIndicadoresAdmin === 'function' && document.getElementById('t11') && document.getElementById('t11').style.display !== 'none') renderIndicadoresAdmin(); });
  window.addEventListener('offline', function () { if (typeof renderDashAluno === 'function') renderDashAluno(); });
}

/* ================= utilitários ================= */
function dashDataISO(d) { try { return new Date(d).toISOString().slice(0, 10); } catch (e) { return ''; } }
function dashDataBR(iso) { var p = String(iso || '').slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : (iso || ''); }
function dashCSVValor(v) { var s = String(v == null ? '' : v); return '"' + s.replace(/"/g, '""') + '"'; }
function dashCSV(linhas) { return linhas.map(function (l) { return l.map(dashCSVValor).join(','); }).join('\n'); }
function dashBaixar(nome, conteudo, tipo) {
  try {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo || 'text/csv;charset=utf-8' }));
    a.download = nome; a.click();
    return { ok: true };
  } catch (e) { return { ok: false, erros: [String(e && e.message || e)] }; }
}
function dashLerLS(chave, padrao) { try { return JSON.parse(localStorage.getItem(chave) || JSON.stringify(padrao)); } catch (e) { return padrao; } }
function dashSalvarLS(chave, valor) { try { localStorage.setItem(chave, JSON.stringify(valor)); return true; } catch (e) { return false; } }

/* ==================================================================
   PARTE 1 — DASHBOARD DO ALUNO (cliente.html)
   Lê: MEUS_IDS, TREINOS/TREINOS_MAP, MULHERES, METODOS_MAP,
   atribuições e execuções locais (Etapa 5), progresso dos módulos
   (mulheres.js) e medidas locais. NÃO lê nós administrativos.
   ================================================================== */
var DASH_ALUNO_TENTATIVAS = 0;
var DASH_SYNC83_FEITO = false;

function dashAlunoUid() {
  try {
    if (typeof ME !== 'undefined' && ME && ME.uid) return ME.uid;
    if (typeof firebase !== 'undefined' && firebase.auth().currentUser) return firebase.auth().currentUser.uid;
  } catch (e) {}
  return 'anonimo';
}
function dashAlunoEmail() {
  try {
    if (typeof ME !== 'undefined' && ME && ME.email) return ME.email;
    if (typeof firebase !== 'undefined' && firebase.auth().currentUser) return firebase.auth().currentUser.email || '';
  } catch (e) {}
  return '';
}
/* Treino de uma prescrição: instantâneo do espelho do banco (montagem.js,
   Etapa 8-1) quando houver, senão o modelo de treinos.json. */
function dashTreinoDePresc(pr) {
  try { if (typeof treinoDePresc === 'function') { var t = treinoDePresc(pr); if (t) return t; } } catch (e) {}
  return (typeof TREINOS_MAP !== 'undefined') ? TREINOS_MAP[pr.treinoId] : null;
}
/* Atribuições + modelos v1 dos programas liberados (mesma fonte da
   seção "Meus treinos" da Etapa 5). Etapa 8-1: as prescrições do banco
   (espelhos em conteudo/, cache de montagem.js) entram junto com as
   locais; o banco vence em caso de mesmo id. */
function dashPrescricoesAluno() {
  var uid = dashAlunoUid();
  var lista = [];
  try { if (typeof lerAtribuicoesAluno === 'function') lista = lerAtribuicoesAluno(uid) || []; } catch (e) { lista = []; }
  try {
    if (typeof lerPrescricoesBancoCache === 'function') {
      var doBanco = lerPrescricoesBancoCache() || [];
      var vistos = {};
      lista.forEach(function (p) { vistos[p.id] = p; });
      doBanco.forEach(function (p) { vistos[p.id] = p; });
      lista = Object.keys(vistos).map(function (k) { return vistos[k]; });
    }
  } catch (e) {}
  var modelos = [];
  try {
    var meus = (typeof window !== 'undefined' && window.MEUS_IDS) || [];
    if (typeof TREINOS !== 'undefined') {
      TREINOS.filter(function (t) { return t.origem === 'previa' && meus.indexOf(t.id) >= 0; }).forEach(function (t) {
        modelos.push({ id: 'modelo-' + t.id + '-v' + t.versao, treinoId: t.id, versao: t.versao, alunoUid: uid, atribuidoPor: '', atribuidoEm: '', status: 'modelo v1 (programa liberado)' });
      });
    }
  } catch (e) {}
  return { atribuicoes: lista, modelos: modelos };
}
function dashExecucaoDe(uid, prescId) {
  try { if (typeof lerExecucao === 'function') return lerExecucao(uid, prescId); } catch (e) {}
  return {};
}
/* Primeira sessão da primeira semana com item não concluído; null se tudo feito. */
function dashProximaSessao(treino, execucao) {
  var sessoes = [];
  (treino.semanas || []).forEach(function (sem) {
    (sem.sessoes || []).forEach(function (ses) {
      var total = 0, feitos = 0, tempo = 0, metodo = '';
      (ses.blocos || []).forEach(function (bl, bi) {
        if (!metodo && bl.metodoId) metodo = bl.metodoId;
        if (bl.tempoEstimadoMin) tempo += bl.tempoEstimadoMin;
        (bl.itens || []).forEach(function (it, ii) {
          total++;
          var reg = execucao[(sem.numero + '|' + ses.id + '|' + bi + '|' + ii)] || {};
          if (reg.feito) feitos++;
        });
      });
      sessoes.push({ semana: sem.numero, sessao: ses, total: total, feitos: feitos, tempoMin: tempo || null, metodoId: metodo });
    });
  });
  if (!sessoes.length) return null;
  var i = 0;
  while (i < sessoes.length && sessoes[i].total > 0 && sessoes[i].feitos >= sessoes[i].total) i++;
  return { atual: sessoes[Math.min(i, sessoes.length - 1)], todasFeitas: i >= sessoes.length, sessoes: sessoes };
}
function dashTreinoDoDia() {
  var p = dashPrescricoesAluno();
  var todas = p.atribuicoes.concat(p.modelos);
  if (!todas.length) return { vazio: true };
  var uid = dashAlunoUid();
  var presc = null, treino = null;
  for (var i = 0; i < todas.length; i++) {
    var t = dashTreinoDePresc(todas[i]);
    if (t) { presc = todas[i]; treino = t; break; }
  }
  if (!presc || !treino) return { vazio: true, semTreino: true };
  var ex = dashExecucaoDe(uid, presc.id);
  var prox = dashProximaSessao(treino, ex);
  return { vazio: false, presc: presc, treino: treino, prox: prox, execucao: ex };
}
function dashTreinoDoDiaHTML() {
  var d = dashTreinoDoDia();
  var h = '<h2 style="margin-top:22px">Treino do dia</h2>';
  if (dashEstaOffline()) h += dashEstado('offline', { texto: 'O treino do dia precisa do servidor para confirmar a versão atribuída. Os registros salvos neste aparelho continuam abaixo, em Histórico e Evolução.', retry: 'dash-aluno' });
  if (d.vazio) {
    h += dashEstado('vazio', { titulo: 'Nenhum treino atribuído ainda', texto: 'Quando o treinador atribuir um treino a você, ele aparece aqui com a sessão do dia, o método e o tempo estimado. Os programas liberados para você estão em "Meus programas" abaixo.' });
    return h;
  }
  if (d.semTreino) {
    h += dashEstado('erro', { titulo: 'Treino atribuído não encontrado', texto: 'A atribuição aponta para um treino que não está em treinos.json. Fale com o treinador no WhatsApp.', retry: 'dash-aluno' });
    return h;
  }
  var titulo = d.treino.titulo && d.treino.titulo !== 'a validar pelo Jeronimo' ? d.treino.titulo : d.treino.id;
  var s = d.prox && d.prox.atual;
  var metodoNome = '';
  if (s && s.metodoId && typeof METODOS_MAP !== 'undefined' && METODOS_MAP[s.metodoId]) metodoNome = METODOS_MAP[s.metodoId].nome;
  h += '<div class="r ok"><span class="lab">// ' + (d.presc.status === 'ativa' ? 'Treino atribuído' : esc(d.presc.status || 'modelo v1')) + ' · versão ' + esc(String(d.presc.versao)) + '</span>' +
    '<h3 style="margin:6px 0">' + esc(titulo) + '</h3>';
  if (d.prox && d.prox.todasFeitas) {
    h += '<p class="n">Todas as sessões registradas como concluídas neste aparelho. Parabéns — fale com o treinador para a próxima progressão.</p>';
  } else if (s) {
    h += '<p class="n">Sessão ' + esc(s.sessao.id) + ' — ' + esc(s.sessao.titulo || '') + ' · semana ' + esc(String(s.semana)) + '</p>' +
      '<div><span class="chp g">Método: ' + esc(metodoNome || s.metodoId || 'a validar') + '</span>' +
      '<span class="chp g">' + (s.tempoMin ? 'cerca de ' + esc(String(s.tempoMin)) + ' min' : 'tempo a validar pelo Jeronimo') + '</span>' +
      '<span class="chp v">' + s.feitos + ' de ' + s.total + ' exercícios registrados</span></div>';
  }
  h += '<div class="two"><button data-dash-iniciar="' + esc(d.presc.id) + '" data-dash-treino="' + esc(d.presc.treinoId) + '" data-dash-modelo="' + (String(d.presc.id).indexOf('modelo-') === 0 ? '1' : '') + '">Iniciar treino do dia</button>' +
    '<a class="b" target="_blank" rel="noopener" href="' + ZAP_DASH + '?text=' + encodeURIComponent('Oi! Dúvida sobre o treino do dia.') + '">Falar com o treinador</a></div>' +
    '<p class="n">A prescrição é somente leitura; o registro de execução fica salvo no banco (com cópia neste aparelho).</p></div>';
  return h;
}
function dashModulosAndamentoHTML() {
  var uid = dashAlunoUid();
  var meus = (typeof window !== 'undefined' && window.MEUS_IDS) || [];
  var h = '<h2 style="margin-top:26px">Meus módulos em andamento</h2>';
  if (typeof MULHERES === 'undefined' || !MULHERES.length) {
    h += dashEstado('carregando', { titulo: 'Carregando módulos…' });
    return h;
  }
  var lib = MULHERES.filter(function (m) { return meus.indexOf(m.id) >= 0; });
  if (!lib.length) {
    h += dashEstado('vazio', { titulo: 'Nenhum módulo para mulheres em andamento', texto: 'Os módulos liberados para você aparecem aqui com a barra de progresso. Os módulos estão em preparação e aparecem quando forem liberados.' });
    return h;
  }
  h += '<p class="n">Progresso salvo neste aparelho.</p><div class="pgs">' + lib.map(function (m) {
    var p = (typeof lerProgresso === 'function') ? lerProgresso(uid, m.id) : {};
    var total = 0, feitos = 0;
    if (m.progresso && m.progresso.tipo === 'desafio-7-dias') {
      total = 7;
      feitos = Object.keys(p.dias || {}).filter(function (k) { return p.dias[k]; }).length;
    } else {
      total = (m.exercicios || []).length;
      feitos = Object.keys(p.exercicios || {}).filter(function (k) { return p.exercicios[k]; }).length;
    }
    var pct = total ? Math.round(feitos / total * 100) : 0;
    return '<div class="pgc"><div class="ph"><img loading="lazy" src="' + esc(m.capa.arquivo) + '?v=11" alt=""></div><div class="bd3">' +
      '<span class="tg g">' + esc((m.categoriasMulheres || []).map(function (c) { return (typeof CATEGORIAS_MULHERES !== 'undefined' && CATEGORIAS_MULHERES[c]) || c; }).join(', ')) + '</span>' +
      '<h3 style="margin:4px 0">' + esc(m.titulo) + '</h3>' +
      (m.avisoMedico ? '<div class="note" style="margin-top:8px"><b>Aviso importante:</b> ' + esc(m.avisoMedico) + '</div>' : '') +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<small class="n">' + feitos + ' de ' + total + (m.progresso && m.progresso.tipo === 'desafio-7-dias' ? ' dias' : ' exercícios') + ' · ' + pct + '% (salvo neste aparelho)</small>' +
      '<button data-dash-abrir-modulo="' + esc(m.id) + '">Continuar módulo</button></div></div>';
  }).join('') + '</div>';
  return h;
}
function dashHistoricoAluno() {
  var uid = dashAlunoUid();
  var itens = [];
  var p = dashPrescricoesAluno();
  var prescs = p.atribuicoes.concat(p.modelos);
  prescs.forEach(function (pr) {
    var ex = dashExecucaoDe(uid, pr.id);
    var refs = Object.keys(ex);
    if (!refs.length) return;
    var treino = dashTreinoDePresc(pr);
    var total = 0, feitos = 0, ultimo = '';
    refs.forEach(function (r) {
      var reg = ex[r] || {};
      if (reg.atualizadoEm && (!ultimo || reg.atualizadoEm > ultimo)) ultimo = reg.atualizadoEm;
    });
    if (treino) {
      (treino.semanas || []).forEach(function (sem) {
        (sem.sessoes || []).forEach(function (ses) {
          (ses.blocos || []).forEach(function (bl, bi) { total += (bl.itens || []).length; });
        });
      });
    }
    feitos = refs.filter(function (r) { return ex[r] && ex[r].feito; }).length;
    itens.push({ tipo: 'treino', titulo: treino ? (treino.titulo && treino.titulo !== 'a validar pelo Jeronimo' ? treino.titulo : treino.id) : pr.treinoId, feitos: feitos, total: total, ultimo: ultimo, prescId: pr.id, concluido: total > 0 && feitos >= total });
  });
  /* Sessões do modelo antigo (conteudo, chave ts_{uid}_{id}) — só contagem,
     sem data: o formato antigo não registra quando. */
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf('ts_' + uid + '_') === 0 && k.indexOf('ts_execucao_') !== 0 && k.indexOf('ts_mulheres_') !== 0 && k.indexOf('ts_atribuicoes_') !== 0 && k.indexOf('ts_medidas_') !== 0) {
        var ck = dashLerLS(k, {});
        var n = Object.keys(ck).filter(function (x) { return ck[x]; }).length;
        if (n) itens.push({ tipo: 'sessao', titulo: k.slice(('ts_' + uid + '_').length), feitos: n, total: null, ultimo: '', prescId: '', concluido: false });
      }
    }
  } catch (e) {}
  /* Módulos para mulheres concluídos neste aparelho. */
  try {
    if (typeof MULHERES !== 'undefined') {
      MULHERES.forEach(function (m) {
        var pr2 = (typeof lerProgresso === 'function') ? lerProgresso(uid, m.id) : {};
        var tot = (m.progresso && m.progresso.tipo === 'desafio-7-dias') ? 7 : (m.exercicios || []).length;
        var fei = (m.progresso && m.progresso.tipo === 'desafio-7-dias')
          ? Object.keys(pr2.dias || {}).filter(function (x) { return pr2.dias[x]; }).length
          : Object.keys(pr2.exercicios || {}).filter(function (x) { return pr2.exercicios[x]; }).length;
        if (tot > 0 && fei >= tot) itens.push({ tipo: 'modulo', titulo: m.titulo, feitos: fei, total: tot, ultimo: pr2.concluidoEm || '', prescId: '', concluido: true });
      });
    }
  } catch (e) {}
  itens.sort(function (a, b) { return String(b.ultimo || '').localeCompare(String(a.ultimo || '')); });
  return itens;
}
function dashHistoricoHTML() {
  var h = '<h2 style="margin-top:26px">Histórico de treinos concluídos</h2><p class="n">Registros do banco (execucoes/{uid}) com cópia neste aparelho; o que ainda não sincronizou aparece só aqui.</p>';
  var itens = dashHistoricoAluno();
  if (!itens.length) {
    h += dashEstado('vazio', { titulo: 'Nenhum treino concluído registrado aqui', texto: 'Marque os exercícios como "Feito" e salve o registro de execução durante o treino. O histórico aparece aqui depois.' });
    return h;
  }
  h += '<div class="tw"><table><thead><tr><th>Treino</th><th>Progresso registrado</th><th>Último registro</th><th>Status</th></tr></thead><tbody>' +
    itens.map(function (it) {
      return '<tr><td><b>' + esc(it.titulo) + '</b><br><small>' + esc(it.tipo === 'modulo' ? 'Módulo para mulheres' : it.tipo === 'sessao' ? 'Sessão (modelo anterior)' : 'Treino estruturado') + '</small></td>' +
        '<td>' + it.feitos + (it.total == null ? ' marcados' : ' de ' + it.total) + '</td>' +
        '<td>' + (it.ultimo ? dashDataBR(it.ultimo) : 'data não registrada') + '</td>' +
        '<td><span class="st ' + (it.concluido ? 'ok' : 'dr') + '">' + (it.concluido ? 'Concluído' : 'Em andamento') + '</span></td></tr>';
    }).join('') + '</tbody></table></div>';
  return h;
}
/* Evolução: última carga e último RPE por exercício, a partir dos registros
   de execução locais (Etapa 5). Sem nenhuma carga/RPE inventado. */
function dashEvolucaoAluno() {
  var uid = dashAlunoUid();
  var porExercicio = {};
  var p = dashPrescricoesAluno();
  p.atribuicoes.concat(p.modelos).forEach(function (pr) {
    var treino = dashTreinoDePresc(pr);
    if (!treino) return;
    var ex = dashExecucaoDe(uid, pr.id);
    Object.keys(ex).forEach(function (ref) {
      var partes = ref.split('|');
      if (partes.length !== 4) return;
      var reg = ex[ref] || {};
      var nome = '';
      try {
        var semAlvo = null;
        (treino.semanas || []).forEach(function (sm) { if (String(sm.numero) === String(partes[0])) semAlvo = sm; });
        if (!semAlvo) semAlvo = treino.semanas[0];
        var ses = semAlvo && semAlvo.sessoes.filter(function (s) { return s.id === partes[1]; })[0];
        var item = ses && ses.blocos[+partes[2]] && ses.blocos[+partes[2]].itens[+partes[3]];
        if (item) nome = item.nome || ((item.exercicioId && typeof EXERCICIOS_MAP !== 'undefined' && EXERCICIOS_MAP[item.exercicioId]) ? EXERCICIOS_MAP[item.exercicioId].nome : '');
      } catch (e) {}
      if (!nome) nome = 'Exercício a validar pelo Jeronimo';
      var alvo = porExercicio[nome] || { nome: nome, registros: 0, ultimaCarga: '', ultimoRpe: '', ultimo: '' };
      alvo.registros++;
      if (reg.atualizadoEm && (!alvo.ultimo || reg.atualizadoEm > alvo.ultimo)) { alvo.ultimo = reg.atualizadoEm; alvo.ultimaCarga = reg.cargaUsada || alvo.ultimaCarga; alvo.ultimoRpe = reg.rpe || alvo.ultimoRpe; }
      else if (!alvo.ultimo) { alvo.ultimaCarga = reg.cargaUsada || alvo.ultimaCarga; alvo.ultimoRpe = reg.rpe || alvo.ultimoRpe; }
      porExercicio[nome] = alvo;
    });
  });
  var lista = Object.keys(porExercicio).map(function (k) { return porExercicio[k]; });
  lista.sort(function (a, b) { return String(b.ultimo || '').localeCompare(String(a.ultimo || '')); });
  return lista;
}
function dashMedidasAluno() { return dashLerLS('ts_medidas_' + dashAlunoUid(), []); }
function dashSalvarMedida(dados) {
  var lista = dashMedidasAluno();
  var nova = { data: dados.data || dashDataISO(new Date()), pesoKg: dados.pesoKg || '', cinturaCm: dados.cinturaCm || '', observacao: dados.observacao || '', registradoEm: new Date().toISOString() };
  lista.push(nova);
  var ok = dashSalvarLS('ts_medidas_' + dashAlunoUid(), lista);
  /* Etapa 8-3: espelha a medida no banco sem bloquear o salvamento local. */
  try { if (typeof registrarMedidaBanco83 === 'function') registrarMedidaBanco83(dashAlunoUid(), nova); } catch (e) {}
  return ok;
}
function dashEvolucaoHTML() {
  var h = '<h2 style="margin-top:26px">Evolução e acompanhamento</h2><p class="n">Cargas e RPE vêm dos registros de execução que você salvou (Etapa 5, agora no banco em <code>execucoes/{uid}</code>). Medidas são anotadas por você abaixo e ficam no banco em <code>medidas/{uid}</code>, com cópia neste aparelho.</p>';
  var ev = dashEvolucaoAluno();
  if (!ev.length) h += dashEstado('vazio', { titulo: 'Sem registros de evolução aqui', texto: 'Salve a carga usada e o RPE ao registrar a execução de um treino. A evolução aparece aqui depois.' });
  else {
    h += '<div class="tw"><table><thead><tr><th>Exercício</th><th>Registros</th><th>Última carga</th><th>Último RPE</th><th>Último registro</th></tr></thead><tbody>' +
      ev.map(function (e) {
        return '<tr><td><b>' + esc(e.nome) + '</b></td><td>' + e.registros + '</td><td>' + esc(e.ultimaCarga || '—') + '</td><td>' + esc(e.ultimoRpe || '—') + '</td><td>' + (e.ultimo ? dashDataBR(e.ultimo) : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  var med = dashMedidasAluno();
  h += '<h3 style="margin-top:18px">Medidas (anotadas por você)</h3><p class="n">Peso e cintura são só um acompanhamento pessoal — não substituem avaliação profissional.</p>' +
    '<div class="two"><input id="dm-data" type="date" value="' + dashDataISO(new Date()) + '"><input id="dm-peso" placeholder="Peso (kg) — ex: 72,5"></div>' +
    '<div class="two"><input id="dm-cintura" placeholder="Cintura (cm) — ex: 84"><input id="dm-obs" placeholder="Observação (opcional)"></div>' +
    '<button class="s" id="dm-salvar">Salvar medida</button> <span class="n" id="dm-msg"></span>';
  if (med.length) {
    h += '<div class="tw" style="margin-top:10px"><table><thead><tr><th>Data</th><th>Peso</th><th>Cintura</th><th>Observação</th></tr></thead><tbody>' +
      med.slice().reverse().slice(0, 10).map(function (m) {
        return '<tr><td>' + dashDataBR(m.data) + '</td><td>' + esc(m.pesoKg || '—') + '</td><td>' + esc(m.cinturaCm || '—') + '</td><td>' + esc(m.observacao || '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  } else h += '<p class="n">Nenhuma medida anotada ainda.</p>';
  return h;
}
function dashAvisosHTML() {
  var meus = (typeof window !== 'undefined' && window.MEUS_IDS) || [];
  var h = '<h2 style="margin-top:26px">Avisos de segurança</h2>';
  var avisos = [];
  try {
    if (typeof MULHERES !== 'undefined') {
      MULHERES.filter(function (m) { return meus.indexOf(m.id) >= 0 && m.avisoMedico; }).forEach(function (m) {
        avisos.push({ titulo: m.titulo, texto: m.avisoMedico });
      });
    }
  } catch (e) {}
  if (!avisos.length) {
    h += '<p class="n">Nenhum aviso médico específico dos seus módulos liberados. Os avisos de cada módulo aparecem também na abertura do treino. Em caso de dor, interrompa e fale com o treinador.</p>';
    return h;
  }
  h += avisos.map(function (a) {
    return '<div class="note" style="border-color:rgba(255,200,87,.5)"><b>Aviso importante — ' + esc(a.titulo) + ':</b> ' + esc(a.texto) + '</div>';
  }).join('');
  return h;
}
function dashPerfilHTML() {
  var meus = (typeof window !== 'undefined' && window.MEUS_IDS) || [];
  var h = '<h2 style="margin-top:26px">Perfil e suporte</h2>' +
    '<div class="r"><p class="n">Logado como <b>' + esc(dashAlunoEmail()) + '</b> · uid <code>' + esc(dashAlunoUid()) + '</code></p>' +
    '<p class="n">' + meus.length + ' programa(s) liberado(s) para você.</p>' +
    '<div class="two"><a class="b" target="_blank" rel="noopener" href="' + ZAP_DASH + '?text=' + encodeURIComponent('Oi! Quero um plano personalizado / consultoria.') + '">Quero um plano personalizado (WhatsApp)</a>' +
    '<a class="b s" href="index.html#programas">Ver todos os programas</a></div>' +
    '<p class="n">Suporte: fale no WhatsApp (49) 99190-1800. O acesso à consultoria e ao plano personalizado é pelo treinador — nada aqui cobra ou altera o seu plano.</p></div>';
  return h;
}
function renderDashAluno() {
  var box = document.getElementById('dash-aluno');
  if (!box) return;
  if (typeof ME !== 'undefined' && !ME) { box.innerHTML = ''; return; }
  /* Etapa 8-3: uma vez por carregamento da página, sincroniza com o banco
     o que já estava salvo localmente (execuções e medidas) e lê do banco o
     que é mais novo; sem banco, o local vale sozinho. */
  if (!DASH_SYNC83_FEITO && typeof sincronizarExecucoesBanco83 === 'function') {
    DASH_SYNC83_FEITO = true;
    var uidSync = dashAlunoUid();
    sincronizarExecucoesBanco83(uidSync).then(function () {
      if (typeof carregarMedidasBanco83 === 'function') return carregarMedidasBanco83(uidSync);
      return null;
    }).then(function () {
      if (typeof sincronizarMedidasBanco83 === 'function') return sincronizarMedidasBanco83(uidSync);
      return null;
    }).then(function () { renderDashAluno(); }).catch(function () {});
  }
  var h = dashBannerOffline();
  h += '<span class="lab">// Painel do aluno</span>';
  h += dashTreinoDoDiaHTML();
  h += dashModulosAndamentoHTML();
  h += dashHistoricoHTML();
  h += dashEvolucaoHTML();
  h += dashAvisosHTML();
  h += dashPerfilHTML();
  box.innerHTML = h;
  dashLigarRetry(box, renderDashAluno);
  Array.prototype.forEach.call(box.querySelectorAll('[data-dash-iniciar]'), function (b) {
    b.onclick = function () {
      var id = b.getAttribute('data-dash-iniciar');
      var modelo = b.getAttribute('data-dash-modelo') === '1';
      if (modelo) {
        var t = (typeof TREINOS_MAP !== 'undefined') ? TREINOS_MAP[b.getAttribute('data-dash-treino')] : null;
        if (t && typeof abrirTreinoModelo === 'function') abrirTreinoModelo(t);
      } else if (typeof abrirTreinoAtribuido === 'function') abrirTreinoAtribuido(id);
    };
  });
  Array.prototype.forEach.call(box.querySelectorAll('[data-dash-abrir-modulo]'), function (b) {
    b.onclick = function () { if (typeof abrir === 'function') abrir(b.getAttribute('data-dash-abrir-modulo')); };
  });
  var sv = document.getElementById('dm-salvar');
  if (sv) sv.onclick = function () {
    var ok = dashSalvarMedida({
      data: (document.getElementById('dm-data') || {}).value || '',
      pesoKg: ((document.getElementById('dm-peso') || {}).value || '').trim(),
      cinturaCm: ((document.getElementById('dm-cintura') || {}).value || '').trim(),
      observacao: ((document.getElementById('dm-obs') || {}).value || '').trim()
    });
    var msg = document.getElementById('dm-msg');
    if (msg) msg.textContent = ok ? 'Medida salva (no banco, com cópia neste aparelho).' : 'Não foi possível salvar neste aparelho.';
    if (ok) renderDashAluno();
  };
  /* Treinos/módulos podem carregar depois do login (fetch assíncrono em
     montagem.js/mulheres.js, arquivos congelados sem gancho de evento):
     re-renderiza poucas vezes até os dados chegarem. */
  if ((typeof TREINOS !== 'undefined' && !TREINOS.length) || (typeof MULHERES !== 'undefined' && !MULHERES.length)) {
    if (DASH_ALUNO_TENTATIVAS < 5) { DASH_ALUNO_TENTATIVAS++; setTimeout(renderDashAluno, 1500); }
  }
}

/* ==================================================================
   PARTE 2 — DASHBOARD ADMINISTRATIVO (admin.html)
   Lê os globais já carregados pelo painel (LD, PR, VD, AC, FN, USERS),
   as prescrições do banco (Etapa 8-1) e, desde a Etapa 8-3, a visão do
   aluno (prescricoes/, execucoes/ e medidas/ do banco) e os indicadores
   do servidor. A gestão de alunos continua sem apagar dados; ativar/
   desativar gera rascunho local + trecho JSON (o botão escreve no banco
   só quando o admin usa a aba Acessos, t3). Nenhum segredo/chave/webhook
   é tocado.
   ================================================================== */
var USERS = {};
function dashAdminPapel() {
  try {
    if (typeof ADM !== 'undefined' && ADM && ADM.uid) return TS.getPapel(ADM.uid);
  } catch (e) {}
  return Promise.resolve(null);
}
/* Indicadores puros (testáveis): só recebem dados, não leem o DOM nem o banco. */
function calcularIndicadores(d) {
  var vendas = d.vendas || {}, acessos = d.acessos || {}, produtos = d.produtos || {};
  var leads = d.leads || [], funil = d.funil || {};
  var prescRasc = d.prescricoesRascunho || [];
  var nPrescBanco = (typeof d.prescricoesBanco === 'number') ? d.prescricoesBanco : null;
  var exB = d.execucoesBanco || null, medB = d.medidasBanco || null;
  var rec = 0, nVendas = 0;
  Object.keys(vendas).forEach(function (k) {
    var x = vendas[k] || {};
    if (x.status === 'ok') { rec += x.preco || 0; nVendas++; }
    else if (x.status === 'no') { rec -= x.preco || 0; nVendas--; }
  });
  var alunosEmails = Object.keys(acessos);
  var programasLiberados = 0;
  alunosEmails.forEach(function (e) {
    Object.keys(acessos[e] || {}).forEach(function (p) { if (acessos[e][p] === true) programasLiberados++; });
  });
  var treinosEntregues = programasLiberados + (nPrescBanco != null ? nPrescBanco : prescRasc.length);
  var checkouts = 0;
  Object.keys(funil).forEach(function (k) { if ((funil[k] || {}).tipo === 'checkout') checkouts++; });
  var adesao = { valor: null, fonte: 'execucoes/{uid} (servidor) — sem registros', status: 'nao-confirmado', obs: 'Adesão exige os registros de execução no servidor. Hoje eles ficam em localStorage no aparelho do aluno e o admin não os vê.' };
  if (exB && exB.registros > 0) {
    adesao = { valor: exB.feitos + ' de ' + exB.registros + ' itens registrados marcados como feitos', fonte: 'execucoes/ (servidor) — ' + exB.alunos + ' aluno(s) com registro', status: 'confirmado-parcial', obs: 'O denominador aqui é só o que foi registrado; a adesão contra o total prescrito está na visão do aluno (t10), por aluno.' };
  }
  var evolucao = { valor: null, fonte: 'execucoes/{uid} + medidas/{uid} (servidor) — vazios', status: 'nao-confirmado', obs: 'Evolução (cargas, RPE, medidas) só existe no aparelho de cada aluno até a migração D-5.' };
  var nEv = (exB ? exB.registros : 0) + (medB ? medB.total : 0);
  if (nEv > 0) {
    evolucao = { valor: (exB ? exB.registros : 0) + ' registro(s) de execução · ' + (medB ? medB.total : 0) + ' medida(s)', fonte: 'execucoes/ + medidas/ (servidor) — ' + ((exB ? exB.alunos : 0) + (medB ? medB.alunos : 0)) + ' aluno(s) com dado', status: 'confirmado-parcial', obs: 'Última carga e último RPE por exercício estão na visão do aluno (t10).' };
  }
  return {
    alunosAtivos: { valor: alunosEmails.length, fonte: 'acessos/ (e-mails com ao menos um programa liberado)', status: 'confirmado-parcial', obs: 'O campo ativo de users/{uid} não é lido aqui; aluno com acesso revogado em users/ pode continuar contando. Não confirmado como "ativo" pleno.' },
    treinosEntregues: { valor: treinosEntregues, fonte: 'acessos/ (' + programasLiberados + ' programas liberados) + ' + (nPrescBanco != null ? nPrescBanco + ' prescrição(ões) no servidor (prescricoes/)' : prescRasc.length + ' prescrição(ões) em rascunho local (Etapa 5)'), status: nPrescBanco != null ? 'confirmado' : 'confirmado-parcial', obs: nPrescBanco != null ? '' : 'Prescrições no servidor (prescricoes/) ainda não existem — só o rascunho local do admin.' },
    adesao: adesao,
    evolucao: evolucao,
    inadimplencia: { valor: null, fonte: 'modelo atual: pagamento único (Kiwify/Hotmart), sem recorrência', status: 'nao-confirmado', obs: 'Inadimplência só faz sentido com assinatura/recorrência, que não existe hoje. Não há dado para calcular.' },
    retencao: { valor: null, fonte: 'modelo atual: pagamento único, acesso vitalício', status: 'nao-confirmado', obs: 'Retenção pressupõe renovação/assinatura. Com pagamento único não há churn a medir.' },
    vendasLiquidas: { valor: nVendas, fonte: 'vendas/ (status ok menos no)', status: 'confirmado', obs: '' },
    faturamentoEstimado: { valor: rec, fonte: 'vendas/ (status ok menos no)', status: 'confirmado', obs: 'Estimado: soma dos preços registrados, sem taxas da plataforma.' },
    leads: { valor: leads.length, fonte: 'leads/', status: 'confirmado', obs: '' },
    programasAtivos: { valor: Object.keys(produtos).filter(function (k) { return produtos[k] && produtos[k].ativo; }).length + ' / ' + Object.keys(produtos).length, fonte: 'produtos/', status: 'confirmado', obs: '' },
    conversao: { valor: checkouts ? (nVendas / checkouts * 100).toFixed(1).replace('.', ',') + '%' : '—', fonte: 'vendas ÷ cliques em comprar (funil)', status: 'confirmado', obs: '' }
  };
}
function dashIndicadorCard(rotulo, ind) {
  var selo = ind.status === 'nao-confirmado' ? '<span class="st dr">não confirmado</span>' : (ind.status === 'confirmado-parcial' ? '<span class="st dr">parcial</span>' : '<span class="st ok">confirmado</span>');
  var valor = ind.valor == null ? '—' : ind.valor;
  return '<div class="kpi"><span>' + esc(rotulo) + ' ' + selo + '</span><b>' + esc(String(valor)) + '</b><small class="n">' + esc(ind.fonte) + (ind.obs ? '<br>' + esc(ind.obs) : '') + '</small></div>';
}
/* Etapa 8-3: contagens do servidor para os indicadores (uma leitura por
   nó; volume pequeno hoje — se crescer muito, trocar por contagem por
   aluno, como em P-8-1-3). Falha de leitura não quebra a tela: volta null
   e os indicadores ficam "não confirmado". */
function carregarIndicadoresBanco83() {
  if (typeof bancoDisponivel !== 'function' || !bancoDisponivel()) return Promise.resolve({ prescricoes: null, execucoes: null, medidas: null });
  function ler(p) { return DB(p).once('value').then(function (s) { return s.val() || {}; }).catch(function () { return {}; }); }
  return Promise.all([ler('prescricoes'), ler('execucoes'), ler('medidas')]).then(function (r) {
    var presc = 0;
    Object.keys(r[0]).forEach(function (uid) {
      Object.keys(r[0][uid] || {}).forEach(function (id) {
        if (r[0][uid][id] && r[0][uid][id].status !== 'revogada') presc++;
      });
    });
    var ex = { alunos: 0, registros: 0, feitos: 0 };
    Object.keys(r[1]).forEach(function (uid) {
      var porPresc = r[1][uid] || {}, temAlgo = false;
      Object.keys(porPresc).forEach(function (pid) {
        Object.keys(porPresc[pid] || {}).forEach(function (ref) {
          temAlgo = true; ex.registros++;
          if ((porPresc[pid][ref] || {}).feito) ex.feitos++;
        });
      });
      if (temAlgo) ex.alunos++;
    });
    var med = { alunos: 0, total: 0 };
    Object.keys(r[2]).forEach(function (uid) {
      var n = Object.keys(r[2][uid] || {}).length;
      if (n) { med.alunos++; med.total += n; }
    });
    return { prescricoes: presc, execucoes: ex, medidas: med };
  }).catch(function () { return { prescricoes: null, execucoes: null, medidas: null }; });
}
function renderIndicadoresAdmin() {
  var box = document.getElementById('ind');
  if (!box) return;
  dashAdminPapel().then(function (papel) {
    if (papel !== 'admin') {
      box.innerHTML = dashEstado('sem-permissao', { titulo: 'Indicadores só para administradores', texto: 'Esta aba exige o papel admin em users/{uid}/role. Faça login com a conta administradora.' });
      return;
    }
    box.innerHTML = dashEstado('carregando', { titulo: 'Carregando indicadores…' });
    return carregarIndicadoresBanco83().then(function (srv) {
      var rasc = [];
      try { rasc = JSON.parse(localStorage.getItem('ts_atribuicoes_rascunho') || '[]'); } catch (e) {}
      var ind = calcularIndicadores({
        vendas: (typeof VD !== 'undefined') ? VD : {},
        leads: (typeof LD !== 'undefined') ? LD : [],
        acessos: (typeof AC !== 'undefined') ? AC : {},
        produtos: (typeof PR !== 'undefined') ? PR : {},
        funil: (typeof FN !== 'undefined') ? FN : {},
        prescricoesRascunho: rasc,
        prescricoesBanco: srv.prescricoes,
        execucoesBanco: srv.execucoes,
        medidasBanco: srv.medidas
      });
      box.innerHTML = '<div class="kpis">' +
        dashIndicadorCard('Alunos ativos', ind.alunosAtivos) +
        dashIndicadorCard('Treinos entregues', ind.treinosEntregues) +
        dashIndicadorCard('Adesão', ind.adesao) +
        dashIndicadorCard('Evolução', ind.evolucao) +
        dashIndicadorCard('Inadimplência', ind.inadimplencia) +
        dashIndicadorCard('Retenção', ind.retencao) +
        dashIndicadorCard('Vendas líquidas', ind.vendasLiquidas) +
        dashIndicadorCard('Faturamento estimado', ind.faturamentoEstimado) +
        dashIndicadorCard('Leads', ind.leads) +
        dashIndicadorCard('Programas ativos', ind.programasAtivos) +
        dashIndicadorCard('Vendas ÷ cliques', ind.conversao) +
        '</div>' +
        '<p class="n">Os indicadores marcados "não confirmado" não têm dado no modelo atual — não são zero, são desconhecidos. Inadimplência e retenção só passam a existir com assinatura/recorrência, que o projeto não tem hoje.</p>';
    });
  }).catch(function () {
    box.innerHTML = dashEstado('erro', { titulo: 'Não foi possível verificar o papel', texto: 'Verifique a conexão e tente de novo.', retry: 'dash-ind' });
    dashLigarRetry(box, renderIndicadoresAdmin);
  });
}
/* ---------- gestão de alunos (t10) — leitura + rascunho/trecho, sem escrita ---------- */
function dashAlunosLista() {
  var lista = [];
  var acessos = (typeof AC !== 'undefined') ? AC : {};
  var users = (typeof USERS !== 'undefined') ? USERS : {};
  var porUid = {};
  Object.keys(users).forEach(function (uid) {
    var u = users[uid] || {};
    porUid[uid] = { uid: uid, email: u.email || '', role: u.role || 'aluno', ativo: u.ativo !== false, ultimoLogin: u.ultimoLogin || null, programas: [], fonte: 'users/' };
  });
  Object.keys(acessos).forEach(function (emailKey) {
    var email = emailKey.replace(/,/g, '.');
    var progs = Object.keys(acessos[emailKey] || {}).filter(function (p) { return acessos[emailKey][p] === true; });
    var achado = null;
    Object.keys(porUid).forEach(function (uid) { if (porUid[uid].email.toLowerCase() === email.toLowerCase()) achado = porUid[uid]; });
    if (achado) achado.programas = progs;
    else lista.push({ uid: '', email: email, role: 'aluno', ativo: true, ultimoLogin: null, programas: progs, fonte: 'acessos/ (sem perfil users/)' });
  });
  Object.keys(porUid).forEach(function (uid) { lista.push(porUid[uid]); });
  var rascAtivo = dashLerLS('ts_alunos_ativo_rascunho', {});
  lista.forEach(function (a) {
    if (a.uid && rascAtivo[a.uid]) { a.ativoRascunho = rascAtivo[a.uid].ativo; a.ativoRascunhoEm = rascAtivo[a.uid].em; }
  });
  return lista;
}
function renderAlunosAdmin() {
  var box = document.getElementById('mm10');
  if (!box) return;
  dashAdminPapel().then(function (papel) {
    if (papel !== 'admin') {
      box.innerHTML = dashEstado('sem-permissao', { titulo: 'Gestão de alunos só para administradores', texto: 'Esta aba exige o papel admin em users/{uid}/role.' });
      return;
    }
    if (dashEstaOffline()) {
      box.innerHTML = dashEstado('offline', { texto: 'A lista de alunos depende do servidor. Os rascunhos locais continuam em "Relatórios e auditoria".', retry: 'dash-alunos' });
      dashLigarRetry(box, renderAlunosAdmin);
      return;
    }
    var f = '';
    try { f = (document.getElementById('fq10') || {}).value || ''; } catch (e) {}
    f = f.toLowerCase();
    var lista = dashAlunosLista().filter(function (a) {
      return !f || (a.email + ' ' + a.uid + ' ' + a.programas.join(' ')).toLowerCase().indexOf(f) >= 0;
    });
    box.innerHTML = '<p class="n">' + lista.length + ' aluno(s) · fonte: users/ + acessos/ · <b>nenhum dado é apagado aqui</b>. Ativar/desativar gera trecho JSON + rascunho local — nada é escrito no banco nesta fase (D-5). "Ver evolução" lê do banco (prescricoes/, execucoes/ e medidas/ do aluno) — Etapa 8-3.</p>' +
      (lista.length ? '<div class="tw"><table><thead><tr><th>Aluno</th><th>Programas liberados</th><th>Papel</th><th>Ativo</th><th>Último login</th><th></th></tr></thead><tbody>' +
      lista.map(function (a) {
        var ativoTxt = (a.ativoRascunho !== undefined) ? (a.ativoRascunho ? 'Ativo (rascunho)' : 'Inativo (rascunho)') : (a.ativo ? 'Ativo' : 'Inativo');
        return '<tr><td><b>' + esc(a.email || '(sem e-mail)') + '</b><br><small>' + esc(a.uid || a.fonte) + '</small></td>' +
          '<td>' + (a.programas.length ? a.programas.map(function (p) { return '<span class="tg g">' + esc(((typeof PR !== 'undefined' && PR[p]) || {}).titulo || p) + '</span>'; }).join('') : '<span class="n">nenhum</span>') + '</td>' +
          '<td>' + esc(a.role) + '</td><td><span class="st ' + (a.ativoRascunho !== undefined ? (a.ativoRascunho ? 'ok' : 'no') : (a.ativo ? 'ok' : 'no')) + '">' + esc(ativoTxt) + '</span></td>' +
          '<td>' + (a.ultimoLogin ? dashDataBR(new Date(a.ultimoLogin).toISOString()) : '—') + '</td>' +
          '<td>' + (a.uid ? '<button class="s sm" data-dash-visao-aluno="' + esc(a.uid) + '">Ver evolução</button> ' : '') + (a.uid ? '<button class="s sm" data-dash-toggle-aluno="' + esc(a.uid) + '" data-dash-ativo="' + (a.ativoRascunho !== undefined ? a.ativoRascunho : a.ativo) + '">Gerar trecho ' + ((a.ativoRascunho !== undefined ? a.ativoRascunho : a.ativo) ? 'desativar' : 'ativar') + '</button>' : '<span class="n">sem uid</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="n">Nenhum aluno encontrado para essa busca.</p>');
    Array.prototype.forEach.call(box.querySelectorAll('[data-dash-visao-aluno]'), function (b) {
      b.onclick = function () { renderVisaoAlunoAdmin83(b.getAttribute('data-dash-visao-aluno')); };
    });
    Array.prototype.forEach.call(box.querySelectorAll('[data-dash-toggle-aluno]'), function (b) {
      b.onclick = function () {
        var uid = b.getAttribute('data-dash-toggle-aluno');
        var atual = b.getAttribute('data-dash-ativo') === 'true';
        var novo = !atual;
        var rasc = dashLerLS('ts_alunos_ativo_rascunho', {});
        rasc[uid] = { ativo: novo, em: new Date().toISOString(), por: (typeof ADM !== 'undefined' && ADM && ADM.email) || '' };
        dashSalvarLS('ts_alunos_ativo_rascunho', rasc);
        var trecho = {}; trecho['users/' + uid + '/ativo'] = novo;
        var tx = document.getElementById('tx10');
        if (tx) tx.value = JSON.stringify(trecho, null, 1);
        var ed = document.getElementById('ed10');
        if (ed) { ed.style.display = 'block'; ed.scrollIntoView({ behavior: 'smooth' }); }
        auditarAdmin('aluno.' + (novo ? 'ativar' : 'desativar') + '.trecho', 'uid ' + uid + ' → ativo=' + novo + ' (rascunho local + trecho; sem escrita no banco)');
        renderAlunosAdmin();
      };
    });
  }).catch(function () {
    box.innerHTML = dashEstado('erro', { titulo: 'Não foi possível verificar o papel', texto: 'Verifique a conexão e tente de novo.', retry: 'dash-alunos' });
    dashLigarRetry(box, renderAlunosAdmin);
  });
}
/* ---------- visão do aluno (t10) — Etapa 8-3: lê do banco ----------
   Só o admin lê prescricoes/, execucoes/ e medidas/ de outro usuário (as
   regras negam ao aluno). O treino de cada prescrição vem do espelho em
   conteudo/{prescId} (o instantâneo da versão atribuída); sem espelho,
   cai para o modelo de treinos.json (TREINOS_MAP). Sem treino conhecido,
   a adesão daquele treino fica "não confirmado" — nunca inventada. */
function carregarVisaoAlunoBanco83(uid) {
  if (!uid || typeof bancoDisponivel !== 'function' || !bancoDisponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível'] });
  function ler(p) { return DB(p).once('value').then(function (s) { return s.val() || {}; }).catch(function () { return {}; }); }
  return Promise.all([ler('prescricoes/' + uid), ler('execucoes/' + uid), ler('medidas/' + uid)]).then(function (r) {
    var prescs = [];
    Object.keys(r[0]).forEach(function (id) { if (r[0][id]) prescs.push(r[0][id]); });
    prescs.sort(function (a, b) { return String(b.atribuidoEm || '').localeCompare(String(a.atribuidoEm || '')); });
    var ids = prescs.map(function (p) { return p.id; });
    return Promise.all(ids.map(function (id) { return ler('conteudo/' + id); })).then(function (esp) {
      var treinos = {};
      esp.forEach(function (e, i) { if (e && e.treino) treinos[ids[i]] = e.treino; });
      return { ok: true, prescricoes: prescs, execucoes: r[1], medidas: r[2], treinos: treinos };
    });
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}
/* Resumo puro (testável): só recebe dados, não lê DOM nem banco. */
function resumirVisaoAluno83(visao) {
  var v = visao || {};
  var prescs = v.prescricoes || [], execs = v.execucoes || {}, medidasObj = v.medidas || {}, treinos = v.treinos || {};
  var treinosResumo = [], porExercicio = {};
  var adesaoFeitos = 0, adesaoTotal = 0, adesaoSemTreino = 0;
  prescs.forEach(function (p) {
    var treino = treinos[p.id] || ((typeof TREINOS_MAP !== 'undefined') ? TREINOS_MAP[p.treinoId] : null) || null;
    var ex = execs[p.id] || {};
    var total = 0, feitos = 0, ultimo = '';
    if (treino) {
      (treino.semanas || []).forEach(function (sem) {
        (sem.sessoes || []).forEach(function (ses) {
          (ses.blocos || []).forEach(function (bl, bi) {
            (bl.itens || []).forEach(function (it, ii) {
              total++;
              var ref = sem.numero + '|' + ses.id + '|' + bi + '|' + ii;
              var reg = ex[ref] || {};
              if (reg.feito) feitos++;
              if (reg.atualizadoEm && (!ultimo || reg.atualizadoEm > ultimo)) ultimo = reg.atualizadoEm;
              var nome = it.nome || (it.exercicioId && typeof EXERCICIOS_MAP !== 'undefined' && EXERCICIOS_MAP[it.exercicioId] ? EXERCICIOS_MAP[it.exercicioId].nome : '') || 'Exercício a validar pelo Jeronimo';
              var alvo = porExercicio[nome] || { nome: nome, registros: 0, ultimaCarga: '', ultimoRpe: '', ultimo: '' };
              if (reg.feito || reg.cargaUsada || reg.rpe) {
                alvo.registros++;
                if (reg.atualizadoEm && (!alvo.ultimo || reg.atualizadoEm > alvo.ultimo)) { alvo.ultimo = reg.atualizadoEm; alvo.ultimaCarga = reg.cargaUsada || alvo.ultimaCarga; alvo.ultimoRpe = reg.rpe || alvo.ultimoRpe; }
                else if (!alvo.ultimo) { alvo.ultimaCarga = reg.cargaUsada || alvo.ultimaCarga; alvo.ultimoRpe = reg.rpe || alvo.ultimoRpe; }
                porExercicio[nome] = alvo;
              }
            });
          });
        });
      });
      adesaoFeitos += feitos; adesaoTotal += total;
    } else {
      adesaoSemTreino++;
      Object.keys(ex).forEach(function (ref) {
        if ((ex[ref] || {}).feito) feitos++;
        if ((ex[ref] || {}).atualizadoEm && (!ultimo || (ex[ref] || {}).atualizadoEm > ultimo)) ultimo = (ex[ref] || {}).atualizadoEm;
      });
    }
    treinosResumo.push({ presc: p, treinoId: p.treinoId, versao: p.versao, status: p.status || 'ativa', atribuidoEm: p.atribuidoEm || '', total: total, feitos: feitos, temTreino: !!treino, ultimo: ultimo });
  });
  var ev = Object.keys(porExercicio).map(function (k) { return porExercicio[k]; });
  ev.sort(function (a, b) { return String(b.ultimo || '').localeCompare(String(a.ultimo || '')); });
  var meds = Object.keys(medidasObj).map(function (k) { return medidasObj[k]; }).filter(function (m) { return m && m.data; });
  meds.sort(function (a, b) { return String(a.data || '').localeCompare(String(b.data || '')); });
  return {
    treinos: treinosResumo,
    treinosFeitos: treinosResumo.filter(function (t) { return t.temTreino && t.total > 0 && t.feitos >= t.total; }).length,
    adesao: adesaoTotal > 0 ? { feitos: adesaoFeitos, total: adesaoTotal, pct: Math.round(adesaoFeitos / adesaoTotal * 100), semTreino: adesaoSemTreino } : null,
    evolucao: ev,
    medidas: meds,
    ultimaMedida: meds.length ? meds[meds.length - 1] : null
  };
}
function renderVisaoAlunoAdmin83(uid, email) {
  var box = document.getElementById('mm10d');
  if (!box) return;
  box.innerHTML = dashEstado('carregando', { titulo: 'Carregando visão do aluno…' });
  dashAdminPapel().then(function (papel) {
    if (papel !== 'admin') {
      box.innerHTML = dashEstado('sem-permissao', { titulo: 'Visão do aluno só para administradores', texto: 'Esta aba exige o papel admin em users/{uid}/role.' });
      return;
    }
    return carregarVisaoAlunoBanco83(uid).then(function (r) {
      if (!r.ok) {
        box.innerHTML = dashEstado('erro', { titulo: 'Não foi possível carregar a visão do aluno', texto: (r.erros || []).join('; '), retry: 'dash-visao' });
        dashLigarRetry(box, function () { renderVisaoAlunoAdmin83(uid, email); });
        return;
      }
      var s = resumirVisaoAluno83(r);
      var h = '<h3 style="margin-top:18px">Visão do aluno — ' + esc(email || uid) + '</h3><p class="n">Fonte: prescricoes/, execucoes/ e medidas/ no banco (só admin lê). Nada aqui é editado.</p>';
      if (!s.treinos.length) {
        h += dashEstado('vazio', { titulo: 'Nenhum treino atribuído a este aluno', texto: 'Atribua um treino na aba Montagem (t9).' });
      } else {
        h += '<h4>Treinos atribuídos (' + s.treinos.length + ' · ' + s.treinosFeitos + ' concluído(s))</h4>' +
          '<div class="tw"><table><thead><tr><th>Treino</th><th>Versão</th><th>Status</th><th>Feitos</th><th>Último registro</th></tr></thead><tbody>' +
          s.treinos.map(function (t) {
            return '<tr><td><b>' + esc(t.treinoId) + '</b></td><td>' + esc(String(t.versao)) + '</td><td>' + esc(t.status) + '</td>' +
              '<td>' + (t.temTreino ? t.feitos + ' de ' + t.total : '<span class="st dr">não confirmado</span> (treino não encontrado)') + '</td>' +
              '<td>' + (t.ultimo ? dashDataBR(t.ultimo) : '—') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
        h += '<h4>Adesão</h4>';
        if (s.adesao) h += '<p class="n"><b>' + s.adesao.feitos + ' de ' + s.adesao.total + ' itens marcados como feitos (' + s.adesao.pct + '%)</b>' + (s.adesao.semTreino ? ' · ' + s.adesao.semTreino + ' treino(s) sem estrutura conhecida (não entram na conta)' : '') + ' — denominador: itens dos treinos atribuídos com estrutura conhecida.</p>';
        else h += '<p class="n"><span class="st dr">não confirmado</span> — nenhum treino com estrutura conhecida para calcular a adesão.</p>';
      }
      if (!s.evolucao.length) h += '<h4>Evolução (cargas e RPE)</h4><p class="n">Sem registros de execução com carga ou RPE ainda.</p>';
      else {
        h += '<h4>Evolução — última carga e último RPE por exercício</h4>' +
          '<div class="tw"><table><thead><tr><th>Exercício</th><th>Registros</th><th>Última carga</th><th>Último RPE</th><th>Último registro</th></tr></thead><tbody>' +
          s.evolucao.map(function (e) {
            return '<tr><td><b>' + esc(e.nome) + '</b></td><td>' + e.registros + '</td><td>' + esc(e.ultimaCarga || '—') + '</td><td>' + esc(e.ultimoRpe || '—') + '</td><td>' + (e.ultimo ? dashDataBR(e.ultimo) : '—') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      }
      h += '<h4>Medidas (' + s.medidas.length + ')</h4>';
      if (!s.medidas.length) h += '<p class="n">Nenhuma medida registrada por este aluno ainda.</p>';
      else {
        var u = s.ultimaMedida;
        h += '<p class="n">Última medida: ' + dashDataBR(u.data) + ' · peso ' + esc(u.pesoKg || '—') + ' · cintura ' + esc(u.cinturaCm || '—') + '</p>' +
          '<div class="tw"><table><thead><tr><th>Data</th><th>Peso</th><th>Cintura</th><th>Observação</th></tr></thead><tbody>' +
          s.medidas.slice().reverse().slice(0, 10).map(function (m) {
            return '<tr><td>' + dashDataBR(m.data) + '</td><td>' + esc(m.pesoKg || '—') + '</td><td>' + esc(m.cinturaCm || '—') + '</td><td>' + esc(m.observacao || '') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      }
      h += '<p class="n">Inadimplência: <span class="st dr">não confirmado</span> — não há fonte de pagamento/recorrência no modelo atual (pagamento único), então não há número a mostrar.</p>';
      box.innerHTML = h;
      box.scrollIntoView({ behavior: 'smooth' });
    });
  }).catch(function () {
    box.innerHTML = dashEstado('erro', { titulo: 'Não foi possível verificar o papel', texto: 'Verifique a conexão e tente de novo.' });
  });
}
function dashCadastrarAluno(nome, email, programaId) {
  var erros = [];
  if (!nome || nome.trim().length < 2) erros.push('nome inválido (mínimo 2 caracteres)');
  if (!/^\S+@\S+\.\S+$/.test(String(email || '').trim().toLowerCase())) erros.push('e-mail inválido');
  if (!programaId) erros.push('escolha um programa');
  if (erros.length) return { ok: false, erros: erros };
  var emailLimpo = String(email).trim().toLowerCase();
  var chave = emailLimpo.replace(/\./g, ',');
  var trecho = { acessos: {} };
  trecho.acessos[chave] = {}; trecho.acessos[chave][programaId] = true;
  var cadastros = dashLerLS('ts_cadastros_alunos_rascunho', []);
  cadastros.push({ nome: nome.trim(), email: emailLimpo, programaId: programaId, em: new Date().toISOString(), por: (typeof ADM !== 'undefined' && ADM && ADM.email) || '' });
  dashSalvarLS('ts_cadastros_alunos_rascunho', cadastros);
  return { ok: true, trecho: JSON.stringify(trecho, null, 1) };
}
/* ---------- relatórios e auditoria (t12) ---------- */
function lerAuditoria() { return dashLerLS('ts_auditoria_admin', []); }
function auditarAdmin(acao, detalhe) {
  try {
    var lista = lerAuditoria();
    lista.push({ em: new Date().toISOString(), por: (typeof ADM !== 'undefined' && ADM && ADM.email) || '', acao: acao, detalhe: detalhe || '' });
    if (lista.length > 500) lista = lista.slice(lista.length - 500);
    dashSalvarLS('ts_auditoria_admin', lista);
    if (typeof renderAuditoriaAdmin === 'function') {
      var t12 = document.getElementById('t12');
      if (t12 && t12.style.display !== 'none') renderAuditoriaAdmin();
    }
  } catch (e) {}
  return true;
}
function dashCSVAlunos() {
  var linhas = [['email', 'uid', 'papel', 'ativo', 'ultimo_login', 'programas_liberados']];
  dashAlunosLista().forEach(function (a) {
    linhas.push([a.email, a.uid, a.role, (a.ativoRascunho !== undefined ? a.ativoRascunho : a.ativo) ? 'ativo' : 'inativo', a.ultimoLogin ? new Date(a.ultimoLogin).toISOString() : '', a.programas.join('; ')]);
  });
  return dashCSV(linhas);
}
function dashCSVVendas() {
  var linhas = [['email', 'produto', 'preco', 'status', 'data']];
  var vendas = (typeof VD !== 'undefined') ? VD : {};
  Object.keys(vendas).forEach(function (k) {
    var x = vendas[k] || {};
    linhas.push([x.email || '', ((typeof PR !== 'undefined' && PR[x.produto]) || {}).titulo || x.produto || '', x.preco || '', x.status || '', x.t ? new Date(x.t).toISOString() : '']);
  });
  return dashCSV(linhas);
}
function dashCSVIndicadores() {
  var rasc = [];
  try { rasc = JSON.parse(localStorage.getItem('ts_atribuicoes_rascunho') || '[]'); } catch (e) {}
  var ind = calcularIndicadores({
    vendas: (typeof VD !== 'undefined') ? VD : {},
    leads: (typeof LD !== 'undefined') ? LD : [],
    acessos: (typeof AC !== 'undefined') ? AC : {},
    produtos: (typeof PR !== 'undefined') ? PR : {},
    funil: (typeof FN !== 'undefined') ? FN : {},
    prescricoesRascunho: rasc
  });
  var linhas = [['indicador', 'valor', 'status', 'fonte', 'observacao']];
  Object.keys(ind).forEach(function (k) {
    linhas.push([k, ind[k].valor == null ? '' : String(ind[k].valor), ind[k].status, ind[k].fonte, ind[k].obs || '']);
  });
  return dashCSV(linhas);
}
function dashCSVAuditoria() {
  var linhas = [['data', 'por', 'acao', 'detalhe']];
  lerAuditoria().forEach(function (a) { linhas.push([a.em || '', a.por || '', a.acao || '', a.detalhe || '']); });
  return dashCSV(linhas);
}
/* Etapa 8-3: CSV da trilha do banco (a lista que a t12 mostra em mm12b). */
function dashCSVAuditoriaBanco83(registros) {
  var linhas = [['data', 'por', 'acao', 'detalhe']];
  (registros || []).forEach(function (a) {
    var em = a.em;
    if (typeof em === 'number') { try { em = new Date(em).toISOString(); } catch (e) {} }
    linhas.push([em || '', a.por || '', a.acao || '', a.detalhe || '']);
  });
  return dashCSV(linhas);
}
function renderAuditoriaAdmin() {
  var box = document.getElementById('mm12');
  if (!box) return;
  dashAdminPapel().then(function (papel) {
    if (papel !== 'admin') {
      box.innerHTML = dashEstado('sem-permissao', { titulo: 'Relatórios e auditoria só para administradores', texto: 'Esta aba exige o papel admin em users/{uid}/role.' });
      return;
    }
    var log = lerAuditoria();
    var trecho = { auditoria: {} };
    log.forEach(function (a, i) { trecho.auditoria['e' + (i + 1)] = a; });
    box.innerHTML = '<p class="n">Trilha de auditoria <b>local</b> (neste aparelho, chave <code>ts_auditoria_admin</code>): ações administrativas desta e de sessões anteriores. O trecho JSON abaixo é o formato para o nó <code>auditoria/</code> no banco (regras da Etapa 2: só admin) — <b>nada foi escrito no banco nesta fase</b>; aplicar o trecho é pendência D-5.</p>' +
      '<div class="two"><button class="s" id="csv-alunos">Exportar alunos (CSV)</button><button class="s" id="csv-vendas">Exportar vendas (CSV)</button></div>' +
      '<div class="two"><button class="s" id="csv-ind">Exportar indicadores (CSV)</button><button class="s" id="csv-aud">Exportar auditoria (CSV)</button></div>' +
      '<p class="n" id="csv-msg"></p>' +
      '<h3>Trilha de auditoria (' + log.length + ' registro(s))</h3>' +
      (log.length ? '<div class="tw"><table><thead><tr><th>Data</th><th>Por</th><th>Ação</th><th>Detalhe</th></tr></thead><tbody>' +
      log.slice().reverse().slice(0, 100).map(function (a) {
        return '<tr><td>' + esc((a.em || '').slice(0, 19).replace('T', ' ')) + '</td><td>' + esc(a.por || '') + '</td><td><b>' + esc(a.acao) + '</b></td><td>' + esc(a.detalhe || '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p class="n">Nenhuma ação registrada ainda neste aparelho.</p>') +
      '<h3>Trecho JSON para auditoria/ (rascunho)</h3>' +
      '<textarea id="tx12" rows="10" readonly>' + esc(JSON.stringify(trecho, null, 1)) + '</textarea>';
    function ligar(id, nome, fn) {
      var b = document.getElementById(id);
      if (!b) return;
      b.onclick = function () {
        var r = dashBaixar(nome, fn());
        var m = document.getElementById('csv-msg');
        if (m) m.textContent = r.ok ? nome + ' exportado.' : 'Não foi possível exportar.';
        if (r.ok) auditarAdmin('relatorio.exportar', nome);
      };
    }
    ligar('csv-alunos', 'alunos.csv', dashCSVAlunos);
    ligar('csv-vendas', 'vendas.csv', dashCSVVendas);
    ligar('csv-ind', 'indicadores.csv', dashCSVIndicadores);
    ligar('csv-aud', 'auditoria.csv', dashCSVAuditoria);
  }).catch(function () {
    box.innerHTML = dashEstado('erro', { titulo: 'Não foi possível verificar o papel', texto: 'Verifique a conexão e tente de novo.', retry: 'dash-aud' });
    dashLigarRetry(box, renderAuditoriaAdmin);
  });
}
