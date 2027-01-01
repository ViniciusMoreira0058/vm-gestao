// Contador do site dos planos: visitas e cliques (sem nome, telefone ou IP). Resultado no app > Site dos planos.
(function(){
  var C = window.VM_CONFIG; if(!C || !C.url || !C.key) return;
  var q = new URLSearchParams(location.search);
  if(q.has('teste')){ try{ localStorage.setItem('vm-site-teste', '1'); }catch(e){} }
  try{ if(localStorage.getItem('vm-site-teste')) return; }catch(e){}
  if(q.has('previa') || q.get('demo') === '1') return; // aberto pelo app para conferir: não conta
  if(/^(localhost|127\.)|-git-/.test(location.hostname)) return; // computador de teste e links de demonstração: não conta
  var v; try{ v = localStorage.getItem('vm-site-v'); if(!v){ v = ''; var a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; for(var i = 0; i < 16; i++) v += a[Math.floor(Math.random() * a.length)]; localStorage.setItem('vm-site-v', v); } }catch(e){ v = 'semstorage' + Math.floor(Math.random() * 1e6); }
  var o = (q.get('o') || q.get('utm_source') || '').toLowerCase();
  var ua = navigator.userAgent || '';
  if(!o && /Instagram/i.test(ua)) o = 'instagram';
  if(!o && /FBAN|FBAV|FB_IAB/i.test(ua)) o = 'facebook';
  if(!o){ var r = ''; try{ r = new URL(document.referrer).hostname; }catch(e){}
    o = !r ? 'direto' : /instagram/.test(r) ? 'instagram' : /facebook|fb\./.test(r) ? 'facebook' : /whatsapp|wa\.me/.test(r) ? 'whatsapp' : /google/.test(r) ? 'google' : r === location.hostname ? 'direto' : 'outro'; }
  o = ({ wa: 'whatsapp', ig: 'instagram', fb: 'facebook', st: 'status' })[o] || o;
  var pg = /\/links/.test(location.pathname) ? 'links' : /\/primeira/.test(location.pathname) ? 'primeira' : /\/bem-vindo\//.test(location.pathname) ? 'boasvindas' : /\/pesquisa/.test(location.pathname) ? 'pesquisa' : /\/nps/.test(location.pathname) ? 'nps' : /^\/(site\/?(index\.html)?)?$/.test(location.pathname) ? 'site' : 'planos';
  var vistos = {};
  // Link pessoal do assinante (?c=código): avisa também o Painel da Gestão de assinantes. O código não diz quem é a pessoa.
  var cod = pg === 'boasvindas' || pg === 'nps' ? q.get('c') || '' : ''; if(!/^[A-Za-z0-9]{8,32}$/.test(cod)) cod = '';
  function pessoal(t, d){ if(!cod || t === 'plano' || t === 'viu_planos') return;
    try{ fetch(C.url + '/rest/v1/rpc/club_visto', { method: 'POST', keepalive: true, headers: { apikey: C.key, Authorization: 'Bearer ' + C.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ c: cod, t: t, d: d || '' }) }).catch(function(){}); }catch(e){} }
  function manda(t, d, uma){
    var k = t + '|' + (d || ''); if(uma){ if(vistos[k]) return; vistos[k] = 1; }
    pessoal(t, d);
    try{ fetch(C.url + '/rest/v1/rpc/site_evento', { method: 'POST', keepalive: true, headers: { apikey: C.key, Authorization: 'Bearer ' + C.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ v: v, t: t, d: d || '', o: o, p: pg }) }).catch(function(){}); }catch(e){}
  }
  var so = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac OS X|Macintosh/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : 'Outro';
  var nav = /Instagram/i.test(ua) ? 'Instagram' : /FBAN|FBAV|FB_IAB/i.test(ua) ? 'Facebook' : /WhatsApp/i.test(ua) ? 'WhatsApp' : /SamsungBrowser/.test(ua) ? 'Samsung' : /EdgA?\//.test(ua) ? 'Edge' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /Safari/.test(ua) ? 'Safari' : 'Navegador';
  var mod = '', mi = ua.match(/\((iPhone\d+,\d+|iPad\d+,\d+);/), ma = ua.match(/Android \(\d+\/[\d.]+; [^;]+; [^;]+; ([^;]+); ([^;]+);/);
  if(mi) mod = mi[1].replace(',', '.'); else if(ma) mod = (ma[1].trim() + ' ' + ma[2].trim());
  manda('visita', (mod ? mod : so) + ' - ' + nav);
  if(pg === 'boasvindas') manda('plano', location.pathname.split('/')[2] || ''); // qual plano abriu; o nome do cliente (?n=) nunca é enviado
  document.addEventListener('vm-ev', function(e){ if(e.detail) manda(e.detail, '', true); }); // avisos da própria página (ex.: 'respondeu')
  // Tempo na página: só conta com a tela aberta e em uso (para depois de 1 minuto sem mexer). Manda ao sair ou trocar de tela e, por garantia, aos 5 s e a cada 20 s (o Instagram às vezes fecha sem avisar).
  var OCIOSO = 60000, de = document.hidden ? 0 : Date.now(), mexeu = Date.now(), ms = 0;
  function soma(){ if(de){ var f = Math.min(Date.now(), mexeu + OCIOSO); if(f > de) ms += f - de; de = Date.now(); } }
  function grava(){ var s = Math.round(ms / 1000); if(s >= 1){ ms = 0; manda('tempo', String(Math.min(s, 3600))); } }
  function saiu(){ soma(); de = 0; grava(); }
  var minimo = 5000; setInterval(function(){ soma(); if(ms >= minimo){ minimo = 20000; grava(); } }, 5000);
  ['scroll', 'touchstart', 'pointermove', 'keydown', 'click'].forEach(function(n){ window.addEventListener(n, function(){ if(Date.now() - mexeu > 1000){ soma(); mexeu = Date.now(); } }, { passive: true, capture: true }); });
  document.addEventListener('visibilitychange', function(){ if(document.hidden) saiu(); else { de = mexeu = Date.now(); } });
  window.addEventListener('pagehide', saiu);
  window.addEventListener('pageshow', function(e){ if(e.persisted) de = mexeu = Date.now(); });
  var pl = document.getElementById('cards') || document.getElementById('leu');
  if(pl && 'IntersectionObserver' in window){ var io = new IntersectionObserver(function(es){ if(es.some(function(x){ return x.isIntersecting; })){ manda('viu_planos', '', true); io.disconnect(); } }, { threshold: .25 }); io.observe(pl); }
  function tipoAtivo(){ var b = document.querySelector('.tabs button[aria-pressed="true"]'); return b ? b.dataset.tipo || '' : ''; }
  document.addEventListener('click', function(e){
    var el = e.target.closest('a,button,summary'); if(!el) return;
    if(el.dataset.ev) return manda(el.dataset.ev, el.dataset.evd || '');
    var card = el.closest('.card'), h = el.getAttribute('href') || '';
    if(card && el.matches('a.btn')) return manda('assinar', card.id.replace('pl-', '') + ':' + tipoAtivo());
    if(card && el.closest('.wa-mini')) return manda('whatsapp', 'plano ' + card.id.replace('pl-', ''));
    if(el.matches('.js-assinar')) return manda('assinar', 'final');
    if(el.matches('.js-wa')) return manda('whatsapp', el.matches('.flut') ? 'flutuante' : el.closest('.hero') ? 'topo' : 'final');
    if(el.dataset.aba === 'servicos') return manda('servicos', '', true);
    if(el.matches('.tabs button')) return manda('tipo', el.dataset.tipo || '', true);
    if(/instagram\.com/.test(h)) return manda('instagram');
    if(/google\.com\/maps/.test(h)) return manda('mapa');
    if(/share\.google/.test(h)) return manda('avaliacoes');
    if(el.matches('summary')){ var d = el.closest('details'), all = Array.prototype.slice.call(document.querySelectorAll('details')); return manda('duvida', String(all.indexOf(d) + 1), true); }
    if(el.matches('.gf')) return manda('galeria', '', true);
  }, true);
})();
