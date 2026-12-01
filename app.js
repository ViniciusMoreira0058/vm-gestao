// VM Gestão · VM BARBEARIA · CNPJ 46.867.713/0001-58
(() => {
const sb = supabase.createClient(VM_CONFIG.url, VM_CONFIG.key);

const SEC = {
  ideias:{nome:'Ideias',t:['Tudo que','surgir'],d:'Anote tudo que surgir no dia a dia e que possa ser útil. Depois, transforme a ideia em estratégia, mensagem ou pendência.',st:['Nova','Virou ação','Arquivada'],ph:'Ex.: kit de barba para presente de Natal'},
  estrategias:{nome:'Estratégias',t:['O que vamos','mudar'],d:'Coisas que precisamos mudar, testar ou melhorar. Quando colocar em prática, mande para Melhorias para avaliar.',st:['A fazer','Testando','Na prática','Descartada'],ph:'Ex.: horário estendido às sextas'},
  mensagens:{nome:'Mensagens',t:['Mensagens aos','clientes'],d:'Ideias e mudanças nas mensagens enviadas aos clientes: confirmação, lembrete, pós-corte, aniversário, VM Club.',st:['Rascunho','Em teste','Na prática','Descartada'],ph:'Ex.: lembrete de retorno 20 dias após o corte'},
  pendencias:{nome:'Pendências',t:['Para','decidir'],d:'Assuntos que precisamos conversar, resolver ou decidir. Marque “Levar à reunião” e ele entra na pauta.',st:['Aberta','Resolvida'],ph:'Ex.: definir tolerância de atraso'},
  reunioes:{nome:'Reuniões',t:['Alinhar e','acompanhar'],d:'Reunião mensal na 1ª quinta (45 a 60 min) e geral semanal às quintas (15 min). A pauta puxa as pendências marcadas.',st:['Agendada','Realizada'],ph:'Ex.: Reunião mensal de dezembro'},
  melhorias:{nome:'Melhorias',t:['Deu','certo?'],d:'Coisas que colocamos em prática. Registre como medir e, depois, o resultado.',st:['Avaliando','Deu certo','Não deu certo'],ph:'Ex.: lembrete de retorno por WhatsApp'}
};
const ORDER = ['ideias','estrategias','mensagens','pendencias','reunioes','melhorias'];
const OPEN = {Nova:1,'A fazer':1,Testando:1,Rascunho:1,'Em teste':1,Aberta:1,Agendada:1,Avaliando:1};
const CLS = {Nova:'novo','A fazer':'novo',Rascunho:'novo',Aberta:'novo',Agendada:'novo',Testando:'and','Em teste':'and',Avaliando:'and','Na prática':'ok','Deu certo':'ok',Resolvida:'ok',Realizada:'ok','Virou ação':'ok',Dono:'ok',Liberado:'and',Aguardando:'novo'};

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = d => { if(!d) return ''; const x = new Date(d+'T12:00'); return isNaN(x) ? '' : x.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'}).replace(/\./g,''); };
const iso = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hoje = () => iso(new Date());
function primeiraQuinta(){ const n=new Date(); for(let m=0;m<3;m++){ const d=new Date(n.getFullYear(),n.getMonth()+m,1); while(d.getDay()!==4) d.setDate(d.getDate()+1); if(iso(d)>=hoje()) return iso(d); } }

let items = [], perfis = [], eu = null, tab = 'painel', filtro = 'abertos', canal = null;
try { const h = location.hash.slice(1); if(h==='painel'||h==='equipe'||SEC[h]) tab = h; } catch(e){}

let toastT; function toast(m){ const t=$('#toast'); t.textContent=m; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>t.hidden=true,2800); }

/* ================= LOGIN ================= */
let modo = 'entrar';
function telaLogin(msg){
  $('#app').hidden = true; $('#auth').hidden = false;
  const criar = modo === 'criar';
  $('#auth').innerHTML = `<div class="box"><img src="logo.png" alt="VM Barbearia">
  <h1>Gestão <em>VM</em></h1><p>${criar?'Crie sua conta. O Vinicius aprova seu acesso.':'Entre com seu e-mail e senha.'}</p>
  <form class="f" id="flogin">
    ${criar?'<label>Seu nome<input id="l-nome" required maxlength="60" autocomplete="name"></label>':''}
    <label>E-mail<input id="l-email" type="email" required autocomplete="email"></label>
    <label>Senha<input id="l-senha" type="password" required minlength="6" autocomplete="${criar?'new-password':'current-password'}"></label>
    <button class="btn t" type="submit">${criar?'Criar conta':'Entrar'}</button>
  </form>
  <div class="err" id="lerr">${esc(msg||'')}</div>
  <button class="link" id="trocar" type="button">${criar?'Já tenho conta: entrar':'Primeiro acesso? Criar conta'}</button>
  <p style="font-size:12px;color:var(--mut)">VM BARBEARIA · CNPJ 46.867.713/0001-58</p></div>`;
  $('#trocar').onclick = () => { modo = criar ? 'entrar' : 'criar'; telaLogin(); };
  $('#flogin').onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true; $('#lerr').textContent = '';
    const email = $('#l-email').value.trim(), senha = $('#l-senha').value;
    let r;
    if(criar) r = await sb.auth.signUp({ email, password: senha, options:{ data:{ nome: $('#l-nome').value.trim() } } });
    else r = await sb.auth.signInWithPassword({ email, password: senha });
    b.disabled = false;
    if(r.error){ $('#lerr').textContent = traduz(r.error.message); return; }
    if(criar && !r.data.session){ modo='entrar'; telaLogin('Conta criada. Confirme pelo link no seu e-mail e depois entre.'); }
  };
}
function traduz(m){
  if(/Invalid login/i.test(m)) return 'E-mail ou senha incorretos.';
  if(/already registered/i.test(m)) return 'Este e-mail já tem conta. Use “entrar”.';
  if(/Email not confirmed/i.test(m)) return 'Confirme seu e-mail pelo link que enviamos e tente de novo.';
  if(/at least 6/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
  if(/rate limit/i.test(m)) return 'Muitas tentativas. Espere alguns minutos.';
  return 'Não deu certo: ' + m;
}
function telaAguardando(){
  $('#app').hidden = true; $('#auth').hidden = false;
  $('#auth').innerHTML = `<div class="box"><img src="logo.png" alt="VM Barbearia"><h1>Quase <em>lá</em></h1>
  <p>Olá, ${esc(eu?.nome||'')}! Sua conta foi criada e está esperando o Vinicius liberar o acesso.</p>
  <button class="btn t" id="recheck" type="button">Já fui liberado</button><button class="link" id="sair2" type="button">Sair</button></div>`;
  $('#recheck').onclick = iniciar; $('#sair2').onclick = () => sb.auth.signOut();
}

/* ================= DADOS ================= */
async function carregar(){
  const [i, p] = await Promise.all([
    sb.from('itens').select('*').order('criado_em',{ascending:false}).limit(2000),
    sb.from('perfis').select('*').order('criado_em')
  ]);
  if(i.error){ toast('Erro ao carregar: '+i.error.message); return; }
  items = i.data || []; perfis = p.data || [];
  render();
}
let recarT; function agendaRecarga(){ clearTimeout(recarT); recarT = setTimeout(carregar, 300); }
const limpa = o => { const r={}; for(const k in o){ if(o[k]!==undefined) r[k]=o[k]; } if('data' in r && !r.data) r.data=null; return r; };
async function salvar(id, obj){
  obj = limpa(obj);
  const r = id ? await sb.from('itens').update(obj).eq('id', id).select().single()
               : await sb.from('itens').insert(obj).select().single();
  if(r.error){ toast('Não foi possível salvar: '+r.error.message); throw r.error; }
  const k = items.findIndex(x => x.id === r.data.id);
  if(k >= 0) items[k] = r.data; else items.unshift(r.data);
  render(); return r.data.id;
}
async function apagar(id){
  const r = await sb.from('itens').delete().eq('id', id).select();
  if(r.error || !r.data?.length){ toast('Só quem criou ou o dono pode apagar.'); return; }
  items = items.filter(x => x.id !== id); render(); toast('Apagado');
}
const nomeDe = id => perfis.find(p => p.id === id)?.nome || '';

/* ================= TELAS ================= */
const chip = s => `<span class="chip s-${CLS[s]||'off'}">${esc(s)}</span>`;
const brush = `<svg class="brush" viewBox="0 0 120 8" aria-hidden="true"><path d="M2 5 C30 2 70 2 118 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
const aberto = i => !!OPEN[i.status];
function card(i){
  const m = [];
  if(i.resp) m.push('Resp.: '+esc(i.resp));
  if(i.data) m.push((i.secao==='reunioes'?'':'Prazo: ')+esc(fmt(i.data))+(i.hora?' às '+esc(i.hora):''));
  if(i.origem) m.push('Veio de '+esc(SEC[i.origem]?.nome||''));
  if(i.secao==='pendencias' && i.levar && i.status==='Aberta') m.push('<span class="flag">Na pauta da reunião</span>');
  if(nomeDe(i.criado_por)) m.push('por '+esc(nomeDe(i.criado_por)));
  return `<button class="item" type="button" data-id="${esc(i.id)}"><div class="row"><h3>${esc(i.titulo)}</h3>${chip(i.status)}</div>${i.detalhe?`<p>${esc(i.detalhe)}</p>`:''}<div class="meta">${m.map(x=>`<span>${x}</span>`).join('')}</div></button>`;
}
function tabs(){
  const pend = perfis.filter(p => !p.aprovado).length;
  const t = [['painel','Painel',0], ...ORDER.map(k => [k, SEC[k].nome, items.filter(i => i.secao===k && aberto(i)).length])];
  if(eu?.papel === 'dono') t.push(['equipe','Equipe',pend]);
  $('#tabs').innerHTML = t.map(([k,n,c]) => `<button class="mi${k==='equipe'?' sep':''}" type="button" data-tab="${k}" ${tab===k?'aria-current="page"':''}><span>${n}</span>${c?`<b>${c}</b>`:''}</button>`).join('');
  $('#here').textContent = (t.find(x => x[0]===tab)||t[0])[1];
}
function menu(abrir){
  $('#menu').classList.toggle('open', abrir); $('#scrim').hidden = !abrir;
  $('#menu').setAttribute('aria-hidden', String(!abrir)); $('#burger').setAttribute('aria-expanded', String(abrir));
  if(abrir) $('#fechar').focus();
}
function painel(){
  const by = k => items.filter(i => i.secao === k);
  const prox = by('reunioes').filter(i => i.status==='Agendada').sort((a,b) => (a.data||'').localeCompare(b.data||''))[0];
  const pauta = by('pendencias').filter(i => i.levar && i.status==='Aberta');
  const pq = primeiraQuinta();
  const nIde = by('ideias').filter(aberto).length, nEst = by('estrategias').filter(aberto).length, nMel = by('melhorias').filter(aberto).length;
  const pend = perfis.filter(p => !p.aprovado).length;
  return `<div class="hd"><h1>Olá, <em>${esc((eu?.nome||'').split(' ')[0])}</em></h1></div>${brush}
  <p class="lead">O caminho de cada assunto: anote a ideia, transforme em estratégia, coloque em prática e avalie se deu certo.</p>
  ${eu?.papel==='dono' && pend ? `<button class="btn y" data-tab="equipe" style="margin-bottom:16px">${pend} pessoa${pend>1?'s':''} esperando aprovação</button>` : ''}
  <div class="flow"><div><strong>${nIde}</strong><span>ideias novas</span></div><div><strong>${nEst}</strong><span>estratégias em andamento</span></div><div><strong>${nMel}</strong><span>melhorias em avaliação</span></div></div>
  <div class="next">${prox ? `<span class="chip s-novo" style="justify-self:start">Próxima reunião</span><div class="big">${esc(fmt(prox.data))}${prox.hora?' · '+esc(prox.hora):''}</div><h2>${esc(prox.titulo)}</h2>` : `<span class="chip s-novo" style="justify-self:start">Reunião mensal</span><h2>Nenhuma reunião agendada</h2><div>A próxima 1ª quinta é <b>${esc(fmt(pq))}</b>.</div>`}
  <div><b>Pauta (${pauta.length}):</b>${pauta.length ? `<ul>${pauta.slice(0,6).map(p => `<li>${esc(p.titulo)}</li>`).join('')}</ul>` : ' nenhuma pendência marcada ainda.'}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">${prox ? `<button class="btn" data-open="${esc(prox.id)}">Abrir reunião</button>` : `<button class="btn" id="agendar">Agendar para ${esc(fmt(pq))}</button>`}</div></div>
  <h2 class="s">Seções</h2>
  <div class="grid2">${ORDER.map(k => { const a = by(k).filter(aberto).length; return `<button class="sec" data-tab="${k}"><h3>${SEC[k].nome}</h3><span class="n">${a?`<b>${a} em aberto</b> · `:''}${by(k).length} no total</span></button>`; }).join('')}</div>
  <h2 class="s">Últimas atualizações</h2>
  <div class="list">${items.length ? [...items].sort((a,b) => (b.atualizado_em||'').localeCompare(a.atualizado_em||'')).slice(0,5).map(card).join('') : '<div class="empty">Nada registrado ainda. Toque em <b>+ Novo</b> para começar.</div>'}</div>
  <p class="note">VM BARBEARIA · CNPJ 46.867.713/0001-58 · Uso interno da equipe</p>`;
}
function secao(k){
  const S = SEC[k]; let l = items.filter(i => i.secao === k);
  if(filtro === 'abertos') l = l.filter(aberto);
  if(k === 'reunioes') l.sort((a,b) => (a.data||'').localeCompare(b.data||''));
  return `<div class="hd"><h1>${esc(S.t[0])} <em>${esc(S.t[1])}</em></h1></div>${brush}<p class="lead">${esc(S.d)}</p>
  <div class="filt"><button data-f="abertos" aria-pressed="${filtro==='abertos'}">Em aberto</button><button data-f="todos" aria-pressed="${filtro==='todos'}">Todos</button></div>
  <div class="list">${l.length ? l.map(card).join('') : `<div class="empty">${filtro==='abertos'?'Nada em aberto aqui.':'Nada registrado ainda.'}<br>Toque em <b>+ Novo</b> para adicionar.</div>`}</div>`;
}
function equipe(){
  const linha = p => `<div class="pessoa"><span><b>${esc(p.nome)}</b> ${p.papel==='dono'?chip('Dono'):p.aprovado?chip('Liberado'):chip('Aguardando')}</span>
    ${p.id===eu.id ? '<span style="color:var(--mut);font-size:13px">você</span>' : `<div>${p.aprovado
      ? `${p.papel!=='dono'?`<button class="btn g" data-bloq="${esc(p.id)}">Bloquear</button>`:''}`
      : `<button class="btn t" data-aprov="${esc(p.id)}">Liberar acesso</button><button class="btn d" data-recusa="${esc(p.id)}">Recusar</button>`}</div>`}</div>`;
  const esp = perfis.filter(p => !p.aprovado), ok = perfis.filter(p => p.aprovado);
  return `<div class="hd"><h1>Sua <em>equipe</em></h1></div>${brush}
  <p class="lead">Cada pessoa cria a própria conta no app. Ela só vê os dados depois que você liberar aqui.</p>
  <h2 class="s">Esperando aprovação</h2><div class="list">${esp.length ? esp.map(linha).join('') : '<div class="empty">Ninguém esperando.</div>'}</div>
  <h2 class="s" style="margin-top:22px">Com acesso</h2><div class="list">${ok.map(linha).join('')}</div>`;
}
function render(){
  tabs();
  $('#view').innerHTML = tab==='painel' ? painel() : tab==='equipe' ? equipe() : secao(tab);
  $('#fab').hidden = tab === 'equipe';
  $('#fab').textContent = tab==='reunioes' ? '+ Agendar' : '+ Novo';
}

/* ================= FORMULÁRIO ================= */
let atual = null, confDel = false;
function abrir(id, sec, pre){
  const i = id ? items.find(x => x.id === id) : {secao:sec, status:SEC[sec].st[0], ...(pre||{})}; if(!i) return;
  atual = i; confDel = false;
  const k = i.secao, S = SEC[k], reu = k==='reunioes', mel = k==='melhorias';
  const pauta = items.filter(p => p.secao==='pendencias' && p.levar && p.status==='Aberta');
  let mov = '';
  if(id && k==='ideias') mov = `<div class="move"><p>Transformar esta ideia em:</p><div><button type="button" class="btn y" data-mv="estrategias">Estratégia</button><button type="button" class="btn y" data-mv="mensagens">Mensagem</button><button type="button" class="btn y" data-mv="pendencias">Pendência</button></div></div>`;
  if(id && (k==='estrategias' || k==='mensagens')) mov = `<div class="move"><p>Já colocou em prática? Mande para avaliação.</p><div><button type="button" class="btn y" data-mv="melhorias">Colocar em prática → Melhorias</button></div></div>`;
  const podeApagar = id && (eu.papel==='dono' || i.criado_por===eu.id);
  $('#frm').innerHTML = `<h2>${id?'Editar':'Novo'} · <span style="color:var(--teal)">${S.nome}</span></h2>
  <label>${reu?'Reunião':'Título'}<input id="f-titulo" required maxlength="160" value="${esc(i.titulo)}" placeholder="${esc(S.ph)}"></label>
  <label>${reu?'Objetivo / anotações':k==='mensagens'?'Texto da mensagem ou mudança':mel?'O que foi feito e como medir':'Detalhes'}<textarea id="f-detalhe" maxlength="4000">${esc(i.detalhe)}</textarea></label>
  <div class="two"><label>${reu?'Data':'Prazo'}<input id="f-data" type="date" value="${esc(i.data||'')}"></label>${reu?`<label>Hora<input id="f-hora" type="time" value="${esc(i.hora||'')}"></label>`:`<label>Responsável<input id="f-resp" maxlength="60" list="nomes" value="${esc(i.resp)}" placeholder="Quem cuida disso"></label>`}</div>
  <datalist id="nomes">${perfis.filter(p=>p.aprovado).map(p=>`<option value="${esc(p.nome)}">`).join('')}<option value="Recepção"></datalist>
  <label>Status<select id="f-status">${S.st.map(s => `<option ${s===i.status?'selected':''}>${s}</option>`).join('')}</select></label>
  ${k==='pendencias' ? `<label class="chk"><input type="checkbox" id="f-levar" ${i.levar?'checked':''}> Levar à próxima reunião</label>` : ''}
  ${mel ? `<label>Resultado da avaliação<textarea id="f-resultado" maxlength="2000" placeholder="Ex.: 12 clientes voltaram no prazo em 30 dias">${esc(i.resultado)}</textarea></label>` : ''}
  ${reu ? `<div class="pauta"><b>Pauta: pendências marcadas (${pauta.length})</b>${pauta.length ? pauta.map(p => `<div class="pi"><span>${esc(p.titulo)}</span><button type="button" class="btn t" data-res="${esc(p.id)}">Resolvida</button></div>`).join('') : '<span style="color:var(--mut)">Marque pendências com “Levar à reunião” para elas aparecerem aqui.</span>'}</div>
  <label>Decisões tomadas<textarea id="f-decisoes" maxlength="4000" placeholder="Quem faz o quê, até quando">${esc(i.decisoes)}</textarea></label>` : ''}
  ${mov}
  ${id && i.criado_por ? `<p style="margin:0;font-size:12.5px;color:var(--mut)">Criado por ${esc(nomeDe(i.criado_por)||'—')}</p>` : ''}
  <div class="acts"><div>${podeApagar ? `<button type="button" class="btn d" id="del">Apagar</button>` : ''}</div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="submit" class="btn t" id="ok">Salvar</button></div></div>`;
  $('#dlg').showModal();
}
function ler(){
  const v = s => { const e = $(s); return e ? e.value.trim() : undefined; };
  const o = {secao:atual.secao, titulo:v('#f-titulo'), detalhe:v('#f-detalhe')||'', data:v('#f-data')||null, status:v('#f-status'),
    resp:v('#f-resp'), hora:v('#f-hora'), resultado:v('#f-resultado'), decisoes:v('#f-decisoes')};
  if($('#f-levar')) o.levar = $('#f-levar').checked;
  if(atual.origem) o.origem = atual.origem;
  return o;
}

/* ================= EVENTOS ================= */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if(!b || $('#app').hidden && !b.closest('dialog')) return;
  if(b.id==='burger'){ menu(true); return; }
  if(b.id==='fechar'){ menu(false); return; }
  if(b.dataset.tab){ menu(false); tab = b.dataset.tab; filtro = 'abertos'; try{ history.replaceState(null,'','#'+tab); }catch(x){} render(); scrollTo(0,0); return; }
  if(b.dataset.f){ filtro = b.dataset.f; render(); return; }
  if(b.dataset.id || b.dataset.open){ abrir(b.dataset.id || b.dataset.open); return; }
  if(b.id==='fab'){ abrir(null, tab==='painel'?'ideias':tab, tab==='reunioes'?{titulo:'Reunião mensal',data:primeiraQuinta(),hora:'09:00'}:null); return; }
  if(b.id==='agendar'){ abrir(null,'reunioes',{titulo:'Reunião mensal',data:primeiraQuinta(),hora:'09:00'}); return; }
  if(b.id==='cancel'){ $('#dlg').close(); return; }
  if(b.id==='sair'){ sb.auth.signOut(); return; }
  if(b.id==='del'){ if(!confDel){ confDel = true; b.textContent = 'Toque de novo para apagar'; return; } $('#dlg').close(); await apagar(atual.id); return; }
  if(b.dataset.res){ try{ await salvar(b.dataset.res,{status:'Resolvida',levar:false}); b.closest('.pi').remove(); toast('Pendência resolvida'); }catch(x){} return; }
  if(b.dataset.mv){
    const alvo = b.dataset.mv, o = ler(); if(!o.titulo) return;
    try{
      await salvar(atual.id, {...o, status: atual.secao==='ideias' ? 'Virou ação' : 'Na prática'});
      const novo = {secao:alvo, titulo:o.titulo, detalhe:o.detalhe, resp:o.resp||'', status:SEC[alvo].st[0], origem:atual.secao};
      if(alvo==='pendencias') novo.levar = true;
      await salvar(null, novo); $('#dlg').close(); toast('Enviado para '+SEC[alvo].nome);
    }catch(x){}
    return;
  }
  const perfilAcao = async (id, campos, msg) => {
    const r = campos ? await sb.from('perfis').update(campos).eq('id', id).select() : await sb.from('perfis').delete().eq('id', id).select();
    if(r.error || !r.data?.length){ toast('Não foi possível alterar.'); return; }
    toast(msg); carregar();
  };
  if(b.dataset.aprov) return perfilAcao(b.dataset.aprov, {aprovado:true}, 'Acesso liberado');
  if(b.dataset.bloq) return perfilAcao(b.dataset.bloq, {aprovado:false}, 'Acesso bloqueado');
  if(b.dataset.recusa) return perfilAcao(b.dataset.recusa, null, 'Pedido recusado');
});
$('#frm').addEventListener('submit', async e => {
  e.preventDefault(); const o = ler(); if(!o.titulo) return; $('#ok').disabled = true;
  try{ await salvar(atual.id, o); $('#dlg').close(); toast('Salvo'); }catch(x){ $('#ok').disabled = false; }
});
$('#scrim').addEventListener('click', () => menu(false));
addEventListener('keydown', e => { if(e.key==='Escape') menu(false); });
$('#dlg').addEventListener('click', e => { if(e.target === $('#dlg')) $('#dlg').close(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if(h==='painel'||SEC[h]||(h==='equipe'&&eu?.papel==='dono')){ tab = h; render(); } });

/* ================= INÍCIO ================= */
let iniciando = false;
async function iniciar(){
  if(iniciando) return; iniciando = true;
  try{
    const { data:{ session } } = await sb.auth.getSession();
    if(!session){ eu = null; if(canal){ sb.removeChannel(canal); canal = null; } telaLogin(); return; }
    const r = await sb.from('perfis').select('*').eq('id', session.user.id).maybeSingle();
    if(r.error){ telaLogin('Não foi possível carregar seu perfil. O banco já foi configurado? ('+r.error.message+')'); return; }
    eu = r.data || {id:session.user.id, nome:session.user.email, aprovado:false, papel:'equipe'};
    if(!eu.aprovado){ telaAguardando(); return; }
    if(tab==='equipe' && eu.papel!=='dono') tab = 'painel';
    $('#auth').hidden = true; $('#app').hidden = false;
    $('#who').innerHTML = `<span>${esc(eu.nome)}${eu.papel==='dono'?' · dono':''}</span><button id="sair" type="button">Sair</button>`;
    await carregar();
    if(!canal) canal = sb.channel('itens').on('postgres_changes', {event:'*', schema:'public', table:'itens'}, agendaRecarga).subscribe();
  } finally { iniciando = false; }
}
sb.auth.onAuthStateChange(ev => { if(ev==='SIGNED_IN' || ev==='SIGNED_OUT') setTimeout(iniciar, 0); });
iniciar();
})();
