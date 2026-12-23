// Página inicial (barbeariavm.com.br): menu, fotos da abertura, aberto agora, aviso de fim de ano e galeria.
(function(){
  var $ = function(id){ return document.getElementById(id); };
  // Menu no celular
  var bm = $('bm'), nav = $('nav');
  function menu(v){ nav.classList.toggle('on', v); bm.setAttribute('aria-expanded', v); bm.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); }
  bm.addEventListener('click', function(){ menu(!nav.classList.contains('on')); });
  nav.addEventListener('click', function(e){ if(e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && nav.classList.contains('on')){ menu(false); bm.focus(); } });

  // Aberto agora (horário de Brasília). DATAS: dias com horário especial; null = fechado.
  var SEM = [null, [9,20], [9,20], [9,20], [9,20], [9,20], [8,18]];
  var DATAS = { '2026-12-24': [9,18], '2026-12-25': null, '2026-12-31': [9,18], '2027-01-01': null, '2027-01-02': null, '2027-01-03': null, '2027-01-04': null, '2027-01-05': null };
  var DIA = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  var n = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' })), h = n.getHours() + n.getMinutes() / 60;
  function iso(d){ return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function hor(d){ var k = iso(d); return k in DATAS ? DATAS[k] : SEM[d.getDay()]; }
  var ag = $('agora'), x = hor(n), t;
  if(x && h >= x[0] && h < x[1]){ ag.classList.add('on'); t = 'Aberto agora, até as ' + x[1] + 'h'; }
  else {
    var i = x && h < x[0] ? 0 : 1, d;
    for(;; i++){ d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + i); if(hor(d)) break; }
    t = 'Fechado agora, abre ' + (i === 0 ? 'hoje' : i === 1 ? 'amanhã' : i < 7 ? DIA[d.getDay()] : 'dia ' + d.getDate()) + ' às ' + hor(d)[0] + 'h';
  }
  ag.querySelector('em').textContent = t;
  if(!(iso(n) in DATAS)) document.querySelectorAll('.horas div').forEach(function(r){ if(r.dataset.d.split(',').indexOf(String(n.getDay())) >= 0) r.classList.add('hj'); });
  if(iso(n) <= '2027-01-05') $('aviso').hidden = false; // some sozinho em 06/01/2027

  var calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, largo = matchMedia('(min-width:900px)');
  // Fotos da abertura: uma entra por cima da outra a cada 6,5 s; dá para escolher ou pausar
  var ps = Array.prototype.slice.call(document.querySelectorAll('#fotos picture')), k = 0, ct = $('ctrl'), parado = calmo, rel = 0, pp;
  function carrega(p){ var s = p.querySelector('source'), im = p.querySelector('img'); if(im.dataset.src){ s.srcset = s.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; } return im; }
  function vai(q){
    var im = carrega(ps[q]); if(!im.complete){ im.onload = function(){ vai(q); }; return; }
    if(q !== k){ ps.forEach(function(p){ p.classList.remove('sai'); }); ps[k].classList.remove('on'); ps[k].classList.add('sai'); void ps[q].offsetWidth; ps[q].classList.add('on'); k = q; }
    bars.forEach(function(b, i){ b.classList.toggle('foi', i < k); b.classList.remove('on'); void b.offsetWidth; b.classList.toggle('on', i === k); });
    carrega(ps[(k + 1) % ps.length]); arma();
  }
  function arma(){ clearTimeout(rel); if(!parado) rel = setTimeout(function(){ if(document.hidden) return arma(); vai((k + 1) % ps.length); }, 6500); }
  var bars = ps.map(function(_, i){ var b = document.createElement('button'); b.type = 'button'; b.className = 'bar'; b.setAttribute('aria-label', 'Ver foto ' + (i + 1)); b.innerHTML = '<i></i>'; b.onclick = function(){ vai(i); }; ct.appendChild(b); return b; });
  pp = document.createElement('button'); pp.type = 'button'; pp.className = 'pp'; ct.appendChild(pp);
  function pinta(){ ct.classList.toggle('parado', parado); pp.setAttribute('aria-label', parado ? 'Continuar as fotos' : 'Pausar as fotos'); pp.innerHTML = '<svg aria-hidden="true"><use href="#i-' + (parado ? 'play' : 'pausa') + '"/></svg>'; }
  pp.onclick = function(){ parado = !parado; pinta(); if(parado) clearTimeout(rel); else vai((k + 1) % ps.length); };
  pinta(); addEventListener('load', function(){ vai(0); });

  // Entrada suave dos blocos
  var ens = document.querySelectorAll('.tl,.sec h2,.sec .lead,.esp h2,.esp .lead,.tabs,.card,.mais,.passos li,.av-top,.dep,.faq details,.local,.vaga .wrap > *,.fim h2,.fim .acoes,.nums div,.mani small');
  ens.forEach(function(e){ e.classList.add('en'); var i = Array.prototype.indexOf.call(e.parentNode.children, e); if(e.matches('.tl,.card,.passos li,.nums div,.faq details')) e.style.setProperty('--d', Math.min(i, 7) * .07 + 's'); });
  if('IntersectionObserver' in window && !calmo){
    var ie = new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; var t = e.target; ie.unobserve(t); t.classList.add('vis'); setTimeout(function(){ t.classList.remove('en', 'vis'); }, 1700); }); }, { rootMargin: '0px 0px -8% 0px' });
    ens.forEach(function(e){ ie.observe(e); });
  } else ens.forEach(function(e){ e.classList.remove('en'); });

  // Troca de Corte / Corte e barba / Barba: o preço novo sobe
  document.querySelectorAll('.tabs button').forEach(function(b){ b.addEventListener('click', function(){ var c = $('cards'); c.classList.remove('troca'); void c.offsetWidth; c.classList.add('troca'); }); });

  // Números que contam ao aparecer
  function fmt(d, v){ return (d.dataset.a || '') + v.toLocaleString('pt-BR', { minimumFractionDigits: +d.dataset.d || 0, maximumFractionDigits: +d.dataset.d || 0 }); }
  if('IntersectionObserver' in window && !calmo){
    var ic = new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; ic.unobserve(e.target); var d = e.target, fim = +d.dataset.n, t0 = performance.now();
      (function p(t){ var x = Math.min(1, Math.max(0, (t - t0) / 1400)); d.textContent = fmt(d, fim * (1 - Math.pow(1 - x, 4))); if(x < 1) requestAnimationFrame(p); })(t0); }); }, { threshold: .4 });
    document.querySelectorAll('.nums dd').forEach(function(d){ d.style.minWidth = d.offsetWidth + 'px'; ic.observe(d); });
  }

  // Frase: cada palavra acende conforme a página desce
  var fr = $('frase'), pls = [];
  if(!calmo){ (function parte(no){ Array.prototype.slice.call(no.childNodes).forEach(function(c){ if(c.nodeType === 1) return parte(c); var f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(function(w){ if(!w.trim()) return f.appendChild(document.createTextNode(w)); var s = document.createElement('span'); s.className = 'pl'; s.textContent = w; pls.push(s); f.appendChild(s); }); no.replaceChild(f, c); }); })(fr); }

  // História: a foto troca junto com o texto
  var caps = Array.prototype.slice.call(document.querySelectorAll('.cap')), pis = document.querySelectorAll('#palco img'), ano = $('ano'), ca = 0;
  function capitulo(i){ if(i === ca) return; pis.forEach(function(p){ p.classList.remove('sai'); }); pis[ca].classList.remove('on'); pis[ca].classList.add('sai'); void pis[i].offsetWidth; pis[i].classList.add('on'); ca = i; ano.textContent = caps[i].dataset.ano; ano.classList.remove('vira'); void ano.offsetWidth; ano.classList.add('vira'); }

  // Galeria de lado no computador: a altura da seção acompanha o comprimento das fotos
  var esp = $('espaco'), tr = $('gal'), anda = 0, ff = document.querySelector('.ff'), fim = $('fim');
  function mede(){ var v = largo.matches && !calmo && innerHeight > 560; esp.classList.toggle('lado', v); tr.style.transform = ''; anda = v ? tr.scrollWidth - document.documentElement.clientWidth : 0; esp.style.height = v ? innerHeight + anda + 'px' : ''; rola(); }
  tr.addEventListener('focusin', function(e){ if(!anda) return; var b = e.target.closest('.ft'); if(!b || !b.matches(':focus-visible')) return; esp.querySelector('.preso').scrollLeft = 0; scrollTo(0, esp.offsetTop - 69 + Math.min(anda, Math.max(0, b.offsetLeft - 80))); });

  var topo = $('topo'), pend = false, giro = $('giro').querySelector('g'), fundo = $('fundo');
  function rola(){
    pend = false; var H = innerHeight, y = scrollY;
    topo.classList.toggle('livre', y < 60 && !nav.classList.contains('on'));
    if(pls.length){ var r = fr.getBoundingClientRect(), x = (H * .82 - r.top) / (r.height + H * .28); pls.forEach(function(s, i){ s.classList.toggle('ac', x * pls.length > i); }); }
    var m = largo.matches ? H * .55 : H * .78, c = 0; caps.forEach(function(e, i){ if(e.getBoundingClientRect().top < m) c = i; }); capitulo(c);
    if(anda) tr.style.transform = 'translate3d(' + -Math.min(anda, Math.max(0, y - esp.offsetTop + 69)) + 'px,0,0)';
    if(!calmo){ giro.setAttribute('transform', 'rotate(' + (y * .12 % 360) + ' 100 100)'); var u = fundo.parentNode.getBoundingClientRect(); if(u.top < H && u.bottom > 0) fundo.style.transform = 'translate3d(' + (u.top - H) * .28 + 'px,0,0)'; }
    if(!calmo){ var q = fim.getBoundingClientRect(); if(q.top < H && q.bottom > 0) ff.style.transform = 'translate3d(0,' + ((q.top + q.height / 2 - H / 2) / H * -7) + '%,0)'; }
  }
  addEventListener('scroll', function(){ if(!pend){ pend = true; requestAnimationFrame(rola); } }, { passive: true });
  addEventListener('resize', mede); addEventListener('load', mede); mede();
  bm.addEventListener('click', rola); nav.addEventListener('click', rola);

  // Avaliações
  var ds = document.querySelectorAll('#dep figure'), dv = 0, st = $('setas');
  st.addEventListener('click', function(e){ var b = e.target.closest('button'); if(!b) return; ds[dv].classList.remove('on'); dv = (dv + (b === st.children[0] ? ds.length - 1 : 1)) % ds.length; ds[dv].classList.add('on'); st.querySelector('span').textContent = (dv + 1) + ' de ' + ds.length; });

  // Galeria ampliada
  var z = $('zoom'), zi = z.querySelector('img'), fs = Array.prototype.slice.call(document.querySelectorAll('#gal img')), f = 0;
  function mostra(j){ f = (j + fs.length) % fs.length; zi.src = fs[f].src; zi.alt = fs[f].alt; }
  fs.forEach(function(im, j){ im.parentNode.addEventListener('click', function(){ mostra(j); z.showModal(); }); });
  z.addEventListener('click', function(e){ if(e.target.closest('.za')) mostra(f - 1); else if(e.target.closest('.zp')) mostra(f + 1); else z.close(); });
  z.addEventListener('keydown', function(e){ if(e.key === 'ArrowLeft') mostra(f - 1); if(e.key === 'ArrowRight') mostra(f + 1); });

  // Barra fixa do celular: aparece depois da abertura e some na chamada final; menu marca a seção atual
  if('IntersectionObserver' in window){
    var vis = { inicio: true, fim: false };
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ vis[e.target.id] = e.isIntersecting; }); $('fixo').classList.toggle('on', !vis.inicio && !vis.fim); });
    io.observe($('inicio')); io.observe($('fim'));
    var io2 = new IntersectionObserver(function(es){ es.forEach(function(e){ var a = nav.querySelector('a[href="#' + e.target.id + '"]'); if(a) a.classList.toggle('on', e.isIntersecting); }); }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function(s){ io2.observe(s); });
  }
})();
