// VM Gestão · página pública da pesquisa do cliente novo. Não lê dados de clientes: só chama pesquisa_abrir e pesquisa_responder.
(function(){
var P = new URLSearchParams(location.search), TOKEN = (P.get('c') || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 32);
var DEMO = P.get('demo') === '1', PREVIA = P.get('previa') === '1';
var corpo = document.getElementById('corpo'), perguntas = [], resp = {}, pessoal = false, nome = '';
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function rpc(f, body){
  return fetch(VM_CONFIG.url + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: VM_CONFIG.key, Authorization: 'Bearer ' + VM_CONFIG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(function(r){ if(!r.ok) throw new Error('falha'); return r.json(); });
}
function demoDb(){ try { return JSON.parse(localStorage.getItem('vm-demo-db') || 'null') || {}; } catch(e){ return {}; } }
function abrir(){
  if(PREVIA){ var v = null; try { v = localStorage.getItem('vm-pesq-previa'); } catch(e){} return Promise.resolve({ perguntas: v, nome: P.get('nome') || null, pessoal: !!P.get('nome'), respondido: false }); }
  if(DEMO){ var db = demoDb(), cf = (db.config || []).find(function(x){ return x.chave === 'pesquisa_perguntas'; }), cv = (db.pesquisa_convites || []).find(function(x){ return x.token === TOKEN; });
    return Promise.resolve({ perguntas: cf ? cf.valor : null, nome: cv ? (cv.nome || '').trim().split(/\s+/)[0] : null, pessoal: !!cv, respondido: !!(cv && (db.pesquisa_respostas || []).some(function(x){ return x.token === TOKEN; })) }); }
  return rpc('pesquisa_abrir', { t: TOKEN || null });
}
function responder(n, tel){
  if(PREVIA) return Promise.resolve('ok');
  if(DEMO){ var db = demoDb(), cv = (db.pesquisa_convites || []).find(function(x){ return x.token === TOKEN; }), cf = (db.config || []).find(function(x){ return x.chave === 'pesquisa_perguntas'; });
    db.pesquisa_respostas = db.pesquisa_respostas || [];
    if(cv && db.pesquisa_respostas.some(function(x){ return x.token === TOKEN; })) return Promise.resolve('ja');
    db.pesquisa_respostas.push({ id: 'pr' + Date.now(), token: cv ? TOKEN : null, nome: cv ? cv.nome : n, telefone: cv ? cv.telefone : tel.replace(/\D/g, ''), barbeiro: cv ? cv.barbeiro : '', respostas: resp, perguntas: cf ? JSON.parse(cf.valor) : null, feito: false, obs: '', criado_em: new Date().toISOString() });
    localStorage.setItem('vm-demo-db', JSON.stringify(db)); return Promise.resolve('ok'); }
  return rpc('pesquisa_responder', { t: TOKEN || null, r: resp, n: n || '', tel: tel || '' });
}
function nomeBonito(s){ s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
function tela(){
  var ativas = perguntas.filter(function(q){ return q.ativa !== false; }), h = '';
  if(PREVIA) h += '<div class="faixa">Prévia: é assim que o cliente vê. Nada é enviado.</div>';
  if(DEMO) h += '<div class="faixa">Modo demonstração: a resposta vai só para o app demo.</div>';
  h += '<div class="prog"><i id="barra"></i></div>';
  if(!pessoal) h += '<div class="q" data-q="_id"><h2>Pra gente saber quem é você</h2><label class="lb">Seu nome<input id="pNome" autocomplete="name" maxlength="80" placeholder="Nome e sobrenome"></label><label class="lb">Seu WhatsApp<input id="pTel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="(16) 99999-9999"></label></div>';
  ativas.forEach(function(q, i){
    h += '<div class="q" data-q="' + esc(q.id) + '"><h2><b>' + (i + 1) + '</b>' + esc(q.texto) + (q.obrig ? '' : '') + '</h2>' + (q.ajuda ? '<p class="aj">' + esc(q.ajuda) + '</p>' : '');
    if(q.tipo === 'nota'){ var mx = VM_PESQ.maxNota(q), ns = []; for(var k = mx === 10 ? 0 : 1; k <= mx; k++) ns.push(k); h += '<div class="notas' + (mx === 10 ? ' n10' : '') + '">' + ns.map(function(n){ return '<button type="button" data-nota="' + n + '" aria-pressed="false" aria-label="Nota ' + n + '">' + n + '</button>'; }).join('') + '</div>'; }
    else if(q.tipo === 'texto') h += '<textarea data-txt="1" maxlength="600" placeholder="Escreva aqui"></textarea>';
    else h += '<div class="ops' + (q.tipo === 'varias' ? ' multi' : '') + '">' + (q.opcoes || []).map(function(o){ return '<button type="button" data-op="' + esc(o.t) + '" aria-pressed="false">' + esc(o.t) + '</button>'; }).join('') + '</div>';
    h += '</div>';
  });
  h += '<button class="enviar" id="enviar" type="button">Enviar respostas</button><p class="msg-erro" id="erro" hidden></p>';
  corpo.innerHTML = h; progresso();
}
function progresso(){ var ativas = perguntas.filter(function(q){ return q.ativa !== false; }); var n = ativas.filter(function(q){ var v = resp[q.id]; return v !== undefined && v !== '' && !(Array.isArray(v) && !v.length); }).length;
  var b = document.getElementById('barra'); if(b) b.style.width = (ativas.length ? n / ativas.length * 100 : 0) + '%'; }
corpo.addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b) return; var box = b.closest('.q'), id = box && box.dataset.q, q = perguntas.find(function(x){ return x.id === id; });
  if(b.id === 'enviar') return enviar();
  if(!q) return; box.classList.remove('erro');
  if(b.dataset.nota !== undefined){ resp[id] = +b.dataset.nota; box.querySelectorAll('[data-nota]').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); }
  if(b.dataset.op !== undefined){
    if(q.tipo === 'varias'){ var l = [].concat(resp[id] || []), t = b.dataset.op, k = l.indexOf(t); if(k >= 0) l.splice(k, 1); else l.push(t); resp[id] = l; b.setAttribute('aria-pressed', String(k < 0)); }
    else { resp[id] = b.dataset.op; box.querySelectorAll('[data-op]').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); }
  }
  progresso();
});
corpo.addEventListener('input', function(e){ if(e.target.dataset.txt){ var id = e.target.closest('.q').dataset.q; resp[id] = e.target.value.slice(0, 600); progresso(); } });
function enviar(){
  var err = document.getElementById('erro'), falta = null, n = '', tel = '';
  perguntas.filter(function(q){ return q.ativa !== false && q.obrig; }).forEach(function(q){ var v = resp[q.id]; if(v === undefined || v === '' || (Array.isArray(v) && !v.length)){ var el = corpo.querySelector('[data-q="' + q.id + '"]'); el.classList.add('erro'); falta = falta || el; } });
  if(!pessoal){ n = document.getElementById('pNome').value.trim(); tel = document.getElementById('pTel').value.replace(/\D/g, ''); if(n.length < 2 || tel.length < 10){ var el = corpo.querySelector('[data-q="_id"]'); el.classList.add('erro'); falta = el; } }
  if(falta){ err.textContent = 'Falta responder o que está marcado em vermelho.'; err.hidden = false; falta.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  var b = document.getElementById('enviar'); b.disabled = true; b.textContent = 'Enviando…'; err.hidden = true;
  var limpo = {}; perguntas.forEach(function(q){ if(q.ativa !== false && resp[q.id] !== undefined) limpo[q.id] = resp[q.id]; }); resp = limpo;
  responder(n, tel).then(function(r){
    if(r === 'ok') try { document.dispatchEvent(new CustomEvent('vm-ev', { detail: 'respondeu' })); } catch(e){} // contador, sem nome
    if(r === 'ok' || r === 'ja') return obrigado(r === 'ja', n);
    b.disabled = false; b.textContent = 'Enviar respostas'; err.textContent = r === 'faltanome' ? 'Coloque seu nome e WhatsApp.' : 'Não consegui enviar. Tente de novo.'; err.hidden = false;
  }).catch(function(){ b.disabled = false; b.textContent = 'Enviar respostas'; err.textContent = 'Sem conexão. Tente de novo em instantes.'; err.hidden = false; });
}
function obrigado(ja, n){
  var pn = nome || nomeBonito(String(n || '').split(/\s+/)[0]);
  document.getElementById('titulo').innerHTML = 'Valeu' + (pn ? ', <em>' + esc(pn) + '</em>' : '') + '!';
  corpo.innerHTML = '<div class="fim"><div class="ok"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></div><h2>' + (ja ? 'Você já respondeu' : 'Resposta enviada') + '</h2><p>' + (ja ? 'Obrigado! A gente já recebeu sua opinião.' : 'Obrigado por responder. Te esperamos na próxima!') + '</p></div>';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
abrir().then(function(d){
  d = d || {}; perguntas = VM_PESQ.lerPerguntas(d.perguntas); pessoal = !!d.pessoal; nome = d.nome ? nomeBonito(d.nome) : '';
  if(nome) document.getElementById('titulo').innerHTML = esc(nome) + ', como foi seu <em>atendimento</em>?';
  if(d.respondido) return obrigado(true);
  tela();
}).catch(function(){ corpo.innerHTML = '<div class="fim"><h2>Ops!</h2><p>Não consegui abrir a pesquisa agora. Tente de novo em instantes.</p></div>'; });
})();
