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

  // Fotos da abertura: carregam depois da página e trocam a cada 6 segundos
  var ps = Array.prototype.slice.call(document.querySelectorAll('#fotos picture')), k = 0;
  if(!matchMedia('(min-width:701px)').matches) ps[2].classList.add('pronta'); else ps.splice(2, 1); // no computador a fachada já é a primeira
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches) addEventListener('load', function(){
    ps.slice(1).forEach(function(p){ var s = p.querySelector('source'), im = p.querySelector('img'); s.srcset = s.dataset.srcset; im.src = im.dataset.src; });
    setInterval(function(){ if(document.hidden) return; var q = (k + 1) % ps.length; if(!ps[q].querySelector('img').complete) return; ps[k].classList.remove('on'); ps[q].classList.add('on'); k = q; }, 6000);
  });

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
