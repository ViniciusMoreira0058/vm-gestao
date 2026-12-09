// VM Gestão · página pública da entrevista de barbeiros. Não lê dados: só chama entrevista_abrir e entrevista_responder.
(function(){
var P = new URLSearchParams(location.search), DEMO = P.get('demo') === '1', PREVIA = P.get('previa') === '1';
var corpo = document.getElementById('corpo'), perguntas = [], resp = {};
function esc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function rpc(f, body){
  return fetch(VM_CONFIG.url + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: VM_CONFIG.key, Authorization: 'Bearer ' + VM_CONFIG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(function(r){ if(!r.ok) throw new Error('falha'); return r.json(); });
}
function demoDb(){ try { return JSON.parse(localStorage.getItem('vm-demo-db') || 'null') || {}; } catch(e){ return {}; } }
function abrir(){
  if(PREVIA){ var v = null; try { v = localStorage.getItem('vm-ent-previa'); } catch(e){} return Promise.resolve({ perguntas: v }); }
  if(DEMO){ var cf = (demoDb().config || []).find(function(x){ return x.chave === 'entrevista_perguntas'; }); return Promise.resolve({ perguntas: cf ? cf.valor : null }); }
  return rpc('entrevista_abrir', {});
}
function limpaIg(s){ return String(s || '').trim().replace(/^.*instagram\.com\//i, '').replace(/^@/, '').replace(/[\/?].*$/, '').slice(0, 40); }
function responder(n, tel, ig){
  if(PREVIA) return Promise.resolve('ok');
  if(DEMO){ var db = demoDb(), cf = (db.config || []).find(function(x){ return x.chave === 'entrevista_perguntas'; });
    db.entrevista_candidatos = db.entrevista_candidatos || [];
    db.entrevista_candidatos.unshift({ id: 'ec' + Date.now(), nome: n, telefone: tel, instagram: limpaIg(ig), respostas: resp, perguntas: cf ? JSON.parse(cf.valor) : null, status: 'novo', obs: '', criado_em: new Date().toISOString() });
    localStorage.setItem('vm-demo-db', JSON.stringify(db)); return Promise.resolve('ok'); }
  return rpc('entrevista_responder', { r: resp, n: n, tel: tel, ig: ig });
}
function vazio(v){ return v === undefined || v === '' || (Array.isArray(v) && !v.length); }
function tela(){
  var ativas = perguntas.filter(function(q){ return q.ativa !== false; }), h = '';
  if(PREVIA) h += '<div class="faixa">Prévia: é assim que o candidato vê. Nada é enviado.</div>';
  if(DEMO) h += '<div class="faixa">Modo demonstração: a ficha vai só para o app demo.</div>';
  h += '<div class="prog"><i id="barra"></i></div>';
  h += '<div class="q" data-q="_id"><h2>Seus dados</h2><label class="lb">Nome completo<input id="pNome" autocomplete="name" maxlength="80" placeholder="Nome e sobrenome"></label><label class="lb">WhatsApp<input id="pTel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="(16) 99999-9999"></label><label class="lb">Instagram com seus cortes <span class="op">(opcional, mas ajuda muito)</span><input id="pIg" autocapitalize="off" autocorrect="off" maxlength="80" placeholder="@seuinstagram"></label></div>';
  ativas.forEach(function(q, i){
    h += '<div class="q" data-q="' + esc(q.id) + '"><h2><b>' + (i + 1) + '</b>' + esc(q.texto) + '</h2>' + (q.ajuda ? '<p class="aj">' + esc(q.ajuda) + '</p>' : '');
    if(q.tipo === 'texto') h += '<textarea data-txt="1" maxlength="800" placeholder="Escreva aqui"></textarea>';
    else if(q.tipo === 'curto') h += '<input data-txt="1" maxlength="120" placeholder="Escreva aqui">';
    else h += '<div class="ops' + (q.tipo === 'varias' ? ' multi' : '') + '">' + (q.opcoes || []).map(function(o){ return '<button type="button" data-op="' + esc(o.t) + '" aria-pressed="false">' + esc(o.t) + '</button>'; }).join('') + '</div>';
    h += '</div>';
  });
  h += '<button class="enviar" id="enviar" type="button">Enviar minha ficha</button><p class="msg-erro" id="erro" hidden></p>';
  corpo.innerHTML = h; progresso();
}
function progresso(){ var ativas = perguntas.filter(function(q){ return q.ativa !== false; }); var n = ativas.filter(function(q){ return !vazio(resp[q.id]); }).length;
  var b = document.getElementById('barra'); if(b) b.style.width = (ativas.length ? n / ativas.length * 100 : 0) + '%'; }
corpo.addEventListener('click', function(e){
  var b = e.target.closest('button'); if(!b) return; var box = b.closest('.q'), id = box && box.dataset.q, q = perguntas.find(function(x){ return x.id === id; });
  if(b.id === 'enviar') return enviar();
  if(!q || b.dataset.op === undefined) return; box.classList.remove('erro');
  if(q.tipo === 'varias'){ var l = [].concat(resp[id] || []), t = b.dataset.op, k = l.indexOf(t); if(k >= 0) l.splice(k, 1); else l.push(t); resp[id] = l; b.setAttribute('aria-pressed', String(k < 0)); }
  else { resp[id] = b.dataset.op; box.querySelectorAll('[data-op]').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); }
  progresso();
});
corpo.addEventListener('input', function(e){ var box = e.target.closest('.q'); if(!box) return; box.classList.remove('erro'); if(e.target.dataset.txt){ resp[box.dataset.q] = e.target.value.slice(0, 800); progresso(); } });
function enviar(){
  var err = document.getElementById('erro'), falta = null;
  var n = document.getElementById('pNome').value.trim(), tel = document.getElementById('pTel').value.replace(/\D/g, ''), ig = document.getElementById('pIg').value.trim();
  if(n.length < 2 || tel.length < 10){ falta = corpo.querySelector('[data-q="_id"]'); falta.classList.add('erro'); }
  perguntas.filter(function(q){ return q.ativa !== false && q.obrig; }).forEach(function(q){ var v = resp[q.id]; if(vazio(v) || (typeof v === 'string' && !v.trim())){ var el = corpo.querySelector('[data-q="' + q.id + '"]'); el.classList.add('erro'); falta = falta || el; } });
  if(falta){ err.textContent = 'Falta responder o que está marcado em vermelho.'; err.hidden = false; falta.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  var b = document.getElementById('enviar'); b.disabled = true; b.textContent = 'Enviando…'; err.hidden = true;
  var limpo = {}; perguntas.forEach(function(q){ if(q.ativa !== false && !vazio(resp[q.id])) limpo[q.id] = typeof resp[q.id] === 'string' ? resp[q.id].trim() : resp[q.id]; }); resp = limpo;
  responder(n, tel, ig).then(function(r){
    if(r === 'ok' || r === 'ja') return obrigado(r === 'ja', n);
    b.disabled = false; b.textContent = 'Enviar minha ficha'; err.textContent = r === 'faltanome' ? 'Coloque seu nome e WhatsApp.' : 'Não consegui enviar. Tente de novo daqui a pouco.'; err.hidden = false;
  }).catch(function(){ b.disabled = false; b.textContent = 'Enviar minha ficha'; err.textContent = 'Sem conexão. Tente de novo em instantes.'; err.hidden = false; });
}
function obrigado(ja, n){
  var pn = String(n || '').trim().split(/\s+/)[0]; pn = pn.charAt(0).toUpperCase() + pn.slice(1).toLowerCase();
  var sub = document.querySelector('header p.sub'); if(sub) sub.hidden = true;
  document.getElementById('titulo').innerHTML = 'Valeu' + (pn ? ', <em>' + esc(pn) + '</em>' : '') + '!';
  corpo.innerHTML = '<div class="fim"><div class="ok"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg></div><h2>' + (ja ? 'Ficha já recebida' : 'Ficha enviada') + '</h2><p>' + (ja ? 'A gente já recebeu a sua ficha hoje. Obrigado!' : 'Obrigado pelo interesse na VM BARBEARIA. Se o seu perfil combinar com a vaga, a gente chama você no WhatsApp.') + '</p></div>';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
abrir().then(function(d){ perguntas = VM_ENT.lerPerguntas((d || {}).perguntas); tela(); })
  .catch(function(){ corpo.innerHTML = '<div class="fim"><h2>Ops!</h2><p>Não consegui abrir a ficha agora. Tente de novo em instantes.</p></div>'; });
})();
