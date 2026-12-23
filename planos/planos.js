(function(){
  var C=window.VM_PLANOS||{whatsapp:'',links:{}};
  var TIPOS={corte:'Corte',corte_barba:'Corte e barba',barba:'Barba'};
  var ROT={corte:'PLANO CORTE',corte_barba:'PLANO CORTE E BARBA',barba:'PLANO BARBA'};
  var PL=[
    {id:'start',nome:'Start',frase:'O essencial para manter o visual em dia com economia.',selo:'',
     preco:{corte:'89,90',corte_barba:'159,90',barba:'109,90'},
     ben:[[1,'Agenda liberada semanalmente'],[1,'Serviços limitados: 4 por mês'],[1,'Dias disponíveis: segunda a quarta'],[0,'Agendamentos simultâneos'],[0,'Descontos exclusivos cliente Black'],[1,'8% OFF em produtos'],[1,'8% OFF em serviços extras'],[1,'Descontos em empresas parceiras']]},
    {id:'prime',nome:'Prime',frase:'Mais liberdade para cortar quando quiser e + vantagens do Club!',selo:'O MAIS VENDIDO',
     preco:{corte:'109,90',corte_barba:'179,90',barba:'125,90'},
     ben:[[1,'Agenda liberada semanalmente'],[1,'Serviços ilimitados'],[1,'Dias disponíveis: segunda a sábado'],[0,'Agendamentos simultâneos'],[0,'Descontos exclusivos cliente Black'],[1,'10% OFF em produtos'],[1,'10% OFF em serviços extras'],[1,'Descontos em empresas parceiras']]},
    {id:'black',nome:'Black',frase:'A experiência máxima da VM com exclusividade e prioridade!',selo:'PRA QUEM GOSTA DE ACESSO',
     preco:{corte:'149,90',corte_barba:'259,90',barba:'159,90'},
     ben:[[1,'Agenda liberada o mês todo'],[1,'Serviços ilimitados'],[1,'Dias disponíveis: segunda a sábado'],[1,'Agendamentos simultâneos'],[1,'Descontos exclusivos cliente Black'],[1,'10% OFF em produtos'],[1,'10% OFF em serviços extras'],[1,'Descontos em empresas parceiras'],[1,'Plano exclusivo']]}
  ];
  var COMP=[['Agenda liberada',['Semanal','Semanal','O mês todo']],['Serviços por mês',['4 por mês','Ilimitados','Ilimitados']],['Dias disponíveis',['Seg. a qua.','Seg. a sáb.','Seg. a sáb.']],
    ['Agendamentos simultâneos',[0,0,1]],['Descontos exclusivos Black',[0,0,1]],['Desconto em produtos',['8% OFF','10% OFF','10% OFF']],['Desconto em serviços extras',['8% OFF','10% OFF','10% OFF']],['Descontos em empresas parceiras',[1,1,1]],['Plano exclusivo',[0,0,1]]];
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function wa(msg){var n=String(C.whatsapp||'').replace(/\D/g,'');return 'https://wa.me/'+n+'?text='+encodeURIComponent(msg)}
  function link(p,t){var l=(C.links&&C.links[p]&&C.links[p][t])||C.assinar;return l&&/^https:\/\//.test(l)?l:''}
  var tipo='corte';
  function cards(){
    document.getElementById('cards').innerHTML=PL.map(function(p){
      var l=link(p.id,tipo), msg='Olá! Quero assinar o Plano '+p.nome+' ('+TIPOS[tipo]+') do VM Club, de R$ '+p.preco[tipo]+'/mês.';
      var href=l||wa(msg);
      return '<article class="card '+p.id+' rev vis" id="pl-'+p.id+'">'+(p.selo?'<span class="selo">'+p.selo+'</span>':'')+
        '<h3>Plano <b>'+p.nome+'</b></h3><p class="fr">'+esc(p.frase)+'</p>'+
        '<div class="pz">A PARTIR DE</div><div class="preco"><i>R$</i><strong>'+p.preco[tipo]+'</strong><small>/mês</small></div><div class="rot">'+ROT[tipo]+'</div>'+
        '<ul class="ben">'+p.ben.map(function(b){return '<li'+(b[0]?'':' class="no"')+'>'+esc(b[1])+'</li>'}).join('')+'</ul>'+
        '<a class="btn b-pre" target="_blank" rel="noopener" href="'+esc(href)+'">Assinar agora</a>'+
        '<div class="wa-mini">Dúvidas? <a target="_blank" rel="noopener" href="'+esc(wa('Olá! Tenho uma dúvida sobre o Plano '+p.nome+' ('+TIPOS[tipo]+') do VM Club.'))+'">Fale no WhatsApp</a></div></article>';
    }).join('');
  }
  function comp(){
    var tb=document.getElementById('comp'); if(!tb) return;
    var h='<thead><tr><th></th><th class="s">START</th><th class="p">PRIME</th><th class="b">BLACK</th></tr></thead><tbody>';
    h+='<tr class="sep"><td colspan="4">VALOR MENSAL (A PARTIR DE)</td></tr>';
    Object.keys(TIPOS).forEach(function(t){h+='<tr><td><b>'+TIPOS[t]+'</b></td>'+PL.map(function(p){return '<td class="g">R$ '+p.preco[t]+'</td>'}).join('')+'</tr>'});
    h+='<tr class="sep"><td colspan="4">BENEFÍCIOS</td></tr>';
    COMP.forEach(function(r){h+='<tr><td>'+r[0]+'</td>'+r[1].map(function(v){return '<td'+(typeof v==='string'?' class="g">'+v:'><span class="'+(v?'ok':'x')+'" aria-label="'+(v?'Sim':'Não')+'"></span>')+'</td>'}).join('')+'</tr>'});
    tb.innerHTML=h+'</tbody>';
  }
  document.querySelectorAll('.tabs button').forEach(function(b){b.onclick=function(){tipo=b.dataset.tipo;document.querySelectorAll('.tabs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});cards()}});
  document.querySelectorAll('.js-wa').forEach(function(a){a.href=wa(a.dataset.msg);a.target='_blank';a.rel='noopener'});
  document.querySelectorAll('[data-ir]').forEach(function(a){a.addEventListener('click',function(){setTimeout(function(){var el=document.getElementById('pl-'+a.dataset.ir);if(el&&window.innerWidth<860)el.scrollIntoView({behavior:'smooth',block:'start'})},350)})});
  cards(); comp();
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('vis');io.unobserve(e.target)}})},{threshold:.12});document.querySelectorAll('.rev:not(.vis)').forEach(function(el){io.observe(el)})}
  else document.querySelectorAll('.rev').forEach(function(el){el.classList.add('vis')});
})();
(function(){var u=(window.VM_PLANOS||{}).assinar;if(u&&/^https:\/\//.test(u))document.querySelectorAll('.js-assinar').forEach(function(a){a.href=u;a.target='_blank';a.rel='noopener'})})();
(function(){
  var SERV=[['Corte',50,1],['Barba',50,1],['Limpeza facial',50],['Hidratação cabelo',35],['Hidratação barba',35],['Selagem',115],['Depilação nariz',25],['Depilação orelha',25],['Camuflagem barba',30],['Camuflagem cabelo',35],['Relaxamento',35],['Sobrancelha',20],['Pezinho',15],['Penteado',20]];
  var ul=document.getElementById('lista-serv');
  if(ul) ul.innerHTML=SERV.map(function(s){return '<li'+(s[2]?' class="pr"':'')+'><span>'+s[0]+'</span><b>R$ '+s[1]+',00</b></li>'}).join('');
  var AV={corte:50,corte_barba:100,barba:50};
  var PL=[['START',{corte:89.9,corte_barba:159.9,barba:109.9},4],['PRIME',{corte:109.9,corte_barba:179.9,barba:125.9},99],['BLACK',{corte:149.9,corte_barba:259.9,barba:159.9},99]];
  var serv='corte',vez=2;
  function brl(v){return 'R$ '+v.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')}
  function calc(){
    var g=AV[serv]*vez; document.getElementById('c-gasto').textContent=brl(g)+(vez>=5?'+':'');
    var linhas=PL.map(function(p){var pr=p[1][serv],ok=vez<=p[2];return {n:p[0],pr:pr,ok:ok,ec:g-pr}});
    var best=null; linhas.forEach(function(l){if(l.ok&&l.ec>0&&(!best||l.ec>best.ec))best=l});
    document.getElementById('c-res').innerHTML=linhas.map(function(l){
      var e;
      if(!l.ok) e='<span class="e neg">até 4 por mês</span>';
      else if(l.ec>0) e='<span class="e"><small>ECONOMIZA</small>'+brl(l.ec)+'</span>';
      else { var n=Math.floor(l.pr/AV[serv])+1; e='<span class="e neg">vale a partir de '+n+'x</span>'; }
      return '<div'+(l===best?' class="melhor"':'')+'><span><span class="n">'+l.n+'</span><span class="v">'+brl(l.pr)+'/mês</span></span>'+e+'</div>';
    }).join('');
  }
  function seg(id,fn){var el=document.getElementById(id);if(!el)return;el.querySelectorAll('button').forEach(function(b){b.onclick=function(){el.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});fn(b.dataset.v);calc()}})}
  seg('c-serv',function(v){serv=v}); seg('c-vez',function(v){vez=+v});
  if(document.getElementById('c-res')) calc();
})();
(function(){
  var pp=document.getElementById('painel-planos'),ps=document.getElementById('painel-servicos');
  if(!pp||!ps)return;
  function abrir(q,rolar){
    var sv=q==='servicos'; pp.hidden=sv; ps.hidden=!sv;
    document.querySelectorAll('.abas a').forEach(function(a){a.classList.toggle('on',a.dataset.aba===q);a.setAttribute('aria-selected',a.dataset.aba===q)});
    if(rolar)document.getElementById('planos').scrollIntoView({behavior:'smooth',block:'start'});
  }
  document.querySelectorAll('[data-aba]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();abrir(a.dataset.aba,true)})});
  document.querySelectorAll('a[href="#planos"]:not([data-aba])').forEach(function(a){a.addEventListener('click',function(){abrir('planos',false)})});
  if(location.hash==='#servicos')abrir('servicos',true);
})();
