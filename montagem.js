/* Montagem de treinos — Team Spancerski (v13)
   Editor estruturado de treinos (Etapas 5 + 8-1 + 8-3):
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
   - ETAPA 8-1 — ESCRITA REAL NO BANCO (database.rules.json NÃO muda):
     o admin salva o treino em conteudo/treino-estruturado-{id} (+ índice
     em conteudo/treino-estruturado-indice/{id}) e atribui escrevendo
     prescricoes/{uid}/{id} (registro canônico, só admin) + um espelho da
     versão atribuída em conteudo/{prescId} + a concessão
     acessosUid/{uid}/{prescId} = true, que é o que torna o espelho
     legível por aquele aluno — e só por ele.
     Por que conteudo/? É o único nó que o aluno já lê por concessão
     (acessosUid) e que o admin já escreve; o nó treinos/ não existe nas
     regras e seria negado por padrão. O prefixo treino-estruturado-
     evita colisão com os ids de produto em conteudo/; o espelho usa o
     próprio prescId (prefixo presc-), que nunca é id de produto.
     treinos.json continua como fallback/leitura atual: modelos do banco
     com versão maior que a do arquivo sobrescrevem o modelo local na
     aba t9; nada é apagado do arquivo.
   - ETAPA 8-3 — LEITURA DIRETA DA PRESCRIÇÃO + MIGRAÇÃO DA EXECUÇÃO:
     com a regra nova de database.rules.json (prescricoes/{uid} legível
     pelo próprio aluno), carregarPrescricoesBanco() tenta a leitura
     direta do nó próprio e a mescla com a lista do espelho (a direta é
     canônica para status/revogada; o espelho continua sendo a fonte do
     instantâneo do treino). Se a regra ainda não foi publicada, a
     leitura é negada e o fluxo segue só pelo espelho (Etapa 8-1), sem
     quebrar nada. Execução e medidas do aluno migram para o banco
     (execucoes/{uid} e medidas/{uid} — as regras atuais já permitem
     escrita só do próprio aluno e leitura própria + admin):
     registrarExecucao() continua salvando local primeiro (offline) e
     espelha o registro no banco sem bloquear; na primeira sincronização,
     sincronizarExecucoesBanco83() sobe os registros locais existentes
     sem duplicar (só o que falta ou é mais novo, por atualizadoEm) e
     carregarExecucaoBanco83() passa a ler do banco com fallback local.
     O aluno continua sem editar a prescrição — nada aqui escreve em
     prescricoes/ nem em conteudo/.
   - Atribuição: individual ou em lote. O rascunho local (localStorage)
     + trecho JSON versionado CONTINUAM existindo como exportação e
     fallback, mas o botão principal agora é "Salvar no banco" e a
     atribuição escreve de verdade (atribuirTreinoBanco).
   - Execução (aluno): feito, carga usada, RPE e observação por
     série/exercício, guardados no banco (execucoes/{uid}, Etapa 8-3) com
     cópia local neste aparelho como fallback/offline (mesmo padrão da
     Etapa 2). A PRESCRIÇÃO É SOMENTE LEITURA para o aluno: o
     aluno nunca edita a prescrição — registrarExecucao() só escreve nas
     chaves ts_execucao_* e em execucoes/{uid}, nunca toca no treino.
   - Auditoria: cada ação (criar/editar/duplicar/versionar/atribuir/
     revogar/salvar-no-banco) é registrada em auditoria/ no banco
     (só admin lê/escreve, regras já permitem) E no log local da t12
     (auditarAdmin), que continua existindo.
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
      /* Etapa 8-1: na aba t9 do admin, modelos salvos no banco com versão
         maior que a do arquivo sobrescrevem o modelo local (o arquivo
         continua como fallback). Só roda onde existe a lista da t9. */
      if (typeof mesclarModelosBanco === 'function') mesclarModelosBanco();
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
   Mantida como exportação/fallback: gera as prescrições como objetos +
   trecho JSON para o PR e guarda um rascunho local no aparelho do admin.
   A atribuição REAL no banco é atribuirTreinoBanco() (Etapa 8-1), que
   chama esta função depois de escrever — os ids são os mesmos
   (idPrescricao). A prescrição aponta para treinoId+versão. */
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
/* ---------- camada de banco — Etapa 8-1 (escrita real) ----------
   Nós usados (database.rules.json NÃO muda nesta etapa):
   - conteudo/treino-estruturado-{id}: modelo do treino (admin escreve;
     aluno não tem concessão para esta chave, então não lê).
   - conteudo/treino-estruturado-indice/{id}: {versao, salvoEm, salvoPor,
     titulo} — índice barato para a aba t9 saber o que está no banco sem
     ler todos os modelos.
   - prescricoes/{uid}/{id}: registro canônico da atribuição (só admin
     lê/escreve, pelas regras atuais).
   - conteudo/{prescId}: espelho da versão atribuída (presc + treino sem
     historicoVersoes) — o que o aluno lê.
   - acessosUid/{uid}/{prescId} = true: concessão que torna o espelho
     legível por aquele aluno, e só por ele (a regra de conteudo/$p exige
     a concessão; outro aluno não tem a chave, então a leitura é negada).
   - auditoria/: um registro por ação (só admin lê/escreve).
   O nó treinos/ NÃO é usado: não existe nas regras e seria negado.
   Revogar = status 'revogada' em prescricoes/ + espelho e concessão
   apagados (null); o registro em prescricoes/ fica, para auditoria. */
var MODELO_BANCO_PREFIXO = 'treino-estruturado-';
var INDICE_MODELOS_BANCO = 'treino-estruturado-indice';
var TREINOS_BANCO = {};
var PRESCRICOES_BANCO = [];
var PRESCRICOES_BANCO_TREINOS = {};
var PRESCRICOES_BANCO_CARREGADO = false;

function bancoDisponivel() {
  try { return typeof firebase !== 'undefined' && firebase.database && typeof DB === 'function'; }
  catch (e) { return false; }
}
function DBRaiz() { return firebase.database().ref(); }
function chaveModeloBanco(treinoId) { return MODELO_BANCO_PREFIXO + treinoId; }
function idPrescricao(treinoId, versao, uid) {
  return 'presc-' + treinoId + '-v' + versao + '-' + String(uid || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
}
function carimboBanco() {
  try { return firebase.database.ServerValue.TIMESTAMP; } catch (e) { return Date.now(); }
}
function emailAdminBanco() {
  try {
    if (typeof firebase !== 'undefined' && firebase.auth().currentUser) return firebase.auth().currentUser.email || firebase.auth().currentUser.uid || '';
  } catch (e) {}
  return '';
}
/* Auditoria no banco (só admin lê/escreve). Falha de auditoria nunca
   bloqueia a ação principal: resolve {ok:false} e segue. */
function auditarBanco(acao, detalhe, extra) {
  if (!bancoDisponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível'] });
  var reg = { em: carimboBanco(), por: emailAdminBanco(), acao: acao, detalhe: detalhe || '' };
  if (extra) Object.keys(extra).forEach(function (k) { reg[k] = extra[k]; });
  return DB('auditoria').push(reg).then(function () { return { ok: true }; })
    .catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}
/* Salva o treino no banco (modelo + índice, numa única atualização
   multi-caminho) e registra em auditoria/. Atualiza TREINOS/TREINOS_MAP
   para a lista da t9 refletir o que foi salvo. */
function salvarTreinoBanco(t, autor) {
  var v = validarTreino(t);
  if (!v.ok) return Promise.resolve({ ok: false, erros: v.erros });
  if (!bancoDisponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível (Firebase não carregado)'] });
  var c = contarTreino(t);
  t.totalBlocos = c.blocos; t.totalItens = c.itens;
  var agora = new Date().toISOString();
  var copia = JSON.parse(JSON.stringify(t));
  copia.salvoNoBancoEm = agora; copia.salvoNoBancoPor = autor || '';
  var up = {};
  up['conteudo/' + chaveModeloBanco(t.id)] = copia;
  up['conteudo/' + INDICE_MODELOS_BANCO + '/' + t.id] = { versao: t.versao, salvoEm: agora, salvoPor: autor || '', titulo: t.titulo || t.id };
  return DBRaiz().update(up).then(function () {
    TREINOS_MAP[t.id] = JSON.parse(JSON.stringify(t));
    var i = -1;
    for (var k = 0; k < TREINOS.length; k++) if (TREINOS[k].id === t.id) i = k;
    if (i >= 0) TREINOS[i] = TREINOS_MAP[t.id]; else TREINOS.push(TREINOS_MAP[t.id]);
    TREINOS_BANCO[t.id] = { versao: t.versao, salvoEm: agora, salvoPor: autor || '' };
    return auditarBanco('treino.salvo-banco', t.id + ' v' + t.versao, { treinoId: t.id, versao: t.versao })
      .then(function () { return { ok: true, versao: t.versao }; });
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}
/* Na aba t9 do admin, modelos do banco com versão maior que a do arquivo
   sobrescrevem o modelo local. Só roda onde existe a lista da t9 (#mm9):
   na Área do aluno a leitura do índice seria negada (sem concessão) e é
   desnecessária — o aluno lê o treino pelo espelho da prescrição. */
function mesclarModelosBanco() {
  if (!bancoDisponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível'] });
  try { if (!document.getElementById('mm9')) return Promise.resolve({ ok: false, erros: ['fora da aba t9'] }); }
  catch (e) { return Promise.resolve({ ok: false, erros: ['sem DOM'] }); }
  return DB('conteudo/' + INDICE_MODELOS_BANCO).once('value').then(function (s) {
    var indice = s.val() || {};
    TREINOS_BANCO = indice;
    var paraBuscar = Object.keys(indice).filter(function (id) {
      var local = TREINOS_MAP[id];
      return !local || (indice[id].versao || 0) > (local.versao || 0);
    });
    if (!paraBuscar.length) {
      if (typeof renderListaTreinosAdmin === 'function') renderListaTreinosAdmin();
      return { ok: true, atualizados: 0 };
    }
    return Promise.all(paraBuscar.map(function (id) {
      return DB('conteudo/' + chaveModeloBanco(id)).once('value')
        .then(function (s2) { return { id: id, treino: s2.val() }; })
        .catch(function () { return { id: id, treino: null }; });
    })).then(function (res) {
      var n = 0;
      res.forEach(function (r) {
        if (!r.treino || !validarTreino(r.treino).ok) return;
        r.treino.fonteBanco = true;
        TREINOS_MAP[r.id] = r.treino;
        var i = -1;
        for (var k = 0; k < TREINOS.length; k++) if (TREINOS[k].id === r.id) i = k;
        if (i >= 0) TREINOS[i] = r.treino; else TREINOS.push(r.treino);
        n++;
      });
      if (typeof renderListaTreinosAdmin === 'function') renderListaTreinosAdmin();
      return { ok: true, atualizados: n };
    });
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}
/* Resolve e-mail -> uid lendo users/ (só o admin lê users/). O aluno só
   existe em users/ depois de entrar ao menos uma vez; sem perfil, a
   atribuição pelo banco não é possível e a linha volta no erro. */
function resolverAlunoPorEmail(email) {
  if (!bancoDisponivel()) return Promise.resolve(null);
  var alvo = String(email || '').trim().toLowerCase();
  return DB('users').once('value').then(function (s) {
    var v = s.val() || {}, achado = null;
    Object.keys(v).forEach(function (uid) {
      if (String((v[uid] || {}).email || '').toLowerCase() === alvo) achado = uid;
    });
    return achado;
  }).catch(function () { return null; });
}
/* Atribuição real no banco, individual ou em lote. Escreve, por aluno,
   prescricoes/{uid}/{id} + espelho em conteudo/{id} + concessão em
   acessosUid/{uid}/{id}, tudo numa única atualização multi-caminho, e
   registra cada atribuição em auditoria/. Mantém o rascunho local +
   trecho JSON (atribuirTreino) como exportação/fallback. Retorna
   {ok, prescricoes, erros}: erros de resolução não cancelam os acertos. */
function atribuirTreinoBanco(treinoId, versao, entradas, atribuidoPor) {
  var t = TREINOS_MAP[treinoId];
  if (!t) return Promise.resolve({ ok: false, erros: ['treino não encontrado: ' + treinoId] });
  if (t.versao !== versao) return Promise.resolve({ ok: false, erros: ['versão ' + versao + ' não é a atual do treino (atual: ' + t.versao + ')'] });
  if (!bancoDisponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível (Firebase não carregado)'] });
  var linhas = (entradas || []).map(function (e) { return String(e || '').trim(); }).filter(Boolean);
  if (!linhas.length) return Promise.resolve({ ok: false, erros: ['informe ao menos um aluno (uid ou e-mail)'] });
  var agora = new Date().toISOString();
  var resolucoes = linhas.map(function (linha) {
    if (linha.indexOf('@') < 0) return Promise.resolve({ entrada: linha, uid: linha, email: '' });
    return resolverAlunoPorEmail(linha).then(function (uid) { return { entrada: linha, uid: uid, email: linha }; });
  });
  return Promise.all(resolucoes).then(function (resolvidos) {
    var ok = resolvidos.filter(function (r) { return !!r.uid; });
    var erros = resolvidos.filter(function (r) { return !r.uid; })
      .map(function (r) { return 'aluno não encontrado em users/: ' + r.entrada + ' (o aluno precisa ter entrado ao menos uma vez)'; });
    if (!ok.length) return { ok: false, erros: erros.length ? erros : ['nenhum aluno resolvido'] };
    /* Instantâneo da versão atribuída, sem o histórico de versões (o
       histórico fica no modelo; o espelho é o que o aluno lê). */
    var snap = JSON.parse(JSON.stringify(t));
    delete snap.historicoVersoes;
    var up = {}, prescs = [];
    ok.forEach(function (r) {
      var presc = { id: idPrescricao(treinoId, versao, r.uid), treinoId: treinoId, versao: versao,
        alunoUid: r.uid, alunoEmail: r.email || '', atribuidoPor: atribuidoPor || '',
        atribuidoEm: agora, status: 'ativa' };
      prescs.push(presc);
      up['prescricoes/' + r.uid + '/' + presc.id] = presc;
      up['conteudo/' + presc.id] = { presc: presc, treino: snap };
      up['acessosUid/' + r.uid + '/' + presc.id] = true;
    });
    return DBRaiz().update(up).then(function () {
      try { atribuirTreino(treinoId, versao, ok.map(function (r) { return r.uid; }), atribuidoPor); } catch (e) {}
      var jobs = prescs.map(function (p) {
        return auditarBanco('treino.atribuido-banco', p.treinoId + ' v' + p.versao + ' → ' + (p.alunoEmail || p.alunoUid),
          { treinoId: p.treinoId, versao: p.versao, alunoUid: p.alunoUid, prescId: p.id });
      });
      return Promise.all(jobs).then(function () { return { ok: true, prescricoes: prescs, erros: erros }; });
    }).catch(function (e) { return { ok: false, prescricoes: [], erros: erros.concat([String(e && e.message || e)]) }; });
  });
}
/* Revoga: marca 'revogada' em prescricoes/ e apaga espelho + concessão —
   o aluno deixa de ver o treino. O registro em prescricoes/ fica, para
   auditoria. */
function revogarAtribuicaoBanco(presc) {
  if (!presc || !presc.id || !presc.alunoUid) return Promise.resolve({ ok: false, erros: ['prescrição inválida'] });
  if (!bancoDisponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível'] });
  var up = {};
  up['prescricoes/' + presc.alunoUid + '/' + presc.id + '/status'] = 'revogada';
  up['conteudo/' + presc.id] = null;
  up['acessosUid/' + presc.alunoUid + '/' + presc.id] = null;
  return DBRaiz().update(up).then(function () {
    return auditarBanco('treino.atribuicao-revogada', presc.treinoId + ' v' + presc.versao + ' → ' + (presc.alunoEmail || presc.alunoUid),
      { treinoId: presc.treinoId, versao: presc.versao, alunoUid: presc.alunoUid, prescId: presc.id })
      .then(function () { return { ok: true }; });
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}
/* Lista as prescrições do banco (só admin lê prescricoes/), opcionalmente
   filtradas por treino. Volume pequeno (um registro por atribuição). */
function listarPrescricoesBanco(treinoId) {
  if (!bancoDisponivel()) return Promise.resolve([]);
  return DB('prescricoes').once('value').then(function (s) {
    var v = s.val() || {}, lista = [];
    Object.keys(v).forEach(function (uid) {
      Object.keys(v[uid] || {}).forEach(function (id) {
        var p = v[uid][id];
        if (p && (!treinoId || p.treinoId === treinoId)) lista.push(p);
      });
    });
    lista.sort(function (a, b) { return String(b.atribuidoEm || '').localeCompare(String(a.atribuidoEm || '')); });
    return lista;
  }).catch(function () { return []; });
}
/* ---------- leitura do aluno a partir do banco (Etapa 8-1 + 8-3) ----------
   O aluno lê SÓ as suas concessões em acessosUid/{uid} e, para cada chave
   presc-*, o espelho em conteudo/{chave} — e, desde a Etapa 8-3 (regra
   nova), o próprio nó prescricoes/{uid} (só o dele; a leitura de outro
   aluno continua negada). Nunca lê o dado de outro aluno. Enquanto a
   regra nova não estiver publicada, só o espelho funciona. */
function carregarPrescricoesBanco(uid) {
  if (!uid || !bancoDisponivel()) return Promise.resolve({ ok: false, total: 0, erros: ['banco indisponível'] });
  return DB('acessosUid/' + uid).once('value').then(function (s) {
    var mapa = s.val() || {};
    var chaves = Object.keys(mapa).filter(function (k) { return mapa[k] === true && k.indexOf('presc-') === 0; });
    if (!chaves.length) return [];
    return Promise.all(chaves.map(function (k) {
      return DB('conteudo/' + k).once('value').then(function (s2) { return s2.val(); }).catch(function () { return null; });
    })).then(function (espelhos) {
      var lista = [];
      espelhos.forEach(function (e) {
        if (!e || !e.presc || !e.treino) return;
        if (e.presc.status === 'revogada') return;
        lista.push(e.presc);
        PRESCRICOES_BANCO_TREINOS[e.presc.id] = e.treino;
      });
      return lista;
    });
  }).then(function (lista) {
    /* Etapa 8-3: leitura direta do nó próprio prescricoes/{uid} (regra
       nova). A lista direta é canônica para status/revogada; o espelho
       continua sendo a fonte do instantâneo do treino. Se a regra ainda
       não foi publicada, a leitura é negada e segue só o espelho. */
    return DB('prescricoes/' + uid).once('value').then(function (s) {
      var v = s.val() || {};
      var porId = {};
      lista.forEach(function (p) { porId[p.id] = p; });
      Object.keys(v).forEach(function (id) {
        var p = v[id];
        if (!p) return;
        if (p.status === 'revogada') { delete porId[id]; return; }
        if (!porId[id]) porId[id] = p;
        else porId[id].status = p.status;
      });
      var final = Object.keys(porId).map(function (k) { return porId[k]; });
      final.sort(function (a, b) { return String(b.atribuidoEm || '').localeCompare(String(a.atribuidoEm || '')); });
      PRESCRICOES_BANCO = final;
      PRESCRICOES_BANCO_CARREGADO = true;
      return { ok: true, total: final.length, viaDireta: true };
    }).catch(function () {
      PRESCRICOES_BANCO = lista;
      PRESCRICOES_BANCO_CARREGADO = true;
      return { ok: true, total: lista.length, viaDireta: false };
    });
  }).catch(function (e) {
    PRESCRICOES_BANCO_CARREGADO = true;
    return { ok: false, total: 0, erros: [String(e && e.message || e)] };
  });
}
function lerPrescricoesBancoCache() { return PRESCRICOES_BANCO.slice(); }
/* Treino de uma prescrição: instantâneo do espelho do banco quando houver,
   senão o modelo de treinos.json (fallback). */
function treinoDePresc(presc) {
  if (!presc) return null;
  if (PRESCRICOES_BANCO_TREINOS[presc.id]) return PRESCRICOES_BANCO_TREINOS[presc.id];
  return TREINOS_MAP[presc.treinoId] || null;
}

function gerarTrechoTreino(t) {
  var v = validarTreino(t);
  if (!v.ok) return { ok: false, erros: v.erros };
  return { ok: true, trecho: JSON.stringify(t, null, 1) };
}
/* O aluno importa a atribuição no próprio aparelho (fallback local da
   Etapa 8-1: a atribuição pelo banco não precisa disto): cola o trecho
   gerado pelo admin. */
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
  /* Etapa 8-3: espelha o registro no banco sem bloquear o salvamento local.
     Falha no banco (offline, regra) não desfaz o local — a sincronização
     sobe o que faltou na próxima abertura (sincronizarExecucoesBanco83). */
  try { registrarExecucaoBanco83(uid, prescricaoId, refItem, ex[refItem]); } catch (e) {}
  return { ok: true };
}

/* ---------- execução e medidas no banco (Etapa 8-3) ----------
   Nós execucoes/{uid} e medidas/{uid}: as regras atuais já permitem
   escrita SÓ pelo próprio aluno e leitura própria + admin — nenhuma
   mudança de regra. O aluno nunca escreve em prescricoes/ nem em
   conteudo/; o admin nunca escreve aqui (só lê, na visão do aluno). */
function validarRegistroExecucao83(reg) {
  var r = reg || {};
  var carga = String(r.cargaUsada || '').slice(0, 40);
  var obs = String(r.observacao || '').slice(0, 200);
  var rpe = String(r.rpe || '').trim();
  if (rpe !== '' && !/^(10|[0-9])([.,][0-9])?$/.test(rpe)) return { ok: false, erros: ['RPE inválido (0–10)'] };
  var series = {};
  Object.keys(r.series || {}).forEach(function (n) {
    var s = r.series[n] || {};
    series[n] = { feito: !!s.feito, cargaUsada: String(s.cargaUsada || '').slice(0, 40), rpe: String(s.rpe || '').slice(0, 6) };
  });
  return { ok: true, reg: { feito: !!r.feito, cargaUsada: carga, rpe: rpe, observacao: obs, series: series, atualizadoEm: r.atualizadoEm || new Date().toISOString() } };
}
function validarMedida83(m) {
  var d = m || {};
  var data = String(d.data || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return { ok: false, erros: ['data inválida'] };
  return { ok: true, reg: { data: data, pesoKg: String(d.pesoKg || '').slice(0, 12), cinturaCm: String(d.cinturaCm || '').slice(0, 12), observacao: String(d.observacao || '').slice(0, 200), registradoEm: d.registradoEm || new Date().toISOString() } };
}
function registrarExecucaoBanco83(uid, prescId, ref, reg) {
  if (!uid || uid === 'anonimo' || !prescId || !ref || !bancoDisponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível'] });
  var v = validarRegistroExecucao83(reg);
  if (!v.ok) return Promise.resolve(v);
  return DB('execucoes/' + uid + '/' + prescId + '/' + ref).set(v.reg)
    .then(function () { return { ok: true }; })
    .catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}
/* Sobe os registros locais existentes para o banco, sem duplicar: só o que
   falta no banco ou é mais novo que o que está lá (por atualizadoEm). Não
   apaga nada do local — o local continua como cópia/offline. */
function sincronizarExecucoesBanco83(uid) {
  if (!uid || uid === 'anonimo' || !bancoDisponivel()) return Promise.resolve({ ok: false, total: 0, erros: ['banco indisponível'] });
  var chaves = [];
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf('ts_execucao_' + uid + '_') === 0) chaves.push(k);
    }
  } catch (e) { return Promise.resolve({ ok: false, total: 0, erros: ['não foi possível ler os registros locais'] }); }
  if (!chaves.length) return Promise.resolve({ ok: true, total: 0 });
  return DB('execucoes/' + uid).once('value').then(function (s) {
    var noBanco = s.val() || {};
    var up = {}, n = 0;
    chaves.forEach(function (k) {
      var prescId = k.slice(('ts_execucao_' + uid + '_').length);
      var local = lerExecucao(uid, prescId);
      Object.keys(local).forEach(function (ref) {
        var atual = (noBanco[prescId] || {})[ref];
        if (atual && String(atual.atualizadoEm || '') >= String((local[ref] || {}).atualizadoEm || '')) return;
        var v = validarRegistroExecucao83(local[ref]);
        if (!v.ok) return;
        up[prescId + '/' + ref] = v.reg; n++;
      });
    });
    if (!n) return { ok: true, total: 0 };
    return DB('execucoes/' + uid).update(up).then(function () { return { ok: true, total: n }; });
  }).catch(function (e) { return { ok: false, total: 0, erros: [String(e && e.message || e)] }; });
}
/* Lê a execução do banco e mescla com o local: o banco vence por ref quando
   é mais novo; sem banco (offline/regra), o local vale sozinho. */
function carregarExecucaoBanco83(uid, prescId) {
  if (!uid || uid === 'anonimo' || !prescId || !bancoDisponivel()) return Promise.resolve({ ok: false, total: 0, erros: ['banco indisponível'] });
  return DB('execucoes/' + uid + '/' + prescId).once('value').then(function (s) {
    var doBanco = s.val() || {};
    var local = lerExecucao(uid, prescId);
    var mesclado = JSON.parse(JSON.stringify(local));
    var n = 0;
    Object.keys(doBanco).forEach(function (ref) {
      var b = doBanco[ref] || {}, l = local[ref] || {};
      if (!l.atualizadoEm || String(b.atualizadoEm || '') >= String(l.atualizadoEm || '')) { mesclado[ref] = b; n++; }
    });
    try { localStorage.setItem(chaveExecucao(uid, prescId), JSON.stringify(mesclado)); } catch (e) {}
    return { ok: true, total: n };
  }).catch(function (e) { return { ok: false, total: 0, erros: [String(e && e.message || e)] }; });
}
/* Medidas: mesma lógica — sobe as locais que faltam no banco (dedupe por
   registradoEm + data + peso + cintura) e lê do banco com fallback local. */
function registrarMedidaBanco83(uid, medida) {
  if (!uid || uid === 'anonimo' || !bancoDisponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível'] });
  var v = validarMedida83(medida);
  if (!v.ok) return Promise.resolve(v);
  return DB('medidas/' + uid).push(v.reg)
    .then(function () { return { ok: true }; })
    .catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}
function chaveMedidaDedupe83(m) { return [m.registradoEm || '', m.data || '', m.pesoKg || '', m.cinturaCm || ''].join('|'); }
function sincronizarMedidasBanco83(uid) {
  if (!uid || uid === 'anonimo' || !bancoDisponivel()) return Promise.resolve({ ok: false, total: 0, erros: ['banco indisponível'] });
  var locais = [];
  try { locais = JSON.parse(localStorage.getItem('ts_medidas_' + uid) || '[]'); } catch (e) { locais = []; }
  if (!Array.isArray(locais) || !locais.length) return Promise.resolve({ ok: true, total: 0 });
  return DB('medidas/' + uid).once('value').then(function (s) {
    var noBanco = s.val() || {};
    var vistos = {};
    Object.keys(noBanco).forEach(function (k) { vistos[chaveMedidaDedupe83(noBanco[k] || {})] = true; });
    var n = 0, jobs = [];
    locais.forEach(function (m) {
      var v = validarMedida83(m);
      if (!v.ok) return;
      if (vistos[chaveMedidaDedupe83(v.reg)]) return;
      vistos[chaveMedidaDedupe83(v.reg)] = true; n++;
      jobs.push(DB('medidas/' + uid).push(v.reg));
    });
    if (!jobs.length) return { ok: true, total: 0 };
    return Promise.all(jobs).then(function () { return { ok: true, total: n }; });
  }).catch(function (e) { return { ok: false, total: 0, erros: [String(e && e.message || e)] }; });
}
function carregarMedidasBanco83(uid) {
  if (!uid || uid === 'anonimo' || !bancoDisponivel()) return Promise.resolve({ ok: false, total: 0, erros: ['banco indisponível'] });
  return DB('medidas/' + uid).once('value').then(function (s) {
    var doBanco = s.val() || {};
    var lista = Object.keys(doBanco).map(function (k) { return doBanco[k]; }).filter(function (m) { return m && validarMedida83(m).ok; });
    var locais = [];
    try { locais = JSON.parse(localStorage.getItem('ts_medidas_' + uid) || '[]'); } catch (e) { locais = []; }
    if (!Array.isArray(locais)) locais = [];
    var vistos = {}, mesclado = [];
    lista.concat(locais).forEach(function (m) {
      var chave = chaveMedidaDedupe83(m);
      if (vistos[chave]) return;
      vistos[chave] = true; mesclado.push(m);
    });
    mesclado.sort(function (a, b) { return String(a.data || '').localeCompare(String(b.data || '')); });
    try { localStorage.setItem('ts_medidas_' + uid, JSON.stringify(mesclado)); } catch (e) {}
    return { ok: true, total: lista.length };
  }).catch(function (e) { return { ok: false, total: 0, erros: [String(e && e.message || e)] }; });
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
    '<p class="n">' + feitos + ' de ' + total + ' exercícios registrados (salvo no banco, com cópia neste aparelho)</p></div>';
  return h;
}

/* ---------- lista de treinos atribuídos na Área do aluno ---------- */
function renderTreinosAluno() {
  var box = document.getElementById('treinos-atribuidos');
  if (!box) return;
  var uid = uidAtualMontagem();
  var atribuicoes = lerAtribuicoesAluno(uid);
  /* Etapa 8-1: prescrições do banco (espelhos em conteudo/) entram junto
     com as locais; o banco vence em caso de mesmo id. */
  var doBanco = lerPrescricoesBancoCache();
  if (doBanco.length) {
    var vistos = {};
    atribuicoes.forEach(function (p) { vistos[p.id] = p; });
    doBanco.forEach(function (p) { vistos[p.id] = p; });
    atribuicoes = Object.keys(vistos).map(function (k) { return vistos[k]; });
  }
  var meus = window.MEUS_IDS || [];
  var modelosAcesso = TREINOS.filter(function (t) {
    return t.origem === 'previa' && meus.indexOf(t.id) >= 0;
  });
  var h = '<h2 style="margin-top:26px">Meus treinos (montagem estruturada)</h2>' +
    '<p class="n">Versão estruturada dos treinos: semanas, sessões, blocos com método e itens. ' +
    'A prescrição é somente leitura; o registro de execução fica salvo no banco (execucoes/{uid}, com cópia neste aparelho). ' +
    'Treinos atribuídos pelo treinador aparecem aqui direto do banco (só você lê a sua atribuição).</p>';
  if (!atribuicoes.length && !modelosAcesso.length) {
    h += '<p class="n">Nenhum treino estruturado atribuído ainda. Os programas liberados para você aparecem aqui com a versão estruturada (modelo v1) quando houver.</p>';
  }
  if (atribuicoes.length) {
    h += '<h3>Atribuídos a você</h3><div class="pgs">' + atribuicoes.map(function (p) {
      var t = treinoDePresc(p);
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
    '<p class="n">Cole o trecho JSON gerado pelo treinador na aba Montagem do painel. Ele fica salvo só neste aparelho (fallback — a atribuição pelo banco não precisa disto).</p>' +
    '<textarea id="imp-presc" rows="4" placeholder=\'[{"id":"presc-...","treinoId":"...","versao":1,"alunoUid":"..."}]\'></textarea>' +
    '<button class="s" id="imp-presc-btn">Importar atribuição</button> <span class="n" id="imp-presc-msg"></span></details>' +
    '<div id="treino-atribuido-detalhe"></div>';
  box.innerHTML = h;
  /* Etapa 8-1: busca as prescrições do banco uma vez por carregamento da
     página e redesenha quando chegarem — sem elas, só o fallback local
     aparece. Também redesenha o dashboard do aluno, que usa as mesmas
     prescrições. */
  if (!PRESCRICOES_BANCO_CARREGADO && typeof carregarPrescricoesBanco === 'function') {
    PRESCRICOES_BANCO_CARREGADO = 'carregando';
    carregarPrescricoesBanco(uid).then(function () {
      renderTreinosAluno();
      if (typeof renderDashAluno === 'function') { try { renderDashAluno(); } catch (e) {} }
    });
  }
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
  var presc = null;
  lerPrescricoesBancoCache().forEach(function (p) { if (p.id === prescId) presc = p; });
  if (!presc) presc = lerAtribuicoesAluno(uid).filter(function (p) { return p.id === prescId; })[0];
  if (!presc) return;
  var treino = treinoDePresc(presc);
  if (!treino) { alert('Treino ' + presc.treinoId + ' (versão ' + presc.versao + ') não encontrado — nem no banco nem em treinos.json. Fale com o treinador.'); return; }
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
  /* Etapa 8-3: busca a execução do banco (outro aparelho, ou registro
     anterior) e redesenha se chegou algo mais novo; sem banco, o local
     vale sozinho. */
  if (typeof carregarExecucaoBanco83 === 'function') {
    carregarExecucaoBanco83(uid, presc.id).then(function (r) {
      if (r.ok && r.total) mostrarTreinoAtribuido(presc, treino);
    });
  }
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
