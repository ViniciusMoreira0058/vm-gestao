// VM Gestão · página pública da pesquisa NPS. Não lê dados de clientes: só chama nps_abrir, nps_responder e nps_responder_club (assinantes).
(function(){
var P = new URLSearchParams(location.search), TOKEN = (P.get('c') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 32);
var DEMO = P.get('demo') === '1', PREVIA = P.get('previa') === '1', CLUB1 = /\/assinante/.test(location.pathname); // /nps/assinante sem token = link geral dos assinantes
var corpo = document.getElementById('corpo'), titulo = document.getElementById('titulo'), pessoal = false, nome = '', nota = null, motivos = [], clube = false, R = {};
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function el(id){ return document.getElementById(id); }
function rpc(f, body){
  return fetch(VM_CONFIG.url + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: VM_CONFIG.key, Authorization: 'Bearer ' + VM_CONFIG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(function(r){ if(!r.ok) throw new Error('falha'); return r.json(); });
}
function demoDb(){ try { return JSON.parse(localStorage.getItem('vm-demo-db') || 'null') || {}; } catch(e){ return {}; } }
function primeiro(s){ s = String(s || '').trim().split(/\s+/)[0]; return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
function abrir(){
  if(PREVIA) return Promise.resolve({ nome: P.get('nome'), pessoal: true, respondido: false, tipo: CLUB1 ? 'assinante' : '', perg: 2 });
  if(DEMO){ var c = (demoDb().nps_convites || []).find(function(x){ return x.token === TOKEN; }); return Promise.resolve({ nome: c ? c.nome : null, pessoal: !!c, respondido: !!(c && c.respondido_em), tipo: c ? c.grupo : '', perg: 2 }); }
  return rpc('nps_abrir', { t: TOKEN || null });
}
function responder(txt, n, tel){
  if(PREVIA) return Promise.resolve('ok');
  if(DEMO){
    var db = demoDb(), agora = new Date().toISOString(), cs = db.nps_convites = db.nps_convites || [], c = cs.find(function(x){ return x.token === TOKEN; });
    if(!c){ c = { token: 'geral' + Date.now(), nome: n, telefone: tel, barbeiro: '', grupo: clube ? 'assinante' : '', canal: 'geral', criado_em: agora }; cs.push(c); }
    if(c.respondido_em) return Promise.resolve('ja');
    c.respondido_em = agora; (db.nps_respostas = db.nps_respostas || []).push({ id: 'nr' + Date.now(), token: c.token, nome: c.nome, telefone: c.telefone, barbeiro: c.barbeiro, grupo: c.grupo, escrito: clube ? R : null, nota: nota, motivos: motivos, comentario: txt, feito: false, criado_em: agora });
    localStorage.setItem('vm-demo-db', JSON.stringify(db)); return Promise.resolve('ok');
  }
  if(clube) return rpc('nps_responder_club', { t: pessoal ? TOKEN : null, nota: nota, r: R, comentario: txt, n: n, tel: tel });
  return rpc('nps_responder', { t: TOKEN || null, nota: nota, motivos: motivos, comentario: txt, n: n, tel: tel });
}
function notasHTML(){
  var ns = []; for(var k = 0; k <= 10; k++) ns.push(k);
  return '<div class="q grande" id="q1"><h2>De 0 a 10, quanto você indicaria ' + (clube ? 'o VM Club a' : 'a VM BARBEARIA para') + ' um amigo?</h2><div class="notas n11">'
    + ns.map(function(n){ return '<button type="button" data-nota="' + n + '" aria-pressed="false" aria-label="Nota ' + n + '">' + n + '</button>'; }).join('')
    + '</div><div class="pontas"><span>0 = não indicaria</span><span>10 = com certeza</span></div></div>';
}
function quemHTML(t){ return '<div class="q" id="qId"><h2>' + t + '</h2><label class="lb">Seu nome<input id="pNome" autocomplete="name" maxlength="80" placeholder="Nome e sobrenome"></label><label class="lb">Seu WhatsApp<input id="pTel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="(16) 99999-9999"></label></div>'; }
function tela(){
  corpo.innerHTML = (PREVIA ? '<div class="faixa">Prévia: é assim que o cliente vê. Nada é enviado.</div>' : DEMO ? '<div class="faixa">Modo demonstração: a resposta vai só para o app demo.</div>' : '')
    + (clube ? clubeHTML() : notasHTML() + '<div id="passo2"></div>');
}
function passo2(){
  el('passo2').innerHTML = '<div class="passo2"><div class="q"><h2 id="perg2"></h2><p class="aj">Pode marcar mais de um</p><div class="ops multi dois">'
    + VM_NPS.MOTIVOS.map(function(m){ return '<button type="button" data-op="' + esc(m) + '" aria-pressed="false">' + esc(m) + '</button>'; }).join('')
    + '</div><label class="lb" style="margin-top:14px">O que devemos melhorar em 2027? (opcional)<textarea id="txt" maxlength="600" placeholder="Escreva aqui, se quiser"></textarea></label></div>'
    + (pessoal ? '' : quemHTML('Pra gente saber quem é você'))
    + '<button class="enviar" id="enviar" type="button">Enviar</button><p class="msg-erro" id="erro" hidden></p></div>';
}
// Assinante: as perguntas do plano, na ordem do Vinicius
function clubeHTML(){
  return (pessoal ? (nome ? '<div class="q nomeq"><small>Nome</small><b>' + esc(nome) + '</b></div>' : '') : quemHTML('Quem é você?')) + VM_NPS.CLUBE.map(function(q){
    return '<div class="q"><h2 id="t_' + q.k + '">' + esc(q.t) + '</h2><textarea class="esc" data-ck="' + q.k + '" aria-labelledby="t_' + q.k + '" rows="2" maxlength="600" placeholder="Escreva aqui"></textarea></div>';
  }).join('') + notasHTML() + '<div class="q"><h2 id="t_txt">Quer deixar uma sugestão ou observação?</h2><textarea class="esc" id="txt" aria-labelledby="t_txt" rows="2" maxlength="600" placeholder="Escreva aqui, se quiser"></textarea></div>'
    + '<button class="enviar" id="enviar" type="button">Enviar</button><p class="msg-erro" id="erro" hidden></p>';
}
// o campo cresce conforme o cliente escreve
corpo.addEventListener('input', function(e){ var t = e.target; if(t.classList.contains('esc')){ t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; } });
corpo.addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b) return;
  if(b.id === 'enviar') return enviar();
  if(b.dataset.nota !== undefined && clube){
    nota = +b.dataset.nota; el('q1').classList.remove('erro');
    corpo.querySelectorAll('[data-nota]').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
    el('erro').hidden = true;
    return;
  }
  if(b.dataset.nota !== undefined){
    var antes = nota === null ? null : VM_NPS.faixa(nota); nota = +b.dataset.nota; var agora = VM_NPS.faixa(nota);
    corpo.querySelectorAll('[data-nota]').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
    if(antes === null) passo2();
    if(antes !== agora){ motivos = []; corpo.querySelectorAll('[data-op]').forEach(function(x){ x.setAttribute('aria-pressed', 'false'); }); el('perg2').textContent = VM_NPS.FAIXAS[agora].pergunta; }
    if(antes === null) el('q1').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if(b.dataset.op !== undefined){ var k = motivos.indexOf(b.dataset.op); if(k >= 0) motivos.splice(k, 1); else motivos.push(b.dataset.op); b.setAttribute('aria-pressed', String(k < 0)); }
});
function enviar(){
  var err = el('erro'), n = '', tel = '', b = el('enviar');
  if(!pessoal){ n = el('pNome').value.trim(); tel = el('pTel').value.replace(/\D/g, ''); if(n.length < 2 || tel.length < 10){ el('qId').classList.add('erro'); if(clube) el('qId').scrollIntoView({ behavior: 'smooth', block: 'center' }); err.textContent = 'Coloque seu nome e WhatsApp com DDD.'; err.hidden = false; return; } }
  if(clube){
    if(nota === null){ el('q1').classList.add('erro'); err.textContent = 'Falta tocar na nota de 0 a 10.'; err.hidden = false; el('q1').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    R = {}; corpo.querySelectorAll('[data-ck]').forEach(function(x){ var v = x.value.trim(); if(v) R[x.dataset.ck] = v; });
  }
  b.disabled = true; b.textContent = 'Enviando…'; err.hidden = true;
  function falha(m){ b.disabled = false; b.textContent = 'Enviar'; err.textContent = m; err.hidden = false; }
  responder(el('txt').value.trim().slice(0, 600), n, tel).then(function(r){
    if(r === 'ok') try { document.dispatchEvent(new CustomEvent('vm-ev', { detail: 'respondeu' })); } catch(e){} // contador, sem nome
    if(r === 'ok' || r === 'ja') return obrigado(r === 'ja', n);
    falha(r === 'faltanome' ? 'Coloque seu nome e WhatsApp com DDD.' : 'Não consegui enviar. Tente de novo.');
  }).catch(function(){ falha('Sem conexão. Tente de novo em instantes.'); });
}
function obrigado(ja, n){
  var pn = nome || primeiro(n), ruim = !ja && VM_NPS.faixa(nota) === 'detrator';
  titulo.innerHTML = 'Valeu' + (pn ? ', <em>' + esc(pn) + '</em>' : '') + '!';
  corpo.innerHTML = '<div class="fim"><div class="ok"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></div><h2>' + (ja ? 'Você já respondeu' : 'Resposta enviada') + '</h2><p>'
    + (ja ? 'Obrigado! A gente já recebeu sua opinião.' : ruim ? 'Obrigado pela sinceridade. Vamos ler com atenção para melhorar.' : 'Obrigado por ajudar a VM a evoluir. Te esperamos na próxima!') + '</p></div>';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
abrir().then(function(d){
  // sem perg 2, falta rodar o schema-nps.sql novo: segue a pesquisa geral
  d = d || {}; pessoal = !!d.pessoal; clube = d.perg === 2 && (d.tipo === 'assinante' || (CLUB1 && !pessoal)); nome = d.nome ? primeiro(d.nome) : '';
  if(d.respondido) return obrigado(true);
  if(clube) document.querySelector('.eyebrow').textContent = 'Pesquisa do assinante · é rapidinho';
  if(clube) titulo.innerHTML = (nome ? esc(nome) + ', como' : 'Como') + ' está sendo sua <em>experiência</em> no VM Club?';
  else if(nome) titulo.innerHTML = esc(nome) + ', sua opinião nos ajuda a <em>evoluir a VM</em> em 2027';
  tela();
}).catch(function(){ corpo.innerHTML = '<div class="fim"><h2>Ops!</h2><p>Não consegui abrir a pesquisa agora. Tente de novo em instantes.</p></div>'; });
})();
