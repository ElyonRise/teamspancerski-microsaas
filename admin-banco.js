/* Camada de banco das abas t6/t7/t8 — Team Spancerski (v12, Etapa 8-2)
   Edição real no painel, salvando de verdade no Realtime Database.
   Carregar DEPOIS de montagem.js (reusa bancoDisponivel, emailAdminBanco,
   auditarBanco e DB) e ANTES do script inline de admin.html:
     <script src="montagem.js?v=12"></script>
     <script src="admin-banco.js?v=12"></script>

   NÓS (database.rules.json NÃO muda nesta etapa):
   - exercicios/{id} .............. leitura PÚBLICA (.read true), escrita só admin.
     O objeto salvo é a ficha completa (mesmo formato de exercicios.json)
     + atualizadoEm/atualizadoPor; quando o vídeo é aprovado, o vídeo ganha
     aprovadoPor/aprovadoEm (quem aprovou e quando — a aprovação final
     continua sendo validação manual do Jeronimo).
   - metodos/{id} ................. leitura PÚBLICA, escrita só admin.
     O objeto salvo é a ficha SEM o campo `regra`: a regra integral NUNCA
     é editável no painel (nem campo no formulário, nem escrita) e só muda
     via PR versionado em metodos.json. A leitura mescla o banco sobre o
     arquivo e sempre usa a `regra` do arquivo.
   - conteudo/modulos-mulheres/{id}  escrita e leitura só admin.
     Por que conteudo/? Não existe um nó `modulos-mulheres/` nas regras e
     um nó novo seria negado por padrão (raiz .read/.write false); criar o
     nó é mudança de regra, que fica para a Etapa 3 desta Etapa 8 (junto
     com o guia de publicação). conteudo/ é o nó que o admin já escreve
     (Etapa 8-1) e o prefixo `modulos-mulheres/` nunca colide com id de
     produto nem com `treino-estruturado-*`. Consequência: a vitrine
     pública (anônima) NÃO lê estes overrides — continua lendo
     modulos-mulheres.json até a mudança de regra da Etapa 3; o painel
     (admin) lê e escreve. A ativação para venda continua em t2
     (produtos/{id}.ativo); o `ativo` editado aqui é o flag editorial.
   - auditoria/ ................... só admin lê/escreve. Cada ação grava
     um registro com acao, detalhe, por (e-mail admin), em (timestamp) e
     os campos alterados com antes/depois.

   INVARIANTES (nunca quebrados aqui):
   - O nome do exercício nunca é editado (vem de videos.json); o id
     também não. O banco só guarda edições dos 106 exercícios do arquivo:
     nunca cria exercício novo na vitrine (override de id fora do arquivo
     é ignorado na leitura).
   - Os 16 métodos e os 10 módulos são os do arquivo; o banco só
     sobrescreve por id. Os 17 métodos restantes continuam "a definir
     pelo Jeronimo" — nada inventado.
   - Módulos 8 (inchaço) e 9 (linfedema): `avisoMedico` e
     `avisosSeguranca` NUNCA são editáveis no painel (só exibição) e o
     salvamento recusa qualquer mudança neles; `exercicios` (com os vídeos
     pendentes) também nunca muda por aqui. Textos com frase proibida
     (cura, garantido, resultado em 3 dias, sem esforço, tratamento
     definitivo, elimine celulite etc.) são recusados antes de escrever.
   - Embed de vídeo só aparece quando video.status === 'aprovado' (regra
     já aplicada em biblioteca.js/mulheres.js); URLs /shorts/ são sempre
     rejeitadas na validação, antes de qualquer escrita.
   - Nada é apagado sem confirmação explícita no painel + registro em
     auditoria/: a única "exclusão" aqui é "Reverter ao arquivo", que
     apaga só o override do banco (o arquivo continua intacto) e exige
     confirm() + registra em auditoria/.
   - O arquivo JSON continua sendo o fallback: sem banco (ou sem rede),
     a vitrine e o painel leem só o arquivo. */
var ADMIN_BANCO_VERSAO = 12;

/* Nó de cada tipo no banco. */
var NOS_BANCO_82 = {
  exercicio: 'exercicios',
  metodo: 'metodos',
  modulo: 'conteudo/modulos-mulheres'
};
var ACOES_BANCO_82 = {
  exercicio: 'exercicio',
  metodo: 'metodo',
  modulo: 'modulo'
};

/* ---------- disponibilidade / autor / auditoria (reuso da Etapa 8-1) ---------- */
function banco82Disponivel() {
  try {
    if (typeof bancoDisponivel === 'function') return bancoDisponivel();
    return typeof firebase !== 'undefined' && firebase.database && typeof DB === 'function';
  } catch (e) { return false; }
}
function email82() {
  try {
    if (typeof emailAdminBanco === 'function') return emailAdminBanco();
    if (typeof firebase !== 'undefined' && firebase.auth().currentUser) return firebase.auth().currentUser.email || firebase.auth().currentUser.uid || '';
  } catch (e) {}
  return '';
}
/* Auditoria no banco; falha de auditoria nunca bloqueia a ação principal
   (mesmo contrato de auditarBanco, da Etapa 8-1). */
function auditar82(acao, detalhe, extra) {
  if (typeof auditarBanco === 'function') return auditarBanco(acao, detalhe, extra);
  if (!banco82Disponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível'] });
  var reg = { em: Date.now(), por: email82(), acao: acao, detalhe: detalhe || '' };
  if (extra) Object.keys(extra).forEach(function (k) { reg[k] = extra[k]; });
  return DB('auditoria').push(reg).then(function () { return { ok: true }; })
    .catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}

/* ---------- validação ---------- */
/* Frases proibidas nos textos dos módulos (linguagem responsável). A
   comparação ignora caixa e acentos; a lista cobre as expressões do
   spec consolidado e variantes próximas. */
var FRASES_PROIBIDAS_MODULOS = [
  'cura', 'curar', 'curam', 'tratamento definitivo', 'elimine celulite',
  'eliminar celulite', 'acabe com a celulite', 'acabar com a celulite',
  'garantido', 'garantia de resultado', 'resultado garantido',
  'resultado em 3 dias', 'em 3 dias', 'em apenas 3 dias',
  'sem esforço', 'sem esforco', 'derreta a gordura', 'derreter a gordura',
  'emagreca sem', 'emagreça sem', 'milagre', 'secar em', '100% garantido'
];
function normalizarTexto82(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function escaparRegex82(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
/* Casa por palavra/expressão inteira (com fronteira de palavra): sem isso,
   "procura" casaria com "cura" e "procurar ajuda" seria recusado à toa. */
function validarTextoModulo82(texto) {
  var t = normalizarTexto82(texto), achadas = [];
  FRASES_PROIBIDAS_MODULOS.forEach(function (f) {
    if (!f) return;
    var re = new RegExp('\\b' + escaparRegex82(normalizarTexto82(f)) + '\\b');
    if (re.test(t)) achadas.push(f);
  });
  return { ok: achadas.length === 0, frases: achadas };
}
/* youtubeId: 11 caracteres [A-Za-z0-9_-]. /shorts/ é sempre rejeitado. */
function ytIdValido82(s) { return /^[\w-]{11}$/.test(String(s || '')); }
function validarVideoExercicio82(video) {
  var v = video || {}, erros = [];
  var st = v.status || 'pendente';
  if (['pendente', 'aprovado', 'desativado'].indexOf(st) < 0) erros.push('status de vídeo inválido: ' + st);
  if (v.url && /shorts\//i.test(String(v.url))) erros.push('URLs /shorts/ são rejeitadas — use o link normal do vídeo (watch?v=...)');
  if (v.youtubeId && !ytIdValido82(v.youtubeId)) erros.push('youtubeId inválido (precisa ter 11 caracteres)');
  if (st === 'aprovado' && !ytIdValido82(v.youtubeId)) erros.push('para aprovar o vídeo é preciso um youtubeId válido');
  return { ok: erros.length === 0, erros: erros };
}
function validarExercicioBanco82(e) {
  var erros = [];
  if (!e || !e.id) erros.push('exercício sem id');
  if (!e || !e.nome) erros.push('exercício sem nome (o nome vem de videos.json)');
  var v = validarVideoExercicio82(e ? e.video : null);
  if (!v.ok) erros = erros.concat(v.erros);
  return { ok: erros.length === 0, erros: erros };
}
function validarMetodoBanco82(m) {
  var erros = [];
  if (!m || !m.id) erros.push('método sem id');
  if (!m || !m.nome) erros.push('método sem nome');
  if (m && m.regra !== undefined) erros.push('o campo `regra` nunca vai para o banco — ele só muda via PR versionado');
  return { ok: erros.length === 0, erros: erros };
}
/* Campos editáveis do módulo (o resto — id, exercicios, video, capa.arquivo,
   avisoMedico, avisosSeguranca, ctaConsultoria, progresso, categoria,
   modalidade, preco, gatilho — não muda por aqui). */
var CAMPOS_EDITAVEIS_MODULO_82 = ['titulo', 'subtitulo', 'descricao', 'publicoAlvo', 'objetivo',
  'nivel', 'duracao', 'duracaoMin', 'equipamento', 'frequencia',
  'categoriasMulheres', 'inclui', 'ativo'];
var CAMPOS_TEXTO_MODULO_82 = ['titulo', 'subtitulo', 'descricao', 'publicoAlvo', 'objetivo', 'inclui'];
function validarModuloBanco82(antes, depois) {
  var erros = [];
  if (!depois || !depois.id) erros.push('módulo sem id');
  if (!depois || !depois.titulo) erros.push('módulo sem título');
  /* Linguagem responsável nos campos editáveis de texto. */
  var frases = [];
  CAMPOS_TEXTO_MODULO_82.forEach(function (c) {
    var r = validarTextoModulo82(depois[c]);
    if (!r.ok) frases.push(c + ': ' + r.frases.join(', '));
  });
  if (frases.length) erros.push('frase proibida em ' + frases.join(' | '));
  /* Aviso médico e avisos de segurança: texto exato aprovado, imutável. */
  if (JSON.stringify((antes || {}).avisoMedico || '') !== JSON.stringify(depois.avisoMedico || '')) {
    erros.push('avisoMedico não pode ser alterado no painel (texto exato aprovado)');
  }
  if (JSON.stringify((antes || {}).avisosSeguranca || []) !== JSON.stringify(depois.avisosSeguranca || [])) {
    erros.push('avisosSeguranca não podem ser alterados no painel (texto exato aprovado)');
  }
  /* Exercícios e vídeos do módulo: nunca mudam por aqui (seguem pendentes
     até validação manual do Jeronimo). */
  if (JSON.stringify((antes || {}).exercicios || []) !== JSON.stringify(depois.exercicios || [])) {
    erros.push('os exercícios do módulo não podem ser alterados nesta aba');
  }
  if (JSON.stringify((antes || {}).video || {}) !== JSON.stringify(depois.video || {})) {
    erros.push('o vídeo do módulo não pode ser alterado nesta aba (segue pendente até validação manual)');
  }
  /* Capa: só o status é editável (a validar/aprovado); arquivo e tipo não. */
  var capaA = (antes || {}).capa || {}, capaD = depois.capa || {};
  if (capaA.arquivo !== capaD.arquivo || capaA.tipo !== capaD.tipo) {
    erros.push('o arquivo e o tipo da capa do módulo não podem ser alterados nesta aba');
  }
  if (capaD.status !== undefined && ['a validar', 'aprovado'].indexOf(capaD.status) < 0) {
    erros.push('status de capa inválido: ' + capaD.status);
  }
  return { ok: erros.length === 0, erros: erros };
}

/* ---------- diff antes/depois (só os campos que mudaram) ---------- */
function achatar82(obj, prefixo, fora) {
  var o = obj || {};
  Object.keys(o).forEach(function (k) {
    var chave = prefixo ? prefixo + '.' + k : k;
    var v = o[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) achatar82(v, chave, fora);
    else fora[chave] = v;
  });
  return fora;
}
function diffAntesDepois82(antes, depois) {
  var a = achatar82(antes || {}, '', {}), d = achatar82(depois || {}, '', {});
  var chaves = {};
  Object.keys(a).forEach(function (k) { chaves[k] = 1; });
  Object.keys(d).forEach(function (k) { chaves[k] = 1; });
  var alt = [];
  Object.keys(chaves).sort().forEach(function (k) {
    var sa = JSON.stringify(a[k]), sd = JSON.stringify(d[k]);
    if (sa !== sd) alt.push({ campo: k, antes: a[k], depois: d[k] });
  });
  return alt;
}
function resumoDiff82(alt) {
  return (alt || []).map(function (x) {
    return x.campo + ': ' + JSON.stringify(x.antes) + ' → ' + JSON.stringify(x.depois);
  }).join('\n');
}

/* ---------- merge arquivo + banco (painel) ----------
   O banco vence por id; ids fora do arquivo são ignorados (o banco nunca
   cria entrada nova no catálogo); `preservar` lista campos que sempre vêm
   do arquivo (ex.: `regra` nos métodos). Sub-objetos video/capa mesclam
   por campo. Devolve {lista, idsBanco, atualizados}. */
function mesclarComBanco82(listaArquivo, overrides, preservar) {
  var ov = overrides || {}, pres = preservar || [], idsBanco = [], n = 0;
  var lista = (listaArquivo || []).map(function (item) {
    var o = ov[item.id];
    if (!o) return item;
    var m = JSON.parse(JSON.stringify(item));
    Object.keys(o).forEach(function (k) {
      if (pres.indexOf(k) >= 0) return;
      m[k] = JSON.parse(JSON.stringify(o[k]));
    });
    ['video', 'capa'].forEach(function (sub) {
      if (o[sub] && typeof o[sub] === 'object') {
        m[sub] = Object.assign({}, item[sub] || {}, o[sub]);
      }
    });
    pres.forEach(function (k) { m[k] = JSON.parse(JSON.stringify(item[k])); });
    idsBanco.push(item.id); n++;
    return m;
  });
  return { lista: lista, idsBanco: idsBanco, atualizados: n };
}

/* ---------- leitura dos overrides (admin) ---------- */
function carregarOverridesBanco82(tipo) {
  if (!NOS_BANCO_82[tipo]) return Promise.resolve({ ok: false, erros: ['tipo inválido: ' + tipo], overrides: {} });
  if (!banco82Disponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível (Firebase não carregado)'], overrides: {} });
  return DB(NOS_BANCO_82[tipo]).once('value').then(function (s) {
    return { ok: true, overrides: s.val() || {} };
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)], overrides: {} }; });
}

/* ---------- escrita: exercícios (t8) ---------- */
function salvarExercicioBanco82(antes, depois, autor) {
  var v = validarExercicioBanco82(depois);
  if (!v.ok) return Promise.resolve({ ok: false, erros: v.erros });
  if (!antes || !antes.id) return Promise.resolve({ ok: false, erros: ['exercício original não encontrado'] });
  if (!banco82Disponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível (Firebase não carregado)'] });
  var copia = JSON.parse(JSON.stringify(depois));
  copia.id = antes.id; copia.nome = antes.nome; /* nome e id nunca são editados */
  var agora = new Date().toISOString();
  copia.atualizadoEm = agora; copia.atualizadoPor = autor || email82() || '';
  if (copia.video && copia.video.status === 'aprovado') {
    copia.video.aprovadoPor = autor || email82() || '';
    copia.video.aprovadoEm = agora;
  }
  var alt = diffAntesDepois82(antes, copia);
  var antesC = {}, depoisC = {};
  alt.forEach(function (x) { antesC[x.campo] = x.antes; depoisC[x.campo] = x.depois; });
  return DB('exercicios/' + antes.id).set(copia).then(function () {
    return auditar82('exercicio.salvo-banco', antes.id + ' — ' + alt.length + ' campo(s) alterado(s)',
      { exercicioId: antes.id, campos: alt.map(function (x) { return x.campo; }), antes: antesC, depois: depoisC })
      .then(function () { return { ok: true, alteracoes: alt }; });
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}

/* ---------- escrita: métodos (t7) ----------
   A regra integral é removida ANTES de escrever: o banco nunca recebe
   `regra`, e a leitura sempre usa a do arquivo. */
function salvarMetodoBanco82(antes, depois, autor) {
  var copia = JSON.parse(JSON.stringify(depois || {}));
  delete copia.regra;
  var v = validarMetodoBanco82(copia);
  if (!v.ok) return Promise.resolve({ ok: false, erros: v.erros });
  if (!antes || !antes.id) return Promise.resolve({ ok: false, erros: ['método original não encontrado'] });
  if (!banco82Disponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível (Firebase não carregado)'] });
  copia.id = antes.id; copia.nome = antes.nome; /* nome e id nunca são editados */
  var agora = new Date().toISOString();
  copia.atualizadoEm = agora; copia.atualizadoPor = autor || email82() || '';
  var alt = diffAntesDepois82(antes, copia);
  var antesC = {}, depoisC = {};
  alt.forEach(function (x) { antesC[x.campo] = x.antes; depoisC[x.campo] = x.depois; });
  return DB('metodos/' + antes.id).set(copia).then(function () {
    return auditar82('metodo.salvo-banco', antes.id + ' — ' + alt.length + ' campo(s) alterado(s)',
      { metodoId: antes.id, campos: alt.map(function (x) { return x.campo; }), antes: antesC, depois: depoisC })
      .then(function () { return { ok: true, alteracoes: alt }; });
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}

/* ---------- escrita: módulos mulheres (t6) ---------- */
function salvarModuloBanco82(antes, depois, autor) {
  var v = validarModuloBanco82(antes, depois);
  if (!v.ok) return Promise.resolve({ ok: false, erros: v.erros });
  if (!banco82Disponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível (Firebase não carregado)'] });
  var copia = JSON.parse(JSON.stringify(depois));
  copia.id = antes.id; /* id nunca é editado */
  var agora = new Date().toISOString();
  copia.atualizadoEm = agora; copia.atualizadoPor = autor || email82() || '';
  var alt = diffAntesDepois82(antes, copia);
  var antesC = {}, depoisC = {};
  alt.forEach(function (x) { antesC[x.campo] = x.antes; depoisC[x.campo] = x.depois; });
  return DB('conteudo/modulos-mulheres/' + antes.id).set(copia).then(function () {
    return auditar82('modulo.salvo-banco', antes.id + ' — ' + alt.length + ' campo(s) alterado(s)',
      { moduloId: antes.id, campos: alt.map(function (x) { return x.campo; }), antes: antesC, depois: depoisC })
      .then(function () { return { ok: true, alteracoes: alt }; });
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}

/* ---------- reversão: apaga só o override do banco ----------
   O arquivo continua intacto e volta a valer. Exige confirmação explícita
   (confirmado === true, vinda do confirm() do painel) e registra em
   auditoria/. Não apaga o conteúdo do arquivo — nunca. */
function reverterOverrideBanco82(tipo, id, autor, confirmado) {
  if (!NOS_BANCO_82[tipo] || !id) return Promise.resolve({ ok: false, erros: ['tipo ou id inválido'] });
  if (confirmado !== true) return Promise.resolve({ ok: false, erros: ['confirmação necessária: a reversão apaga a versão do banco e o arquivo volta a valer'] });
  if (!banco82Disponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível (Firebase não carregado)'] });
  return DB(NOS_BANCO_82[tipo] + '/' + id).remove().then(function () {
    return auditar82(ACOES_BANCO_82[tipo] + '.revertido-banco', id + ' — versão do banco apagada; arquivo volta a valer',
      { id: id, tipo: tipo })
      .then(function () { return { ok: true }; });
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)] }; });
}

/* ---------- auditoria do banco (t12) ----------
   Lê auditoria/ (só admin) e devolve os registros mais recentes primeiro.
   Volume pequeno (um registro por ação administrativa). */
function lerAuditoriaBanco82(limite) {
  var n = limite || 50;
  if (!banco82Disponivel()) return Promise.resolve({ ok: false, erros: ['banco indisponível (Firebase não carregado)'], registros: [] });
  return DB('auditoria').once('value').then(function (s) {
    var v = s.val() || {}, lista = Object.keys(v).map(function (k) {
      var r = JSON.parse(JSON.stringify(v[k] || {}));
      r._chave = k;
      return r;
    });
    lista.sort(function (a, b) {
      var ea = a.em, eb = b.em;
      if (ea === eb) return 0;
      return eb > ea ? 1 : -1;
    });
    return { ok: true, registros: lista.slice(0, n) };
  }).catch(function (e) { return { ok: false, erros: [String(e && e.message || e)], registros: [] }; });
}
