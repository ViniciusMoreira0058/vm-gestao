// VM Gestão · VM BARBEARIA · CNPJ 46.867.713/0001-58
(() => {
let recuperando = /type=recovery/.test(location.hash) || /type=recovery/.test(location.search);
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
const CLS = {Nova:'novo','A fazer':'novo',Rascunho:'novo',Aberta:'novo',Agendada:'novo',Testando:'and','Em teste':'and',Avaliando:'and','Na prática':'ok','Deu certo':'ok',Resolvida:'ok',Realizada:'ok','Virou ação':'ok',Dono:'ok',Liberado:'and',Aguardando:'novo',Recepção:'and',Regular:'ok',Atrasado:'novo',Inadimplente:'urg','A contatar':'novo',Contatado:'and',Voltou:'ok','Não quer':'off'};

const IC = (d) => `<svg class="ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  novos:'<circle cx="10" cy="8" r="4"/><path d="M3 21v-1a7 7 0 0 1 11-5.7"/><path d="M19 14v6M16 17h6"/>',
  relatorio:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  performance:'<path d="M3 20h18"/><path d="M6 16v-4"/><path d="M11 16V8"/><path d="M16 16v-6"/><path d="M4 9l5-4 4 3 7-5"/>',
  meudesempenho:'<path d="M3 20h18"/><path d="M6 16v-4"/><path d="M11 16V8"/><path d="M16 16v-6"/><path d="M4 9l5-4 4 3 7-5"/>',
  painel:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  ideias:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  estrategias:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  mensagens:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  pendencias:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>',
  reunioes:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  melhorias:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  espera:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
  clientes:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/><path d="M16 4a4 4 0 0 1 0 8M22 21c0-3-1.8-5.6-4.5-6.6"/>',
  vmclub:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
  feedback:'<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/><path d="M9 12l2.5 2.5L16 10"/>',
  rotina:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  comprar:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.6-.4-.4-2.6z"/>',
  indicacoes:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7 1.6 0 3 .5 4.2 1.4"/><path d="M19 14v6M16 17h6"/>',
  importar:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 18v-6M9 15l3 3 3-3"/>',
  equipe:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  senha:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  sair:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
  recolher:'<path d="M15 6l-6 6 6 6"/>',
  expandir:'<path d="M9 6l6 6-6 6"/>',
  metas:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="M4 4l3 3M20 4l-3 3"/>',
  financeiro:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
  formularios:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  hoje:'<path d="M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 4.9 4.9M19.1 19.1l-1.4-1.4M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/><circle cx="12" cy="12" r="4"/>',
  bold:'<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16h6"/>',
  agenda:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 9h18M7 13h4M7 17h7"/>',
  cashbarber:'<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  gestaodono:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  comissoes:'<rect x="3" y="6" width="18" height="12" rx="1"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
  site:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 14l3 2 4-4 3 2"/>',
  todoslinks:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
  boasvindas:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  possiveis:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  ausentes:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-1a7 7 0 0 1 11-5.7M17 14v4l2.5 1.5"/><circle cx="18" cy="18" r="4.5"/>',
  emails:'<path d="M3 5h18v14H3z"/><path d="M3 6l9 7 9-7"/>',
  disparos:'<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/><path d="M9 10h6M9 13h4"/>',
  servicos:'<path d="M6 3l6 9 6-9"/><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 15l3-3 3 3"/>',
  caixa:'<path d="M3 7h14l-3-3M21 17H7l3 3"/>',
  contas:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 9h18"/><path d="M12 12v6M14.2 13.2c-.4-.6-1.2-1-2.2-1-1.2 0-2 .6-2 1.4 0 1.9 4.4.9 4.4 2.8 0 .8-.9 1.5-2.2 1.5-1 0-1.9-.4-2.3-1"/>',
  admin:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'
};
const $ = s => document.querySelector(s);
const admin = () => !!eu && (eu.papel === 'dono' || eu.papel === 'admin');
const soDono = () => !!eu && eu.papel === 'dono';
// recepção lança entradas e saídas (só vê o que ela lançou) e edita Serviços e preços (pedido 08/12)
const caixaRec = () => !!eu && ((eu.papel === 'recepcao' && pode('caixa')) || eu.papel === 'admin'); // admin também lança (pedido 08/12, Jhenyffer)
const podeServ = () => admin() || (!!eu && eu.papel === 'recepcao' && pode('servicos')); // contas a pagar: só o dono (pedido 05/12)
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = d => { if(!d) return ''; const x = new Date(d+'T12:00'); return isNaN(x) ? '' : x.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'short'}).replace(/\./g,''); };
const iso = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hoje = () => iso(new Date());
function primeiraQuinta(){ const n=new Date(); for(let m=0;m<3;m++){ const d=new Date(n.getFullYear(),n.getMonth()+m,1); while(d.getDay()!==4) d.setDate(d.getDate()+1); if(iso(d)>=hoje()) return iso(d); } }

const ABAS = ['hoje','agenda','painel','contas','equipe','importar','novos','pesquisa','nps','rotina','feedback','comprar','indicacoes','espera','clientes','vmclub','metas','financeiro','gestaodono','admin','cashbarber','bold','entrevista','formularios','emails'];
let items = [], perfis = [], eu = null, tab = 'hoje', filtro = 'abertos', canal = null;
try { const h = location.hash.slice(1); if(ABAS.includes(h)||SEC[h]) tab = h; } catch(e){}

let toastT; function toast(m){ const t=$('#toast'); t.textContent=m; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>t.hidden=true,2800); }

/* ================= LOGIN ================= */
let modo = 'entrar';
const OLHO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const authShell = inner => `<div class="auth-split"><aside class="auth-side"><img src="logo.png" alt="VM Barbearia"><div class="auth-tag"><h2>Gestão da<br>VM Barbearia</h2><p>Rotina da recepção, clientes, VM Club e relatórios num só lugar.</p></div><small>VM BARBEARIA · CNPJ 46.867.713/0001-58</small></aside>
  <section class="auth-main"><div class="box"><img class="auth-logo" src="logo-preto.png" alt="VM Barbearia">${inner}<p class="auth-cnpj">VM BARBEARIA · CNPJ 46.867.713/0001-58</p></div></section></div>`;
const carregando = (b, txt) => { b.disabled = true; b.dataset.txt = b.textContent; b.innerHTML = `<span class="spin" aria-hidden="true"></span>${txt}`; };
const pronto = b => { b.disabled = false; b.textContent = b.dataset.txt || b.textContent; };
const erroLogin = m => { const e = $('#lerr'); e.textContent = m || ''; e.hidden = !m; };
function telaLogin(msg){
  $('#app').hidden = true; $('#auth').hidden = false;
  const criar = modo === 'criar';
  $('#auth').innerHTML = authShell(`<h1>${criar?'Criar conta':'Entrar'}</h1><p class="auth-sub">${criar?'Crie sua conta. O Vinicius aprova seu acesso.':'Use o e-mail e a senha da sua conta.'}</p>
  <div class="err" id="lerr" role="alert" ${msg?'':'hidden'}>${esc(msg||'')}</div>
  <form class="f" id="flogin">
    ${criar?'<label>Seu nome<input id="l-nome" required maxlength="60" autocomplete="name"></label>':''}
    <label>E-mail<input id="l-email" type="email" required autocomplete="email" placeholder="voce@email.com"></label>
    <label><span class="lbl-row">Senha${criar?'':'<button class="link" id="esqueci" type="button">Esqueci minha senha</button>'}</span><span class="senha"><input id="l-senha" type="password" required minlength="6" autocomplete="${criar?'new-password':'current-password'}" placeholder="${criar?'Mínimo 6 caracteres':''}"><button type="button" class="olho" id="olho" aria-label="Mostrar senha" aria-pressed="false">${OLHO}</button></span></label>
    <button class="btn t" type="submit">${criar?'Criar conta':'Entrar'}</button>
  </form>
  <p class="auth-alt">${criar?'Já tem conta?':'Primeiro acesso?'} <button class="link" id="trocar" type="button">${criar?'Entrar':'Criar conta'}</button></p>`);
  $('#olho').onclick = e => { const i = $('#l-senha'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.setAttribute('aria-label', v ? 'Esconder senha' : 'Mostrar senha'); i.focus(); };
  $('#trocar').onclick = () => { modo = criar ? 'entrar' : 'criar'; telaLogin(); };
  if($('#esqueci')) $('#esqueci').onclick = () => telaEsqueci($('#l-email').value.trim());
  $('#flogin').onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector('button[type=submit]'); carregando(b, criar ? 'Criando conta…' : 'Entrando…'); erroLogin('');
    const email = $('#l-email').value.trim(), senha = $('#l-senha').value;
    let r;
    try{
      if(criar) r = await sb.auth.signUp({ email, password: senha, options:{ data:{ nome: $('#l-nome').value.trim() } } });
      else r = await sb.auth.signInWithPassword({ email, password: senha });
    }catch(x){ r = { error: { message: 'Sem conexão. Confira a internet e tente de novo.' } }; }
    pronto(b);
    if(r.error){ erroLogin(traduz(r.error.message)); $('#l-senha').select(); return; }
    if(criar && !r.data.session){ modo='entrar'; telaLogin('Conta criada. Confirme pelo link no seu e-mail e depois entre.'); }
  };
}
function telaEsqueci(email){
  $('#app').hidden = true; $('#auth').hidden = false;
  $('#auth').innerHTML = authShell(`<h1>Esqueci a senha</h1><p class="auth-sub">Digite seu e-mail. Vamos mandar um link para você criar uma senha nova.</p>
  <div class="err" id="lerr" role="alert" hidden></div>
  <form class="f" id="fesq"><label>E-mail<input id="e-email" type="email" required autocomplete="email" value="${esc(email||'')}"></label>
  <button class="btn t" type="submit">Enviar link</button></form>
  <p class="auth-alt"><button class="link" id="voltar" type="button">Voltar para o login</button></p>`);
  $('#voltar').onclick = () => { modo = 'entrar'; telaLogin(); };
  $('#fesq').onsubmit = async e => {
    e.preventDefault(); const b = e.target.querySelector('button'); carregando(b, 'Enviando…'); erroLogin('');
    const r = await sb.auth.resetPasswordForEmail($('#e-email').value.trim(), { redirectTo: location.origin + '/' });
    pronto(b);
    if(r.error){ erroLogin(traduz(r.error.message)); return; }
    $('#auth').querySelector('.auth-sub').textContent = 'Pronto! Se esse e-mail tem conta, chega um link em alguns minutos. Abra o link neste aparelho. Confira também o spam.';
    e.target.remove();
  };
}
function telaNovaSenha(msg){
  $('#app').hidden = true; $('#auth').hidden = false;
  $('#auth').innerHTML = authShell(`<h1>Nova senha</h1><p class="auth-sub">Escolha sua senha nova (pelo menos 6 caracteres).</p>
  <div class="err" id="lerr" role="alert" ${msg?'':'hidden'}>${esc(msg||'')}</div>
  <form class="f" id="fnova"><label>Senha nova<input id="n1" type="password" required minlength="6" autocomplete="new-password"></label>
  <label>Repita a senha<input id="n2" type="password" required minlength="6" autocomplete="new-password"></label>
  <button class="btn t" type="submit">Salvar senha</button></form>`);
  $('#fnova').onsubmit = async e => {
    e.preventDefault(); if($('#n1').value !== $('#n2').value){ erroLogin('As duas senhas não são iguais.'); return; }
    const b = e.target.querySelector('button'); carregando(b, 'Salvando…'); erroLogin('');
    const r = await sb.auth.updateUser({ password: $('#n1').value });
    pronto(b);
    if(r.error){ erroLogin(traduz(r.error.message)); return; }
    recuperando = false; try{ history.replaceState(null,'',location.pathname); }catch(x){}
    toast('Senha alterada!'); iniciar();
  };
}
function traduz(m){
  if(/expired|invalid.*(token|link)|otp/i.test(m)) return 'O link expirou ou já foi usado. Peça um novo em “Esqueci minha senha”.';
  if(/should be different/i.test(m)) return 'A senha nova precisa ser diferente da antiga.';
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
  const pend = perfis.filter(p => !p.aprovado).length, t = [];
  let grupo = '';
  const add = (ks, n, c, ic) => { ks = [].concat(ks); const k = ks.find(x => pode(x)); if(!k) return; t.push({ k, n, c, g: grupo, on: ks.includes(tab), ic: ic || k }); };
  const G = g => { grupo = g; };
  let nHoje = 0; try{ if(hojeCarr){ const F = feitosHoje(); nHoje = acoesHoje().filter(a => !F[a.k]).length; } }catch(x){}
  add('hoje', 'Hoje', nHoje);
  add(admin() ? ['painel','gestaodono','metas'] : ['painel','metas'], 'Dashboard', 0, 'painel');
  G('Clientes');
  add(['clientes','espera','novos'], 'Clientes', clientes.filter(c => c.aguardando).length + (novosOk && gestao() ? novos.filter(n => !n.barbeiro).length : 0));
  add('vmclub', 'Gestão de assinantes', gaConta());
  add(['formularios','pesquisa','nps','entrevista'], 'Formulários', formPend(), 'formularios');
  add('disparos', 'Mensagens', 0);
  if(admin()) add('emails', 'E-mails', 0);
  add('ausentes', 'Clientes ausentes', 0);
  add('possiveis', 'Possíveis assinantes', 0);
  add(['boasvindas','indicacoes'], 'Boas-vindas e indicações', indOk ? indic.filter(i => i.status === 'Veio').length : 0, 'boasvindas');
  add('todoslinks', 'Todos os links', 0);
  if(admin()) add('site', 'Site e links', 0);
  G('Dia a dia');
  if(gestao()) add('agenda', 'Agenda', 0);
  const r = gestao() && rotinaOk && tarefas.length ? resumoDia(hoje()) : null; add('rotina', 'Rotina da recepção', r ? r.total - r.feitas : 0);
  add('feedback', 'Feedback', gestao() && rotinaOk ? (admin() ? feedbacks.filter(f => !f.lido_em).length : fbDe(hoje()) ? 0 : 1) : 0);
  add('comprar', 'Comprar e consertar', compOk && admin() ? comprasAbertas().length : 0);
  add(ORDER, 'Ideias e reuniões', items.filter(x => ORDER.includes(x.secao) && pode(x.secao) && x.secao !== 'mensagens' && aberto(x)).length, 'ideias');
  G('Gestão');
  add('financeiro', 'Financeiro', 0);
  if(soDono()) add('caixa', 'Fluxo de caixa', 0); else if(caixaRec()) add('caixa', 'Entradas e saídas', 0);
  if(soDono()) add('contas', 'Contas a pagar', contasOk ? contasAlerta().length : 0);
  if(admin()) add('performance', 'Bold Performance', 0);
  if(admin()) add('comissoes', 'Comissões', 0);
  if(podeServ()) add('servicos', 'Serviços e preços', 0);
  if(!admin() && meuBarb()) add('meudesempenho', 'Meu desempenho', 0);
  add('cashbarber', 'Relatórios Cash Barber', cbOk && gestao() ? cbDe('precancel').filter(x => /aguard/i.test(x.dados.status)).length : 0);
  G('Configurações');
  add('equipe', 'Equipe', pend);
  add(['importar','bold','admin'], 'Importar planilhas', (boldCarr && boldL[0] && boldL[0].status !== 'ok' ? 1 : 0) + (admin() && cfg && (diasDesdeBackup() === null || diasDesdeBackup() > 7) ? 1 : 0), 'importar');
  let ult = '';
  $('#tabs').innerHTML = t.map(x => { const h = x.g && x.g !== ult ? `<p class="mg">${esc(x.g)}</p>` : ''; ult = x.g;
    return `${h}<button class="mi" type="button" data-tab="${x.k}" title="${esc(x.n)}${x.c ? ' (' + x.c + ')' : ''}" ${x.on ? 'aria-current="page"' : ''}>${IC(ICONES[x.ic] || '')}<span class="tx">${x.n}</span>${x.c ? `<b>${x.c}</b>` : ''}</button>`; }).join('');
  const nomeAqui = tab === 'hoje' ? 'Hoje' : NOME_SUB[tab] || SEC[tab]?.nome || (SECOES.find(s => s[0] === tab) || [])[1] || (t.find(x => x.on) || t[0] || {}).n || '';
  $('#here').textContent = nomeAqui;
  const bc = $('#barraCel'); if(bc) bc.innerHTML = barraCel();
}
function menu(abrir){
  $('#menu').classList.toggle('open', abrir); $('#scrim').hidden = !abrir;
  $('#menu').setAttribute('aria-hidden', String(!abrir)); $('#burger').setAttribute('aria-expanded', String(abrir));
  if(abrir) $('#fechar').focus();
}
function mini(on){
  document.body.classList.toggle('mini', on);
  const b = $('#encolher'); b.innerHTML = IC(on ? ICONES.expandir : ICONES.recolher);
  b.title = on ? 'Expandir menu' : 'Encolher menu'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-expanded', String(!on));
  try { localStorage.setItem('vm-menu-mini', on ? '1' : '0'); } catch(e){}
}
function painel(){
  const by = k => items.filter(i => i.secao === k);
  const prox = by('reunioes').filter(i => i.status==='Agendada').sort((a,b) => (a.data||'').localeCompare(b.data||''))[0];
  const pauta = by('pendencias').filter(i => i.levar && i.status==='Aberta');
  const pq = primeiraQuinta();
  const nIde = by('ideias').filter(aberto).length, nEst = by('estrategias').filter(aberto).length, nMel = by('melhorias').filter(aberto).length;
  const pend = perfis.filter(p => !p.aprovado).length;
  const saud = new Date().getHours() < 12 ? 'Bom dia' : new Date().getHours() < 18 ? 'Boa tarde' : 'Boa noite';
  return `<div class="hd dash-hd"><div><p class="eyebrow">${esc(diaLongo(hoje()))}</p><h1>Dash<em>board</em></h1></div><div class="dash-acts"><p class="saud">${saud}, <b>${esc((eu?.nome||'').split(' ')[0])}</b></p>${gestao() && rotinaOk ? `<button class="btn y dash-fb" type="button" data-fbnovo="${esc(hoje())}">${IC(ICONES.relatorio)}${fbDe(hoje()) ? 'Gerar feedback de novo' : 'Gerar feedback'}</button>` : ''}</div></div>${brush}
  ${admin() && pend ? `<button class="btn y" data-tab="equipe" style="margin-bottom:16px">${pend} pessoa${pend>1?'s':''} esperando aprovação</button>` : ''}
  ${admin() && cfg && (diasDesdeBackup() === null || diasDesdeBackup() > 7) ? `<button class="btn g bk-aviso" type="button" data-tab="admin">${IC(ICONES.admin)}${diasDesdeBackup() === null ? 'Faça o primeiro backup do app' : 'Faça o backup da semana: o último foi há ' + diasDesdeBackup() + ' dias'}</button>` : ''}
  ${admin() ? dashDono() : dashEquipe()}
  ${blocoAtualizar()}
  ${blocoFatDono()}
  ${pode('metas') && metasOk ? (metaDe(anoMes()) ? `<h2 class="s">Metas de ${esc(nomeMes(anoMes(), 1))} <button class="lnk" type="button" data-tab="metas">ver tudo</button></h2>${barrasMetas(anoMes(), true)}` : admin() ? `<button class="todo meta-def" type="button" data-tab="metas"><b>!</b><span>Defina as metas de ${esc(nomeMes(anoMes(), 1))}</span></button>` : '') : ''}
  ${gestao() ? painelDash() + relBloco() : ''}
  <h2 class="s">Gestão da equipe</h2>
  <p class="lead">O caminho de cada assunto: anote a ideia, transforme em estratégia, coloque em prática e avalie se deu certo.</p>
  <div class="painel"><div class="pa">
  <div class="flow"><div><strong>${nIde}</strong><span>ideias novas</span></div><div><strong>${nEst}</strong><span>estratégias em andamento</span></div><div><strong>${nMel}</strong><span>melhorias em avaliação</span></div></div>
  <div class="next">${prox ? `<span class="chip s-novo" style="justify-self:start">Próxima reunião</span><div class="big">${esc(fmt(prox.data))}${prox.hora?' · '+esc(prox.hora):''}</div><h2>${esc(prox.titulo)}</h2>` : `<span class="chip s-novo" style="justify-self:start">Reunião mensal</span><h2>Nenhuma reunião agendada</h2><div>A próxima 1ª quinta é <b>${esc(fmt(pq))}</b>.</div>`}
  <div><b>Pauta (${pauta.length}):</b>${pauta.length ? `<ul>${pauta.slice(0,6).map(p => `<li>${esc(p.titulo)}</li>`).join('')}</ul>` : ' nenhuma pendência marcada ainda.'}</div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">${prox ? `<button class="btn" data-open="${esc(prox.id)}">Abrir reunião</button>` : `<button class="btn" id="agendar">Agendar para ${esc(fmt(pq))}</button>`}</div></div>
  </div><div class="pb">
  <h2 class="s">Seções</h2>
  <div class="grid2"><button class="sec" data-tab="espera"><h3>Aguardando horário</h3><span class="n">${clientes.filter(c=>c.aguardando).length ? `<b>${clientes.filter(c=>c.aguardando).length} na espera</b>` : 'Ninguém na espera'}</span></button>${ORDER.map(k => { const a = by(k).filter(aberto).length; return `<button class="sec" data-tab="${k}"><h3>${SEC[k].nome}</h3><span class="n">${a?`<b>${a} em aberto</b> · `:''}${by(k).length} no total</span></button>`; }).join('')}</div>
  <h2 class="s">Últimas atualizações</h2>
  <div class="list">${items.length ? [...items].sort((a,b) => (b.atualizado_em||'').localeCompare(a.atualizado_em||'')).slice(0,5).map(card).join('') : '<div class="empty">Nada registrado ainda. Toque em <b>+ Novo</b> para começar.</div>'}</div>
  </div></div>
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
function equipeAntiga(){
  const linha = p => `<div class="pessoa"><span><b>${esc(p.nome)}</b> ${p.papel==='dono'?chip('Dono'):!p.aprovado?chip('Aguardando'):p.papel==='recepcao'?chip('Recepção'):chip('Liberado')}</span>
    ${p.id===eu.id ? '<span style="color:var(--mut);font-size:13px">você</span>' : `<div>${p.aprovado
      ? `${p.papel!=='dono'?`<select class="papel" data-papel="${esc(p.id)}" aria-label="Função de ${esc(p.nome)}"><option value="equipe" ${p.papel==='equipe'?'selected':''}>Barbeiro</option><option value="recepcao" ${p.papel==='recepcao'?'selected':''}>Recepção</option></select><button class="btn g" data-bloq="${esc(p.id)}">Bloquear</button>`:''}`
      : `<button class="btn t" data-aprov="${esc(p.id)}">Liberar acesso</button><button class="btn d" data-recusa="${esc(p.id)}">Recusar</button>`}</div>`}</div>`;
  const esp = perfis.filter(p => !p.aprovado), ok = perfis.filter(p => p.aprovado);
  return `<div class="hd"><h1>Sua <em>equipe</em></h1></div>${brush}
  <p class="lead">Cada pessoa cria a própria conta no app e só vê os dados depois que você liberar. Marque quem é da <b>Recepção</b>: só você e a recepção veem os Assinantes VM Club.</p>
  <h2 class="s">Esperando aprovação</h2><div class="list">${esp.length ? esp.map(linha).join('') : '<div class="empty">Ninguém esperando.</div>'}</div>
  <h2 class="s" style="margin-top:22px">Com acesso</h2><div class="list">${ok.map(linha).join('')}</div>`;
}
let finCarr = false, cbCarr = false, comPedCarr = false;
function render(){
  if(!finCarr && (tab === 'financeiro' || tab === 'gestaodono' || tab === 'painel') && pode('financeiro')){ finCarr = true; carregarFin().then(render); }
  if(!cbCarr && tab === 'importar' && gestao()){ cbCarr = true; carregarCB().then(render); }
  if(!bCmdCarr && (tab === 'painel' || tab === 'bold' || tab === 'importar') && admin()){ bCmdCarr = true; carregarCmd().then(render); } else if(bCmdCarr && (tab === 'painel' || tab === 'bold' || tab === 'importar')) vigiaCmd();
  if(!hojeCarr && tab === 'hoje' && eu){ hojeCarr = true; carregarHoje().then(render); }
  if(!boldCarr && tab === 'bold' && pode('bold')){ boldCarr = true; Promise.all([carregarBold(), carregarPedidos()]).then(render); }
  if(tab === 'vmclub' && gestao()){ if(!cbCarr){ cbCarr = true; carregarCB().then(render); } if(!evCarr && !evIndo){ evIndo = true; carregarEv().then(() => { evIndo = false; render(); }); } }
  if(!barbsCarr && tab === 'equipe' && admin()){ barbsCarr = true; Promise.all([carregarBarbs(), finCarr || !pode('financeiro') ? 0 : (finCarr = true, carregarFin()), cbCarr || !gestao() ? 0 : (cbCarr = true, carregarCB())]).then(render); }
  if(!servCarr && tab === 'servicos' && podeServ()) carregarServicos().then(render);
  if(!contasCarr && ((tab === 'caixa' && caixaRec()) || ((tab === 'contas' || tab === 'caixa' || tab === 'painel' || tab === 'financeiro') && soDono()))){ contasCarr = true; carregarContas().then(render); }
  if(tab === 'caixa' && soDono() && !cxCarr[cxMes || anoMes()]) carregarCx(cxMes || anoMes()).then(render);
  if(!comPedCarr && tab === 'comissoes' && admin()){ comPedCarr = true; carregarPedCom().then(render); }
  if(!perfCarr && (tab === 'comissoes' || tab === 'performance' || tab === 'meudesempenho' || (tab === 'painel' && meuBarb()) || ((tab === 'contas' || tab === 'caixa' || tab === 'painel' || tab === 'financeiro') && soDono()))){ perfCarr = true; carregarPerf().then(render); }
  if(!barbsCarr && eu && !admin()){ barbsCarr = true; carregarBarbs().then(render); }
  if(tab === 'possiveis' && gestao() && !cbCarr){ cbCarr = true; carregarCB().then(render); }
  if(tab === 'ausentes' && gestao()){ if(!cbCarr || (cbEm && Date.now() - cbEm > 5 * 60000)){ cbCarr = true; cbEm = Date.now(); carregarCB().then(render); } if(!perfCarr){ perfCarr = true; carregarPerf().then(render); } }
  if(!emCarr && !emIndo && tab === 'emails' && admin()){ emIndo = true; emCarrega().then(() => { emCarr = true; emIndo = false; render(); }); }
  if(!cbCarr && tab === 'disparos' && gestao()){ cbCarr = true; carregarCB().then(render); }
  if(!entCarr && !entIndo && (tab === 'entrevista' || tab === 'formularios') && admin()){ entIndo = true; carregarEnt().then(() => { entCarr = true; entIndo = false; render(); }); }
  if(!pesqCarr && !pesqIndo && (tab === 'pesquisa' || tab === 'novos' || tab === 'nps' || tab === 'formularios' || tab === 'disparos' || tab === 'site') && gestao()){ pesqIndo = true; carregarPesq().then(() => { pesqCarr = true; render(); }); if(!cbCarr){ cbCarr = true; carregarCB().then(render); } }
  if(!npsCarr && !npsIndo && (tab === 'nps' || tab === 'formularios' || tab === 'disparos' || ((tab === 'hoje' || tab === 'site') && admin())) && pode('nps')){ npsIndo = true; carregarNps().then(() => { npsCarr = true; npsIndo = false; render(); }); }
  if(!cbCarr && tab === 'nps' && gestao()){ cbCarr = true; carregarCB().then(render); }
  if(!cbCarr && tab === 'novos' && gestao()){ cbCarr = true; carregarCB().then(render); }
  if(!cbCarr && tab === 'cashbarber' && gestao()){ cbCarr = true; carregarCB().then(render); }
  if(tab === 'agenda' && gestao()){ const sg = agSeg(agDia); if(!agCarr[sg] || Date.now() - agCarr[sg] > 5 * 60000) carregarAgenda(sg).then(render); if(!barbsCarr){ barbsCarr = true; carregarBarbs().then(render); } }
  tabs();
  if(tab==='clientes' && $('#busca') && document.activeElement === $('#busca')){ $('#clist').innerHTML = listaClientes(); return; }
  if(tab==='vmclub' && $('#buscaClub') && document.activeElement === $('#buscaClub')){ $('#clublist').innerHTML = gaAba === 'saidas' ? gaListaSai(gaDados()) : listaClub(); return; }
  if(tab === 'site' && siteTabAnt !== 'site' && siteP !== sitePadrao()){ siteP = sitePadrao(); siteRes = null; siteAp = null; }
  siteTabAnt = tab;
  $('#view').innerHTML = subAbas() + (tab==='hoje' ? viewHoje() : tab==='agenda' ? viewAgenda() : tab==='painel' ? painel() : tab==='contas' ? viewContas() : tab==='caixa' ? viewCaixa() : tab==='servicos' ? (podeServ() ? viewServicos() : '') : tab==='comissoes' ? (admin() ? viewComissoes() : '') : tab==='equipe' ? equipe() : tab==='espera' ? viewEspera() : tab==='clientes' ? viewClientes() : tab==='vmclub' ? viewClub() : tab==='importar' ? viewImportar() : tab==='novos' ? viewNovos() : tab==='pesquisa' ? (pode('pesquisa') && gestao() ? viewPesquisa() : '') : tab==='nps' ? (pode('nps') ? viewNps() : '') : tab==='disparos' ? viewDisparos() : tab==='emails' ? (admin() ? viewEmails() : '') : tab==='boasvindas' ? (pode('boasvindas') ? viewBoasVindas() : '') : tab==='ausentes' ? (pode('ausentes') ? viewAusentes() : '') : tab==='possiveis' ? (pode('possiveis') ? viewPossiveis() : '') : tab==='todoslinks' ? (pode('todoslinks') ? viewTodosLinks() : '') : tab==='site' ? (admin() ? viewSite() : '') : tab==='rotina' ? viewRotina() : tab==='feedback' ? (pode('feedback') ? viewFeedback() : '') : tab==='indicacoes' ? viewIndic() : tab==='comprar' ? viewCompras() : tab==='metas' ? viewMetas() : tab==='financeiro' ? viewFin() : tab==='gestaodono' ? viewDono() : tab==='admin' ? viewAdmin() : tab==='cashbarber' ? viewCB() : tab==='bold' ? viewBold() : tab==='entrevista' ? (admin() ? viewEntrevista() : '') : tab==='formularios' ? (pode('formularios') ? viewFormularios() : '') : tab==='performance' ? (pode('performance') ? viewPerf() : '') : tab==='meudesempenho' ? `<div class="pf-meuw">${viewMeu()}</div>` : secao(tab));
  $('#fab').hidden = tab === 'agenda' || tab === 'contas' || tab === 'caixa' || tab === 'servicos' || tab === 'comissoes' || tab === 'hoje' || tab === 'novos' || tab === 'pesquisa' || tab === 'nps' || tab === 'disparos' || tab === 'emails' || tab === 'boasvindas' || tab === 'ausentes' || tab === 'possiveis' || tab === 'site' || tab === 'todoslinks' || tab === 'equipe' || tab === 'vmclub' || tab === 'importar' || tab === 'rotina' || tab === 'feedback' || tab === 'comprar' || tab === 'indicacoes' || tab === 'metas' || tab === 'financeiro' || tab === 'gestaodono' || tab === 'admin' || tab === 'cashbarber' || tab === 'bold' || tab === 'entrevista' || tab === 'formularios' || tab === 'performance' || tab === 'meudesempenho' || ((tab==='espera'||tab==='clientes') && !clientesOk);
  $('#fab').textContent = tab==='reunioes' ? '+ Agendar' : tab==='espera' ? '+ Na espera' : tab==='clientes' ? '+ Cliente' : '+ Novo';
}

/* ================= FORMULÁRIO ================= */
let atual = null, confDel = false;
function abrir(id, sec, pre){
  const i = id ? items.find(x => x.id === id) : {secao:sec, status:SEC[sec].st[0], ...(pre||{})}; if(!i) return;
  atual = i; confDel = false; cliAtual = null;
  const k = i.secao, S = SEC[k], reu = k==='reunioes', mel = k==='melhorias';
  const pauta = items.filter(p => p.secao==='pendencias' && p.levar && p.status==='Aberta');
  let mov = '';
  if(id && k==='ideias') mov = `<div class="move"><p>Transformar esta ideia em:</p><div><button type="button" class="btn y" data-mv="estrategias">Estratégia</button><button type="button" class="btn y" data-mv="mensagens">Mensagem</button><button type="button" class="btn y" data-mv="pendencias">Pendência</button></div></div>`;
  if(id && (k==='estrategias' || k==='mensagens')) mov = `<div class="move"><p>Já colocou em prática? Mande para avaliação.</p><div><button type="button" class="btn y" data-mv="melhorias">Colocar em prática → Melhorias</button></div></div>`;
  const podeApagar = id && (admin() || i.criado_por===eu.id);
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


/* ================= CLIENTES E LISTA DE ESPERA ================= */
let clientes = [], clientesOk = true, busca = '', filtroCli = 'todos', cliAtual = null, cliDel = false, importacao = null;
const SUMIDO_DIAS = 60;
const soDig = s => String(s ?? '').replace(/\D/g, '');
function normTel(v){
  let d = soDig(v).replace(/^0+/, '');
  if(d.length === 10 || d.length === 11) d = '55' + d;
  if((d.length === 12 || d.length === 13) && d.startsWith('55')) return d;
  return '';
}
function fmtTel(t){
  const d = soDig(t); if(!d.startsWith('55') || d.length < 12) return t || '';
  const n = d.slice(2), ddd = n.slice(0,2), r = n.slice(2);
  return `(${ddd}) ${r.length===9 ? r.slice(0,5)+'-'+r.slice(5) : r.slice(0,4)+'-'+r.slice(4)}`;
}
function dataBR(v){ // "25/12/1990" ou "1990-12-25" -> "1990-12-25"
  const s = String(v ?? '').trim(); let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if(m) return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[0] : null;
}
const fmtData = d => d ? d.split('-').reverse().join('/') : '';
const diasAte = d => d ? Math.floor((Date.now() - new Date(d + 'T12:00')) / 864e5) : null;
const sumido = c => c.ultima_visita && diasAte(c.ultima_visita) > SUMIDO_DIAS;
const mesAtual = () => String(new Date().getMonth() + 1).padStart(2, '0');
const aniversariante = c => c.nascimento && c.nascimento.slice(5,7) === mesAtual();
const primeiro = n => { const p = String(n||'').trim().split(/\s+/)[0] || ''; return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase(); };
const MODELOS = [
  {id:'geral', nome:'Só abrir a conversa', txt:'Olá, {nome}! Aqui é da VM BARBEARIA.'},
  {id:'espera', nome:'Abriu um horário', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Abriu um horário pra você. Quer que a gente reserve?'},
  {id:'sumido', nome:'Saudade (cliente sumido)', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Faz um tempinho que você não aparece por aqui. Bora marcar um horário?'},
  {id:'niver', nome:'Feliz aniversário', txt:'Olá, {nome}! A VM BARBEARIA te deseja um feliz aniversário! Vem comemorar com um corte novo.'},
  {id:'club', nome:'Convite VM Club', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Você já é de casa, então queria te apresentar o VM Club, nossa assinatura mensal: Start a partir de R$ 89,90 (4 serviços no mês), Prime a partir de R$ 109,90 (ilimitado, de segunda a sábado) e Black a partir de R$ 149,90 (ilimitado, com prioridade na agenda). Quer que eu te mande os detalhes?'}
];
const modelosEquipe = () => items.filter(i => i.secao==='mensagens' && i.status==='Na prática' && i.detalhe).map(i => ({id:'m-'+i.id, nome:i.titulo, txt:i.detalhe}));
const preenche = (txt, c) => txt.replace(/\{nome\}/gi, primeiro(c.nome) || '').replace(/\{barbeiro\}/gi, c.barbeiro || '').replace(/\s+([!?.,])/g,'$1');
const waTxt = (c, txt) => `https://wa.me/${soDig(c.telefone)}?text=${encodeURIComponent(txt)}`;
let cliMsg = null;
function abrirMensagens(id, sugerido){
  const c = clientes.find(x => x.id === id); if(!c) return; cliMsg = c; cliAtual = null; atual = null;
  const lista = [...MODELOS, ...modelosEquipe()];
  lista.sort((a,b) => (b.id===sugerido) - (a.id===sugerido));
  $('#frm').innerHTML = `<h2>Mensagem para <span style="color:var(--teal)">${esc(primeiro(c.nome) || 'cliente')}</span></h2>
  <p style="margin:0;color:var(--mut);font-size:13px">Toque numa mensagem para abrir o WhatsApp já com o texto. Dá pra mudar antes de enviar.</p>
  ${ultimoContatoTxt(c.telefone)}<div class="msgs">${lista.map(m => `<a class="msg" href="${esc(waTxt(c, preenche(m.txt, c)))}" target="_blank" rel="noopener" data-wa="${esc(c.id)}" data-modelo="${esc(m.id)}" ${lg('Cliente', m.nome, c.nome, c.telefone)}><b>${esc(m.nome)}</b><span>${esc(preenche(m.txt, c))}</span></a>`).join('')}</div>
  <p style="margin:0;color:var(--mut);font-size:12.5px">Para criar uma mensagem pronta: escreva o texto na seção Mensagens usando {nome} e mude o status para “Na prática”.</p>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Fechar</button></div></div>`;
  if(!$('#dlg').open) $('#dlg').showModal();
}
const frequente = c => c.ultima_visita && diasAte(c.ultima_visita) <= 30 && c.cadastro && diasAte(c.cadastro) >= 90;
const convidavel = c => frequente(c) && !c.vm_club && !assinDe(c);
function waLink(c, tipo){
  const oi = primeiro(c.nome) ? `Olá, ${primeiro(c.nome)}!` : 'Olá!';
  const txt = tipo==='espera' ? `${oi} Aqui é da VM BARBEARIA. Abriu um horário pra você. Quer que a gente reserve?`
    : tipo==='sumido' ? `${oi} Aqui é da VM BARBEARIA. Faz um tempinho que você não aparece por aqui. Bora marcar um horário?`
    : tipo==='niver' ? `${oi} A VM BARBEARIA te deseja um feliz aniversário! Vem comemorar com um corte novo.`
    : `${oi} Aqui é da VM BARBEARIA.`;
  return `https://wa.me/${soDig(c.telefone)}?text=${encodeURIComponent(txt)}`;
}
const CAMPOS_CLI = 'id,codigo,nome,telefone,email,nascimento,cadastro,ultima_visita,obs,aguardando,preferencia,aguardando_desde,ultimo_contato,corte,barbeiro,vm_club,convidado_em';
const CACHE_CLI = window.VM_DEMO ? 'vm-demo-cli' : 'vm-cli-v1';
function guardaCacheCli(max){ try{ const c = JSON.parse(localStorage.getItem(CACHE_CLI) || 'null'); localStorage.setItem(CACHE_CLI, JSON.stringify({ full: c && max !== null ? c.full : Date.now(), max: max ?? c?.max ?? null, l: clientes })); }catch(e){} }
async function carregarClientes(){ // guarda a lista no aparelho e só baixa o que mudou (economiza tráfego do banco)
  let c = null; try{ c = JSON.parse(localStorage.getItem(CACHE_CLI) || 'null'); }catch(e){}
  const usar = c && Array.isArray(c.l) && c.max && Date.now() - c.full < 7 * 864e5;
  const novosR = []; let de = 0;
  while(true){
    let q = sb.from('clientes').select(CAMPOS_CLI + ',atualizado_em');
    q = usar ? q.gt('atualizado_em', c.max).order('atualizado_em') : q.order('id');
    const r = await q.range(de, de + 999);
    if(r.error){ clientesOk = !/clientes|schema cache|does not exist/i.test(r.error.message); if(clientesOk) toast('Erro nos clientes: '+r.error.message); clientes = []; render(); return; }
    novosR.push(...r.data); if(r.data.length < 1000) break; de += 1000;
  }
  const m = new Map((usar ? c.l : []).map(x => [x.id, x])); for(const x of novosR) m.set(x.id, x);
  clientes = [...m.values()].sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
  const max = [usar ? c.max : '', ...novosR.map(x => x.atualizado_em || '')].reduce((a, b) => b > a ? b : a, '') || null;
  clientesOk = true;
  try{ localStorage.setItem(CACHE_CLI, JSON.stringify({ full: usar ? c.full : Date.now(), max, l: clientes })); }catch(e){}
  render();
}
let recarCliT; function agendaClientes(){ clearTimeout(recarCliT); recarCliT = setTimeout(carregarClientes, 600); }
async function salvarCliente(id, obj){
  const r = id ? await sb.from('clientes').update(obj).eq('id', id).select(CAMPOS_CLI).single()
               : await sb.from('clientes').insert(obj).select(CAMPOS_CLI).single();
  if(r.error){ toast('Não foi possível salvar: '+r.error.message); throw r.error; }
  const k = clientes.findIndex(x => x.id === r.data.id);
  if(k >= 0) clientes[k] = r.data; else clientes.push(r.data);
  render(); return r.data;
}
const diasDesde = t => { if(!t) return ''; const d = Math.floor((Date.now() - new Date(t)) / 864e5); return d <= 0 ? 'hoje' : d === 1 ? 'há 1 dia' : `há ${d} dias`; };
const semTabela = () => `<div class="empty">Falta criar a tabela de clientes no banco.<br>Rode o arquivo <b>schema-clientes.sql</b> no SQL Editor do Supabase.</div>`;
function cardCli(c, tipo){
  const m = [];
  if(c.telefone) m.push(`<span class="tel">${esc(fmtTel(c.telefone))}</span>`); else m.push('<span>Sem telefone</span>');
  if(tipo==='espera'){ if(c.preferencia) m.push('Prefere: '+esc(c.preferencia)); m.push('Na espera '+esc(diasDesde(c.aguardando_desde))); }
  else {
    if(c.aguardando) m.push('<span class="flag">Na lista de espera</span>');
    if(c.ultima_visita){ if(sumido(c)) m.push('<span class="flag">Sumido</span>'); m.push({ cls: 'ult', h: 'Última visita '+esc(fmtData(c.ultima_visita)) }); }
    const as = assinDe(c); if(as) m.push(`<span class="flag">${esc(familia(as.plano)==='Planos antigos' ? 'VM Club antigo' : 'VM Club '+familia(as.plano))}${/atras/i.test(as.status)?' · inadimplente':''}</span>`);
    else if(c.vm_club==='assinante') m.push('<span class="flag">VM Club</span>'); else if(c.vm_club==='convidado') m.push('Convidado pro VM Club');
    if(c.corte) m.push('Corte: '+esc(c.corte));
    if(aniversariante(c)) m.push('<span class="flag">Aniversário '+esc(fmtData(c.nascimento).slice(0,5))+'</span>');
  }
  if(c.ultimo_contato) m.push('Chamado no Whats '+esc(diasDesde(c.ultimo_contato)));
  const wtipo = tipo==='espera' ? 'espera' : filtroCli==='niver' ? 'niver' : filtroCli==='club' ? 'club' : sumido(c) ? 'sumido' : 'geral';
  return `<div class="cli"><button class="cli-main" type="button" data-cli="${esc(c.id)}"><h3>${esc(c.nome || 'Sem nome')}</h3><div class="meta">${m.map(x=>typeof x==='object'?`<span class="${x.cls}">${x.h}</span>`:`<span>${x}</span>`).join('')}</div>${c.obs?`<p>${esc(c.obs)}</p>`:''}</button>
  <div class="cli-acts">${c.telefone ? `<button class="btn wa" type="button" data-msgcli="${esc(c.id)}" data-sug="${esc(wtipo)}">WhatsApp</button>` : ''}${tipo==='espera'
    ? `<button class="btn g" type="button" data-agendado="${esc(c.id)}">Agendado</button>`
    : c.aguardando ? '' : `<button class="btn g" type="button" data-espera="${esc(c.id)}">Pôr na espera</button>`}</div></div>`;
}
function viewEspera(){
  const l = clientes.filter(c => c.aguardando).sort((a,b) => (a.aguardando_desde||'').localeCompare(b.aguardando_desde||''));
  return `<div class="hd"><h1>Aguardando <em>horário</em></h1></div>${brush}
  <p class="lead">Clientes esperando um encaixe. Quando abrir um horário, chame pelo WhatsApp. Depois de marcar, toque em <b>Agendado</b> pra tirar da lista.</p>
  <div class="list">${!clientesOk ? semTabela() : l.length ? l.map(c => cardCli(c, 'espera')).join('') : '<div class="empty">Ninguém na lista de espera.<br>Toque em <b>+ Na espera</b> ou use “Pôr na espera” na aba Clientes.</div>'}</div>`;
}
function filtraClientes(){
  let l = clientes;
  if(filtroCli === 'sumidos') l = l.filter(sumido).sort((a,b) => b.ultima_visita.localeCompare(a.ultima_visita));
  if(filtroCli === 'club') l = l.filter(convidavel).sort((a,b) => b.ultima_visita.localeCompare(a.ultima_visita));
  if(filtroCli === 'niver') l = l.filter(aniversariante).sort((a,b) => a.nascimento.slice(8).localeCompare(b.nascimento.slice(8)));
  const q = busca.trim().toLowerCase(), qd = soDig(q);
  if(q) l = l.filter(c => (c.nome||'').toLowerCase().includes(q) || (qd.length >= 3 && soDig(c.telefone).includes(qd)));
  return l;
}
function listaClientes(){
  const l = filtraClientes(), max = 80;
  const rot = {todos:'cliente', sumidos:'cliente sumido', niver:'aniversariante do mês', club:'cliente bom pra convidar'}[filtroCli];
  return `<p class="count">${l.length} ${rot}${l.length===1?'':'s'}${l.length>max?` · mostrando ${max}, use a busca`:''}</p>
  ${l.length ? l.slice(0,max).map(c => cardCli(c, '')).join('') : `<div class="empty">${clientes.length ? 'Nenhum cliente encontrado.' : 'Nenhum cliente ainda.'+(admin()?'<br>Toque em <b>Importar planilha</b> para trazer a sua lista.':'')}</div>`}`;
}
function viewClientes(){
  if(!clientesOk) return `<div class="hd"><h1>Nossos <em>clientes</em></h1></div>${brush}${semTabela()}`;
  const ns = clientes.filter(sumido).length, nn = clientes.filter(aniversariante).length;
  return `<div class="hd"><h1>Nossos <em>clientes</em></h1></div>${brush}
  <p class="lead">Busque pelo nome ou telefone e chame direto no WhatsApp com uma mensagem pronta.</p>
  <div class="busca"><input id="busca" type="search" placeholder="Buscar nome ou telefone" value="${esc(busca)}" autocomplete="off">${admin()?`<button class="btn y" type="button" id="importar">Importar planilha</button>`:''}</div>
  <div class="filt"><button data-fc="todos" aria-pressed="${filtroCli==='todos'}">Todos (${clientes.length})</button><button data-fc="sumidos" aria-pressed="${filtroCli==='sumidos'}">Sumidos (${ns})</button><button data-fc="niver" aria-pressed="${filtroCli==='niver'}">Aniversariantes do mês (${nn})</button><button data-fc="club" aria-pressed="${filtroCli==='club'}">Convidar pro VM Club (${clientes.filter(convidavel).length})</button></div>
  <p class="count">${{todos:'', sumidos:`Não vêm há mais de ${SUMIDO_DIAS} dias. Os que sumiram há menos tempo aparecem primeiro.`, niver:'Fazem aniversário neste mês.', club:'Clientes da casa (cadastro com mais de 3 meses) que vieram nos últimos 30 dias e ainda não foram convidados.'}[filtroCli]}</p>
  <div class="list" id="clist">${listaClientes()}</div>`;
}
function abrirCliente(id, pre){
  const c = id ? clientes.find(x => x.id === id) : {nome:'', telefone:'', email:'', obs:'', preferencia:'', aguardando:false, ...(pre||{})}; if(!c) return;
  cliAtual = c; cliDel = false; atual = null; cliMsg = null;
  const info = [['Última visita', fmtData(c.ultima_visita)], ['Nascimento', fmtData(c.nascimento)], ['Cliente desde', fmtData(c.cadastro)]].filter(x => x[1]);
  $('#frm').innerHTML = `<h2>${id?'Cliente':'Novo cliente'}</h2>
  <label>Nome<input id="c-nome" required maxlength="120" value="${esc(c.nome)}"></label>
  <div class="two"><label>WhatsApp com DDD<input id="c-tel" inputmode="tel" maxlength="20" value="${esc(c.telefone?fmtTel(c.telefone):'')}" placeholder="(11) 99999-8888"></label>
  <label>E-mail<input id="c-email" type="email" maxlength="120" value="${esc(c.email)}"></label></div>
  <label class="chk"><input type="checkbox" id="c-esp" ${c.aguardando?'checked':''}> Aguardando horário</label>
  <label>Preferência de horário<input id="c-pref" maxlength="120" value="${esc(c.preferencia)}" placeholder="Ex.: sábado de manhã"></label>
  <div class="two"><label>Corte preferido<input id="c-corte" maxlength="120" value="${esc(c.corte||'')}" placeholder="Ex.: degradê baixo, máquina 1"></label>
  <label>Barbeiro<input id="c-barb" maxlength="60" list="nomes" value="${esc(c.barbeiro||'')}"></label></div>
  <datalist id="nomes">${perfis.filter(p=>p.aprovado).map(p=>`<option value="${esc(p.nome)}">`).join('')}</datalist>
  <label>VM Club<select id="c-club">${[['','Não convidado'],['convidado','Convidado'],['assinante','Assinante'],['nao_quer','Não quer']].map(([v,t]) => `<option value="${v}" ${(c.vm_club||'')===v?'selected':''}>${t}</option>`).join('')}</select></label>
  <label>Anotações<textarea id="c-obs" placeholder="Gostos, conversa, alergias, o que for útil" maxlength="2000">${esc(c.obs)}</textarea></label>
  ${info.length ? `<div class="pauta">${info.map(([k,v]) => `<div class="pi"><span style="color:var(--mut)">${k}</span><span>${esc(v)}</span></div>`).join('')}</div>` : ''}
  <div class="acts"><div>${id && admin() ? '<button type="button" class="btn d" id="cdel">Apagar</button>' : ''}</div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="submit" class="btn t" id="ok">Salvar</button></div></div>
  ${id && gestao() ? `<button type="button" class="btn g fc-abre" data-fichabtn="${esc(c.nome)}" data-fichatel="${esc(c.telefone || '')}">Ver ficha completa</button>` : ''}
  ${id && c.telefone ? `<button type="button" class="btn wa" data-msgcli="${esc(c.id)}" data-sug="geral">Mandar mensagem no WhatsApp</button>` : ''}`;
  $('#dlg').showModal();
}
async function salvarFormCliente(){
  const bruto = $('#c-tel').value.trim(), tel = normTel(bruto);
  if(bruto && !tel){ toast('Telefone inválido. Use DDD + número.'); return; }
  const esp = $('#c-esp').checked;
  const o = { nome: $('#c-nome').value.trim(), telefone: tel, email: $('#c-email').value.trim(), preferencia: $('#c-pref').value.trim(), corte: $('#c-corte').value.trim(), barbeiro: $('#c-barb').value.trim(), vm_club: $('#c-club').value, obs: $('#c-obs').value.trim(), aguardando: esp };
  if(!o.nome){ toast('Coloque o nome.'); return; }
  if(esp && !cliAtual.aguardando) o.aguardando_desde = new Date().toISOString();
  if(!esp) o.aguardando_desde = null;
  if(!cliAtual.id){
    const igual = tel && clientes.find(c => c.telefone === tel);
    if(igual && !confirmaDup){ confirmaDup = true; toast(`Já existe ${igual.nome || 'um cliente'} com esse telefone. Toque em Salvar de novo para criar mesmo assim.`); return; }
    o.codigo = 'app-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2));
  }
  confirmaDup = false; $('#ok').disabled = true;
  try{ await salvarCliente(cliAtual.id, o); $('#dlg').close(); toast('Salvo'); }catch(x){ $('#ok').disabled = false; }
}
let confirmaDup = false;

/* ---- importar planilha ---- */
const NAO_IMPORTA = ['cpf','rg','logradouro','endereco','bairro','numero','cep','complemento','cidade','uf'];
function carregaSheetJS(){
  if(window.XLSX) return Promise.resolve();
  return new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'; s.onload = ok; s.onerror = () => erro(new Error('Não consegui carregar o leitor de planilhas.')); document.head.appendChild(s); });
}
const normCab = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().trim();
// texto UTF-8 que foi lido como latin1 ("MagalhÃ£es" → "Magalhães")
const consertaAcento = t => { t = String(t ?? ''); if(!/[ÃÂ][\u0080-\u00ff]/.test(t)) return t; try{ return decodeURIComponent(escape(t)); }catch(x){ return t; } };
// lê planilha detectando a codificação dos CSV/HTML (UTF-8 ou Windows-1252)
async function abrePlanilha(arquivo){
  const buf = await arquivo.arrayBuffer(), u = new Uint8Array(buf);
  if((u[0] === 0x50 && u[1] === 0x4B) || (u[0] === 0xD0 && u[1] === 0xCF)) return XLSX.read(buf, {type:'array', raw:true});
  let t; try{ t = new TextDecoder('utf-8', { fatal: true }).decode(u); }catch(x){ t = new TextDecoder('windows-1252').decode(u); }
  return XLSX.read(t.replace(/^\uFEFF/, ''), {type:'string', raw:true});
}
const acha = (cabs, teste) => cabs.find(h => teste(normCab(h))) || '';
async function lerPlanilha(arquivo){
  await carregaSheetJS();
  const wb = await abrePlanilha(arquivo);
  const ws = wb.Sheets[wb.SheetNames[0]];
  const linhas = XLSX.utils.sheet_to_json(ws, {defval:'', raw:false});
  if(!linhas.length) throw new Error('A planilha está vazia.');
  const cabs = Object.keys(linhas[0]);
  importacao = { arquivo: arquivo.name, lm: arquivo.lastModified || 0, linhas, cabs,
    col: {
      codigo: acha(cabs, h => h === 'id' || h === 'codigo' || h === 'cod' || h === 'id cliente'),
      nome: acha(cabs, h => h.includes('nome') || h === 'cliente'),
      telefone: acha(cabs, h => ['whats','celular','telefone','fone','contato'].some(p => h.includes(p))),
      email: acha(cabs, h => h.includes('email') || h.includes('e-mail')),
      nascimento: acha(cabs, h => h.includes('nasc') || h.includes('aniver')),
      cadastro: acha(cabs, h => h.includes('cadastro')),
      ultima_visita: acha(cabs, h => h.includes('visita')),
      barbeiro: acha(cabs, h => ['barbeiro','profissional','colaborador','atendente'].some(p => h.includes(p)))
    } };
  telaImportacao();
}
function preparaImportacao(){
  const { linhas, col } = importacao, porCod = new Map(); let semTel = 0, semNome = 0;
  for(const l of linhas){
    const nome = String(l[col.nome] ?? '').trim().replace(/\s+/g,' ').slice(0,120);
    if(!nome){ semNome++; continue; }
    const tel = normTel(l[col.telefone]); if(!tel) semTel++;
    const idExt = col.codigo ? String(l[col.codigo] ?? '').trim() : '';
    const codigo = idExt ? 'id-' + idExt : tel ? 'tel-' + tel : 'nome-' + normCab(nome);
    const email = col.email ? String(l[col.email] ?? '').trim().toLowerCase() : '';
    porCod.set(codigo, { codigo, nome, telefone: tel, email: /@/.test(email) ? email.slice(0,120) : '',
      nascimento: col.nascimento ? dataBR(l[col.nascimento]) : null,
      cadastro: col.cadastro ? dataBR(l[col.cadastro]) : null,
      ultima_visita: col.ultima_visita ? dataBR(l[col.ultima_visita]) : null,
      _barbeiro: col.barbeiro ? String(l[col.barbeiro] ?? '').trim().slice(0,60) : '' });
  }
  const ja = new Set(clientes.map(c => c.codigo)), lista = [...porCod.values()];
  return { lista, novos: lista.filter(c => !ja.has(c.codigo)).length, atualizados: lista.filter(c => ja.has(c.codigo)).length, semTel, semNome };
}
function telaImportacao(){
  const { arquivo, cabs, col } = importacao, p = preparaImportacao();
  const opt = sel => '<option value="">(nenhuma)</option>' + cabs.map(h => `<option ${h===sel?'selected':''}>${esc(h)}</option>`).join('');
  const fora = cabs.filter(h => NAO_IMPORTA.some(x => normCab(h).includes(x)));
  cliAtual = null; atual = null;
  $('#frm').innerHTML = `<h2>Importar <span style="color:var(--teal)">planilha</span></h2>
  <p style="margin:0;color:#cfcfcf">${esc(arquivo)} · ${importacao.linhas.length} linhas</p>
  <div class="two"><label>Nome<select data-col="nome">${opt(col.nome)}</select></label><label>Telefone<select data-col="telefone">${opt(col.telefone)}</select></label>
  <label>Código do cliente<select data-col="codigo">${opt(col.codigo)}</select></label><label>E-mail<select data-col="email">${opt(col.email)}</select></label>
  <label>Nascimento<select data-col="nascimento">${opt(col.nascimento)}</select></label><label>Última visita<select data-col="ultima_visita">${opt(col.ultima_visita)}</select></label></div>
  <div class="flow" style="margin:0"><div><strong>${p.novos}</strong><span>clientes novos</span></div><div><strong>${p.atualizados}</strong><span>já existiam (serão atualizados)</span></div><div><strong>${p.semTel}</strong><span>sem WhatsApp válido</span></div></div>
  <p style="margin:0;font-size:13px;color:var(--mut)">O código do cliente evita repetidos: importar de novo só atualiza. Lista de espera e observações ficam como estão.${fora.length ? ` Por segurança (LGPD), não são importados: ${esc(fora.join(', '))}.` : ''}${p.semNome ? ` ${p.semNome} linhas sem nome foram ignoradas.` : ''}</p>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="i-ok" ${p.lista.length?'':'disabled'}>Importar ${p.lista.length}</button></div></div>`;
  $('#frm').querySelectorAll('select[data-col]').forEach(s => s.onchange = () => { importacao.col[s.dataset.col] = s.value; telaImportacao(); });
  if(!$('#dlg').open) $('#dlg').showModal();
}
async function confirmaImportacao(btn){
  const { lista } = preparaImportacao(); btn.disabled = true; marcaImp(['clientes'], { clientes: importacao.lm });
  const ja = new Set(clientes.map(c => c.codigo)), primeiraVez = !clientes.length;
  const chegaram = primeiraVez ? [] : lista.filter(c => !ja.has(c.codigo));
  const semB = ({ _barbeiro, ...c }) => c, porCodigo = new Map(clientes.map(c => [c.codigo, c]));
  const CMP = ['nome','telefone','email','nascimento','cadastro','ultima_visita'];
  const mudou = lista.filter(c => { const a = porCodigo.get(c.codigo); return !a || CMP.some(k => (c[k] ?? '') !== (a[k] ?? '')); }); // só manda o que é novo ou mudou
  for(let i = 0; i < mudou.length; i += 500){
    btn.textContent = `Importando ${Math.min(i+500, mudou.length)} de ${mudou.length}…`;
    const r = await sb.from('clientes').upsert(mudou.slice(i, i+500).map(semB), { onConflict: 'codigo' });
    if(r.error){ toast('Erro ao importar: '+r.error.message); btn.disabled = false; btn.textContent = 'Tentar de novo'; return; }
  }
  let nNovos = 0;
  if(novosOk && chegaram.length){
    const reg = chegaram.map(c => ({ codigo: c.codigo, nome: c.nome, telefone: c.telefone || '', primeiro_atendimento: c.cadastro || c.ultima_visita || hoje(), barbeiro: c._barbeiro || '' }));
    const r = await sb.from('clientes_novos').upsert(reg, { onConflict: 'codigo', ignoreDuplicates: true });
    if(!r.error) nNovos = reg.length;
  }
  if(novosOk && importacao?.col?.barbeiro){ // export trouxe a coluna do barbeiro: preenche quem ainda está sem
    const porCod = new Map(lista.filter(c => c._barbeiro).map(c => [c.codigo, c._barbeiro]));
    for(const n of novos.filter(n => !n.barbeiro && porCod.has(n.codigo)).slice(0, 300)) await sb.from('clientes_novos').update({ barbeiro: porCod.get(n.codigo) }).eq('id', n.id);
  }
  $('#dlg').close(); importacao = null; bmProxFila(); toast(`${lista.length} clientes conferidos · ${mudou.length} novos ou atualizados` + (nNovos ? ` · ${nNovos} foram para Clientes novos` : '')); carregarClientes(); carregarNovos().then(render);
}

/* ================= ASSINANTES VM CLUB ================= */
let canc = [], cancOk = true, cancAtual = null;
let assin = [], assinOk = true, filtroClub = 'todos', buscaClub = '', modoArquivo = 'clientes', impClub = null;
const ACESSO_GESTAO = ['agenda','vmclub','indicacoes','rotina','novos','pesquisa','importar','gestaodono','cashbarber'];
const gestao = () => !!eu && (admin() || eu.papel === 'recepcao' || (Array.isArray(eu.acessos) && eu.acessos.some(k => ACESSO_GESTAO.includes(k))));
const moeda0 = v => 'R$ ' + Math.round(Number(v||0)).toLocaleString('pt-BR');
const moeda = v => Number(v||0).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const familia = p => /antigo/i.test(p) ? 'Planos antigos' : /black/i.test(p) ? 'Black' : /prime/i.test(p) ? 'Prime' : /start/i.test(p) ? 'Start' : 'Outros';
const FAM_ORDEM = ['Start','Prime','Black','Planos antigos','Outros'];
const assinPorTel = () => { const m = new Map(); for(const a of assin) if(a.telefone) m.set(a.telefone, a); return m; };
let _mapa = null, _mapaRef = null;
function assinDe(c){ if(!c.telefone || !assin.length) return null; if(_mapaRef !== assin){ _mapa = assinPorTel(); _mapaRef = assin; } return _mapa.get(c.telefone) || null; }
async function carregarAssin(){
  if(!gestao()) return;
  const todos = []; let de = 0;
  while(true){
    const r = await sb.from('assinaturas').select('*').order('nome').range(de, de + 999);
    if(r.error){ assinOk = !/assinaturas|schema cache|does not exist/i.test(r.error.message); if(assinOk) toast('Erro nos assinantes: '+r.error.message); assin = []; render(); return; }
    todos.push(...r.data); if(r.data.length < 1000) break; de += 1000;
  }
  assinOk = true; assin = todos; await carregarCanc(); render();
}
const chaveAssin = a => a.telefone ? 'tel-' + a.telefone : a.email ? 'mail-' + a.email : 'nome-' + normCab(a.nome);
async function carregarCanc(){
  const r = await sb.from('cancelados').select('*').order('cancelado_em', {ascending:false}).range(0, 1999);
  if(r.error){ cancOk = false; canc = []; return; }
  cancOk = true; canc = r.data;
}
const ST_CANC = ['A contatar','Contatado','Voltou','Não quer'];
const canceladosAbertos = () => canc.filter(c => c.status !== 'Voltou' && c.status !== 'Não quer');
function listaCanc(){
  let l = canc; const q = buscaClub.trim().toLowerCase(), qd = soDig(q);
  if(q) l = l.filter(a => (a.nome||'').toLowerCase().includes(q) || (a.plano||'').toLowerCase().includes(q) || (qd.length >= 3 && soDig(a.telefone).includes(qd)));
  const ord = {'A contatar':0, Contatado:1, 'Não quer':2, Voltou:3};
  l = [...l].sort((a,b) => (ord[a.status]??9) - (ord[b.status]??9) || (b.cancelado_em||'').localeCompare(a.cancelado_em||''));
  if(!cancOk) return `<div class="empty">Falta criar a tabela de cancelados no banco.<br>Rode o arquivo <b>schema-cancelados.sql</b> no SQL Editor do Supabase.</div>`;
  if(!l.length) return `<div class="empty">${q ? 'Ninguém encontrado.' : 'Ninguém cancelou ainda. Quando você importar um relatório novo, quem sumiu da lista entra aqui.'}</div>`;
  return l.slice(0,120).map(a => `<div class="cli"><button class="cli-main" type="button" data-canc="${esc(a.id)}"><h3>${esc(a.nome || 'Sem nome')}</h3>
    <div class="meta"><span>${esc(a.plano)}</span><span>Saiu em ${esc(new Date(a.cancelado_em).toLocaleDateString('pt-BR'))}</span>${a.motivo ? `<span>Motivo: ${esc(a.motivo)}</span>` : ''}${a.telefone?`<span class="tel">${esc(fmtTel(a.telefone))}</span>`:''}</div>
    ${a.obs ? `<p class="obs">${esc(a.obs)}</p>` : ''}</button>
    <div class="cli-acts">${chip(a.status)}${a.telefone && a.status !== 'Voltou' ? `<button class="btn wa" type="button" data-msgcanc="${esc(a.id)}">WhatsApp</button>` : ''}</div></div>`).join('')
    + (l.length > 120 ? `<p class="count">Mostrando 120 de ${l.length}. Use a busca.</p>` : '');
}
const MODELOS_CANC = [
  {id:'volta', nome:'Convite para voltar', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Vimos que você saiu do VM Club e sentimos sua falta por aqui. Aconteceu alguma coisa? Se quiser voltar, a gente prepara uma condição especial pra você.'},
  {id:'feedback', nome:'Perguntar o motivo', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Notamos que seu plano do VM Club foi cancelado. Pode contar pra gente o que motivou? Sua opinião ajuda muito a melhorar.'},
  {id:'planos', nome:'Apresentar os planos novos', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Agora o VM Club tem os planos Start, Prime e Black, com opções pra todo bolso e descontos em produtos e serviços extras. Quer que eu te mostre qual combina com você?'}
];
function abrirMsgCanc(id){
  const a = canc.find(x => x.id === id); if(!a) return; cliMsg = null; cliAtual = null; atual = null; cancAtual = a;
  $('#frm').innerHTML = `<h2>Recuperar <span style="color:var(--teal)">${esc(primeiro(a.nome) || 'cliente')}</span></h2>
  <p style="margin:0;color:var(--mut);font-size:13px">${esc(a.plano)} · saiu em ${esc(new Date(a.cancelado_em).toLocaleDateString('pt-BR'))}</p>
  ${ultimoContatoTxt(a.telefone)}<div class="msgs">${MODELOS_CANC.map(m => `<a class="msg" href="${esc(waTxt(a, preenche(m.txt, a)))}" target="_blank" rel="noopener" data-fecha="1" data-canccont="${esc(a.id)}" ${lg('Cancelado', m.nome, a.nome, a.telefone)}><b>${esc(m.nome)}</b><span>${esc(preenche(m.txt, a))}</span></a>`).join('')}</div>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Fechar</button></div></div>`;
  $('#dlg').showModal();
}
function abrirCanc(id){
  const a = canc.find(x => x.id === id); if(!a) return; cliMsg = null; cliAtual = null; atual = null; cancAtual = a;
  $('#frm').innerHTML = `<h2>${esc(a.nome || 'Cancelado')}</h2>
  <p style="margin:0;color:var(--mut);font-size:13px">${esc(a.plano)} · saiu em ${esc(new Date(a.cancelado_em).toLocaleDateString('pt-BR'))}${a.telefone?' · '+esc(fmtTel(a.telefone)):''}${a.voltou_em?' · voltou em '+esc(new Date(a.voltou_em).toLocaleDateString('pt-BR')):''}</p>
  <label>Situação<select id="c-st">${ST_CANC.map(x => `<option ${x===a.status?'selected':''}>${x}</option>`).join('')}</select></label>
  <label>Anotações<textarea id="c-obs" rows="4" placeholder="Ex.: saiu porque mudou de bairro; ligar em março">${esc(a.obs)}</textarea></label>
  <div class="acts"><div>${admin()?'<button type="button" class="btn g" id="canc-del">Apagar</button>':''}</div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="canc-ok">Salvar</button></div></div>`;
  $('#dlg').showModal();
}
async function salvarCanc(id, up){
  const r = await sb.from('cancelados').update(up).eq('id', id).select();
  if(r.error || !r.data?.length){ toast('Não consegui salvar: ' + (r.error?.message || 'sem permissão')); return false; }
  Object.assign(canc.find(x => x.id === id) || {}, r.data[0]); return true;
}
const MODELOS_CLUB = [
  {id:'cobranca', nome:'Cobrança gentil (inadimplente)', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Vimos que a mensalidade do seu {plano} com vencimento em {vencimento} ainda não aparece como paga. Pode ter sido só um problema no cartão. Se precisar de ajuda pra regularizar, é só chamar aqui. Obrigado!'},
  {id:'migrar', nome:'Migrar do plano antigo', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Você está no {plano}, da versão antiga do VM Club. Agora temos os planos Start, Prime e Black, com mais benefícios, como descontos em produtos e serviços extras. Quer que eu te explique qual combina mais com você?'},
  {id:'geral', nome:'Só abrir a conversa', txt:'Olá, {nome}! Aqui é da VM BARBEARIA.'}
];
function listaClub(){
  let l = assin;
  if(FAM_ORDEM.includes(filtroClub)) l = l.filter(a => familia(a.plano) === filtroClub);
  const q = buscaClub.trim().toLowerCase(), qd = soDig(q);
  if(q) l = l.filter(a => (a.nome||'').toLowerCase().includes(q) || (a.plano||'').toLowerCase().includes(q) || (qd.length >= 3 && soDig(a.telefone).includes(qd)));
  l = [...l].sort((a,b) => (a.vencimento||'').localeCompare(b.vencimento||''));
  if(!l.length) return `<div class="empty">Nenhum contrato encontrado.</div>`;
  return l.slice(0,120).map(a => {
    const atrasado = /atras/i.test(a.status), sug = atrasado ? 'cobranca' : familia(a.plano)==='Planos antigos' ? 'migrar' : 'geral';
    return `<div class="cli"><div class="cli-main" style="cursor:default"><h3><span class="fc-link" data-ficha="${esc(a.nome || '')}" data-fichatel="${esc(a.telefone || '')}">${esc(a.nome || 'Sem nome')}</span></h3>
      <div class="meta"><span>${esc(a.plano)}</span><span>Vence ${esc(fmtData(a.vencimento))}</span>${a.telefone?`<span class="tel">${esc(fmtTel(a.telefone))}</span>`:''}</div></div>
      <div class="cli-acts">${chip(atrasado ? 'Inadimplente' : 'Regular')}${a.telefone ? `<button class="btn wa" type="button" data-msgassin="${esc(a.id)}" data-sug="${sug}">WhatsApp</button>` : ''}</div></div>`;
  }).join('') + (l.length > 120 ? `<p class="count">Mostrando 120 de ${l.length}. Use a busca.</p>` : '');
}
function abrirMsgAssin(id, sug){
  const a = assin.find(x => x.id === id); if(!a) return; cliMsg = null; cliAtual = null; atual = null;
  const lista = [...MODELOS_CLUB].sort((x,y) => (y.id===sug) - (x.id===sug));
  const fill = t => preenche(t.replace(/\{plano\}/gi, a.plano.replace(/\s*\(ANTIGO\)/i,'')).replace(/\{vencimento\}/gi, fmtData(a.vencimento)), a);
  $('#frm').innerHTML = `<h2>Mensagem para <span style="color:var(--teal)">${esc(primeiro(a.nome) || 'assinante')}</span></h2>
  <p style="margin:0;color:var(--mut);font-size:13px">${esc(a.plano)} · vence ${esc(fmtData(a.vencimento))}</p>
  ${ultimoContatoTxt(a.telefone)}<div class="msgs">${lista.map(m => `<a class="msg" href="${esc(waTxt(a, fill(m.txt)))}" target="_blank" rel="noopener" data-fecha="1" ${lg('Assinante', m.nome, a.nome, a.telefone)}><b>${esc(m.nome)}</b><span>${esc(fill(m.txt))}</span></a>`).join('')}</div>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Fechar</button></div></div>`;
  $('#dlg').showModal();
}
const reaisNum = v => { const s = String(v ?? '').replace(/[^\d,.-]/g,''); return Number(s.replace(/\./g,'').replace(',', '.')) || 0; };
async function lerContratos(arquivo){
  await carregaSheetJS();
  const wb = await abrePlanilha(arquivo);
  const linhas = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {defval:'', raw:false});
  if(!linhas.length) throw new Error('A planilha está vazia.');
  const cabs = Object.keys(linhas[0]);
  if(ehVendasCel(cabs.map(normCab))) return lerVendasCel(linhas, arquivo.name); // não é a lista de ativos: tem cancelados junto
  const col = { nome: acha(cabs, h => h.includes('cliente') || h.includes('nome')), email: acha(cabs, h => h.includes('email')),
    telefone: acha(cabs, h => ['telefone','celular','whats','fone'].some(p => h.includes(p))), plano: acha(cabs, h => h.includes('plano')),
    cobranca: acha(cabs, h => h.includes('cobranca')), vencimento: acha(cabs, h => h.includes('venc')), valor: acha(cabs, h => h.includes('valor')), status: acha(cabs, h => h.includes('status')) };
  if(!col.plano || !col.nome) throw new Error('Não achei as colunas Cliente e Plano. É o relatório de contratos ativos?');
  const lista = linhas.filter(l => String(l[col.nome]).trim() && String(l[col.plano]).trim() && !/totalizado/i.test(l[col.plano]) && (!col.status || String(l[col.status]).trim()))
    .map(l => ({ nome: String(l[col.nome]).trim().slice(0,120), email: String(l[col.email] ?? '').trim().toLowerCase().slice(0,120), telefone: normTel(l[col.telefone]),
      plano: String(l[col.plano]).trim().slice(0,120), cobranca: String(l[col.cobranca] ?? '').trim().slice(0,60), vencimento: dataBR(l[col.vencimento]),
      valor: reaisNum(l[col.valor]), status: String(l[col.status] ?? '').trim().slice(0,30) }));
  const novas = new Set(lista.map(chaveAssin)), velhas = new Map(assin.map(a => [chaveAssin(a), a]));
  const saidas = [...velhas].filter(([k]) => !novas.has(k)).map(([,a]) => a);
  const voltasTodas = canc.filter(c => c.status !== 'Voltou' && novas.has(c.chave));
  // sumiu do relatório há poucos dias e ninguém chamou: foi só falha do relatório, não cancelamento
  const blips = voltasTodas.filter(c => c.status === 'A contatar' && !c.contatado_em && c.cancelado_em && (Date.now() - new Date(c.cancelado_em)) < 7 * 864e5);
  const voltas = voltasTodas.filter(c => !blips.includes(c));
  impClub = { arquivo: arquivo.name, lm: arquivo.lastModified || 0, lista, saidas, voltas, blips };
  const total = lista.reduce((s,a) => s + a.valor, 0), atr = lista.filter(a => /atras/i.test(a.status)).length;
  cliAtual = null; atual = null; cliMsg = null;
  $('#frm').innerHTML = `<h2>Importar <span style="color:var(--teal)">contratos</span></h2>
  <p style="margin:0;color:#cfcfcf">${esc(arquivo.name)}</p>
  <div class="flow" style="margin:0"><div><strong>${lista.length}</strong><span>contratos</span></div><div><strong>${new Set(lista.map(chaveAssin)).size}</strong><span>assinantes</span></div><div><strong>${atr}</strong><span>inadimplentes</span></div></div>
  ${assin.length ? `<div class="flow" style="margin:0"><div><strong>${saidas.length}</strong><span>saíram (vão para Cancelados)</span></div><div><strong>${voltas.length}</strong><span>cancelados que voltaram</span></div><div><strong>${lista.filter(a => !velhas.has(chaveAssin(a))).length}</strong><span>assinantes novos</span></div></div>` : ''}
  ${saidas.length && saidas.length > assin.length / 2 ? `<p style="margin:0;font-size:13px;color:var(--yel)">Atenção: mais da metade dos assinantes sumiu nesse relatório. Confira se é o relatório completo de contratos ativos antes de importar.</p>` : ''}
  ${!cancOk && saidas.length ? `<p style="margin:0;font-size:13px;color:var(--yel)">A lista de cancelados ainda não existe no banco (rode schema-cancelados.sql). Sem ela, quem saiu não será guardado.</p>` : ''}
  <p style="margin:0;font-size:13px;color:var(--mut)">Isso <b>substitui</b> a lista atual de assinantes (${assin.length}) por esta. Linhas de total são ignoradas.</p>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="club-ok" ${lista.length?'':'disabled'}>Importar ${lista.length}</button></div></div>`;
  $('#dlg').showModal();
}
async function confirmaContratos(btn){
  const { lista } = impClub; btn.disabled = true; btn.textContent = 'Importando…';
  const d = await sb.from('assinaturas').delete().not('id', 'is', null);
  if(d.error){ toast('Erro ao limpar a lista antiga: '+d.error.message); btn.disabled = false; btn.textContent = 'Tentar de novo'; return; }
  const agora = new Date().toISOString();
  for(let i = 0; i < lista.length; i += 500){
    const r = await sb.from('assinaturas').insert(lista.slice(i, i+500).map(a => ({...a, importado_em: agora})));
    if(r.error){ toast('Erro ao importar: '+r.error.message); btn.disabled = false; btn.textContent = 'Tentar de novo'; return; }
  }
  const { saidas = [], voltas = [], blips = [] } = impClub;
  if(!evCarr) await carregarEv();
  if(evOk) await gaGrava(gaMudancas(assin, lista, saidas, voltas, blips));
  if(cancOk && blips.length){ const r = await sb.from('cancelados').delete().in('id', blips.map(v => v.id)); if(r.error) await sb.from('cancelados').update({ status: 'Voltou', voltou_em: agora }).in('id', blips.map(v => v.id)); }
  if(cancOk && saidas.length){
    const reg = saidas.map(a => ({ chave: chaveAssin(a), nome: a.nome, email: a.email || '', telefone: a.telefone || '', plano: a.plano, valor: a.valor, cancelado_em: agora, status: 'A contatar', voltou_em: null, contatado_em: null }));
    for(let i = 0; i < reg.length; i += 500){ const r = await sb.from('cancelados').upsert(reg.slice(i, i+500), { onConflict: 'chave' }); if(r.error){ toast('Contratos importados, mas não consegui guardar os cancelados: '+r.error.message); break; } }
  }
  if(assin.length && cbOk){ // 12/12: venda nova do Club = contrato que não estava no import anterior (substitui o Rel. 22)
    const jaA = new Set([...assin.map(chaveAssin), ...blips.map(b => b.chave)]), d = hoje();
    const vn = lista.filter(a => !jaA.has(chaveAssin(a))).map(a => ({ tipo: 'vendas', chave: ('vn|' + (a.telefone || normCab(a.nome)) + '|' + a.plano + '|' + d).slice(0, 300), dia: d, dados: { nome: a.nome, tel: a.telefone || '', plano: a.plano, status: a.status || '' }, importado_em: agora }));
    if(vn.length) await sb.from('cb_registros').upsert(vn, { onConflict: 'chave' }); }
  { const jaAssin = new Set([...assin.map(chaveAssin), ...blips.map(b => b.chave)]), novosN = assin.length ? lista.filter(a => !jaAssin.has(chaveAssin(a))).length : 0, cnt = f => lista.filter(a => familia(a.plano) === f).length;
    const foto = { dia: hoje(), ativos: lista.length, atrasados: lista.filter(a => /atras/i.test(a.status)).length, start: cnt('Start'), prime: cnt('Prime'), black: cnt('Black'), antigos: cnt('Planos antigos'), outros: cnt('Outros') };
    const mov = { entraram: novosN, sairam: saidas.length - blips.length, voltaram: voltas.length };
    const ja = hist.filter(h => h.dia === hoje()).pop();
    let rh = null;
    if(ja) rh = await sb.from('club_historico').update({ ...foto, entraram: ja.entraram + mov.entraram, sairam: ja.sairam + mov.sairam, voltaram: ja.voltaram + mov.voltaram }).eq('id', ja.id).select();
    if(!ja || rh?.error || !rh?.data?.length) rh = await sb.from('club_historico').insert({ ...foto, ...mov }).select();
    if(rh && !rh.error && rh.data?.[0]){ hist = hist.filter(h => h.id !== rh.data[0].id).concat(rh.data[0]); } }
  if(cancOk && voltas.length){ await sb.from('cancelados').update({ status: 'Voltou', voltou_em: agora }).in('id', voltas.map(v => v.id)); }
  $('#dlg').close(); const lmC = impClub.lm; impClub = null; marcaImp(['contratos'], { contratos: lmC }); bmProxFila(); toast(`${lista.length} contratos importados` + (saidas.length ? ` · ${saidas.length} foram para Cancelados` : '') + (voltas.length ? ` · ${voltas.length} voltaram` : '') + (blips.length ? ` · ${blips.length} reapareceram (não eram cancelamento)` : '')); carregarAssin();
}

/* ================= GESTÃO DE ASSINANTES (29/12, pedido dele): fila do dia + histórico de cada assinante ================= */
// Junta contratos, vendas, cancelados, visitas e mensagens. O app nunca cobra nem cancela ninguém: só mostra quem chamar.
let cbEmMem = false, evs = [], evOk = true, evCarr = false, evIndo = false, gaAba = 'hoje', gaVerFeitos = false, gaFam = 'todos', gaIt = null, gaMemo = null, gaMemoK = [];
const GA_TXT = { // dá para mudar em VM Club > Textos
  cob1: { n: 'Cobrança: 1º aviso', q: 'No dia do vencimento', t: 'Oi, {nome}! Aqui é da VM BARBEARIA. A mensalidade do seu VM Club ainda não aparece como paga. Pode ser só o cartão. Quer ajuda para trocar?' },
  cob2: { n: 'Cobrança: 2º aviso', q: '3 dias depois do vencimento', t: 'Oi, {nome}! Sua mensalidade do VM Club ainda está em aberto. Quer usar outro cartão? Se preferir, resolvemos no balcão.' },
  cob3: { n: 'Cobrança: último aviso', q: '7 dias depois do vencimento', t: 'Oi, {nome}! Não quero que você perca o seu plano. Aconteceu alguma coisa ou é só o cartão? Me conta que a gente encontra o melhor jeito.' },
  quer: { n: 'Quer cancelar', q: 'Na hora em que pedir', t: 'Claro, {nome}, eu te ajudo com isso. Antes, posso saber o que aconteceu?' },
  nov7: { n: 'Novo sem horário', q: '7 dias depois de assinar, sem visita e sem horário', t: 'Oi, {nome}! Vamos marcar seu primeiro horário pelo VM Club? Tenho {dia e hora}. Posso confirmar?' },
  nov30: { n: '1 mês de plano', q: '30 dias depois de assinar', t: 'Oi, {nome}! Um mês de VM Club. O que você está achando? Tem algo que a gente possa melhorar?' },
  nov90: { n: '3 meses de plano', q: '90 dias depois de assinar', t: 'Oi, {nome}! Três meses de VM Club. Obrigado pela confiança!' },
  semvir: { n: 'Sem vir', q: '14 dias sem vir e sem horário marcado', t: 'Oi, {nome}! Separei um horário para você{com barbeiro}: {dia e hora}. Posso confirmar?' },
  can0: { n: 'Cancelou', q: 'No dia em que o app percebe a saída', t: 'Oi, {nome}! Seu plano foi cancelado, está tudo certo. Obrigado por ter feito parte do VM Club. O que faltou para você ficar?' },
  canmud: { n: 'Cancelou porque mudou de cidade', q: 'No mesmo dia, e para', t: 'Oi, {nome}! Seu plano foi cancelado, está tudo certo. Que essa mudança seja ótima! Quando estiver por Franca, a cadeira está aqui.' },
  cancart: { n: 'Saiu porque não pagou', q: '3 dias depois da saída', t: 'Oi, {nome}! Seu plano do VM Club foi encerrado porque a mensalidade ficou em aberto. Quer que eu te ajude a assinar de novo?' },
  can30: { n: 'Convite de volta', q: '30 dias depois da saída', t: 'Oi, {nome}, tudo bem? Aqui é da VM. Quer que eu separe um horário para você esta semana? Pode vir sem plano mesmo.' },
  can90: { n: 'Último convite', q: '90 dias depois da saída', t: 'Oi, {nome}! Passando para dizer que você continua bem-vindo aqui. Se quiser voltar, me chama que eu cuido de tudo. Um abraço!' }
};
const GA_SEMVIR_DIA = 10, GA_SEMVIR = 14; // no máximo 10 convites de "sem vir" por dia, para a recepção dar conta
const GA_EV = { assinou: 'Assinou', saiu: 'Saiu da lista de contratos', voltou: 'Voltou a assinar', reapareceu: 'Voltou para a lista (era falha do relatório)', mudou_plano: 'Mudou de plano', atrasou: 'Mensalidade em aberto', pagou: 'Pagou', enviada: 'Mensagem', resolvido: 'Marcado como resolvido', pediu_cancelar: 'Pediu para cancelar', ficou: 'Decidiu ficar', vai_cancelar: 'Vai cancelar', motivo: 'Motivo da saída', reclamou: 'Reclamou', reclamacao_ok: 'Reclamação resolvida', nao_chamar: 'Pediu para não receber mensagens', pode_chamar: 'Pode receber mensagens de novo' };
const gaAtras = a => /atras/i.test(a.status || '');
const gaTextos = () => { try{ return JSON.parse((cfg && cfg.msg_assinantes) || '{}') || {}; }catch(x){ return {}; } };
const gaTxt = k => gaTextos()[k] || GA_TXT[k].t;
const gaFill = (k, p) => gaTxt(k).replace(/\{com barbeiro\}/gi, p.barb ? ' com o ' + primeiro(p.barb) : '').replace(/\{plano\}/gi, (p.plano || 'VM Club').replace(/\s*\(ANTIGO\)/i, '')).replace(/\{nome\}/gi, primeiro(p.nome));
async function carregarEv(){
  if(!gestao()) return;
  const out = [], desde = addDias(hoje(), -400);
  for(let i = 0; ; i += 1000){
    const r = await sb.from('assin_eventos').select('*').gte('dia', desde).order('criado_em', { ascending: false }).range(i, i + 999);
    if(r.error){ evOk = false; evs = []; evCarr = true; gaMemo = null; return; }
    out.push(...r.data); if(r.data.length < 1000) break;
  }
  evOk = true; evs = out; evCarr = true; gaMemo = null;
}
// grava um ou mais acontecimentos; devolve false se o banco recusou
async function gaGrava(l){
  l = [].concat(l); if(!l.length || !evOk || !eu) return false;
  const reg = l.map(o => ({ chave: o.chave, nome: String(o.nome || '').slice(0, 120), telefone: o.telefone || '', dia: hoje(), tipo: o.tipo, passo: o.passo || '', motivo: o.motivo || '', detalhe: String(o.detalhe || '').slice(0, 500), por: eu.id, por_nome: primeiro(eu.nome) }));
  for(let i = 0; i < reg.length; i += 500){
    const r = await sb.from('assin_eventos').insert(reg.slice(i, i + 500)).select();
    if(r.error){ toast('Não consegui guardar no histórico: ' + r.error.message); return false; }
    evs = r.data.concat(evs);
  }
  gaMemo = null; return true;
}
// Relatório de contratos/vendas do painel da Cel Cash (ativos e cancelados, com a data do 1º pagamento). NUNCA substitui a lista de ativos.
// Guarda só um resumo por pessoa: [1º contrato, contrato mais novo, quantos contratos].
const ehVendasCel = cabs => cabs.includes('codigo') && cabs.some(h => h.startsWith('data da primeira transa'));
let impCel = null;
const nomeK = n => normCab(n || '').replace(/\s+/g, ' ');
async function lerVendasCel(linhas, arquivo){
  if(!gestao()) throw new Error('Só dono e recepção importam essa planilha.');
  if(!cbCarr){ cbCarr = true; await carregarCB(); } if(!cbOk) throw new Error('Falta criar a tabela dos relatórios. Rode o arquivo schema-cashbarber.sql no Supabase.');
  const P = {}; let n = 0, ativos = 0;
  for(const raw of linhas){ const l = {}; for(const [k, v] of Object.entries(raw)) l[normCab(k)] = String(v ?? '').trim();
    const k = nomeK(l['nome do cliente'] || l.cliente || l.nome), d = dataLivre(l[Object.keys(l).find(h => h.startsWith('data da primeira transa'))]).dia; if(!k || !d) continue;
    n++; if(/^ativ/i.test(l.status || '')) ativos++; const o = P[k] = P[k] || [d, d, 0]; if(d < o[0]) o[0] = d; if(d > o[1]) o[1] = d; o[2]++; }
  if(!n) throw new Error('Não achei contratos com data nessa planilha.');
  impCel = P; cliAtual = null; atual = null; cliMsg = null;
  $('#frm').innerHTML = `<h2>Histórico da <span style="color:var(--teal)">Cel Cash</span></h2><p style="margin:0;color:var(--mut)">${esc(arquivo)}</p>
  <div class="flow" style="margin:0"><div><strong>${n}</strong><span>contratos</span></div><div><strong>${Object.keys(P).length}</strong><span>pessoas</span></div><div><strong>${ativos}</strong><span>ativos</span></div></div>
  <p style="margin:0;font-size:13px;color:var(--mut)">Serve para o app saber desde quando cada um é assinante. <b>Não muda</b> a lista de assinantes nem a de cancelados.</p>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="cel-ok">Salvar</button></div></div>`;
  $('#dlg').showModal();
}
document.addEventListener('click', async e => { const b = e.target.closest('#cel-ok'); if(!b || !impCel) return; b.disabled = true;
  const r = await sb.from('cb_registros').upsert([{ tipo: 'celdesde', chave: 'celdesde|1', dia: null, dados: { pessoas: impCel }, importado_em: new Date().toISOString() }], { onConflict: 'chave' });
  if(r.error){ toast('Não consegui salvar: ' + r.error.message); b.disabled = false; return; }
  impCel = null; await carregarCB(); $('#dlg').close(); toast('Histórico da Cel Cash salvo'); render(); });
// o que mudou entre o arquivo anterior e o novo (chamado ao gravar os contratos)
function gaMudancas(antes, lista, saidas, voltas, blips){
  const por = l => { const m = new Map(); for(const a of l){ const k = chaveAssin(a); m.set(k, (m.get(k) || []).concat(a)); } return m; };
  const V = por(antes), N = por(lista), vol = new Set(voltas.map(v => v.chave)), bl = new Set(blips.map(b => b.chave)), out = [];
  if(!antes.length) return out;
  const pl = l => l.map(a => a.plano).sort().join(' + ');
  for(const [k, l] of N){
    const a = l[0], o = { chave: k, nome: a.nome, telefone: a.telefone }, v = V.get(k);
    if(!v){ out.push({ ...o, tipo: bl.has(k) ? 'reapareceu' : vol.has(k) ? 'voltou' : 'assinou', detalhe: pl(l) }); if(l.some(gaAtras)) out.push({ ...o, tipo: 'atrasou', passo: l.find(gaAtras).vencimento || '' }); continue; }
    if(pl(v) !== pl(l)) out.push({ ...o, tipo: 'mudou_plano', detalhe: `${pl(v)} → ${pl(l)}` });
    const av = v.find(gaAtras), an = l.find(gaAtras);
    if(av && !an) out.push({ ...o, tipo: 'pagou', passo: av.vencimento || '' });
    if(an && !av) out.push({ ...o, tipo: 'atrasou', passo: an.vencimento || '' });
  }
  for(const a of saidas) out.push({ chave: chaveAssin(a), nome: a.nome, telefone: a.telefone, tipo: 'saiu', detalhe: a.plano, passo: gaAtras(a) ? 'atrasado' : '' });
  return out;
}
const gaCausa = m => /mudou de (cidade|bairro)|mudan[cç]a de|endere[cç]o/i.test(m || '') ? 'mudou' : /atendimento|insatisf|barbeiro|sa[ií]da de prof/i.test(m || '') ? 'atend' : /cart[aã]o|cobran[cç]a|webhook/i.test(m || '') ? 'cart' : 'outro';
const gaSemMotivo = m => !m || /^(n[aã]o informado|n\/?a|-)$/i.test(m.trim());
function gaDados(){
  const K = [assin, canc, cb, evs, contatosRec, contatosRec.length, clientes, feedbacks, cfg && cfg.msg_assinantes, hoje()];
  if(gaMemo && K.every((x, i) => x === gaMemoK[i])) return gaMemo;
  const h = hoje(), E = new Map(), M = new Map();
  for(const e of evs) E.has(e.chave) ? E.get(e.chave).push(e) : E.set(e.chave, [e]); // mais novo primeiro
  for(const c of contatosRec) if(c.alvo_tel && c.origem !== 'Lista de espera') M.has(c.alvo_tel) ? M.get(c.alvo_tel).push(c) : M.set(c.alvo_tel, [c]);
  // visitas (Relatório 03) e última visita da planilha de clientes
  const vis = {}; let ate = '';
  for(const x of cbDe('agendamentos')){ if(!x.dia || x.dia > h || !/finaliz/i.test(x.dados.status || '')) continue; const k = normCab(nomeAg(x.dados.cliente)); if(!k) continue;
    if(x.dia > ate) ate = x.dia; const v = vis[k] = vis[k] || { ult: '', dias: [], prof: {} }; v.dias.push(x.dia); if(x.dia > v.ult) v.ult = x.dia; if(x.dados.prof) v.prof[x.dados.prof] = (v.prof[x.dados.prof] || 0) + 1; }
  const cliTel = new Map(), cliNome = new Map(); for(const c of clientes){ if(c.telefone) cliTel.set(c.telefone, c); cliNome.set(normCab(c.nome || ''), c); }
  const fut = comHorarioFuturo();
  // data em que assinou: vendas do Club (contratos novos e Relatório 30)
  const vend = new Map(), poe = (k, d) => { if(k && d) vend.has(k) ? vend.get(k).push(d) : vend.set(k, [d]); };
  for(const t of ['vendas', 'vendasorigem']) for(const x of cbDe(t)) poe(normCab(x.dados.nome || ''), x.dia);
  const saiu = new Map(); for(const x of cbDe('cancmotivo')) if(x.dia){ const k = normCab(x.dados.nome || ''); saiu.set(k, (saiu.get(k) || []).concat(x)); }
  const cel = (cbDe('celdesde')[0] || { dados: {} }).dados.pessoas || {};
  const inicio = k => { // junta datas até 10 dias próximas; troca de plano não conta como começo novo
    const d = [...new Set(vend.get(k) || [])].sort(); if(!d.length) return ''; let i = d.length - 1;
    while(i > 0){ const perto = diasEntre(d[i - 1], d[i]) <= 10, troca = (saiu.get(k) || []).some(s => Math.abs(diasEntre(s.dia, d[i])) <= 5); if(perto || troca) i--; else break; }
    return i === 0 && (saiu.get(k) || []).some(s => s.dia <= d[0] && diasEntre(s.dia, d[0]) <= 5) ? '' : d[i]; };
  const pessoa = (k, a) => { const n = normCab(a.nome), v = vis[n], c = (a.telefone && cliTel.get(a.telefone)) || cliNome.get(n), ev = E.get(k) || [], ct = M.get(a.telefone) || [];
    const ult = [v ? v.ult : '', c && c.ultima_visita && c.ultima_visita <= h ? c.ultima_visita : ''].sort().pop() || '';
    const barb = v ? Object.entries(v.prof).sort((x, y) => y[1] - x[1])[0]?.[0] || '' : '';
    const env = ev.filter(e => e.tipo === 'enviada'), msg = [env[0] && env[0].dia, ct[0] && ct[0].dia].filter(Boolean).sort().pop() || '';
    const nc = ev.find(e => e.tipo === 'nao_chamar' || e.tipo === 'pode_chamar'), rc = ev.find(e => e.tipo === 'reclamou' || e.tipo === 'reclamacao_ok');
    return { k, nome: a.nome || 'Sem nome', tel: a.telefone || '', plano: a.plano || '', a, ev, ct, ult, barb: barb && !ehDonoNome(barb) ? barb : '', dias: v ? v.dias : [], futuro: fut.tem(a.nome), msg, dMsg: msg ? diasEntre(msg, h) : 999,
      naoChamar: !!nc && nc.tipo === 'nao_chamar', reclam: rc && rc.tipo === 'reclamou' ? rc : null, fez: ps => ev.find(e => e.passo === ps && (e.tipo === 'enviada' || e.tipo === 'resolvido')) }; };
  const P = new Map();
  for(const a of assin){ const k = chaveAssin(a), p = P.get(k); if(!p) P.set(k, { a, todos: [a] }); else { p.todos.push(a); if(gaAtras(a) && (!gaAtras(p.a) || (a.vencimento || '') < (p.a.vencimento || ''))) p.a = a; } }
  const pess = [...P].map(([k, o]) => { const p = pessoa(k, o.a); p.plano = [...new Set(o.todos.map(a => a.plano))].join(' + '); { // com o histórico da Cel Cash: quem já teve contrato antes não é novato
      const c = cel[nomeK(p.nome)]; p.desde = c ? c[0] : ''; p.nCont = c ? c[2] : 0; p.ini = inicio(normCab(p.nome));
      if(c){ if(!p.ini && diasEntre(c[0], h) <= 104) p.ini = c[0]; else if(p.ini && diasEntre(c[0], p.ini) > 10) p.ini = ''; } }
    p.dIni = p.ini ? diasEntre(p.ini, h) : 999; p.dVis = p.ult ? diasEntre(p.ult, h) : null; p.atras = gaAtras(p.a); p.dAtr = p.atras && p.a.vencimento ? Math.max(0, diasEntre(p.a.vencimento, h)) : 0; return p; });
  const nomes = new Set(pess.map(p => normCab(p.nome))), porNome = new Map(pess.map(p => [normCab(p.nome), p]));
  // quem pediu para cancelar: relatório de pré-cancelados + pedido anotado no app
  for(const x of cbDe('precancel')){ if(!/aguard/i.test(x.dados.status || '')) continue; const p = porNome.get(normCab(x.dados.nome || '')); if(p) p.quer = { passo: 'quer|' + x.chave, dia: x.dia }; }
  for(const p of pess){ const e = p.ev.find(e => ['pediu_cancelar', 'ficou', 'vai_cancelar'].includes(e.tipo));
    if(e && e.tipo === 'pediu_cancelar') p.quer = { passo: 'quer|' + e.id, dia: e.dia };
    else if(e && (!p.quer || !p.quer.dia || e.dia >= p.quer.dia || diasEntre(e.dia, h) <= 30)){ if(e.tipo === 'vai_cancelar') p.vai = e; delete p.quer; } }
  // quem saiu de verdade (não está em nenhum contrato ativo)
  const chF = {}; for(const f of feedbacks) for(const x of fbCanc(f)) if(x.motivo && x.nome) chF[normCab(x.nome)] = x.motivo;
  const sai = canc.filter(c => !P.has(c.chave) && !nomes.has(normCab(c.nome || ''))).map(c => { const p = pessoa(c.chave, c), n = normCab(c.nome || '');
    const em = p.ev.find(e => e.motivo), rel = (saiu.get(n) || []).slice().sort((x, y) => y.dia.localeCompare(x.dia))[0], evS = p.ev.find(e => e.tipo === 'saiu');
    p.c = c; p.motivo = [em && em.motivo, c.motivo, chF[n], rel && rel.dados.motivo].find(m => !gaSemMotivo(m)) || ''; p.dSai = c.cancelado_em ? diasEntre(iso(new Date(c.cancelado_em)), h) : 999;
    p.causa = p.motivo ? gaCausa(p.motivo) : evS && evS.passo === 'atrasado' ? 'cart' : 'outro'; p.fim = c.status === 'Voltou' || c.status === 'Não quer'; return p; }).sort((x, y) => x.dSai - y.dSai);
  gaMemoK = K; gaMemo = { pess, sai, ate, por: new Map([...pess, ...sai].map(p => [p.k, p])) }; gaMemo.fila = gaFila(gaMemo); return gaMemo;
}
// contatos antigos feitos por outras páginas também contam, para não chamar duas vezes
const gaJa = (p, re, desde) => p.ct.some(c => re.test(c.tipo || '') && (!desde || c.dia >= desde));
function gaPasso(p){ // o próximo passo de quem ainda assina
  const cob = n => `cob${n}|${p.a.vencimento || ''}`, item = o => ({ p, ...o });
  if(p.reclam) return item({ pri: 1, cor: 'down', passo: 'reclam|' + p.reclam.id, ac: 'reclam', t: 'Reclamação em aberto', s: p.reclam.detalhe || 'Resolver antes de mandar qualquer outra mensagem.' });
  if(p.quer) return p.fez(p.quer.passo) ? item({ pri: 3, cor: 'down', passo: p.quer.passo + '|fim', ac: 'desfecho', t: 'Pediu para cancelar: como terminou?', s: 'Anote se ficou ou se vai cancelar.' })
    : item({ pri: 3, cor: 'down', passo: p.quer.passo, msg: 'quer', t: `Pediu para cancelar${p.quer.dia && p.quer.dia <= hoje() ? ' em ' + fmtData(p.quer.dia) : ''}`, s: 'Pergunte o motivo e ofereça uma alternativa só.' });
  if(p.vai) return null; // decidiu sair: só esperar o cancelamento no sistema
  if(p.atras){
    const f = [1, 2, 3].map(n => p.fez(cob(n))), d = p.dAtr, t = d ? `Mensalidade em aberto há ${d} dia${d > 1 ? 's' : ''}` : 'Mensalidade em aberto, vence hoje', gap = f.find((x, i) => x && !f.slice(i + 1).some(Boolean)), g = gap ? diasEntre(gap.dia, hoje()) : 99;
    const antigo = !f[0] && !f[1] && !f[2] && gaJa(p, /inadimpl|cobran/i, p.a.vencimento || addDias(hoje(), -10));
    if(!f[0] && !f[1] && !f[2] && !antigo) return p.naoChamar ? null : item({ pri: 2, cor: 'down', passo: cob(1), msg: 'cob1', t, s: 'Primeiro aviso. Confira antes se já pagou.' });
    if(!f[1] && !f[2]) return d >= 3 && (antigo ? p.dMsg : g) >= 2 && !p.naoChamar ? item({ pri: 2, cor: 'down', passo: cob(2), msg: 'cob2', t, s: 'Já recebeu o primeiro aviso.' }) : null;
    if(!f[2]) return d >= 7 && g >= 2 && !p.naoChamar ? item({ pri: 2, cor: 'down', passo: cob(3), msg: 'cob3', t, s: 'Já recebeu dois avisos. Este é o último.' }) : null;
    return g >= 2 && !p.fez(cob('Lig')) ? item({ pri: 2, cor: 'down', passo: cob('Lig'), ac: 'ligar', t, s: 'Recebeu os três avisos. Ligar e entender o que houve.' }) : null;
  }
  if(p.naoChamar) return null;
  if(p.dIni <= 104){
    const bv = 'bv|' + p.ini, veio = p.dias.some(d => d >= p.ini) || (p.ult && p.ult >= p.ini);
    if(p.dIni <= 10 && !p.fez(bv) && !gaJa(p, /novos assinantes|boas-vindas do plano/i, p.ini)) return item({ pri: 5, cor: 'up', passo: bv, msg: 'bv', t: p.dIni ? `Assinou em ${fmtData(p.ini)}` : 'Assinou hoje', s: 'Enviar as boas-vindas com a página do plano.' });
    if(p.dIni >= 7 && p.dIni <= 20 && !veio && !p.futuro && p.dMsg >= 5 && !p.fez('nov7|' + p.ini)) return item({ pri: 6, cor: 'mid', passo: 'nov7|' + p.ini, msg: 'nov7', t: `Assinou há ${p.dIni} dias e ainda não marcou`, s: 'Oferecer o primeiro horário.' });
    if(p.dIni >= 30 && p.dIni <= 44 && p.dMsg >= 7 && !p.fez('nov30|' + p.ini)) return item({ pri: 6, cor: 'up', passo: 'nov30|' + p.ini, msg: 'nov30', t: 'Completou 1 mês de plano', s: 'Perguntar o que está achando.' });
    if(p.dIni >= 90 && p.dMsg >= 7 && !p.fez('nov90|' + p.ini)) return item({ pri: 6, cor: 'up', passo: 'nov90|' + p.ini, msg: 'nov90', t: 'Completou 3 meses de plano', s: 'Agradecer a confiança.' });
    if(p.dIni < 21) return null;
  }
  if(p.dVis !== null && p.dVis >= GA_SEMVIR && !p.futuro && p.dMsg >= 7){
    const u = p.ev.find(e => /^semvir/.test(e.passo)); if(u && diasEntre(u.dia, hoje()) < 21) return null;
    return item({ pri: 7, cor: 'mid', passo: 'semvir|' + p.ult, msg: 'semvir', t: `${p.dVis} dias sem vir e sem horário marcado`, s: `Oferecer um horário${p.barb ? ' com o ' + primeiro(p.barb) + ', que mais atende ele' : ''}.` });
  }
  return null;
}
function gaPassoSaiu(p){ // o próximo passo de quem saiu
  const b = iso(new Date(p.c.cancelado_em)), item = o => ({ p, saiu: true, ...o }), d = p.dSai, x = n => `${n}|${b}`, falou = p.fez(x('can0')) || (p.c.contatado_em && iso(new Date(p.c.contatado_em)) >= b);
  if(p.reclam) return item({ pri: 1, cor: 'down', passo: 'reclam|' + p.reclam.id, ac: 'reclam', t: 'Reclamação em aberto', s: p.reclam.detalhe || 'Resolver antes de mandar qualquer outra mensagem.' });
  if(p.fim) return null;
  const quando = d ? `Saiu há ${d} dia${d > 1 ? 's' : ''}` : 'Saiu hoje';
  if(p.causa === 'atend'){ // saída por atendimento: quem fala é o dono
    for(const [n, i, f] of [['lig0', 0, 6], ['lig7', 7, 20], ['lig30', 30, 44]]) if(d >= i && d <= f && !p.fez(x(n))) return item({ pri: 4, cor: 'down', dono: true, passo: x(n), ac: 'ligar', t: `${quando}: ${p.motivo.toLowerCase()}`, s: n === 'lig0' ? 'O Vinicius liga, pede desculpas e já leva uma solução.' : 'O Vinicius liga de novo e conta o que mudou.' });
    return null; }
  if(d <= 10 && !falou && !p.naoChamar){
    if(p.causa === 'mudou') return item({ pri: 4, cor: 'up', passo: x('can0'), msg: 'canmud', t: quando + ': mudou de cidade ou bairro', s: 'Só a despedida. Depois disso o app não chama mais.' });
    if(p.causa === 'cart') return d >= 3 ? item({ pri: 4, cor: 'down', passo: x('can0'), msg: 'cancart', t: quando + ' com a mensalidade em aberto', s: 'Ajudar a assinar de novo.' }) : null;
    return item({ pri: 4, cor: 'down', passo: x('can0'), msg: 'can0', t: quando, s: 'Agradecer e perguntar o que faltou.' }); }
  if(!p.motivo && d <= 30) return item({ pri: 4, cor: 'mid', passo: x('motivo'), ac: 'motivo', t: quando + ': falta o motivo', s: 'Todo cancelamento precisa de um motivo anotado.' });
  if(p.naoChamar || p.causa === 'mudou' || p.dMsg < 7) return null;
  for(const [n, i, f] of [['can30', 30, 44], ['can90', 90, 104]]) if(d >= i && d <= f && !p.fez(x(n))) return item({ pri: 6, cor: 'up', passo: x(n), msg: n, t: quando, s: n === 'can30' ? 'Convidar para voltar, com ou sem plano.' : 'Último convite. Depois disso o app não chama mais.' });
  return null;
}
function gaFila(D){
  const l = [...D.pess.map(gaPasso), ...D.sai.map(gaPassoSaiu)].filter(Boolean).sort((a, b) => a.pri - b.pri || (b.p.dAtr || 0) - (a.p.dAtr || 0) || (a.p.dVis ?? 999) - (b.p.dVis ?? 999) || a.p.nome.localeCompare(b.p.nome));
  const hj = evs.filter(e => e.dia === hoje() && e.tipo === 'enviada' && /^semvir/.test(e.passo)).length, cota = Math.max(0, GA_SEMVIR_DIA - hj); let n = 0;
  const out = l.filter(i => i.msg !== 'semvir' || ++n <= cota); out.resto = Math.max(0, n - cota); return out;
}
const gaPronto = () => evCarr && cbCarr && cbEmMem;
const gaMinha = i => !i.dono || admin();
const gaConta = () => evOk && gaPronto() ? gaDados().fila.filter(gaMinha).length : 0; // sem os dados carregados, não mostra número (senão não bate com a aba Hoje)
const gaMsg = i => i.msg === 'bv' ? msgAssinante({ dados: { nome: i.p.nome, plano: i.p.a.plano } }) : gaFill(i.msg, i.p);
const gaLg = i => i.msg === 'bv' ? lg('Mensagens', 'Novos assinantes', i.p.nome, i.p.tel) : /^cob/.test(i.msg) ? lg('Mensagens', 'Inadimplentes', i.p.nome, i.p.tel) : lg('Assinantes', GA_TXT[i.msg].n, i.p.nome, i.p.tel);
const gaBtn = i => {
  const d = `data-gak="${esc(i.p.k)}"`, t = i.p.tel ? `<a class="btn g" href="tel:+${esc(soDig(i.p.tel))}">Ligar</a>` : '';
  if(i.ac === 'motivo') return `<button type="button" class="btn pr" data-ga="motivo" ${d}>Anotar motivo</button>`;
  if(i.ac === 'desfecho') return `<button type="button" class="btn pr" data-ga="desfecho" ${d}>Anotar</button>`;
  if(i.ac === 'reclam') return `${t}<button type="button" class="btn pr" data-ga="reclamok" ${d}>Resolvida</button>`;
  if(i.ac === 'ligar') return `${t}<button type="button" class="btn pr" data-ga="feito" ${d}>Já liguei</button>`;
  if(!i.p.tel) return `<small class="ga-semtel">sem telefone</small><button type="button" class="btn g" data-ga="feito" ${d}>Resolvido</button>`;
  return `${/\{/.test(gaMsg(i)) ? `<button type="button" class="btn wa" data-ga="hora" ${d}>WhatsApp</button>` : `<a class="btn wa" href="${esc(waTxt({ telefone: i.p.tel }, gaMsg(i)))}" target="_blank" rel="noopener" data-gazap="${esc(i.p.k)}" ${gaLg(i)}>WhatsApp</a>`}<button type="button" class="btn g" data-ga="feito" ${d}>Resolvido</button>`;
};
const gaNome = p => `<b class="fc-link" data-ficha="${esc(p.nome)}" data-fichatel="${esc(p.tel)}">${esc(p.nome)}</b>`;
const gaCard = i => `<div class="hj hj-${i.cor}"><i class="hj-dot"></i><div class="hj-t">${gaNome(i.p)}<span class="ga-pl">${esc(i.p.plano)}</span><span class="ga-m">${esc(i.t)}${i.dono ? ' <em class="selo-up">com você</em>' : ''}</span><span>${esc(i.s)}</span></div><div class="hj-acts">${gaBtn(i)}</div></div>`;
const gaIr = f => { gaAba = f === 'atrasados' ? 'cobranca' : f === 'cancelados' ? 'saidas' : 'assinantes'; if(f === 'atrasados' || f === 'cancelados') filtroClub = 'todos'; else filtroClub = f; };
const gaSQL = () => `<div class="empty">Falta preparar o banco para a fila e o histórico.<br>Rode o arquivo <b>schema-gestao-assinantes.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
function viewClub(){
  const cab = `<div class="hd"><div><p class="eyebrow">Da assinatura ao cancelamento</p><h1>Gestão de <em>assinantes</em></h1></div></div>${brush}`;
  if(!assinOk) return cab + `<div class="empty">Falta criar a tabela de assinantes no banco.<br>Rode o arquivo <b>schema-vmclub.sql</b> no SQL Editor do Supabase.</div>`;
  const imp = admin() ? `<button class="btn y" type="button" id="importarClub">Importar contratos</button>` : '';
  if(!assin.length) return cab + `<p class="lead">Importe o relatório de contratos ativos do Cel Cash para ver os assinantes e quem chamar.</p><div class="busca">${imp}</div><div class="empty">Nenhum contrato importado ainda.</div>`;
  if(!gaPronto()) return cab + carregandoHTML('Juntando assinantes, visitas e mensagens');
  if((gaAba === 'numeros' || gaAba === 'textos') && !admin()) gaAba = 'hoje';
  const D = gaDados(), fila = D.fila.filter(gaMinha), em = assin[0]?.importado_em ? iso(new Date(assin[0].importado_em)) : '', velho = em ? diasEntre(em, hoje()) : 0, novosN = D.pess.filter(p => p.dIni <= 104).length, atr = D.pess.filter(p => p.atras).length;
  const abas = [['hoje', 'Hoje', evOk ? fila.length : ''], ['assinantes', 'Assinantes', D.pess.length], ['novos', 'Novos', novosN], ['cobranca', 'Cobrança', atr], ['saidas', 'Saídas', D.sai.filter(p => p.dSai <= 30 && !p.fim).length + D.pess.filter(p => p.quer || p.vai).length], ...(admin() ? [['numeros', 'Números', ''], ['textos', 'Textos', '']] : [])];
  const aviso = velho >= 1 ? `<p class="ga-aviso">Os contratos são de <b>${esc(fmtData(em))}</b>${velho > 1 ? `, ${velho} dias atrás` : ', ontem'}. Quem pagou depois disso ainda aparece em aberto: confira antes de cobrar.${admin() ? '' : ' Peça para o Vinicius importar os contratos.'}</p>` : '';
  const visV = D.ate && diasEntre(D.ate, hoje()) > 3 && (gaAba === 'hoje' || gaAba === 'novos') ? `<p class="ga-aviso">As visitas vão só até <b>${esc(fmtData(D.ate))}</b>. Quem veio depois pode aparecer como "sem vir". Importe o Relatório 03 para atualizar.</p>` : '';
  return cab + `<div class="busca ga-topo"><p class="lead">${em ? (velho ? 'Contratos de ' + esc(fmtData(em)) : `Contratos importados hoje às ${new Date(assin[0].importado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`) : ''}</p>${imp}</div>
  <div class="filt ga-abas" role="group" aria-label="Partes da página">${abas.map(([k, t, n]) => `<button type="button" data-gaaba="${k}" aria-pressed="${gaAba === k}">${t}${n !== '' ? ` (${n})` : ''}</button>`).join('')}</div>${aviso}${visV}
  ${gaAba === 'hoje' ? gaHoje(D, fila) : gaAba === 'novos' ? gaNovos(D) : gaAba === 'cobranca' ? gaCobranca(D) : gaAba === 'saidas' ? gaSaidas(D) : gaAba === 'numeros' ? gaNumeros(D) : gaAba === 'textos' ? gaTextosV() : gaAssin(D)}`;
}
function gaHoje(D, fila){
  if(!evOk) return gaSQL();
  const G = [['Resolver já', i => i.pri <= 4], ['Quem acabou de assinar', i => i.pri === 5], ['Cuidar de quem é assinante', i => i.pri >= 6]];
  const feitos = evs.filter(e => e.dia === hoje() && ['enviada', 'resolvido', 'ficou', 'vai_cancelar', 'motivo', 'reclamacao_ok'].includes(e.tipo));
  return `<p class="lead">${fila.length ? `<b>${fila.length}</b> ${fila.length > 1 ? 'pessoas' : 'pessoa'} para chamar hoje. Comece de cima. Depois de enviar, o app anota e agenda o próximo passo.` : 'Ninguém para chamar agora. Tudo em dia!'}</p>
  ${G.map(([t, f]) => { const l = fila.filter(f); return l.length ? `<h2 class="s">${t} (${l.length})</h2><div class="hj-l">${l.map(gaCard).join('')}</div>` : ''; }).join('')}
  ${D.fila.resto ? `<p class="count">Mais ${D.fila.resto} assinante${D.fila.resto > 1 ? 's' : ''} sem vir há ${GA_SEMVIR} dias ou mais. O app mostra até ${GA_SEMVIR_DIA} por dia; os outros entram amanhã.</p>` : ''}
  ${feitos.length ? `<button type="button" class="lnk hj-mostra" data-ga="verfeitos">${gaVerFeitos ? 'Esconder' : 'Mostrar'} o que foi feito hoje (${feitos.length})</button>${gaVerFeitos ? `<div class="hj-l">${feitos.map(e => `<div class="hj hj-ok"><i class="hj-dot"></i><div class="hj-t"><b>${esc(e.nome)}</b><span>${esc(gaEvTxt(e))} · ${esc(e.por_nome)}</span></div><div class="hj-acts">${admin() || e.por === eu.id ? `<button type="button" class="btn g" data-gadesfaz="${esc(e.id)}">Desfazer</button>` : ''}</div></div>`).join('')}</div>` : ''}` : ''}`;
}
const gaPassoNome = ps => { const k = String(ps || '').split('|')[0]; return k === 'bv' ? 'Boas-vindas' : k === 'cobLig' || /^lig/.test(k) ? 'Ligação' : GA_TXT[k] ? GA_TXT[k].n : k === 'motivo' ? 'Motivo' : ''; };
const gaEvTxt = e => { const n = gaPassoNome(e.passo), b = GA_EV[e.tipo] || e.tipo; return (e.tipo === 'enviada' ? 'Mensagem: ' + (n || 'enviada') : e.tipo === 'resolvido' && n ? n + ': resolvido' : b) + (e.motivo ? ': ' + e.motivo : '') + (e.detalhe ? (e.motivo ? ' (' + e.detalhe + ')' : ': ' + e.detalhe) : ''); };
function gaAssin(D){
  const fam = FAM_ORDEM.map(f => ({ f, n: assin.filter(a => familia(a.plano) === f).length })).filter(x => x.n), maxV = Math.max(...fam.map(x => x.n), 1);
  const F = [['todos', 'Todos', assin.length], ...fam.map(x => [x.f, x.f, x.n]), ['uso', 'Mais usam o plano', '']]; if(!F.some(x => x[0] === filtroClub)) filtroClub = 'todos';
  return `<div class="planos">${fam.map(x => `<div class="pl"><span class="pl-n">${esc(x.f)}</span><span class="pl-bar"><i style="width:${(x.n / maxV * 100).toFixed(1)}%"></i></span><span class="pl-v">${x.n}</span></div>`).join('')}</div>
  <div class="filt">${F.map(([k, t, n]) => `<button type="button" data-fclub="${esc(k)}" aria-pressed="${filtroClub === k}">${esc(t)}${n !== '' ? ` (${n})` : ''}</button>`).join('')}</div>
  ${filtroClub === 'uso' ? `<div id="clublist">${listaUso()}</div>` : `<div class="busca"><input id="buscaClub" type="search" placeholder="Buscar nome, telefone ou plano" value="${esc(buscaClub)}" autocomplete="off"></div>
  <p class="count">São ${assin.length} contratos de ${D.pess.length} pessoas. Toque no nome para ver a ficha com o histórico.</p><div class="list" id="clublist">${listaClub()}</div>`}`;
}
function gaNovos(D){
  const l = D.pess.filter(p => p.dIni <= 104).sort((a, b) => a.dIni - b.dIni);
  const st = (ok, t, agora) => `<span class="ga-st${ok ? ' ok' : agora ? ' ag' : ''}">${ok ? '✓ ' : ''}${t}</span>`;
  return `<p class="lead">Quem assinou nos últimos 3 meses e em que passo está. É a fase em que mais gente cancela.</p>
  <div class="hj-l">${l.map(p => { const i = gaPasso(p), veio = p.dias.some(d => d >= p.ini) || (p.ult && p.ult >= p.ini);
    return `<div class="hj"><div class="hj-t">${gaNome(p)}<span class="ga-pl">${esc(p.plano)} · assinou em ${esc(fmtData(p.ini))}, há ${p.dIni} dia${p.dIni === 1 ? '' : 's'}</span><span class="ga-sts">${st(p.fez('bv|' + p.ini) || gaJa(p, /novos assinantes|boas-vindas do plano/i, p.ini), 'Boas-vindas', p.dIni <= 10)}${st(veio, '1ª visita', p.dIni >= 7)}${st(p.fez('nov30|' + p.ini), '1 mês', p.dIni >= 30 && p.dIni <= 44)}${st(p.fez('nov90|' + p.ini), '3 meses', p.dIni >= 90)}</span></div><div class="hj-acts">${i && evOk ? gaBtn(i) : ''}</div></div>`; }).join('') || '<div class="empty">Nenhuma assinatura nos últimos 3 meses nos relatórios importados.</div>'}</div>`;
}
function gaCobranca(D){
  const l = D.pess.filter(p => p.atras).sort((a, b) => b.dAtr - a.dAtr);
  return `<p class="lead">Quem venceu e não pagou. A recepção chama no dia, no 3º e no 7º dia para trocar o cartão, e depois liga.</p>
  <div class="hj-l">${l.map(p => { const i = gaPasso(p), n = [1, 2, 3].filter(x => p.fez(`cob${x}|${p.a.vencimento || ''}`)).length, u = p.ev.find(e => /^cob/.test(e.passo) && e.passo.endsWith('|' + (p.a.vencimento || '')));
    return `<div class="hj hj-down"><i class="hj-dot"></i><div class="hj-t">${gaNome(p)}<span class="ga-pl">${esc(p.plano)}</span><span class="ga-m">${p.a.vencimento ? `Venceu em ${esc(fmtData(p.a.vencimento))}, há ${p.dAtr} dia${p.dAtr === 1 ? '' : 's'}` : 'Em aberto, sem data de vencimento'}</span><span>${n ? `${n} de 3 avisos enviados${u ? `, o último em ${esc(fmtData(u.dia))} por ${esc(u.por_nome)}` : ''}` : 'Nenhum aviso registrado nesta página'}</span></div><div class="hj-acts">${i && evOk ? gaBtn(i) : `${evOk ? '<small class="ga-semtel">aguardando</small>' : ''}${p.tel ? `<button class="btn g" type="button" data-msgassin="${esc(p.a.id)}" data-sug="cobranca">Outra mensagem</button>` : ''}`}</div></div>`; }).join('') || '<div class="empty">Ninguém com mensalidade em aberto. 👏</div>'}</div>`;
}
function gaSaidas(D){
  const q = D.pess.filter(p => p.quer || p.vai), m = D.sai.filter(p => p.dSai <= 30 && !p.motivo && !p.fim).length;
  return `<p class="lead">Quem pediu para sair e quem já saiu. O cancelamento continua sendo feito no sistema de hoje; aqui fica o motivo e o próximo contato.</p>
  ${q.length ? `<h2 class="s">Querem cancelar (${q.length})</h2><div class="hj-l">${q.map(p => { const i = gaPasso(p); return i && evOk ? gaCard(i) : `<div class="hj hj-mid"><i class="hj-dot"></i><div class="hj-t">${gaNome(p)}<span class="ga-pl">${esc(p.plano)}</span><span class="ga-m">${p.vai ? 'Vai cancelar: ' + esc(p.vai.motivo || 'sem motivo') : 'Pediu para cancelar'}</span><span>${p.vai ? 'Cancele no sistema. Quando sair dos contratos, passa para a lista de baixo.' : ''}</span></div></div>`; }).join('')}</div>` : ''}
  <h2 class="s">Já saíram (${D.sai.length})</h2>${m ? `<p class="count">Falta o motivo de ${m} saída${m > 1 ? 's' : ''} dos últimos 30 dias.</p>` : ''}
  ${!cancOk ? listaCanc() : `<div class="busca"><input id="buscaClub" type="search" placeholder="Buscar nome, telefone ou plano" value="${esc(buscaClub)}" autocomplete="off"></div><div class="hj-l" id="clublist">${gaListaSai(D)}</div>`}`;
}
function gaListaSai(D){
  const q = buscaClub.trim().toLowerCase(), qd = soDig(q), l = D.sai.filter(p => !q || p.nome.toLowerCase().includes(q) || p.plano.toLowerCase().includes(q) || (qd.length >= 3 && soDig(p.tel).includes(qd)));
  return (l.slice(0, 120).map(p => { const i = evOk ? gaPassoSaiu(p) : null, com = i && gaMinha(i) && i.ac !== 'motivo';
    return `<div class="hj"><div class="hj-t">${gaNome(p)}<span class="ga-pl">${esc(p.plano)} · saiu em ${esc(new Date(p.c.cancelado_em).toLocaleDateString('pt-BR'))}</span><span class="ga-m">${p.motivo ? 'Motivo: ' + esc(p.motivo) : '<span class="t-down">Falta o motivo</span>'}</span>${p.c.obs ? `<span>${esc(p.c.obs)}</span>` : ''}</div><div class="hj-acts">${chip(p.c.status)}${com ? gaBtn(i) : p.tel && !p.fim && !p.naoChamar ? `<button class="btn g" type="button" data-msgcanc="${esc(p.c.id)}">Mensagem</button>` : ''}${evOk && (!p.motivo || !com) ? `<button type="button" class="btn g" data-ga="motivo" data-gak="${esc(p.k)}">${p.motivo ? 'Mudar motivo' : 'Anotar motivo'}</button>` : ''}<button type="button" class="btn g" data-canc="${esc(p.c.id)}">Situação</button></div></div>`; }).join('') || `<div class="empty">${q ? 'Ninguém encontrado.' : 'Ninguém saiu ainda.'}</div>`) + (l.length > 120 ? `<p class="count">Mostrando 120 de ${l.length}. Use a busca.</p>` : '');
}
function gaNumeros(D){
  const m = anoMes(), ma = addMes(m, -1), H = (x, c) => hist.filter(h => h.dia.slice(0, 7) === x).reduce((t, h) => t + (h[c] || 0), 0), kpi = (v, t, s) => `<div class="kpi"><strong>${v}</strong><span>${t}</span>${s ? `<small>${s}</small>` : ''}</div>`;
  const evM = (x, t) => evs.filter(e => e.tipo === t && e.dia.slice(0, 7) === x).length, ab = assin.filter(gaAtras), abV = ab.reduce((t, a) => t + Number(a.valor || 0), 0), tot = assin.reduce((t, a) => t + Number(a.valor || 0), 0);
  // quem recebeu cobrança e pagou depois (pelo mesmo vencimento)
  const cob = new Map(); for(const e of evs) if(e.tipo === 'enviada' && /^cob\d/.test(e.passo) && e.dia >= addDias(hoje(), -60)) cob.set(e.chave + '|' + e.passo.split('|')[1], e);
  const pg = [...cob.values()].filter(e => evs.some(x => x.chave === e.chave && x.tipo === 'pagou' && x.passo === e.passo.split('|')[1])).length;
  const mot = {}; for(const p of D.sai) if(p.dSai <= 90) mot[p.motivo || 'Sem motivo anotado'] = (mot[p.motivo || 'Sem motivo anotado'] || 0) + 1;
  return `<p class="lead">Só você e os administradores veem esta parte.</p>
  <div class="kpis">${kpi(H(m, 'entraram'), 'entraram neste mês', `${H(ma, 'entraram')} no mês passado`)}${kpi(H(m, 'sairam'), 'saíram neste mês', `${H(ma, 'sairam')} no mês passado`)}${kpi(evM(m, 'mudou_plano'), 'trocaram de plano', 'não conta como saída')}${kpi(D.pess.filter(p => p.quer || p.vai).length, 'querem cancelar', '')}</div>
  <div class="kpis">${kpi(brl(tot, 0), 'mensalidades ativas', `${assin.length} contratos`)}${kpi(brl(abV, 0), 'em aberto agora', `${ab.length} contrato${ab.length === 1 ? '' : 's'}`)}${kpi(cob.size ? `${pg} de ${cob.size}` : '–', 'pagaram depois da mensagem', 'últimos 60 dias')}${kpi(D.fila.length, 'na fila de hoje', '')}</div>
  <div class="chart"><h3>Por que saíram (90 dias)</h3>${Object.keys(mot).length ? hbarras(Object.entries(mot).sort((a, b) => b[1] - a[1]).map(([rotulo, v]) => ({ rotulo, v, c: rotulo === 'Sem motivo anotado' ? 'mid' : '' }))) : '<p class="vazio">Ninguém saiu nos últimos 90 dias.</p>'}</div>
  <p class="count">Trocas de plano e pagamentos começam a ser contados na primeira importação de contratos depois desta página entrar no ar.</p>`;
}
function gaTextosV(){
  return `<p class="lead">As mensagens que a recepção envia. O app troca <b>{nome}</b>, <b>{plano}</b> e <b>{com barbeiro}</b> sozinho. Em <b>{dia e hora}</b>, a recepção escreve o horário antes de enviar. As boas-vindas ficam em Mensagens, grupo Novos assinantes.</p>
  <div class="ga-txts">${Object.entries(GA_TXT).map(([k, c]) => `<div class="chart ds-box"><label><b>${esc(c.n)}</b><small>${esc(c.q)}</small><textarea id="gat-${k}" rows="4" maxlength="700">${esc(gaTxt(k))}</textarea></label><div class="ds-acts"><button type="button" class="btn g" data-gatxt="${k}">Salvar texto</button>${gaTextos()[k] ? `<button type="button" class="lnk" data-gapadrao="${k}">Voltar ao texto original</button>` : ''}</div></div>`).join('')}</div>`;
}
// dentro da ficha do cliente: histórico e registros
function gaFicha(nome, tel){
  if(!evOk || !evCarr || !pode('vmclub')) return '';
  const n = normCab(nome || ''), D = gaDados(), p = [...D.pess, ...D.sai].find(p => (tel && p.tel === tel) || normCab(p.nome) === n); if(!p) return '';
  const b = (a, t) => `<button type="button" class="btn g" data-ga="${a}" data-gak="${esc(p.k)}">${t}</button>`;
  return `<div class="fc-b ga-fc"><h3>Histórico no VM Club</h3>${p.desde ? `<p class="count">Assinante desde ${esc(fmtData(p.desde))}${p.nCont > 1 ? `, com ${p.nCont} contratos na Cel Cash` : ''}.</p>` : ''}${p.ev.length ? `<div class="fc-p">${p.ev.slice(0, 12).map(e => `<div class="fc-pi"><span>${esc(fmtData(e.dia))}${e.por_nome ? ' · ' + esc(e.por_nome) : ''}</span><span>${esc(gaEvTxt(e))}</span></div>`).join('')}</div>` : '<p class="count">Nada registrado ainda. O histórico começa a partir de agora.</p>'}
    <div class="ga-reg">${p.c ? b('motivo', p.motivo ? 'Mudar motivo' : 'Anotar motivo') : p.quer || p.vai ? b('desfecho', 'Como terminou o pedido') : b('pediu', 'Pediu para cancelar')}${p.reclam ? b('reclamok', 'Reclamação resolvida') : b('reclamou', 'Reclamou')}${b(p.naoChamar ? 'podechamar' : 'naochamar', p.naoChamar ? 'Pode receber mensagens' : 'Não quer receber mensagens')}</div></div>`;
}
function gaForm(tipo, p){
  gaIt = { tipo, p }; cliMsg = null; cliAtual = null; atual = null;
  const mot = `<label>Motivo<select id="ga-mot"><option value="">Escolha</option>${FB_MOTIVOS.map(m => `<option ${m === p.motivo ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Detalhe (opcional)<input id="ga-det" maxlength="300" placeholder="O que o cliente contou"></label>`;
  const i = p.c ? gaPassoSaiu(p) : gaPasso(p);
  const corpo = tipo === 'hora' ? `<label>Dia e hora livre na agenda<input id="ga-hora" maxlength="60" autocomplete="off" placeholder="Ex.: quinta às 15h"></label><div class="pq-wa-bolha"><p id="ga-prev">${esc(gaMsg(i))}</p></div>`
    : tipo === 'reclamou' ? '<label>O que aconteceu<textarea id="ga-det" rows="4" maxlength="500" placeholder="O que o cliente contou e o que foi prometido"></textarea></label><p class="count">Enquanto estiver em aberto, o app não sugere cobrança nem convite para este cliente.</p>'
    : tipo === 'desfecho' ? `<label>Como terminou<select id="ga-fim"><option value="">Escolha</option><option value="ficou">Decidiu ficar</option><option value="vai_cancelar">Vai cancelar</option></select></label><div id="ga-motbox" hidden>${mot}</div>` : mot;
  if(tipo === 'hora') gaIt.i = i;
  $('#frm').innerHTML = `<h2>${{ hora: 'Oferecer um horário', reclamou: 'Anotar a reclamação', desfecho: 'Pedido de cancelamento', motivo: 'Por que saiu?' }[tipo]}</h2><p style="margin:0;color:var(--mut);font-size:13px">${esc(p.nome)} · ${esc(p.plano)}</p>${corpo}
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button>${tipo === 'hora' ? `<a class="btn t" id="ga-envia" href="#" target="_blank" rel="noopener" aria-disabled="true" ${gaLg(i)}>Abrir WhatsApp</a>` : '<button type="button" class="btn t" id="ga-ok">Salvar</button>'}</div></div>`;
  if(!$('#dlg').open) $('#dlg').showModal();
}
const gaBase = p => ({ chave: p.k, nome: p.nome, telefone: p.tel });
async function gaSalva(btn){
  const { tipo, p } = gaIt || {}; if(!p) return;
  const fim = $('#ga-fim')?.value, mot = $('#ga-mot')?.value || '', det = $('#ga-det')?.value.trim() || '';
  if(tipo === 'desfecho' && !fim) return toast('Escolha como terminou.');
  if((tipo === 'motivo' || fim === 'vai_cancelar') && !mot) return toast('Escolha o motivo.');
  if(mot === 'Outro' && !det) return toast('Conte no detalhe qual foi o motivo.');
  if(tipo === 'reclamou' && !det) return toast('Escreva o que aconteceu.');
  btn.disabled = true;
  if(!await gaGrava({ ...gaBase(p), tipo: tipo === 'desfecho' ? fim : tipo, motivo: fim === 'ficou' ? '' : mot, detalhe: fim === 'ficou' ? '' : det })){ btn.disabled = false; return; }
  if(tipo === 'motivo' && p.c){ const r = await sb.from('cancelados').update({ motivo: mot }).eq('id', p.c.id).select(); if(!r.error && r.data?.[0]) Object.assign(p.c, r.data[0]); gaMemo = null; }
  gaIt = null; $('#dlg').close(); toast('Anotado'); render();
}
async function gaEnviou(i){
  if(!evOk || i.p.fez(i.passo)) return;
  if(await gaGrava({ ...gaBase(i.p), tipo: 'enviada', passo: i.passo }) && i.p.c && /^can/.test(i.passo)){ const c = i.p.c, up = { contatado_em: new Date().toISOString() }; if(c.status === 'A contatar') up.status = 'Contatado';
    const r = await sb.from('cancelados').update(up).eq('id', c.id).select(); if(!r.error && r.data?.[0]) Object.assign(c, r.data[0]); gaMemo = null; }
  toast('Anotado. Se não chegou a enviar, toque em Desfazer no fim da lista.'); setTimeout(render, 300);
}
document.addEventListener('click', e => { const a = e.target.closest('a[data-gazap]'); if(!a) return; const p = gaDados().por.get(a.dataset.gazap), i = p && (p.c ? gaPassoSaiu(p) : gaPasso(p)); if(i) gaEnviou(i); });
document.addEventListener('click', e => { const a = e.target.closest('#ga-envia'); if(!a) return; if(a.getAttribute('aria-disabled') === 'true'){ e.preventDefault(); e.stopImmediatePropagation(); toast('Escreva o dia e a hora primeiro.'); return; } const i = gaIt && gaIt.i; gaIt = null; if(i) gaEnviou(i); setTimeout(() => $('#dlg').close(), 300); }, true);
document.addEventListener('input', e => { if(e.target.id !== 'ga-hora' || !gaIt) return; const v = e.target.value.trim(), t = gaMsg(gaIt.i).replace(/\{dia e hora\}/gi, () => v || '{dia e hora}'), a = $('#ga-envia'); $('#ga-prev').textContent = t; a.setAttribute('aria-disabled', String(!v)); a.href = v ? waTxt({ telefone: gaIt.p.tel }, t) : '#'; });
document.addEventListener('change', e => { if(e.target.id === 'ga-fim') $('#ga-motbox').hidden = e.target.value !== 'vai_cancelar'; });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-gaaba],[data-ga],[data-gadesfaz],[data-gatxt],[data-gapadrao],#ga-ok'); if(!b) return;
  if(b.id === 'ga-ok') return gaSalva(b);
  if(b.dataset.gaaba){ gaAba = b.dataset.gaaba; buscaClub = ''; render(); return; }
  if(b.dataset.gadesfaz){ b.disabled = true; const id = b.dataset.gadesfaz, r = await sb.from('assin_eventos').delete().eq('id', id); if(r.error){ toast('Não consegui desfazer: ' + r.error.message); b.disabled = false; return; } evs = evs.filter(x => x.id !== id); gaMemo = null; toast('Desfeito'); render(); return; }
  if(b.dataset.gatxt || b.dataset.gapadrao){ if(!admin()) return; const k = b.dataset.gatxt || b.dataset.gapadrao, o = gaTextos(), v = $('#gat-' + k).value.trim().slice(0, 700); if(b.dataset.gapadrao || !v || v === GA_TXT[k].t) delete o[k]; else o[k] = v;
    const val = JSON.stringify(o), r = await sb.from('config').upsert({ chave: 'msg_assinantes', valor: val }, { onConflict: 'chave' }); if(r.error) return toast('Não salvou: ' + r.error.message); cfg.msg_assinantes = val; toast('Texto salvo para todos.'); render(); return; }
  if(b.dataset.ga === 'verfeitos'){ gaVerFeitos = !gaVerFeitos; render(); return; }
  const p = gaDados().por.get(b.dataset.gak), k = b.dataset.ga; if(!p) return;
  if(['motivo', 'desfecho', 'hora', 'reclamou'].includes(k)) return gaForm(k, p);
  const T = { pediu: 'pediu_cancelar', reclamok: 'reclamacao_ok', naochamar: 'nao_chamar', podechamar: 'pode_chamar' }; b.disabled = true;
  const i = k === 'feito' ? (p.c ? gaPassoSaiu(p) : gaPasso(p)) : null; if(k === 'feito' && !i) return render();
  const ok = await gaGrava({ ...gaBase(p), tipo: i ? 'resolvido' : T[k], passo: i ? i.passo : '' }); if(!ok){ b.disabled = false; return; }
  toast(i ? 'Resolvido' : 'Anotado'); if($('#dlg').open) $('#dlg').close(); render();
});

/* ================= ROTINA DA RECEPÇÃO ================= */
let tarefas = [], feitas = [], feedbacks = [], rotinaOk = true, diaRot = null, modoRot = 'tarefas', tarAtual = null, fbDia = null;
const TURNOS = ['Abertura','Durante o dia','Fechamento'];
const DIAS_SEM = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const diasEntre = (a, b) => Math.round((new Date(b+'T12:00') - new Date(a+'T12:00')) / 864e5);
const addDias = (d, n) => { const x = new Date(d+'T12:00'); x.setDate(x.getDate()+n); return iso(x); };
const diaLongo = d => new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'long', day:'2-digit', month:'long'});
const tarefasDoDia = d => { const w = new Date(d+'T12:00').getDay(); return tarefas.filter(t => t.ativa && (t.dia_semana === null || t.dia_semana === undefined || t.dia_semana === w)); };
async function carregarRotina(){
  if(!gestao()) return;
  if(!diaRot) diaRot = hoje();
  const [a, b, c] = await Promise.all([
    sb.from('tarefas').select('*').order('ordem'),
    sb.from('tarefas_feitas').select('*').gte('dia', addDias(hoje(), -45)),
    sb.from('feedbacks').select('*').order('dia', {ascending:false}).limit(60)]);
  if(a.error || b.error || c.error){ rotinaOk = false; tarefas = []; feitas = []; feedbacks = []; return; }
  rotinaOk = true; tarefas = a.data; feitas = b.data; feedbacks = c.data;
}
const feitaDe = (t, d) => feitas.find(f => f.tarefa_id === t && f.dia === d && f.feito);
const fbDe = d => feedbacks.find(f => f.dia === d);
function resumoDia(d){ const l = tarefasDoDia(d); return { total: l.length, feitas: l.filter(t => feitaDe(t.id, d)).length }; }
const semTabelaRotina = () => `<div class="empty">Falta criar as tabelas da rotina no banco.<br>Rode o arquivo <b>schema-rotina.sql</b> no SQL Editor do Supabase.</div>`;
function viewRotina(){
  const cab = `<div class="hd"><h1>Rotina da <em>recepção</em></h1></div>${brush}`;
  if(!rotinaOk) return cab + semTabelaRotina();
  const sub = !admin() ? '' : `<div class="filt"><button data-modorot="tarefas" aria-pressed="${modoRot==='tarefas'}">Tarefas do dia</button>${admin() ? `<button data-modorot="editar" aria-pressed="${modoRot==='editar'}">Editar tarefas</button>` : ''}</div>`;
  if(modoRot === 'editar' && admin()) return cab + sub + viewEditarTarefas();
  const d = diaRot, l = tarefasDoDia(d), r = resumoDia(d), ehHoje = d === hoje();
  const pct = r.total ? Math.round(r.feitas / r.total * 100) : 0;
  return cab + sub + `<div class="dianav"><button class="btn g" type="button" data-diarot="-1" aria-label="Dia anterior">‹</button><div><b>${ehHoje ? 'Hoje' : d === addDias(hoje(), -1) ? 'Ontem' : esc(diaLongo(d).split(',')[0])}</b><span>${esc(diaLongo(d))}</span></div><button class="btn g" type="button" data-diarot="1" ${ehHoje ? 'disabled' : ''} aria-label="Próximo dia">›</button></div>
  <div class="prog"><div class="prog-t"><b>${r.feitas} de ${r.total} feitas</b><span>${pct}%</span></div><div class="pl-bar"><i style="width:${pct}%"></i></div></div>
  ${fbAmanha(d) ? `<div class="fbcard ok"><div><b>Pendências do dia anterior</b><span>${esc(fbAmanha(d).dados.amanha)}</span></div></div>` : ''}
  ${!l.length ? `<div class="empty">Nenhuma tarefa para este dia.${admin() ? ' Cadastre em “Editar tarefas”.' : ''}</div>` : TURNOS.map(tu => { const g = l.filter(t => t.turno === tu); if(!g.length) return '';
    return `<h2 class="s">${tu} <small>${g.filter(t => feitaDe(t.id, d)).length}/${g.length}</small></h2><div class="tars">${g.map(t => { const f = feitaDe(t.id, d);
      return `<button class="tar ${f ? 'on' : ''}" type="button" data-tar="${esc(t.id)}" aria-pressed="${!!f}"><span class="box">${f ? '✓' : ''}</span><span class="tt">${esc(t.titulo)}${t.dia_semana!=null ? ` <em>só ${DIAS_SEM[t.dia_semana]}</em>` : ''}${f ? `<small>${esc(f.por_nome)} · ${esc(new Date(f.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))}</small>` : ''}</span></button>`; }).join('')}</div>`; }).join('')}`;
}
async function marcarTarefa(id){
  const d = diaRot, f = feitas.find(x => x.tarefa_id === id && x.dia === d);
  if(d !== hoje() && !admin()){ toast('Só dá para marcar as tarefas de hoje.'); return; }
  const novo = !(f && f.feito);
  const r = await sb.from('tarefas_feitas').upsert({ tarefa_id: id, dia: d, feito: novo, por: eu.id, por_nome: primeiro(eu.nome), em: new Date().toISOString() }, { onConflict: 'tarefa_id,dia' }).select();
  if(r.error){ toast('Não consegui marcar: '+r.error.message); return; }
  feitas = feitas.filter(x => !(x.tarefa_id === id && x.dia === d)).concat(r.data); render();
}
function viewEditarTarefas(){
  return `<p class="lead">A lista que a recepção vê todo dia. Toque numa tarefa para mudar o texto, o turno ou o dia da semana.</p>
  <div class="busca"><button class="btn y" type="button" id="tarNova">+ Nova tarefa</button></div>
  ${TURNOS.map(tu => { const g = tarefas.filter(t => t.turno === tu); return `<h2 class="s">${tu}</h2><div class="tars">${g.length ? g.map(t => `<button class="tar ed ${t.ativa ? '' : 'off'}" type="button" data-taredit="${esc(t.id)}"><span class="tt">${esc(t.titulo)}${t.dia_semana!=null ? ` <em>só ${DIAS_SEM[t.dia_semana]}</em>` : ''}${t.ativa ? '' : ' <em>pausada</em>'}</span><span class="go">Editar</span></button>`).join('') : '<div class="empty">Nenhuma tarefa neste turno.</div>'}</div>`; }).join('')}`;
}
function abrirTarefa(id){
  const t = id ? tarefas.find(x => x.id === id) : { titulo:'', turno:'Durante o dia', dia_semana:null, ativa:true, ordem: (Math.max(0, ...tarefas.map(x => x.ordem||0)) + 1) };
  if(!t) return; tarAtual = { ...t }; atual = null; cliAtual = null; cliMsg = null;
  $('#frm').innerHTML = `<h2>${id ? 'Editar' : 'Nova'} <span style="color:var(--teal)">tarefa</span></h2>
  <label>Tarefa<input id="t-tit" maxlength="200" value="${esc(t.titulo)}" placeholder="Ex.: Repor café e água"></label>
  <div class="two"><label>Turno<select id="t-tur">${TURNOS.map(x => `<option ${x===t.turno?'selected':''}>${x}</option>`).join('')}</select></label>
  <label>Quando<select id="t-dia"><option value="">Todo dia</option>${DIAS_SEM.map((x,i) => `<option value="${i}" ${t.dia_semana===i?'selected':''}>Só ${x}</option>`).join('')}</select></label></div>
  ${id ? `<label class="chk"><input type="checkbox" id="t-at" ${t.ativa ? 'checked' : ''}> Ativa (desmarque para pausar sem apagar o histórico)</label>` : ''}
  <div class="acts"><div>${id ? '<button type="button" class="btn d" id="tarDel">Apagar</button>' : ''}</div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="tarOk">Salvar</button></div></div>`;
  $('#dlg').showModal(); setTimeout(() => $('#t-tit').focus(), 50);
}
async function salvarTarefa(btn){
  const o = { titulo: $('#t-tit').value.trim().slice(0,200), turno: $('#t-tur').value, dia_semana: $('#t-dia').value === '' ? null : Number($('#t-dia').value) };
  if(!o.titulo){ $('#t-tit').focus(); return; }
  if($('#t-at')) o.ativa = $('#t-at').checked;
  btn.disabled = true;
  const r = tarAtual.id ? await sb.from('tarefas').update(o).eq('id', tarAtual.id).select() : await sb.from('tarefas').insert({ ...o, ordem: tarAtual.ordem }).select();
  if(r.error || !r.data?.length){ toast('Não consegui salvar: '+(r.error?.message || 'sem permissão')); btn.disabled = false; return; }
  tarefas = tarefas.filter(x => x.id !== r.data[0].id).concat(r.data).sort((a,b) => (a.ordem||0) - (b.ordem||0));
  tarAtual = null; $('#dlg').close(); toast('Tarefa salva'); render();
}
const FB_CAMPOS = [
  ['deu_certo','O que deu certo hoje','Ex.: fechamos 2 planos Prime; agenda cheia à tarde'],
  ['deu_errado','O que deu errado e como foi resolvido','Ex.: barbeiro atrasou 20 min; remarcamos 1 cliente'],
  ['clientes','Reclamações e elogios de clientes','Ex.: cliente elogiou o corte do Lucas; reclamaram da espera'],
  ['faltou','O que faltou ou está acabando','Ex.: pomada matte, papel toalha'],
  ['precisa_dono','O que precisa do Vinicius','Vira uma Pendência para ele decidir'],
  ['ideia','Ideia do dia','Vira uma Ideia no app']
];
const FB_NUM = [['atendimentos','Atendimentos'],['faltas','Faltas (não vieram)'],['encaixes','Encaixes da lista de espera'],['planos','Planos VM Club vendidos'],['produtos','Produtos vendidos']];
// Feedback novo (29/12): números do dia, cancelamentos com motivo e caixa por forma de pagamento ficam em feedbacks.dados (schema-feedback-novo.sql).
// "Ocorreu tudo bem?" também grava a nota (5, 3 ou 2), para os gráficos e médias antigos continuarem valendo.
const FB_BEM = [[5,'Sim, tudo bem'],[3,'Teve problema, já resolvido'],[2,'Não, precisa de atenção']];
const FB_CX = [['debito','Débito'],['pix','Pix'],['dinheiro','Dinheiro']];
const FB_MOTIVOS = ['Financeiro','Não estava usando','Mudou de cidade','Não gostou do atendimento','Problema no cartão ou na cobrança','Foi para outra barbearia','Barbeiro dele saiu','Não quis dizer','Outro'];
const fbBem = f => (FB_BEM.find(x => x[0] === f.nota) || [])[1] || 'Nota ' + f.nota + '/5';
const fbSelo = f => f.dados ? fbBem(f) : 'Nota ' + f.nota + '/5';
const fbCaixa = f => f?.dados?.caixa ? FB_CX.reduce((t, [k]) => t + Number(f.dados.caixa[k] || 0), 0) : null;
const fbCanc = f => f?.dados?.cancelamentos || [];
const fbMotivo = c => c.motivo === 'Outro' && c.detalhe ? c.detalhe : c.motivo + (c.detalhe ? ` (${c.detalhe})` : '');
const fbAmanha = d => { const f = feedbacks.filter(x => x.dia < d).sort((a, b) => b.dia.localeCompare(a.dia))[0]; return f && diasEntre(f.dia, d) <= 4 && f.dados?.amanha ? f : null; };
// "1.250,50", "1250.5" e "1250" viram número; vazio = null; texto inválido = NaN
const lerRS = v => { v = String(v).replace(/[R$\s]/g, ''); if(!v) return null; if(v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); else if(/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); return /^\d+(\.\d+)?$/.test(v) ? Math.round(Number(v) * 100) / 100 : NaN; };
const fmtRS = v => v === null || v === undefined ? '' : Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fbLinhaCanc = (c, i) => `<div class="fb-canc"><b>${i + 1}º cancelamento</b><label>Quem cancelou<input class="fbc-nome" maxlength="120" value="${esc(c.nome || '')}" placeholder="Nome do cliente"></label>
  <label>Motivo<select class="fbc-mot"><option value="">Escolha</option>${FB_MOTIVOS.map(m => `<option ${c.motivo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label><label>Detalhe do motivo<input class="fbc-det" maxlength="300" value="${esc(c.detalhe || '')}" placeholder="O que o cliente falou"></label></div>`;
const fbLeCanc = () => [...$('#frm').querySelectorAll('.fb-canc')].map(x => ({ nome: x.querySelector('.fbc-nome').value.trim(), motivo: x.querySelector('.fbc-mot').value, detalhe: x.querySelector('.fbc-det').value.trim() }));
function fbSoma(){ const t = $('#fbTotal'); if(t) t.textContent = moeda(FB_CX.reduce((s, [k]) => s + (lerRS($('#fb-cx-' + k).value) || 0), 0)); }
document.addEventListener('input', e => {
  if(e.target.id === 'fb-ncanc'){ const l = fbLeCanc(), n = Math.min(20, Math.max(0, Math.round(Number(e.target.value) || 0))); $('#fbCancs').innerHTML = Array.from({ length: n }, (_, i) => fbLinhaCanc(l[i] || {}, i)).join(''); }
  else if(/^fb-cx-/.test(e.target.id)) fbSoma();
});
function abrirFeedback(d){
  const fb = fbDe(d) || {}, D = fb.dados || {}, cx = D.caixa || {}, cs = fbCanc(fb), r = resumoDia(d); fbDia = d; atual = null; cliAtual = null; cliMsg = null;
  const pend = tarefasDoDia(d).filter(t => !feitaDe(t.id, d));
  const pode = d === hoje() || admin(), num = (id, l, v) => `<label>${l}<input type="number" min="0" inputmode="numeric" id="fb-${id}" value="${v ?? ''}"></label>`;
  const antigo = [['deu_certo','O que deu certo'],['faltou','O que faltou'],['precisa_dono','O que precisa do Vinicius'],['ideia','Ideia do dia'],['caixa_dif','Diferença do caixa']].filter(([k]) => fb[k]);
  $('#frm').innerHTML = `<h2>Feedback <span style="color:var(--teal)">do dia</span></h2>
  <p style="margin:0;color:var(--mut);font-size:13px">${esc(diaLongo(d))} · tarefas: ${r.feitas} de ${r.total} feitas${fb.autor_nome ? ' · enviado por '+esc(fb.autor_nome) : ''}</p>
  ${pend.length ? `<p style="margin:0;font-size:13px;color:var(--yel)">Ficaram sem marcar: ${esc(pend.map(t => t.titulo).join('; '))}.</p>` : ''}
  <h3 class="fb-h">Clientes e VM Club</h3>
  <div class="nums">${num('novos_clientes', 'Novos clientes', D.novos_clientes)}${num('planos', 'Novos assinantes', fb.planos)}${num('ncanc', 'Cancelamentos', D.cancelamentos ? cs.length : null)}</div>
  <div id="fbCancs">${cs.map(fbLinhaCanc).join('')}</div>
  <h3 class="fb-h">Faturamento do caixa</h3>
  <div class="nums">${FB_CX.map(([k, l]) => `<label>${l} (R$)<input inputmode="decimal" autocomplete="off" id="fb-cx-${k}" value="${fmtRS(cx[k])}" placeholder="0,00"></label>`).join('')}</div>
  <p class="fb-total"><span>Total do caixa</span><b id="fbTotal">${moeda(fbCaixa(fb) || 0)}</b></p>
  <h3 class="fb-h">Ocorreu tudo bem?</h3>
  <div class="notas tipos">${FB_BEM.map(([n, l]) => `<button type="button" class="nota ${fb.nota===n || (fb.nota===4 && n===5) || (fb.nota===1 && n===2) ?'on':''}" data-nota="${n}">${l}</button>`).join('')}</div>
  <label>Se teve problema, o que aconteceu?<textarea id="fb-deu_errado" rows="2" placeholder="Ex.: barbeiro atrasou 20 min; remarcamos 1 cliente">${esc(fb.deu_errado||'')}</textarea></label>
  <label>Reclamações ou elogios<textarea id="fb-clientes" rows="2" placeholder="Ex.: cliente elogiou o corte; reclamaram da espera">${esc(fb.clientes||'')}</textarea></label>
  <label>Pendências para amanhã<textarea id="fb-amanha" rows="2" placeholder="Aparece aqui e na Rotina no dia seguinte">${esc(D.amanha||'')}</textarea></label>
  <label>Observação geral<textarea id="fb-obs" rows="3" placeholder="Ex.: se algo estragou, se está faltando alguma coisa, qualquer recado">${esc(D.obs||'')}</textarea></label>
  ${antigo.map(([k, l]) => `<p style="margin:0;font-size:13px"><b>${l}:</b> ${esc(fb[k])}</p>`).join('')}
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">${pode ? 'Cancelar' : 'Fechar'}</button>${pode ? `<button type="button" class="btn t" id="fbOk">${fb.id ? 'Salvar' : 'Salvar feedback'}</button>` : ''}</div></div>`;
  if(!pode) $('#frm').querySelectorAll('input,textarea,select,.nota').forEach(x => x.disabled = true);
  $('#dlg').showModal();
  if(admin() && fb.id && !fb.lido_em){ sb.from('feedbacks').update({ lido_em: new Date().toISOString() }).eq('id', fb.id).select().then(x => { if(!x.error && x.data?.[0]) Object.assign(fb, x.data[0]); }); }
}
async function enviarFeedback(btn){
  const d = fbDia, antes = fbDe(d), nota = Number($('#frm .nota.on')?.dataset.nota || 0);
  const falta = (id, t) => { toast(t); const el = $(id); if(el) el.focus(); }, int = id => { const v = $('#fb-' + id).value; return v === '' ? null : Math.max(0, Math.round(Number(v))); };
  for(const [id, l] of [['novos_clientes','os novos clientes'],['planos','os novos assinantes'],['ncanc','os cancelamentos']]) if(int(id) === null) return falta('#fb-' + id, `Preencha ${l}. Se não teve, coloque 0.`);
  const cancs = fbLeCanc(), ic = cancs.findIndex(c => !c.nome || !c.motivo || (c.motivo === 'Outro' && !c.detalhe));
  if(int('ncanc') > 20) return falta('#fb-ncanc', 'Confira o número de cancelamentos (máximo 20).');
  if(ic >= 0){ const c = cancs[ic], q = !c.nome ? ['.fbc-nome', 'quem cancelou'] : !c.motivo ? ['.fbc-mot', 'o motivo'] : ['.fbc-det', 'o detalhe do motivo']; toast(`${ic + 1}º cancelamento: preencha ${q[1]}.`); $('#frm').querySelectorAll(q[0])[ic].focus(); return; }
  const caixa = {};
  for(const [k, l] of FB_CX){ const v = lerRS($('#fb-cx-' + k).value); if(Number.isNaN(v)) return falta('#fb-cx-' + k, `Confira o valor de ${l}. Ex.: 1.250,50`); if(v === null) return falta('#fb-cx-' + k, `Preencha ${l}. Se não teve, coloque 0.`); caixa[k] = v; }
  if(!nota) return falta('#frm .nota', 'Responda se ocorreu tudo bem.');
  if(nota < 5 && !$('#fb-deu_errado').value.trim()) return falta('#fb-deu_errado', 'Conte o que aconteceu.');
  const r0 = resumoDia(d), o = { dia: d, nota, tarefas_feitas: r0.feitas, tarefas_total: r0.total, planos: int('planos') };
  for(const k of ['deu_errado','clientes']) o[k] = $('#fb-'+k).value.trim().slice(0,2000);
  o.dados = { novos_clientes: int('novos_clientes'), cancelamentos: cancs, caixa, obs: $('#fb-obs').value.trim().slice(0,2000), amanha: $('#fb-amanha').value.trim().slice(0,2000) };
  if(!antes){ o.autor = eu.id; o.autor_nome = primeiro(eu.nome); o.enviado_em = new Date().toISOString(); }
  btn.disabled = true;
  const r = await sb.from('feedbacks').upsert(o, { onConflict: 'dia' }).select();
  if(r.error){ toast(/dados/.test(r.error.message) ? 'Falta rodar o schema-feedback-novo.sql no Supabase.' : 'Não consegui enviar: '+r.error.message); btn.disabled = false; return; }
  feedbacks = feedbacks.filter(x => x.dia !== d).concat(r.data).sort((a,b) => b.dia.localeCompare(a.dia));
  fbDia = null; toast('Feedback salvo'); render(); verFeedback(d, true);
}
// Texto do feedback: é o que aparece ao abrir um dia e o que vai pronto para o WhatsApp
function fbLinhas(f){
  const D = f.dados, l = [], sec = (t, x) => { if(x) l.push([t, String(x)]); };
  if(D){ sec('Novos clientes', String(D.novos_clientes ?? 0)); sec('Novos assinantes', String(f.planos ?? 0)); sec('Cancelamentos', String(fbCanc(f).length)); sec('Quem cancelou e motivo', fbCanc(f).map(c => `${c.nome}: ${fbMotivo(c)}`).join('\n'));
    if(D.caixa){ for(const [k, n] of FB_CX) sec(n, moeda(D.caixa[k])); sec('Total do caixa', moeda(fbCaixa(f))); } }
  else for(const [k, n] of FB_NUM) if(f[k] != null) sec(n, String(f[k]));
  sec('Ocorreu tudo bem?', fbSelo(f)); sec(D ? 'O que aconteceu' : 'O que deu errado', f.deu_errado);
  if(f.caixa) sec('Caixa', f.caixa + (f.caixa_dif ? ` (${f.caixa_dif})` : ''));
  sec('Reclamações ou elogios', f.clientes); sec('Pendências para amanhã', D?.amanha); sec('Observação geral', D?.obs);
  for(const [k, n] of [['deu_certo','O que deu certo'],['faltou','O que faltou'],['precisa_dono','O que precisa do Vinicius'],['ideia','Ideia do dia']]) sec(n, f[k]);
  return l;
}
const fbZap = f => `*FEEDBACK DO DIA · VM BARBEARIA*\n${diaLongo(f.dia)}${f.autor_nome ? '\n*Feito por:* ' + f.autor_nome : ''}\n\n` + fbLinhas(f).map(([t, x]) => x.includes('\n') || x.length > 40 ? `*${t.replace(/\?$/, '')}:*\n${x}` : `*${t.replace(/\?$/, '')}:* ${x}`).join('\n');
function verFeedback(d, novo){
  const f = fbDe(d); if(!f) return; atual = null; cliAtual = null; cliMsg = null;
  $('#frm').innerHTML = `<h2>Feedback ${novo ? '<span style="color:var(--teal)">salvo</span>' : '<span style="color:var(--teal)">do dia</span>'}</h2>
  <p style="margin:0;color:var(--mut);font-size:13px">${esc(diaLongo(d))}${f.autor_nome ? ' · feito por <b>' + esc(f.autor_nome) + '</b>' : ''}</p>
  ${novo ? '<p style="margin:0">Agora toque em <b>Enviar no WhatsApp</b> e escolha o contato. O texto já vai pronto.</p>' : ''}
  <dl class="fb-ver">${fbLinhas(f).map(([t, x]) => `<div${x.includes('\n') || x.length > 40 ? ' class="lg"' : ''}><dt>${esc(t)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>
  <div class="acts"><div>${d === hoje() || admin() ? `<button type="button" class="btn g" data-fbedita="${esc(d)}">Editar</button>` : ''}<button type="button" class="btn g" data-pdfdia="${esc(d)}" data-pdfpessoa="${esc(f.autor || '')}">PDF</button></div><div><button type="button" class="btn g" id="cancel">Fechar</button><a class="btn t" id="fbZap" href="${esc('https://wa.me/?text=' + encodeURIComponent(fbZap(f)))}" target="_blank" rel="noopener">Enviar no WhatsApp</a></div></div>`;
  if(!$('#dlg').open) $('#dlg').showModal(); $('#dlg').scrollTop = 0;
  if(admin() && !f.lido_em){ sb.from('feedbacks').update({ lido_em: new Date().toISOString() }).eq('id', f.id).select().then(x => { if(!x.error && x.data?.[0]){ Object.assign(f, x.data[0]); render(); } }); }
}
async function irDiaFeedback(d){
  if(!d) return;
  if(!fbDe(d)){ const r = await sb.from('feedbacks').select('*').eq('dia', d); if(r.error){ toast('Não consegui buscar: ' + r.error.message); return; } if(!r.data.length){ toast(`Não tem feedback em ${fmtData(d)}.`); return; } feedbacks = feedbacks.concat(r.data).sort((a, b) => b.dia.localeCompare(a.dia)); }
  verFeedback(d);
}
document.addEventListener('change', e => { if(e.target.id === 'fbIr') irDiaFeedback(e.target.value); });
function viewFeedback(){
  const cab = `<div class="hd"><h1>Feed<em>back</em></h1></div>${brush}`; if(!rotinaOk) return cab + semTabelaRotina();
  const h = hoje(), f = fbDe(h), am = fbAmanha(h);
  return cab + `<div class="fbcard ${f ? 'ok' : ''}"><div><b>${f ? 'Feedback de hoje salvo' : 'Feedback de hoje'}</b><span>${f ? `por ${esc(f.autor_nome)} às ${esc(new Date(f.enviado_em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))} · ${esc(fbSelo(f))}` : esc(diaLongo(h)) + ' · preencha ao fechar o dia e envie no WhatsApp.'}</span></div>${f ? `<button class="btn y" type="button" data-fbver="${esc(h)}">Ver e enviar no WhatsApp</button>` : `<button class="btn y" type="button" data-fbnovo="${esc(h)}">+ Novo feedback</button>`}</div>
  ${am ? `<div class="fbcard ok"><div><b>Pendências do dia anterior</b><span>${esc(am.dados.amanha)}</span></div></div>` : ''}` + viewFeedbacks();
}
function resumoFbMes(){
  const l = feedbacks.filter(f => f.dados && f.dia.slice(0, 7) === hoje().slice(0, 7)); if(!l.length) return '';
  const t = g => l.reduce((s, f) => s + Number(g(f) || 0), 0), mot = {}; for(const f of l) for(const c of fbCanc(f)) mot[c.motivo] = (mot[c.motivo] || 0) + 1;
  return `<h2 class="s">Este mês, pelos feedbacks <small>${l.length} dia${l.length > 1 ? 's' : ''}</small></h2>
  <div class="flow"><div><strong>${t(f => f.dados.novos_clientes)}</strong><span>novos clientes</span></div><div><strong>${t(f => f.planos)}</strong><span>novos assinantes</span></div><div><strong>${t(f => fbCanc(f).length)}</strong><span>cancelamentos</span></div>${admin() ? `<div style="grid-column:1/-1"><strong>${moeda(t(fbCaixa))}</strong><span>caixa da recepção · ${FB_CX.map(([k, n]) => `${n} ${moeda(t(f => f.dados.caixa?.[k]))}`).join(' · ')}</span></div>` : ''}</div>
  ${Object.keys(mot).length ? `<div class="chart"><h3>Motivos dos cancelamentos</h3>${hbarras(Object.entries(mot).sort((a, b) => b[1] - a[1]).map(([rotulo, v]) => ({ rotulo, v, c: 'mid' })))}</div>` : ''}
  `;
}
function viewFeedbacks(){
  if(!feedbacks.length) return `<div class="empty">Nenhum feedback enviado ainda.</div>`;
  const ult = [...feedbacks].sort((a, b) => b.dia.localeCompare(a.dia));
  return `${resumoFbMes()}<h2 class="s">Feedbacks salvos</h2>
  <div class="f relf"><label>Ver um dia<input type="date" id="fbIr" max="${hoje()}"></label></div>
  <div class="list">${ult.map(f => `<button class="item" type="button" data-fbver="${esc(f.dia)}"><div class="row"><h3>${esc(diaLongo(f.dia))}</h3><span class="chip s-${f.nota>=4?'ok':f.nota>=3?'and':'novo'}">${esc(fbSelo(f))}</span></div>
    <div class="meta"><span>${f.autor_nome ? 'Feito por ' + esc(f.autor_nome) : ''}</span>${f.dados ? `<span>Novos clientes: ${f.dados.novos_clientes}</span><span>Novos assinantes: ${f.planos}</span><span>Cancelamentos: ${fbCanc(f).length}</span>${admin() ? `<span>caixa ${moeda(fbCaixa(f))}</span>` : ''}` : ''}${f.atendimentos!=null?`<span>${f.atendimentos} atendimentos</span>`:''}${f.faltas?`<span>${f.faltas} faltas</span>`:''}${f.planos && !f.dados?`<span>${f.planos} planos</span>`:''}${f.tarefas_total?`<span>tarefas ${f.tarefas_feitas}/${f.tarefas_total}</span>`:''}${f.caixa==='Não bateu'?'<span style="color:var(--yel)">caixa não bateu</span>':''}${admin() && !f.lido_em ? '<span style="color:var(--teal)">novo</span>' : ''}</div>
    ${fbCanc(f).length ? `<p class="dt"><b>Cancelaram:</b> ${esc(fbCanc(f).map(c => `${c.nome}: ${fbMotivo(c)}`).join('; '))}</p>` : ''}${f.dados && f.clientes ? `<p class="dt"><b>Reclamações ou elogios:</b> ${esc(f.clientes)}</p>` : ''}${f.dados?.amanha ? `<p class="dt"><b>Para amanhã:</b> ${esc(f.dados.amanha)}</p>` : ''}${f.dados?.obs ? `<p class="dt"><b>Observação geral:</b> ${esc(f.dados.obs)}</p>` : ''}${f.deu_errado ? `<p class="dt"><b>Deu errado:</b> ${esc(f.deu_errado)}</p>` : ''}${f.faltou ? `<p class="dt"><b>Faltou:</b> ${esc(f.faltou)}</p>` : ''}</button>`).join('')}</div>`;
}

/* ================= COMPRAR E CONSERTAR ================= */
let compras = [], compOk = true, compAtual = null, filtroComp = 'abertos', fotosUrl = {};
const TIPOS_C = ['Comprar','Consertar','Estragado'], URG = ['Urgente','Importante','Pode esperar'];
Object.assign(CLS, { Comprar:'off', Consertar:'off', Estragado:'off', Urgente:'urg', Importante:'novo', 'Pode esperar':'ok', Resolvido:'ok' });
async function carregarCompras(){
  const r = await sb.from('compras').select('*').order('criado_em', {ascending:false}).range(0, 999);
  if(r.error){ compOk = false; compras = []; return; }
  compOk = true; compras = r.data;
  const sem = compras.filter(c => c.foto && !fotosUrl[c.foto]).map(c => c.foto);
  if(sem.length){ try{ const s = await sb.storage.from('fotos').createSignedUrls(sem, 3600); for(const x of (s.data || [])) if(x.signedUrl) fotosUrl[x.path] = x.signedUrl; }catch(e){} }
}
const comprasAbertas = () => compras.filter(c => c.status !== 'Resolvido');
const podeResolver = () => admin();
function viewCompras(){
  const cab = `<div class="hd"><h1>Comprar e <em>consertar</em></h1></div>${brush}`;
  if(!compOk) return cab + `<div class="empty">Falta criar a lista no banco.<br>Rode o arquivo <b>schema-comprar-consertar.sql</b> no SQL Editor do Supabase.</div>`;
  const ab = comprasAbertas(), ord = c => URG.indexOf(c.urgencia);
  const l = filtroComp === 'abertos' ? [...ab].sort((a,b) => ord(a) - ord(b) || (b.criado_em||'').localeCompare(a.criado_em||'')) : compras.filter(c => c.status === 'Resolvido');
  return cab + `<p class="lead">Acabou alguma coisa, quebrou ou estragou? Anote aqui com uma foto. ${podeResolver() ? 'Quando resolver, toque em <b>Resolvido</b>.' : 'O Vinicius vê a lista e resolve.'}</p>
  <div class="flow"><div><strong>${ab.filter(c => c.tipo === 'Comprar').length}</strong><span>para comprar</span></div><div><strong>${ab.filter(c => c.tipo !== 'Comprar').length}</strong><span>para consertar ou trocar</span></div><div><strong>${ab.filter(c => c.urgencia === 'Urgente').length}</strong><span>urgentes</span></div></div>
  <div class="busca"><button class="btn y" type="button" id="compNovo">+ Anotar</button></div>
  <div class="filt"><button data-fcomp="abertos" aria-pressed="${filtroComp==='abertos'}">Em aberto (${ab.length})</button><button data-fcomp="resolvidos" aria-pressed="${filtroComp==='resolvidos'}">Resolvidos (${compras.length - ab.length})</button></div>
  <div class="list">${l.length ? l.slice(0,150).map(c => `<div class="cli comp">${c.foto && fotosUrl[c.foto] ? `<a class="foto" href="${esc(fotosUrl[c.foto])}" target="_blank" rel="noopener"><img src="${esc(fotosUrl[c.foto])}" alt="Foto" loading="lazy"></a>` : ''}
    <button class="cli-main" type="button" data-comp="${esc(c.id)}"><h3>${esc(c.descricao)}</h3>
    <div class="meta"><span>${esc(c.criado_nome || '')} · ${esc(new Date(c.criado_em).toLocaleDateString('pt-BR'))}</span>${c.status === 'Resolvido' && c.resolvido_em ? `<span>Resolvido em ${esc(new Date(c.resolvido_em).toLocaleDateString('pt-BR'))}</span>` : ''}</div>${c.obs_dono ? `<p class="dt"><b>Vinicius:</b> ${esc(c.obs_dono)}</p>` : ''}</button>
    <div class="cli-acts">${chip(c.tipo)}${c.status === 'Resolvido' ? chip('Resolvido') : chip(c.urgencia)}${podeResolver() && c.status !== 'Resolvido' ? `<button class="btn t" type="button" data-compok="${esc(c.id)}">Resolvido</button>` : ''}</div></div>`).join('')
    : `<div class="empty">${filtroComp === 'abertos' ? 'Nada pendente. Tudo certo por aqui.' : 'Nada resolvido ainda.'}</div>`}</div>`;
}
function abrirCompra(id){
  const c = id ? compras.find(x => x.id === id) : { tipo:'Comprar', descricao:'', urgencia:'Importante', obs_dono:'' };
  if(!c) return; atual = null; cliAtual = null; cliMsg = null; compAtual = { ...c };
  const meu = !id || c.criado_por === eu.id || admin();
  $('#frm').innerHTML = `<h2>${id ? 'Anotação' : 'Anotar para o <span style="color:var(--teal)">Vinicius</span>'}</h2>
  ${id ? `<p style="margin:0;color:var(--mut);font-size:13px">Anotado por ${esc(c.criado_nome)} em ${esc(new Date(c.criado_em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))}</p>` : ''}
  <label>O que é?</label><div class="tipos">${TIPOS_C.map(t => `<button type="button" class="nota tp ${t===c.tipo?'on':''}" data-tipoc="${t}">${t}</button>`).join('')}</div>
  <label>Descrição<textarea id="k-desc" rows="3" maxlength="500" placeholder="Ex.: secador da bancada 2 parou de esquentar">${esc(c.descricao)}</textarea></label>
  <label>Urgência</label><div class="tipos urg">${URG.map(u => `<button type="button" class="nota ug u-${CLS[u]} ${u===c.urgencia?'on':''}" data-urgc="${u}">${u}</button>`).join('')}</div>
  ${c.foto && fotosUrl[c.foto] ? `<img class="foto-g" src="${esc(fotosUrl[c.foto])}" alt="Foto">` : ''}
  <label>${c.foto ? 'Trocar a foto' : 'Foto (opcional)'}<input id="k-foto" type="file" accept="image/*"></label>
  ${admin() ? `<label>Resposta do Vinicius (opcional)<input id="k-obs" maxlength="300" value="${esc(c.obs_dono || '')}" placeholder="Ex.: já pedi, chega sexta"></label>` : ''}
  <div class="acts"><div>${id && admin() ? '<button type="button" class="btn d" id="compDel">Apagar</button>' : ''}</div><div><button type="button" class="btn g" id="cancel">Cancelar</button>${meu ? `<button type="button" class="btn t" id="compOk">${id ? 'Salvar' : 'Anotar'}</button>` : ''}</div></div>`;
  if(!meu) $('#frm').querySelectorAll('input,textarea,select,.tp,.ug').forEach(x => x.disabled = true);
  $('#dlg').showModal(); if(!id) setTimeout(() => $('#k-desc').focus(), 50);
}
async function reduzFoto(f){
  const img = await createImageBitmap(f).catch(() => null); if(!img) return f;
  const k = Math.min(1, 1280 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
  cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
  return await new Promise(ok => cv.toBlob(b => ok(b || f), 'image/jpeg', 0.8));
}
async function salvarCompra(btn){
  const desc = $('#k-desc').value.trim().slice(0,500); if(!desc){ $('#k-desc').focus(); return; }
  const o = { tipo: $('#frm .tp.on')?.dataset.tipoc || 'Comprar', descricao: desc, urgencia: $('#frm .ug.on')?.dataset.urgc || 'Importante' };
  if($('#k-obs')) o.obs_dono = $('#k-obs').value.trim().slice(0,300);
  btn.disabled = true; btn.textContent = 'Salvando…';
  const f = $('#k-foto').files[0];
  if(f){
    const blob = await reduzFoto(f), path = 'compras/' + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)) + '.jpg';
    const up = await sb.storage.from('fotos').upload(path, blob, { contentType: 'image/jpeg' });
    if(up.error) toast('A foto não subiu (' + up.error.message + '). Salvando sem foto.'); else o.foto = path;
  }
  if(!compAtual.id){ o.criado_por = eu.id; o.criado_nome = primeiro(eu.nome); }
  const r = compAtual.id ? await sb.from('compras').update(o).eq('id', compAtual.id).select() : await sb.from('compras').insert(o).select();
  if(r.error || !r.data?.length){ toast('Não consegui salvar: '+(r.error?.message || 'sem permissão')); btn.disabled = false; btn.textContent = 'Tentar de novo'; return; }
  compras = compras.filter(x => x.id !== r.data[0].id); compras.unshift(r.data[0]);
  if(o.foto){ try{ const s = await sb.storage.from('fotos').createSignedUrl(o.foto, 3600); if(s.data?.signedUrl) fotosUrl[o.foto] = s.data.signedUrl; }catch(e){} }
  const eraNovo = !compAtual.id; $('#dlg').close(); compAtual = null; toast(eraNovo ? 'Anotado' : 'Salvo'); render();
}
async function resolverCompra(id){
  const r = await sb.from('compras').update({ status: 'Resolvido', resolvido_em: new Date().toISOString() }).eq('id', id).select();
  if(r.error || !r.data?.length){ toast('Não consegui marcar: '+(r.error?.message || 'sem permissão')); return; }
  Object.assign(compras.find(x => x.id === id) || {}, r.data[0]); toast('Marcado como resolvido'); render();
}

/* ================= INDICAÇÕES VM CLUB ================= */
let indic = [], indOk = true, indAtual = null, filtroInd = 'contatar', cfg = {}, hist = [];
const COTA = { Prime: 1, Black: 2 };
const ST_IND = ['Veio','Contatado','Fechou plano','Não quis'];
Object.assign(CLS, { Veio:'novo', 'Fechou plano':'ok', 'Não quis':'off' });
const anoMes = () => hoje().slice(0,7);
// ---- Importar a planilha de indicações que ele já usava (08/12): colunas NOME DO CLIENTE (quem indicou), CLIENTE INDICADO, TELEFONE, DATA VISITA, FECHOU PLANO? ----
// convidado_tel é único no banco: irmãos com o mesmo telefone do pai ficam 'dup:<tel>:<n>', sem telefone 'sem:<n>'; telInd() devolve o número de verdade.
const telInd = t => { t = String(t || ''); return t.startsWith('dup:') ? t.split(':')[1] || '' : t.startsWith('sem:') ? '' : t; };
let impInd = null;
function abrirImpInd(){
  $('#frm').innerHTML = `<h2>Importar planilha de indicações</h2>
    <p class="pf-sub">No Google Planilhas: Arquivo > Fazer download > Microsoft Excel (.xlsx). Depois escolha o arquivo aqui. Colunas lidas: nome do cliente (quem indicou), cliente indicado, telefone, data da visita e fechou plano. O que já estiver no app não duplica.</p>
    <label>Arquivo (.xlsx ou .csv)<input type="file" id="indArq" accept=".xlsx,.xls,.csv"></label><div id="indPrev"></div>
    <div class="acts"><button type="button" class="btn g" id="pfPdfX">Cancelar</button><button type="button" class="btn pr" id="indImpOk" disabled>Importar</button></div>`;
  $('#indArq').onchange = e => { const f = e.target.files[0]; if(f) lerImpInd(f).catch(x => toast('Erro: ' + (x.message || x))); };
  $('#dlg').showModal();
}
async function lerImpInd(f){
  await carregaSheetJS(); const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', raw: false });
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: false });
  const hi = rows.findIndex(r => r.some(c => /indicad/i.test(String(c)))); if(hi < 0) throw new Error('Não achei a coluna "Cliente indicado".');
  const H = rows[hi].map(c => normCab(c)), col = f => H.findIndex(f);
  const cA = col(h => /nome do cliente|quem indic|assinante/.test(h)), cI = col(h => /indicad/.test(h)), cT = col(h => /telefone|numero|celular|whats/.test(h)), cD = col(h => /data|dia|visita/.test(h)), cF = col(h => /fechou|plano/.test(h));
  const h = hoje(), usados = new Set(indic.map(i => i.convidado_tel)), out = []; let ja = 0, n = 0;
  for(const r of rows.slice(hi + 1)){
    const conv = String(r[cI] || '').replace(/\s+/g, ' ').trim(); if(!conv) continue;
    const ass = String(cA >= 0 ? r[cA] : '').replace(/\s+/g, ' ').trim(), telTxt = String(cT >= 0 ? r[cT] : '').trim(), dTxt = String(cD >= 0 ? r[cD] : '').trim(), fx = normCab(cF >= 0 ? r[cF] : '');
    const md = dTxt.match(/(\d{1,2})\D(\d{1,2})(?:\D(\d{2,4}))?/); let dia = h;
    if(md){ let a = md[3] ? +md[3] : +h.slice(0, 4); if(a < 100) a += 2000; dia = `${a}-${String(md[2]).padStart(2, '0')}-${String(md[1]).padStart(2, '0')}`; if(!md[3] && dia > h) dia = `${a - 1}${dia.slice(4)}`; }
    const k = nomeN(conv); if(indic.some(i => nomeN(i.convidado_nome || '') === k && (i.dia === dia || telInd(i.convidado_tel) === normTel(telTxt)))){ ja++; continue; }
    const dig = telTxt.replace(/\D/g, ''), tReal = dig.length >= 10 ? normTel(telTxt) : '';
    let tel = tReal || `sem:${Date.now()}${n++}`; if(tReal && usados.has(tReal)) tel = `dup:${tReal}:${Date.now()}${n++}`; usados.add(tel);
    const a = assin.find(x => nomeN(x.nome || '') === nomeN(ass)) || assin.find(x => { const p = nomeN(x.nome || ''), q = nomeN(ass); return q.split(' ').length >= 2 && (p.startsWith(q + ' ') || q.startsWith(p + ' ')); });
    const fechou = /fechou/.test(fx) && !/^n\b|^n\/|nao/.test(fx), naoF = /^n\b|^n\/|nao/.test(fx);
    out.push({ assinante_nome: ass || '(sem nome)', assinante_tel: a ? a.telefone || '' : '', assinante_plano: a ? a.plano || '' : '', convidado_nome: conv.slice(0, 120), convidado_tel: tel, dia, servico: '',
      status: fechou ? 'Fechou plano' : naoF ? 'Não quis' : 'Veio', obs: (!tReal && telTxt ? 'Telefone na planilha: ' + telTxt + '. ' : '') + 'Importado da planilha de indicações.', liberado_por_dono: true, ...(fechou ? { fechou_em: dia + 'T12:00:00' } : {}) });
  }
  impInd = out;
  const c = s => out.filter(x => x.status === s).length;
  $('#indPrev').innerHTML = `<div class="kpis kpis-dlg"><div class="kpi"><strong>${out.length}</strong><span>novos</span><small>${ja} já estavam no app</small></div><div class="kpi"><strong>${c('Fechou plano')}</strong><span>fecharam plano</span></div><div class="kpi"><strong>${c('Não quis') + c('Veio')}</strong><span>não fecharam</span><small>${c('Veio')} sem resposta na planilha</small></div></div>
    ${out.filter(x => !x.assinante_plano).length ? `<p class="count">${out.filter(x => !x.assinante_plano).length} de quem indicou não está na lista de assinantes ativos hoje (fica sem plano).</p>` : ''}`;
  $('#indImpOk').disabled = !out.length;
}
async function salvaImpInd(btn){
  if(!impInd || !impInd.length) return; btn.disabled = true; btn.textContent = 'Importando…';
  const r = await sb.from('indicacoes').insert(impInd).select();
  if(r.error){ btn.disabled = false; btn.textContent = 'Importar'; return toast('Erro: ' + r.error.message); }
  indic = [...(r.data || []), ...indic].sort((a, b) => b.dia.localeCompare(a.dia)); toast(`${impInd.length} indicações importadas.`); impInd = null; filtroInd = 'todos'; $('#dlg').close(); render();
}
document.addEventListener('click', e => { const t = e.target.closest('#indImp,#indImpOk'); if(!t) return; if(t.id === 'indImp') abrirImpInd(); else salvaImpInd(t); });
async function carregarIndic(){
  if(!gestao()) return;
  const [a, b, c] = await Promise.all([sb.from('indicacoes').select('*').order('dia', {ascending:false}).range(0, 1999), sb.from('config').select('*'), sb.from('club_historico').select('*').order('criado_em')]);
  if(a.error){ indOk = false; indic = []; } else { indOk = true; indic = a.data; }
  cfg = {}; if(!b.error) for(const r of b.data) cfg[r.chave] = linkNovo(r.valor);
  hist = c.error ? [] : c.data;
}
const usadasNoMes = tel => indic.filter(i => i.assinante_tel === tel && i.dia.slice(0,7) === anoMes()).length;
const indicaveis = () => assin.filter(a => COTA[familia(a.plano)] && a.telefone);
function ranking(){
  const m = new Map();
  for(const i of indic){ const k = i.assinante_tel || i.assinante_nome; const r = m.get(k) || { nome: i.assinante_nome, plano: i.assinante_plano, total: 0, fechou: 0 }; r.total++; if(i.status === 'Fechou plano') r.fechou++; m.set(k, r); }
  return [...m.values()].sort((a,b) => b.fechou - a.fechou || b.total - a.total);
}
// Indicados que não viraram assinantes (pedido 08/12): para disparar mensagem. Voltas = visitas finalizadas na agenda depois do dia em que veio.
function indNaoAssin(){
  const assN = new Set(assin.map(a => nomeN(a.nome || ''))), assT = new Set(assin.map(a => String(a.telefone || '').replace(/\D/g, '').slice(-9)).filter(x => x.length >= 8));
  const vis = {}; for(const a of agsFin()){ const k = nomeN(a.cli); if(k) (vis[k] = vis[k] || new Set()).add(a.dia); }
  const casa = (k, ks) => ks.filter(a => a === k || (k.split(' ').length >= 2 && a.split(' ').length >= 2 && (a.startsWith(k + ' ') || k.startsWith(a + ' '))));
  const ks = Object.keys(vis);
  return indic.map(i => {
    const k = nomeN(i.convidado_nome || ''), tel = String(telInd(i.convidado_tel)).replace(/\D/g, '').slice(-9);
    const fech = i.status === 'Fechou plano' || (k && assN.has(k)) || (tel.length >= 8 && assT.has(tel));
    const ds = new Set(); if(k) for(const a of casa(k, ks)) for(const d of vis[a]) if(d > i.dia) ds.add(d);
    const c = clientes.find(c => nomeN(c.nome || '') === k) || {};
    return { i, fech, plano: i.plano_fechado || '', nome: i.convidado_nome, tel: telInd(i.convidado_tel) || c.telefone || '', voltou: ds.size };
  }).filter(Boolean).sort((a, b) => b.i.dia.localeCompare(a.i.dia));
}
async function indXls(){
  if(!cbCarr){ cbCarr = true; await carregarCB(); }
  const T = indNaoAssin(); if(!T.length) return toast('Nenhum indicado registrado.'); await carregaSheetJS(); const wb = XLSX.utils.book_new();
  const lin = x => ({ Nome: x.nome, 'Número': numWa(x.tel), 'Indicado por': x.i.assinante_nome || '', 'Plano de quem indicou': familia(x.i.assinante_plano || ''), 'Veio em': fmtData(x.i.dia), 'Voltou (vezes)': x.voltou, 'Situação': x.fech ? 'Fechou plano' + (x.plano ? ' ' + x.plano : '') : x.i.status || '' });
  for(const [nm, l] of [['Não viraram assinantes', T.filter(x => !x.fech)], ['Fecharam plano', T.filter(x => x.fech)]]){ const ws = XLSX.utils.json_to_sheet(l.length ? l.map(lin) : [{ Nome: 'Ninguém aqui ainda' }]); ws['!cols'] = [{ wch: 30 }, { wch: 16 }, { wch: 28 }, { wch: 20 }, { wch: 11 }, { wch: 14 }, { wch: 20 }]; XLSX.utils.book_append_sheet(wb, ws, nm); }
  XLSX.writeFile(wb, 'INDICADOS VM CLUB.xlsx');
}
async function indPdf(){
  if(!cbCarr){ cbCarr = true; await carregarCB(); }
  const T = indNaoAssin(); if(!T.length) return toast('Nenhum indicado registrado.');
  toast('Gerando o PDF…'); const A = await pdfAssets(), { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 14; let y = 0, pg = 0;
  const rod = () => { doc.setFont('X', 'normal'); doc.setFontSize(8); doc.setTextColor(115, 115, 115); doc.text('VM BARBEARIA · CNPJ 46.867.713/0001-58 · uso interno', M, 290); doc.text(`página ${pg}`, W - M, 290, { align: 'right' }); };
  const cols = [['Indicado', M], ['Número', 70], ['Indicado por', 104], ['Veio em', 152], ['Voltou / plano', 172]];
  const head = () => { doc.setFillColor(10, 10, 10); doc.rect(M, y - 4.6, W - 2 * M, 7, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(255, 255, 255); for(const [t, x] of cols) doc.text(t, x + 2, y); y += 7; };
  const pagina = () => { if(pg) { rod(); doc.addPage(); } pg++; doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST'); y = 18; if(pg > 1) head(); };
  pagina(); doc.addImage(A.logoP, 'PNG', M, 10, 32, 32 * 258 / 533, 'logoVMp', 'FAST'); y = 34;
  const nF = T.filter(x => x.fech).length;
  doc.setFont('X', 'bold'); doc.setFontSize(20); doc.setTextColor(10, 10, 10); doc.text('Indicados do VM Club', M, y); y += 6;
  doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(115, 115, 115); doc.text(`${T.length} convidados trazidos por assinantes · ${nF} fecharam plano (${Math.round(nF / T.length * 100)}%) · gerado em ${fmtData(hoje())}`, M, y); y += 10;
  for(const [tit, l, cor] of [['NÃO VIRARAM ASSINANTES', T.filter(x => !x.fech), [229, 72, 77]], ['FECHARAM PLANO', T.filter(x => x.fech), [17, 167, 101]]]){
  if(y > 262) pagina(); doc.setFont('X', 'bold'); doc.setFontSize(10); doc.setTextColor(...cor); doc.text(`${tit} · ${l.length}`, M, y); y += 7;
  if(!l.length){ doc.setFont('X', 'normal'); doc.setFontSize(9); doc.setTextColor(115, 115, 115); doc.text('Ninguém aqui ainda.', M, y); y += 10; continue; }
  head();
  l.forEach((x, i) => { if(y > 280) pagina(); if(i % 2){ doc.setFillColor(244, 244, 245); doc.rect(M, y - 4.4, W - 2 * M, 6.6, 'F'); }
    doc.setFont('X', 'normal'); doc.setFontSize(8.6); doc.setTextColor(30, 30, 30); doc.text(doc.splitTextToSize(x.nome || '', 54)[0], M + 2, y); doc.text(x.tel ? fmtTel(x.tel) : '–', 72, y);
    doc.text(doc.splitTextToSize(x.i.assinante_nome || '–', 46)[0], 106, y); doc.text(fmtData(x.i.dia), 154, y); doc.setFont('X', 'bold'); doc.text(x.fech ? (x.plano ? 'fechou ' + x.plano : 'fechou') : x.voltou ? x.voltou + (x.voltou > 1 ? ' vezes' : ' vez') : 'não voltou', 174, y); y += 6.6; });
  y += 8; }
  rod(); baixarBlob(doc.output('blob'), 'indicados vm club.pdf');
}
document.addEventListener('click', e => { const t = e.target.closest('#indXls,#indPdf'); if(!t) return; (t.id === 'indXls' ? indXls() : indPdf()).catch(x => toast('Erro: ' + x.message)); });
function viewIndic(){
  const cab = `<div class="hd"><h1>Indicações <em>VM Club</em></h1></div>${brush}`;
  if(!indOk) return cab + `<div class="empty">Falta criar a tabela de indicações no banco.<br>Rode o arquivo <b>schema-indicacoes-painel.sql</b> no SQL Editor do Supabase.</div>`;
  const doMes = indic.filter(i => i.dia.slice(0,7) === anoMes()), fech = indic.filter(i => i.status === 'Fechou plano');
  const aContatar = indic.filter(i => i.status === 'Veio'), cont = indic.filter(i => i.status === 'Contatado');
  const conv = indic.length ? Math.round(fech.length / indic.length * 100) : 0, rk = ranking().slice(0, 10);
  let l = filtroInd === 'contatar' ? aContatar : filtroInd === 'contatados' ? cont : filtroInd === 'fechou' ? fech : filtroInd === 'naoquis' ? indic.filter(i => i.status === 'Não quis') : indic;
  return cab + `<p class="lead">Prime traz <b>1 convidado por mês</b> e Black traz <b>2</b>. O convidado não pode ser cliente da casa nem ter vindo antes. Depois do serviço, a recepção chama para fechar o plano.</p>
  <div class="flow"><div><strong>${doMes.length}</strong><span>convidados este mês</span></div><div><strong>${aContatar.length}</strong><span>esperando contato</span></div><div><strong>${fech.length}</strong><span>fecharam plano (${conv}%)</span></div></div>
  <div class="regras"><div><b>Recompensa de quem indica</b><span>${esc(cfg.indic_recompensa || 'Ainda não definida')}</span></div><div><b>Oferta para o convidado fechar</b><span>${esc(cfg.indic_oferta || 'Ainda não definida')}</span></div>${admin() ? '<button class="btn g" type="button" id="indCfg">Definir</button>' : ''}</div>
  <div class="busca"><button class="btn y" type="button" id="indNovo">+ Registrar convidado</button>${admin() ? '<button class="btn g" type="button" id="indImp">Importar planilha</button>' : ''}<button class="btn g" type="button" id="indXls">Planilha de indicados</button><button class="btn g" type="button" id="indPdf">PDF de indicados</button></div>
  <div class="filt"><button data-find="contatar" aria-pressed="${filtroInd==='contatar'}">A contatar (${aContatar.length})</button><button data-find="contatados" aria-pressed="${filtroInd==='contatados'}">Contatados (${cont.length})</button><button data-find="fechou" aria-pressed="${filtroInd==='fechou'}">Fecharam (${fech.length})</button><button data-find="naoquis" aria-pressed="${filtroInd==='naoquis'}">Não quiseram</button><button data-find="todos" aria-pressed="${filtroInd==='todos'}">Todos (${indic.length})</button></div>
  <div class="list">${l.length ? l.slice(0,150).map(i => { const d = diasEntre(i.dia, hoje());
    return `<div class="cli"><button class="cli-main" type="button" data-ind="${esc(i.id)}"><h3>${esc(i.convidado_nome)}</h3>
    <div class="meta"><span>Trazido por ${esc(i.assinante_nome)} (${esc(familia(i.assinante_plano))})</span><span>Veio ${d === 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`}</span>${telInd(i.convidado_tel) ? `<span class="tel">${esc(fmtTel(telInd(i.convidado_tel)))}</span>` : ''}${i.status==='Fechou plano' && i.plano_fechado ? `<span>Fechou ${esc(i.plano_fechado)}</span>` : ''}${i.status==='Fechou plano' && !i.recompensa_paga ? '<span style="color:var(--yel)">recompensa pendente</span>' : ''}</div>${i.obs ? `<p class="dt">${esc(i.obs)}</p>` : ''}</button>
    <div class="cli-acts">${chip(i.status)}${i.status !== 'Fechou plano' && i.status !== 'Não quis' ? `<button class="btn wa" type="button" data-msgind="${esc(i.id)}">WhatsApp</button>` : ''}</div></div>`; }).join('') : `<div class="empty">${filtroInd==='contatar' ? 'Ninguém esperando contato.' : 'Nenhum convidado aqui.'}</div>`}</div>
  <h2 class="s">Ranking de quem mais indica</h2>
  ${rk.length ? `<div class="rank">${rk.map((r,k) => `<div class="rk"><span class="pos">${k+1}º</span><span class="nm">${esc(r.nome)}<small>${esc(familia(r.plano))}</small></span><span class="v"><b>${r.fechou}</b> fecharam · ${r.total} trouxe${r.total>1?'ram':''}</span></div>`).join('')}</div>` : '<div class="empty">O ranking aparece quando os primeiros convidados forem registrados.</div>'}`;
}
function abrirIndNovo(){
  atual = null; cliAtual = null; cliMsg = null; indAtual = { novo: true };
  const l = indicaveis().sort((a,b) => a.nome.localeCompare(b.nome));
  if(!l.length){ toast(assin.length ? 'Nenhum assinante Prime ou Black com telefone.' : 'Importe os contratos do VM Club primeiro.'); return; }
  $('#frm').innerHTML = `<h2>Registrar <span style="color:var(--teal)">convidado</span></h2>
  <label>Assinante que trouxe<select id="i-ass"><option value="">Escolha…</option>${l.map(a => { const f = familia(a.plano), u = usadasNoMes(a.telefone); return `<option value="${esc(a.id)}">${esc(a.nome)} · ${f} · ${u}/${COTA[f]} no mês${/atras/i.test(a.status) ? ' · ATRASADO' : ''}</option>`; }).join('')}</select></label>
  <div class="two"><label>Nome do convidado<input id="i-nome" maxlength="120"></label><label>WhatsApp do convidado<input id="i-tel" inputmode="tel" placeholder="(16) 99999-9999"></label>
  <label>Dia que veio<input id="i-dia" type="date" value="${hoje()}" max="${hoje()}"></label><label>Serviço feito<input id="i-serv" maxlength="80" placeholder="Ex.: corte"></label></div>
  <div id="i-aviso" class="aviso" hidden></div>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="indOk">Registrar</button></div></div>`;
  $('#dlg').showModal();
}
function checaIndic(a, tel, dia){
  const prob = [];
  if(!a) return ['Escolha o assinante.'];
  if(!tel) prob.push('Informe um WhatsApp válido do convidado.');
  const f = familia(a.plano), mes = dia.slice(0,7), usadas = indic.filter(i => i.assinante_tel === a.telefone && i.dia.slice(0,7) === mes).length;
  if(usadas >= COTA[f]) prob.push(`${primeiro(a.nome)} já usou ${usadas} de ${COTA[f]} convidado${COTA[f]>1?'s':''} neste mês (${f}).`);
  if(/atras/i.test(a.status)) prob.push(`${primeiro(a.nome)} está inadimplente (mensalidade em aberto).`);
  if(tel){
    const ja = indic.find(i => i.convidado_tel === tel); if(ja) prob.push(`Esse convidado já veio antes, trazido por ${ja.assinante_nome} em ${fmtData(ja.dia)}.`);
    const cli = clientes.find(c => c.telefone === tel); if(cli) prob.push(`Esse telefone já é cliente da barbearia (${cli.nome}).`);
    const as = assin.find(x => x.telefone === tel); if(as) prob.push(`Esse telefone já é assinante (${as.nome}).`);
    if(tel === a.telefone) prob.push('O convidado não pode ser o próprio assinante.');
  }
  return prob;
}
async function salvarIndNovo(btn){
  const a = assin.find(x => x.id === $('#i-ass').value), tel = normTel($('#i-tel').value), nome = $('#i-nome').value.trim().replace(/\s+/g,' ').slice(0,120), dia = $('#i-dia').value || hoje();
  if(!nome){ $('#i-nome').focus(); return; }
  const prob = checaIndic(a, tel, dia), av = $('#i-aviso');
  const duro = !a || !tel || indic.some(i => i.convidado_tel === tel);
  if(prob.length && !btn.dataset.forca){
    av.hidden = false; av.innerHTML = `<b>Não pode pela regra:</b><ul>${prob.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${!duro && admin() ? 'Como dono, você pode liberar mesmo assim.' : ''}`;
    if(!duro && admin()){ btn.dataset.forca = 1; btn.textContent = 'Liberar mesmo assim'; }
    return;
  }
  btn.disabled = true;
  const o = { assinante_nome: a.nome, assinante_tel: a.telefone, assinante_plano: a.plano, convidado_nome: nome, convidado_tel: tel, dia, servico: $('#i-serv').value.trim().slice(0,80), status: 'Veio', liberado_por_dono: !!btn.dataset.forca };
  const r = await sb.from('indicacoes').insert(o).select();
  if(r.error || !r.data?.length){ toast('Não consegui registrar: '+(r.error?.message || '')); btn.disabled = false; return; }
  indic.unshift(r.data[0]); $('#dlg').close(); indAtual = null; filtroInd = 'contatar'; toast('Convidado registrado'); render();
}
function abrirInd(id){
  const i = indic.find(x => x.id === id); if(!i) return; indAtual = { ...i }; atual = null; cliAtual = null; cliMsg = null;
  $('#frm').innerHTML = `<h2>${esc(i.convidado_nome)}</h2>
  <p style="margin:0;color:var(--mut);font-size:13px">Trazido por ${esc(i.assinante_nome)} (${esc(i.assinante_plano)}) · veio em ${esc(fmtData(i.dia))}${i.servico ? ' · '+esc(i.servico) : ''}${telInd(i.convidado_tel) ? ' · '+esc(fmtTel(telInd(i.convidado_tel))) : ''}${i.liberado_por_dono ? ' · liberado pelo dono' : ''}</p>
  <div class="two"><label>Situação<select id="i-st">${ST_IND.map(x => `<option ${x===i.status?'selected':''}>${x}</option>`).join('')}</select></label>
  <label>Plano que fechou<select id="i-pl"><option value="">-</option>${['Start','Prime','Black'].map(x => `<option ${x===i.plano_fechado?'selected':''}>${x}</option>`).join('')}</select></label></div>
  <label class="chk"><input type="checkbox" id="i-rec" ${i.recompensa_paga ? 'checked' : ''}> Recompensa entregue para ${esc(primeiro(i.assinante_nome))}</label>
  <label>Anotações<textarea id="i-obs" rows="3" placeholder="Ex.: gostou do corte, pediu para chamar no dia 10">${esc(i.obs)}</textarea></label>
  <div class="acts"><div>${admin() ? '<button type="button" class="btn d" id="indDel">Apagar</button>' : ''}</div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="indSalva">Salvar</button></div></div>`;
  $('#dlg').showModal();
}
async function gravaInd(id, up){
  const r = await sb.from('indicacoes').update(up).eq('id', id).select();
  if(r.error || !r.data?.length){ toast('Não consegui salvar: '+(r.error?.message || 'sem permissão')); return false; }
  Object.assign(indic.find(x => x.id === id) || {}, r.data[0]); return true;
}
async function salvarInd(btn){
  const i = indAtual, up = { status: $('#i-st').value, plano_fechado: $('#i-pl').value, recompensa_paga: $('#i-rec').checked, obs: $('#i-obs').value.trim().slice(0,2000) };
  if(up.status === 'Fechou plano' && !i.fechou_em) up.fechou_em = new Date().toISOString();
  btn.disabled = true;
  if(await gravaInd(i.id, up)){ $('#dlg').close(); indAtual = null; toast('Salvo'); render(); } else btn.disabled = false;
}
const MODELOS_IND = [
  {id:'obrigado', nome:'Agradecer no dia', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Obrigado por vir hoje a convite do {assinante}. Esperamos que tenha curtido! Qualquer coisa, é só chamar aqui.'},
  {id:'oferta', nome:'Oferta do VM Club (3 dias depois)', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Que tal ter o mesmo atendimento todo mês? Com o VM Club você corta quando quiser e tem horário garantido.{oferta} Quer que eu te mande os planos?'},
  {id:'lembrete', nome:'Lembrete (15 dias depois)', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Já está na hora do próximo corte? Se quiser, já deixo seu horário marcado e te explico como funciona o VM Club.'}
];
function abrirMsgInd(id){
  const i = indic.find(x => x.id === id); if(!i) return; atual = null; cliAtual = null; cliMsg = null; indAtual = i;
  const d = diasEntre(i.dia, hoje()), sug = d >= 12 ? 'lembrete' : d >= 2 ? 'oferta' : 'obrigado';
  const lista = [...MODELOS_IND].sort((x,y) => (y.id===sug) - (x.id===sug));
  const c = { nome: i.convidado_nome, telefone: telInd(i.convidado_tel) };
  const fill = t => preenche(t.replace(/\{assinante\}/gi, primeiro(i.assinante_nome)).replace(/\{oferta\}/gi, cfg.indic_oferta ? ' Para quem veio como convidado: ' + cfg.indic_oferta + '.' : ''), c);
  $('#frm').innerHTML = `<h2>Mensagem para <span style="color:var(--teal)">${esc(primeiro(i.convidado_nome))}</span></h2>
  <p style="margin:0;color:var(--mut);font-size:13px">Veio há ${d} dia${d===1?'':'s'}, a convite de ${esc(i.assinante_nome)}.</p>
  ${ultimoContatoTxt(telInd(i.convidado_tel))}<div class="msgs">${lista.map(m => `<a class="msg" href="${esc(waTxt(c, fill(m.txt)))}" target="_blank" rel="noopener" data-fecha="1" data-indcont="${esc(i.id)}" ${lg('Convidado', m.nome, i.convidado_nome, i.convidado_tel)}><b>${esc(m.nome)}</b><span>${esc(fill(m.txt))}</span></a>`).join('')}</div>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Fechar</button></div></div>`;
  $('#dlg').showModal();
}
function abrirIndCfg(){
  atual = null; cliAtual = null; cliMsg = null; indAtual = null;
  $('#frm').innerHTML = `<h2>Regras das <span style="color:var(--teal)">indicações</span></h2>
  <label>Recompensa para o assinante quando o convidado fecha<input id="c-rec" maxlength="200" value="${esc(cfg.indic_recompensa || '')}" placeholder="Ex.: 1 barba grátis ou desconto na próxima mensalidade"></label>
  <label>Oferta para o convidado fechar o plano<input id="c-of" maxlength="200" value="${esc(cfg.indic_oferta || '')}" placeholder="Ex.: primeiro mês com desconto"></label>
  <p style="margin:0;font-size:12.5px;color:var(--mut)">A oferta entra sozinha na mensagem de WhatsApp para o convidado.</p>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="cfgOk">Salvar</button></div></div>`;
  $('#dlg').showModal();
}
async function salvarCfg(btn){
  btn.disabled = true;
  const rows = [{ chave:'indic_recompensa', valor: $('#c-rec').value.trim().slice(0,200) }, { chave:'indic_oferta', valor: $('#c-of').value.trim().slice(0,200) }];
  const r = await sb.from('config').upsert(rows, { onConflict: 'chave' });
  if(r.error){ toast('Não consegui salvar: '+r.error.message); btn.disabled = false; return; }
  for(const x of rows) cfg[x.chave] = x.valor; $('#dlg').close(); toast('Regras salvas'); render();
}

/* ================= DASHBOARD (Painel de gestão) ================= */
const niverHoje = c => c.nascimento && c.nascimento.slice(5) === hoje().slice(5);
function barras(dados, rot){ // dados: [{rotulo, v, dica}] — barras verticais simples, uma série
  if(!dados.length) return '';
  const max = Math.max(...dados.map(d => d.v), 1);
  if(dados.some(d => d.meta)){ const mx = Math.max(...dados.map(d => Math.max(d.v || 0, d.meta || 0)), 1);
    return `<div class="vbars vbm" role="img" aria-label="${esc(rot)}">${dados.map((d, i) => `<div class="vb${d.fut ? ' fut' : ''}${i < dados.length * 0.3 ? ' tl' : i >= dados.length * 0.7 ? ' tr' : ''}${i % 2 ? ' par' : ''}" tabindex="0" data-dica="${esc(d.dica || '')}"><span class="vbw"><i class="${d.c || ''}" style="height:${d.v ? Math.max(3, d.v / mx * 100) : 0}%"></i>${d.meta ? `<b class="vmeta" style="bottom:${(d.meta / mx * 100).toFixed(1)}%"></b>` : ''}</span><span class="vl">${esc(d.rotulo)}</span></div>`).join('')}</div>`; }
  return `<div class="vbars" role="img" aria-label="${esc(rot)}">${dados.map(d => `<div class="vb" tabindex="0" data-dica="${esc(d.dica || (d.rotulo + ': ' + d.v))}"><span class="vv">${d.v === null ? '' : (d.t ?? d.v)}</span><i class="${d.c || ''}" style="height:${d.v ? Math.max(4, d.v / max * 100) : 0}%"></i><span class="vl">${esc(d.rotulo)}</span></div>`).join('')}</div>`;
}
function hbarras(dados){
  const max = Math.max(...dados.map(d => d.v), 1);
  return `<div class="planos">${dados.map(d => `<div class="pl" title="${esc(d.rotulo)}: ${d.v}"><span class="pl-n">${esc(d.rotulo)}</span><span class="pl-bar"><i class="${d.c || ''}" style="width:${(d.v/max*100).toFixed(1)}%"></i></span><span class="pl-v">${d.t ?? d.v}</span></div>`).join('')}</div>`;
}
function porMes(){
  const m = new Map(); for(const h of hist){ const k = h.dia.slice(0,7); const x = m.get(k) || { ativos: 0, entraram: 0, sairam: 0, voltaram: 0 }; x.ativos = h.ativos; x.entraram += h.entraram; x.sairam += h.sairam; x.voltaram += h.voltaram; m.set(k, x); }
  return [...m.entries()].slice(-6).map(([k, x]) => ({ k, ...x, rot: new Date(k+'-15T12:00').toLocaleDateString('pt-BR',{month:'short'}).replace('.','') }));
}
function painelDash(){
  const fazer = [];
  const add = (n, txt, tabK, extra) => { if(n) fazer.push(`<button class="todo" type="button" data-tab="${tabK}" ${extra||''}><b>${n}</b><span>${txt}</span></button>`); };
  const atr = assin.filter(a => /atras/i.test(a.status)).length, cancA = canc.filter(c => c.status === 'A contatar').length;
  const indA = indic.filter(i => i.status === 'Veio').length, esp = clientes.filter(c => c.aguardando).length, nh = clientes.filter(niverHoje).length;
  const comp = compOk ? comprasAbertas().length : 0, urgC = compOk ? comprasAbertas().filter(c => c.urgencia === 'Urgente').length : 0, r = rotinaOk ? resumoDia(hoje()) : { total:0, feitas:0 }, fb = rotinaOk && fbDe(hoje());
  const pendA = items.filter(i => i.secao === 'pendencias' && i.status === 'Aberta').length;
  if(urgC) fazer.push(`<button class="todo urg" type="button" data-tab="comprar"><b>${urgC}</b><span>urgente${urgC>1?'s':''} para comprar ou consertar</span></button>`);
  add(atr, 'clientes inadimplentes', 'vmclub', 'data-dfclub="atrasados"');
  add(cancA, 'cancelados para chamar', 'vmclub', 'data-dfclub="cancelados"');
  add(indA, 'convidados para chamar', 'indicacoes');
  add(esp, 'aguardando horário', 'espera');
  add(nh, `aniversariante${nh>1?'s':''} hoje`, 'clientes', 'data-dfc="niver"');
  add(comp - urgC, 'para comprar ou consertar', 'comprar');
  if(rotinaOk && r.total && r.feitas < r.total) add(r.total - r.feitas, 'tarefas da recepção abertas', 'rotina');
  if(rotinaOk && !fb) fazer.push(`<button class="todo" type="button" data-tab="feedback"><b>!</b><span>feedback do dia pendente</span></button>`);
  add(pendA, 'pendências em aberto', 'pendencias');
  const nSemB = novosOk ? novos.filter(n => !n.barbeiro).length : 0; add(nSemB, `cliente${nSemB>1?'s':''} novo${nSemB>1?'s':''} sem barbeiro`, 'novos', 'data-dfnovos="sembarbeiro"');
  const nMes = novosOk ? novosDoMes() : [], nAss = nMes.filter(assinDeNovo).length, nConv = nMes.length ? Math.round(nAss / nMes.length * 100) : 0;
  const nPorB = {}; for(const n of nMes){ const k = n.barbeiro || 'Sem barbeiro'; nPorB[k] = nPorB[k] || { n: 0, a: 0 }; nPorB[k].n++; if(assinDeNovo(n)) nPorB[k].a++; }
  const fam = FAM_ORDEM.map(f => ({ rotulo: f, v: assin.filter(a => familia(a.plano) === f).length })).filter(x => x.v);
  const mes = anoMes(), hm = hist.filter(h => h.dia.slice(0,7) === mes);
  const entr = hm.reduce((s,h) => s + h.entraram, 0), sai = hm.reduce((s,h) => s + h.sairam, 0), volt = hm.reduce((s,h) => s + h.voltaram, 0);
  const indMes = indic.filter(i => i.dia.slice(0,7) === mes), convMes = indMes.filter(i => i.status === 'Fechou plano').length;
  const ult = feedbacks.slice(0, 30), media = ult.length ? (ult.reduce((s,f) => s + (f.nota||0), 0) / ult.length).toFixed(1).replace('.', ',') : '-';
  const dias7 = []; for(let k = 6; k >= 0; k--){ const d = addDias(hoje(), -k); const x = resumoDia(d); dias7.push({ d, ...x }); }
  const t7 = dias7.reduce((s,x) => s + x.total, 0), f7 = dias7.reduce((s,x) => s + x.feitas, 0);
  const pm = porMes(), rk = ranking().slice(0,5);
  const notas = []; for(let k = 13; k >= 0; k--){ const d = addDias(hoje(), -k), f = fbDe(d); notas.push({ c: !f ? '' : f.nota >= 4 ? 'up' : f.nota === 3 ? 'mid' : 'down', rotulo: d.slice(8,10), v: f ? f.nota : null, dica: f ? `${fmtData(d)}: nota ${f.nota}` : `${fmtData(d)}: sem feedback` }); }
  const kpi = (v, l, s) => `<div class="kpi"><strong>${v}</strong><span>${l}</span>${s ? `<small>${s}</small>` : ''}</div>`;
  return `<h2 class="s">O que fazer hoje</h2>
  <div class="todos">${fazer.length ? fazer.join('') : '<div class="empty" style="grid-column:1/-1">Tudo em dia por aqui.</div>'}</div>
  <h2 class="s">Números</h2>
  <div class="kpis">
    ${kpi(assin.length, 'assinantes ativos', assin.length ? (atr ? `<span class="t-down">${atr} inadimplente${atr===1?'':'s'}</span>` : 'nenhum inadimplente') : 'importe os contratos')}
    ${kpi(clientes.length.toLocaleString('pt-BR'), 'clientes cadastrados', `${clientes.filter(sumido).length.toLocaleString('pt-BR')} sumidos`)}
    ${kpi(entr ? `<span class="t-up">${entr}</span>` : entr, 'novos assinantes no mês', hm.length ? '' : 'conta a partir da próxima importação')}
    ${kpi(sai ? `<span class="t-down">${sai}</span>` : sai, 'cancelamentos no mês', volt ? `<span class="t-up">${volt} voltaram</span>` : '')}
    ${kpi(indMes.length, 'convidados no mês', `${convMes} fecharam plano`)}
    ${kpi(media, 'nota média do feedback', ult.length ? `últimos ${ult.length} dias` : 'sem feedbacks ainda')}
    ${kpi(t7 ? `<span class="${f7/t7 >= .9 ? 't-up' : f7/t7 >= .7 ? 't-mid' : 't-down'}">${Math.round(f7 / t7 * 100)}%</span>` : '-', 'tarefas feitas (7 dias)', t7 ? `${f7} de ${t7}` : '')}
    ${novosOk ? kpi(nMes.length, 'clientes novos no mês', nMes.length ? `<span class="${nConv >= 20 ? 't-up' : nConv >= 10 ? 't-mid' : 't-down'}">${nAss} viraram assinante (${nConv}%)</span>` : 'aparecem ao importar clientes') : ''}
    ${kpi(pendA, 'pendências em aberto', '')}
  </div>
  <div class="charts">
    <div class="chart"><h3>Assinantes por plano</h3>${fam.length ? hbarras(fam) : '<p class="vazio">Importe os contratos para ver.</p>'}</div>
    <div class="chart"><h3>Assinantes ativos por mês</h3>${pm.length ? barras(pm.map((x, k) => ({ c: k === 0 ? '' : x.ativos > pm[k-1].ativos ? 'up' : x.ativos < pm[k-1].ativos ? 'down' : 'mid', rotulo: x.rot, v: x.ativos, dica: `${x.rot}: ${x.ativos} ativos · ${x.entraram} entraram · ${x.sairam} saíram` })), 'Assinantes ativos por mês') : '<p class="vazio">O gráfico começa na próxima importação de contratos. Cada importação guarda uma foto do mês.</p>'}</div>
    <div class="chart"><h3>Entradas e saídas por mês</h3>${pm.length ? `<div class="io">${pm.map(x => `<div title="${esc(x.rot)}: ${x.entraram} entraram, ${x.sairam} saíram"><span>${esc(x.rot)}</span><b class="in">+${x.entraram}</b><b class="out">−${x.sairam}</b></div>`).join('')}</div>` : '<p class="vazio">Aparece a partir da próxima importação.</p>'}</div>
    <div class="chart"><h3>Funil das indicações</h3>${indic.length ? hbarras([{rotulo:'Vieram', v: indic.length}, {rotulo:'Contatados', v: indic.filter(i => i.status !== 'Veio').length, c:'mid'}, {rotulo:'Fecharam', v: indic.filter(i => i.status === 'Fechou plano').length, c:'up'}]) : '<p class="vazio">Registre os convidados em Indicações.</p>'}</div>
    ${novosOk ? `<div class="chart"><h3>Clientes novos por barbeiro (mês)</h3>${nMes.length ? hbarras(Object.entries(nPorB).sort((a,b) => b[1].n - a[1].n).map(([k, v]) => ({ rotulo: k + (v.a ? ` · ${v.a} assinou` : ''), v: v.n, c: k === 'Sem barbeiro' ? 'mid' : '' }))) : '<p class="vazio">Aparece quando a planilha de clientes trouxer clientes novos.</p>'}</div>` : ''}
    <div class="chart"><h3>Nota do dia (14 dias)</h3>${feedbacks.length ? barras(notas, 'Nota do feedback por dia') : '<p class="vazio">Aparece quando a recepção enviar os feedbacks.</p>'}</div>
    <div class="chart"><h3>Ranking de indicações</h3>${rk.length ? `<div class="rank">${rk.map((x,k) => `<div class="rk"><span class="pos">${k+1}º</span><span class="nm">${esc(x.nome)}<small>${esc(familia(x.plano))}</small></span><span class="v"><b>${x.fechou}</b>/${x.total}</span></div>`).join('')}</div>` : '<p class="vazio">Aparece com os primeiros convidados.</p>'}</div>
  </div>`;
}

/* ================= HISTÓRICO DE MENSAGENS ================= */
let contatosRec = [], contOk = true;
const lg = (origem, tipo, nome, tel) => `data-lo="${esc(origem)}" data-lt="${esc(tipo)}" data-ln="${esc(nome||'')}" data-lp="${esc(tel||'')}"`;
async function carregarContatos(){
  if(!gestao()) return;
  const r = await sb.from('contatos').select('*').gte('dia', addDias(hoje(), -45)).order('em', {ascending:false}).range(0, 4999);
  if(r.error){ contOk = false; contatosRec = []; return; } contOk = true; contatosRec = r.data;
}
async function registraContato(origem, tipo, nome, tel){
  if(!contOk || !eu) return;
  const o = { por: eu.id, por_nome: primeiro(eu.nome), em: new Date().toISOString(), dia: hoje(), origem, tipo, alvo_nome: String(nome||'').slice(0,120), alvo_tel: tel || '' };
  const r = await sb.from('contatos').insert(o).select();
  if(!r.error && r.data?.[0]) contatosRec.unshift(r.data[0]); else if(r.error) contOk = !/contatos|schema cache|does not exist/i.test(r.error.message);
}
function ultimoContatoTxt(tel){
  if(!tel) return ''; const c = contatosRec.find(x => x.alvo_tel === tel && x.origem !== 'Lista de espera'); if(!c) return '';
  const d = new Date(c.em), dias = diasEntre(c.dia, hoje());
  return `<p class="ultc">Último contato: ${dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : esc(d.toLocaleDateString('pt-BR'))} às ${esc(d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))}, por ${esc(c.por_nome)} (${esc(c.tipo)})</p>`;
}

/* ---- análise automática do feedback (regras próprias) ---- */
function analisaDia(S, per){
  let pts = 50; const bom = [], melhorar = [];
  const um = per === 'Dia', f = um ? S.fbs[S.fbs.length - 1] : null, nota = S.nota;
  if(nota !== null){ pts += (nota - 3) * 14; if(nota >= 4) bom.push(um ? (f.dados ? 'Ocorreu tudo bem no dia.' : `Dia avaliado com nota ${f.nota}/5.`) : `Nota média ${String(Math.round(nota*10)/10).replace('.',',')}/5.`); if(nota <= 2) melhorar.push('Dia difícil. Registre com detalhe o que aconteceu e combine com o Vinicius como evitar que se repita.'); }
  else { pts -= 10; melhorar.push(um ? 'O feedback do dia não foi enviado. Ele é obrigatório ao fechar o dia.' : 'Faltaram feedbacks em vários dias. Envie todos os dias ao fechar.'); }
  if(S.pct !== null){ pts += Math.max(-20, Math.min(10, (S.pct - 80) / 2)); if(S.pct >= 90) bom.push(`${S.pct}% das tarefas feitas.`); else if(S.pct < 70) melhorar.push(`Só ${S.pct}% das tarefas foram marcadas. Use a lista ao longo do dia, não só no fim.`); }
  if(um){ const naoFeitas = tarefasDoDia(S.ini).filter(t => !S.tf.some(x => x.tarefa_id === t.id)); if(naoFeitas.length && naoFeitas.length <= 6) melhorar.push('Ficaram sem marcar: ' + naoFeitas.map(t => t.titulo).join('; ') + '.'); }
  const fbs = S.fbs, soma = k => fbs.reduce((s,x) => s + (Number(x[k]) || 0), 0);
  const at = soma('atendimentos'), fa = soma('faltas'), pl = soma('planos'), en = soma('encaixes'), pr = soma('produtos');
  if(at && fa / at > 0.12){ pts -= 10; melhorar.push(`${fa} falta${fa>1?'s':''} em ${at} atendimentos. Confirme todos os horários na véspera e de novo pela manhã.`); }
  if(pl){ pts += 8; bom.push(`${pl} plano${pl>1?'s':''} VM Club vendido${pl>1?'s':''}.`); }
  if(en){ pts += 4; bom.push(`${en} encaixe${en>1?'s':''} feito${en>1?'s':''} com a lista de espera.`); }
  if(pr) bom.push(`${pr} produto${pr>1?'s':''} vendido${pr>1?'s':''}.`);
  const nv = fbs.reduce((s,x) => s + (Number(x.dados?.novos_clientes) || 0), 0), nc = fbs.reduce((s,x) => s + fbCanc(x).length, 0);
  if(nv) bom.push(`${nv} cliente${nv>1?'s':''} novo${nv>1?'s':''}.`);
  if(nc){ pts -= Math.min(10, nc * 3); melhorar.push(`${nc} cancelamento${nc>1?'s':''} do VM Club. Veja o motivo e tente recuperar com uma mensagem.`); }
  const nb = fbs.filter(x => x.caixa === 'Não bateu').length;
  if(nb){ pts -= 15; melhorar.push(`Caixa não bateu${um ? '' : ` em ${nb} dia(s)`}. Registre cada pagamento na hora e confira o caixa no meio do dia.`); } else if(fbs.some(x => x.caixa === 'Bateu')) bom.push('Caixa conferido e bateu.');
  const txt = k => fbs.map(x => x[k] || '').join(' ').toLowerCase();
  if(/reclam|demor|atras|ruim|insatisf/.test(txt('clientes'))){ pts -= 8; melhorar.push('Teve reclamação de cliente. Leve o caso ao Vinicius e combine uma resposta para o cliente.'); }
  if(/elogi|gost|ador|amou|parab/.test(txt('clientes'))){ pts += 5; bom.push('Cliente elogiou o atendimento.'); }
  if(txt('deu_errado').trim()) pts -= 4;
  if(!txt('deu_certo').trim() && !txt('deu_errado').trim() && fbs.length && !fbs.some(x => x.dados)) melhorar.push('O feedback veio sem detalhes. Conte o que deu certo e o que deu errado, isso ajuda a melhorar a casa.');
  const m = S.msgs.length;
  if(m >= 5){ pts += 5; bom.push(`${m} mensagens enviadas pelo app.`); } else if(m === 0) { pts -= 5; }
  const atr = assin.filter(a => /atras/i.test(a.status)).length, cobr = S.msgs.filter(x => x.origem === 'Assinante').length;
  if(atr && !cobr) melhorar.push(`Há ${atr} cliente${atr>1?'s':''} inadimplente${atr>1?'s':''} e nenhuma cobrança foi enviada. Chame no mesmo dia.`);
  const ca = canc.filter(c => c.status === 'A contatar').length; if(ca && !S.msgs.some(x => x.origem === 'Cancelado')) melhorar.push(`${ca} cancelado${ca>1?'s':''} do VM Club esperando contato para tentar recuperar.`);
  const iv = indic.filter(i => i.status === 'Veio' && diasEntre(i.dia, hoje()) >= 2).length; if(iv) melhorar.push(`${iv} convidado${iv>1?'s':''} de indicação sem contato há mais de 2 dias. Mande a oferta do VM Club.`);
  const esp = clientes.filter(c => c.aguardando).length; if(esp && !en) melhorar.push(`${esp} cliente${esp>1?'s':''} na lista de espera. Use os buracos da agenda para encaixar.`);
  if(m === 0) melhorar.push('Nenhuma mensagem pronta enviada pelo app. Use-as para chamar sumidos, aniversariantes e inadimplentes.');
  pts = Math.max(0, Math.min(100, Math.round(pts)));
  const cls = pts >= 65 ? 'Positivo' : pts >= 40 ? 'Médio' : 'Negativo';
  return { pts, cls, bom: bom.slice(0, 6), melhorar: melhorar.slice(0, 7) };
}

/* ================= RELATÓRIOS EM PDF ================= */
const PERIODOS = ['Dia','Semana','Quinzena','Mês','Trimestre','Semestre','Ano'];
const NOME_PER = { Dia:'do dia', Semana:'semanal', Quinzena:'quinzenal', 'Mês':'mensal', Trimestre:'trimestral', Semestre:'semestral', Ano:'anual' };
let relUltimoAn = null, relPer = 'Dia', relData = null, relPessoa = null, relLista = [], relOk = true, relUltimo = null;
const fimMes = (a, m) => iso(new Date(a, m + 1, 0));
function intervalo(per, d){
  const x = new Date(d+'T12:00'), a = x.getFullYear(), m = x.getMonth();
  if(per === 'Dia') return [d, d];
  if(per === 'Semana'){ const w = (x.getDay() + 6) % 7, ini = addDias(d, -w); return [ini, addDias(ini, 6)]; }
  if(per === 'Quinzena') return x.getDate() <= 15 ? [iso(new Date(a, m, 1)), iso(new Date(a, m, 15))] : [iso(new Date(a, m, 16)), fimMes(a, m)];
  if(per === 'Mês') return [iso(new Date(a, m, 1)), fimMes(a, m)];
  if(per === 'Trimestre'){ const q = Math.floor(m / 3) * 3; return [iso(new Date(a, q, 1)), fimMes(a, q + 2)]; }
  if(per === 'Semestre'){ const s = m < 6 ? 0 : 6; return [iso(new Date(a, s, 1)), fimMes(a, s + 5)]; }
  return [iso(new Date(a, 0, 1)), iso(new Date(a, 11, 31))];
}
const anterior = (per, ini) => intervalo(per, addDias(ini, -1));
const rotIntervalo = (ini, fim) => ini === fim ? diaLongo(ini) : `${fmtData(ini)} a ${fmtData(fim)}`;
async function carregarRelLista(){
  const r = await sb.from('relatorios').select('*').order('criado_em', {ascending:false}).limit(60);
  if(r.error){ relOk = !/relatorios|schema cache|does not exist/i.test(r.error.message); relLista = []; return; } relOk = true; relLista = r.data;
}
function relBloco(){
  const cab = `<h2 class="s">Relatórios em PDF</h2>`;
  if(!relOk || !contOk) return cab + `<div class="empty">Falta criar as tabelas de relatórios no banco.<br>Rode o arquivo <b>schema-relatorios.sql</b> no SQL Editor do Supabase.</div>`;
  if(!relData) relData = hoje();
  const [ini, fim] = intervalo(relPer, relData), dono = admin();
  const pessoas = perfis.filter(p => p.aprovado && (p.papel === 'recepcao' || p.papel === 'dono'));
  return cab + `<p class="lead">Escolha o período e gere o PDF. Ele junta tarefas, feedbacks, mensagens enviadas, assinantes, indicações, lista de espera e anotações, e compara com o período anterior.</p>
  <div class="filt">${PERIODOS.map(p => `<button data-per="${p}" aria-pressed="${relPer===p}">${p}</button>`).join('')}</div>
  <div class="f relf"><div class="two"><label>Período que inclui o dia<input type="date" id="relData" value="${esc(relData)}" max="${hoje()}"></label>
  <label>De quem<select id="relPessoa" ${dono ? '' : 'disabled'}>${dono ? `<option value="">Equipe toda</option>` : ''}${pessoas.filter(p => dono || p.id === eu.id).map(p => `<option value="${esc(p.id)}" ${(relPessoa ?? (dono ? '' : eu.id)) === p.id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label></div></div>
  <div class="fbcard ok"><div><b>Relatório ${NOME_PER[relPer]}</b><span>${esc(rotIntervalo(ini, fim))}</span></div><button class="btn y" type="button" id="relGerar">Gerar PDF</button></div>
  <h2 class="s">PDFs gerados</h2>
  <div class="list">${relLista.length ? relLista.map(r => `<div class="cli"><div class="cli-main" style="cursor:default"><h3>Relatório ${esc(NOME_PER[r.periodo] || r.periodo)}</h3><div class="meta"><span>${esc(rotIntervalo(r.ini, r.fim))}</span><span>${esc(r.pessoa_nome || 'Equipe toda')}</span><span>gerado por ${esc(r.gerado_nome)} em ${esc(new Date(r.criado_em).toLocaleDateString('pt-BR'))}</span></div></div><div class="cli-acts"><button class="btn g" type="button" data-relabre="${esc(r.path)}">Abrir</button></div></div>`).join('') : '<div class="empty">Nenhum PDF gerado ainda.</div>'}</div>`;
}
const carregaScript = (src, teste) => teste() ? Promise.resolve() : new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => erro(new Error('Não consegui carregar o gerador de PDF.')); document.head.appendChild(s); });
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for(let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
let _pdfAssets = null;
async function pdfAssets(){
  if(_pdfAssets) return _pdfAssets;
  await carregaScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', () => window.jspdf);
  const busca = async f => { const r = await fetch(f); if(!r.ok) throw new Error('Arquivo '+f+' não encontrado.'); return b64(await r.arrayBuffer()); };
  const [ls, p4, p6, logo, rc, re, lp] = await Promise.all(['fonts/IBMPlexSans-Bold.ttf','fonts/IBMPlexSans-Regular.ttf','fonts/IBMPlexSans-SemiBold.ttf','logo-pdf.png','img/pdf-relevo-claro.jpg','img/pdf-relevo-escuro.jpg','logo-preto.png'].map(busca));
  return _pdfAssets = { ls, p4, p6, logo: 'data:image/png;base64,' + logo, logoP: 'data:image/png;base64,' + lp, rc: 'data:image/jpeg;base64,' + rc, re: 'data:image/jpeg;base64,' + re };
}
async function dadosPeriodo(per, ini, fim, pessoa){
  const [pi] = anterior(per, ini);
  const qs = [sb.from('tarefas_feitas').select('*').gte('dia', pi).lte('dia', fim).range(0, 9999), sb.from('feedbacks').select('*').gte('dia', pi).lte('dia', fim).range(0, 999), sb.from('contatos').select('*').gte('dia', pi).lte('dia', fim).range(0, 9999)];
  const [a, b, c] = await Promise.all(qs);
  if(a.error || b.error || c.error) throw new Error((a.error || b.error || c.error).message);
  const base = { tf: a.data.filter(x => x.feito), fbs: b.data, cts: c.data };
  return { atual: calcula(base, ini, fim, pessoa), ant: calcula(base, ...anterior(per, ini), pessoa) };
}
function calcula(base, ini, fim, pessoa){
  const em = d => d >= ini && d <= fim, emTs = t => t && em(String(new Date(t).toISOString()).slice(0,10)), dono = p => !pessoa || p === pessoa;
  const tf = base.tf.filter(x => em(x.dia) && dono(x.por)), fbs = base.fbs.filter(x => em(x.dia) && dono(x.autor)).sort((x,y) => x.dia.localeCompare(y.dia));
  const cts = base.cts.filter(x => em(x.dia) && dono(x.por)), msgs = cts.filter(x => x.origem !== 'Lista de espera');
  const dias = [...new Set([...tf.map(x => x.dia), ...fbs.map(x => x.dia), ...cts.map(x => x.dia)])].sort();
  const esperadas = dias.reduce((s, d) => s + tarefasDoDia(d).length, 0);
  const porTipo = {}; for(const m of msgs){ const k = m.origem + ': ' + m.tipo; porTipo[k] = (porTipo[k] || 0) + 1; }
  const hs = hist.filter(h => em(h.dia)), ultH = [...hist].filter(h => h.dia <= fim).pop();
  const notas = fbs.filter(f => f.nota);
  return { ini, fim, tf, fbs, msgs, dias, esperadas, porTipo,
    pct: esperadas ? Math.round(tf.length / esperadas * 100) : null,
    nota: notas.length ? notas.reduce((s,f) => s + f.nota, 0) / notas.length : null,
    entraram: hs.reduce((s,h) => s + h.entraram, 0), sairam: hs.reduce((s,h) => s + h.sairam, 0), voltaram: hs.reduce((s,h) => s + h.voltaram, 0), ativos: ultH ? ultH.ativos : null, atrasados: ultH ? ultH.atrasados : null,
    recuperados: canc.filter(c => emTs(c.voltou_em)).length,
    indReg: indic.filter(i => em(i.dia) && dono(i.criado_por)), indFech: indic.filter(i => emTs(i.fechou_em) && (!pessoa || i.criado_por === pessoa)),
    esperaIn: cts.filter(x => x.origem === 'Lista de espera' && x.tipo === 'Entrou na espera'), agendados: cts.filter(x => x.origem === 'Lista de espera' && x.tipo === 'Agendado'),
    novosCli: novos.filter(n => em(n.primeiro_atendimento || '')),
    compAnot: compras.filter(c => emTs(c.criado_em) && dono(c.criado_por)), compResol: compras.filter(c => emTs(c.resolvido_em)),
    itensCriados: items.filter(i => emTs(i.criado_em) && dono(i.criado_por) && (i.secao === 'pendencias' || i.secao === 'ideias')) };
}
function subPeriodos(per, ini, fim){
  const r = [];
  if(per === 'Semana' || per === 'Quinzena' || per === 'Mês'){ for(let d = ini; d <= fim && d <= hoje(); d = addDias(d, 1)) r.push([d, d, d.slice(8,10)]); }
  else if(per !== 'Dia'){ let d = ini; while(d <= fim && d <= hoje()){ const [a, b] = intervalo('Mês', d); r.push([a, b, new Date(a+'T12:00').toLocaleDateString('pt-BR',{month:'short'}).replace('.','')]); d = addDias(b, 1); } }
  return r;
}
// Valores do caixa só saem no PDF gerado pelo dono/admin. O da recepção vai para o grupo da equipe, então sai sem R$.
async function gerarRelatorio(per, dataRef, pessoaId, rotulo){
  const [ini, fim] = intervalo(per, dataRef), pessoa = pessoaId ? perfis.find(p => p.id === pessoaId) : null, nomeP = rotulo || (pessoa ? pessoa.nome : 'Equipe toda');
  toast('Gerando o PDF…');
  const A = await pdfAssets(), { atual: S, ant: P } = await dadosPeriodo(per, ini, fim, pessoaId);
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('LS.ttf', A.ls); doc.addFont('LS.ttf', 'LS', 'bold');
  doc.addFileToVFS('P4.ttf', A.p4); doc.addFont('P4.ttf', 'P', 'normal');
  doc.addFileToVFS('P6.ttf', A.p6); doc.addFont('P6.ttf', 'P', 'bold');
  const W = 210, H = 297, M = 16, INK = [10,10,10], TEAL = INK, YEL = [255,222,89], YELT = [161,118,0], GRN = [17,167,101], RED = [229,72,77], CARD = [255,255,255], BD = [229,229,229], MUT = [115,115,115], TX = [38,38,38];
  let y = 0, pag = 0;
  const fundo = () => { doc.setFillColor(255,255,255); doc.rect(0, 0, W, H, 'F'); doc.addImage(A.rc, 'JPEG', 0, H - 150, W, 150 * 0 + W * 880 / 1240, 'relevoC'); pag++;
    doc.setDrawColor(...BD); doc.setLineWidth(0.3); doc.line(M, H - 14, W - M, H - 14);
    doc.setFont('P','normal'); doc.setFontSize(8); doc.setTextColor(...MUT); doc.text('VM BARBEARIA · CNPJ 46.867.713/0001-58', M, H - 9); doc.text('Página ' + pag, W - M, H - 9, { align: 'right' }); };
  const nova = () => { doc.addPage(); fundo(); y = 20; };
  const espaco = h => { if(y + h > H - 20) nova(); };
  const titulo = (branco, verde) => { espaco(18); y += 5; doc.setFont('P','bold'); doc.setFontSize(9.5); doc.setTextColor(...INK); doc.setCharSpace(0.6); doc.text((branco + ' ' + verde).toUpperCase(), M, y); doc.setCharSpace(0); doc.setDrawColor(...BD); doc.setLineWidth(0.3); doc.line(M, y + 2.6, W - M, y + 2.6); y += 9; };
  const texto = (t, o = {}) => { if(o.b && o.c) espaco(14); doc.setFont('P', o.b ? 'bold' : 'normal'); doc.setFontSize(o.s || 10); doc.setTextColor(...(o.c || TX)); const ls = doc.splitTextToSize(String(t), o.w || (W - 2 * M - (o.x || 0))); for(const l of ls){ espaco(5.2); doc.text(l, M + (o.x || 0), y); y += (o.s || 10) * 0.45 + 0.6; } };
  const selo = (t, x, yy, cor, corTxt) => { doc.setFont('P','bold'); doc.setFontSize(8); const w = doc.getTextWidth(t) + 5; doc.setFillColor(...cor); doc.roundedRect(x, yy - 3.6, w, 5.2, 0.6, 0.6, 'F'); doc.setTextColor(...(corTxt || [0,0,0])); doc.text(t, x + 2.5, yy); return w; };
  const delta = (a, b, inv) => { if(a === null || b === null || a === undefined || b === undefined) return ''; const d = Math.round((a - b) * 10) / 10; if(!d) return 'igual ao anterior'; return (d > 0 ? '+' : '') + String(d).replace('.', ',') + ' vs anterior'; };
  const kpis = l => { const cw = (W - 2 * M - 8) / 3, ch = 25; for(let i = 0; i < l.length; i++){ const c = i % 3; if(c === 0){ espaco(ch + 4); } const x = M + c * (cw + 4), yy = y;
      doc.setFillColor(...CARD); doc.setDrawColor(...BD); doc.setLineWidth(0.3); doc.roundedRect(x, yy, cw, ch, 1, 1, 'FD');
      doc.setFont('LS','bold'); doc.setFontSize(19); doc.setTextColor(...INK); doc.text(String(l[i][0]), x + 5, yy + 11);
      doc.setFont('P','bold'); doc.setFontSize(8.5); doc.setTextColor(64,64,64); doc.text(l[i][1], x + 5, yy + 16.5);
      const sub = l[i][2] || '', bom = /^\+/.test(sub), ruim = /^-/.test(sub), corS = l[i][3] || (!bom && !ruim ? MUT : (bom !== !!l[i][4]) ? GRN : RED);
      doc.setFont('P','normal'); doc.setFontSize(7.5); doc.setTextColor(...corS); doc.text(sub, x + 5, yy + 21);
      if(c === 2 || i === l.length - 1) y += ch + 4; } };
  const hbar = (rot, v, max, cor) => { espaco(8); doc.setFont('P','normal'); doc.setFontSize(9); doc.setTextColor(...TX); doc.text(doc.splitTextToSize(rot, 70)[0], M, y); const bx = M + 74, bw = W - 2 * M - 88;
    doc.setFillColor(238,238,238); doc.roundedRect(bx, y - 3, bw, 3.6, 0.6, 0.6, 'F'); if(v) { doc.setFillColor(...(cor || TEAL)); doc.roundedRect(bx, y - 3, Math.max(3.6, bw * v / (max || 1)), 3.6, 0.6, 0.6, 'F'); }
    doc.setFont('P','bold'); doc.text(String(v), W - M, y, { align: 'right' }); y += 7; };
  const vbars = (dados, fmtV) => { const h = 34; espaco(h + 12); const n = dados.length, bw = (W - 2 * M) / n, max = Math.max(...dados.map(d => d.v || 0), 1), base = y + h;
    doc.setDrawColor(...BD); doc.setLineWidth(0.3); doc.line(M, base, W - M, base);
    dados.forEach((d, i) => { const x = M + i * bw; if(d.v){ const bh = Math.max(1.5, h * d.v / max); doc.setFillColor(...(d.c === 'up' ? GRN : d.c === 'mid' ? YEL : d.c === 'down' ? RED : INK)); doc.roundedRect(x + bw * 0.18, base - bh, bw * 0.64, bh, 0.4, 0.4, 'F'); }
      doc.setFont('P','normal'); doc.setFontSize(n > 16 ? 5.5 : 7); doc.setTextColor(...MUT); doc.text(d.r, x + bw / 2, base + 4, { align: 'center' });
      if(d.v !== null && d.v !== undefined && n <= 16){ doc.setTextColor(...TX); doc.text(fmtV ? fmtV(d.v) : String(d.v), x + bw / 2, base - (d.v ? Math.max(1.5, h * d.v / max) : 0) - 1.5, { align: 'center' }); } });
    y = base + 10; };
  const fmtNota = v => v === null ? '-' : String(Math.round(v * 10) / 10).replace('.', ',');
  // Capa / cabeçalho
  fundo(); doc.setFillColor(0,0,0); doc.rect(0, 0, W, 50, 'F'); doc.addImage(A.re, 'JPEG', 0, 0, W, W * 330 / 1240 > 50 ? 50 : W * 330 / 1240, 'relevoE'); doc.setFillColor(0,0,0);
  doc.addImage(A.logo, 'PNG', M, 12, 34, 34 / 2.066, 'logoVM', 'FAST');
  doc.setFont('P','normal'); doc.setFontSize(8); doc.setTextColor(170,170,170); doc.text('Gerado em ' + new Date().toLocaleString('pt-BR', {day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}), W - M, 20, { align: 'right' });
  doc.setFont('LS','bold'); doc.setFontSize(22); doc.setTextColor(255,255,255); doc.text('Relatório ' + NOME_PER[per], M, 42);
  y = 62; doc.setFont('P','bold'); doc.setFontSize(12); doc.setTextColor(...INK); doc.text(nomeP, M, y);
  y += 6; doc.setFont('P','normal'); doc.setFontSize(10); doc.setTextColor(...MUT); doc.text(rotIntervalo(ini, fim) + (per !== 'Dia' && S.dias.length ? ` · ${S.dias.length} dia${S.dias.length>1?'s':''} com registro` : ''), M, y);
  y += 8;
  const FN = per === 'Dia' && S.fbs[0]?.dados ? S.fbs[0] : null, valores = !!FN && admin();
  kpis(FN ? [
    [FN.dados.novos_clientes, 'novos clientes', ''], [FN.planos, 'novos assinantes', ''], [fbCanc(FN).length, 'cancelamentos', ''],
    [FN.nota >= 4 ? 'Sim' : 'Não', 'ocorreu tudo bem?', FN.nota === 3 ? 'problema já resolvido' : FN.nota < 3 ? 'precisa de atenção' : '', FN.nota >= 4 ? GRN : FN.nota === 3 ? YELT : RED],
    [S.pct === null ? '-' : S.pct + '%', 'tarefas feitas', S.esperadas ? `${S.tf.length} de ${S.esperadas}` : ''],
    [S.msgs.length, 'mensagens enviadas', delta(S.msgs.length, P.msgs.length)]
  ] : [
    [S.pct === null ? '-' : S.pct + '%', 'tarefas feitas', S.esperadas ? `${S.tf.length} de ${S.esperadas}` + (per !== 'Dia' && P.pct !== null && S.pct !== null ? ' · ' + delta(S.pct, P.pct) : '') : ''],
    [S.msgs.length, 'mensagens enviadas', delta(S.msgs.length, P.msgs.length)],
    [fmtNota(S.nota), 'nota do feedback', S.fbs.length ? `${S.fbs.length} feedback${S.fbs.length>1?'s':''}` + (P.nota !== null && S.nota !== null ? ' · ' + delta(S.nota, P.nota) : '') : 'sem feedback'],
    [S.entraram, 'novos assinantes', delta(S.entraram, P.entraram)],
    [S.sairam, 'cancelamentos', S.voltaram || S.recuperados ? `${Math.max(S.voltaram, S.recuperados)} voltaram` : delta(S.sairam, P.sairam), S.voltaram || S.recuperados ? GRN : null, true],
    [`${S.indFech.length}/${S.indReg.length}`, 'indicações fechadas / vieram', '']
  ]);
  if(FN){
    const bloco = (l, t) => { if(!t) return; y += 1.5; texto(l, { b: true, s: 9.5, c: TEAL }); texto(t, { s: 9.5 }); };
    titulo('Feedback do', 'dia');
    if(fbCanc(FN).length){ texto('Quem cancelou e por quê', { b: true, s: 9.5, c: TEAL }); for(const c of fbCanc(FN)) texto(`${c.nome}  ·  ${fbMotivo(c)}`, { s: 9.5 }); }
    else texto('Nenhum cancelamento no dia.', { s: 9.5 });
    if(valores){ y += 1.5; texto('Faturamento do caixa', { b: true, s: 9.5, c: TEAL }); for(const [k, l] of FB_CX) texto(`${l}: ${moeda(FN.dados.caixa[k])}`, { s: 9.5 }); texto(`Total: ${moeda(fbCaixa(FN))}`, { b: true, s: 9.5 }); }
    bloco('O que aconteceu', FN.deu_errado); bloco('Reclamações ou elogios', FN.clientes); bloco('Pendências para amanhã', FN.dados.amanha); bloco('Observação geral', FN.dados.obs);
  }
  // Análise
  const AN = analisaDia(S, per), corAn = AN.cls === 'Positivo' ? GRN : AN.cls === 'Médio' ? YEL : RED;
  titulo('Análise do', per === 'Dia' ? 'feedback' : 'período');
  espaco(14); const sw = selo(AN.cls.toUpperCase(), M, y, corAn, AN.cls === 'Médio' ? [0,0,0] : [255,255,255]);
  doc.setFont('P','normal'); doc.setFontSize(9); doc.setTextColor(...MUT); doc.text(`Pontuação ${AN.pts}/100`, M + sw + 4, y); y += 8;
  const bullet = (t, cor) => { espaco(6); doc.setFillColor(...cor); doc.circle(M + 1.6, y - 1.3, 1.3, 'F'); texto(t, { x: 6, s: 9.5 }); y += 0.8; };
  if(AN.bom.length){ texto('Pontos positivos', { b: true, s: 10, c: GRN }); for(const t of AN.bom) bullet(t, GRN); y += 2; }
  if(AN.melhorar.length){ texto('O que melhorar', { b: true, s: 10, c: YELT }); for(const t of AN.melhorar) bullet(t, YEL); }
  relUltimoAn = AN;
  // Tarefas
  titulo('Tarefas da', 'recepção');
  if(per === 'Dia'){
    const l = tarefasDoDia(ini); if(!l.length) texto('Nenhuma tarefa cadastrada para este dia.', { c: MUT });
    for(const tu of TURNOS){ const g = l.filter(t => t.turno === tu); if(!g.length) continue; espaco(10); texto(tu, { b: true, s: 10.5, c: TEAL });
      for(const t of g){ const f = S.tf.find(x => x.tarefa_id === t.id) || (!pessoaId ? null : feitas.find(x => x.tarefa_id === t.id && x.dia === ini && x.feito));
        espaco(6); if(f){ doc.setFillColor(...GRN); doc.circle(M + 2, y - 1.3, 1.8, 'F'); } else { doc.setDrawColor(...RED); doc.setLineWidth(0.4); doc.circle(M + 2, y - 1.3, 1.8, 'S'); }
        texto(t.titulo + (f ? `  ·  ${f.por_nome} às ${new Date(f.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}` : '  ·  não feita'), { x: 7, s: 9.5, c: f ? TX : [190,55,60] }); } }
  } else {
    const sp = subPeriodos(per, ini, fim);
    texto(`${S.tf.length} tarefas marcadas como feitas${S.esperadas ? ` de ${S.esperadas} esperadas nos dias com registro` : ''}.`, { s: 9.5 });
    if(sp.length > 1){ y += 2; texto('% de tarefas feitas', { b: true, s: 9.5, c: MUT });
      vbars(sp.map(([a, b, r]) => { const x = calcula({ tf: S.tf, fbs: S.fbs, cts: S.msgs }, a, b, pessoaId); return { r, v: x.pct, c: x.pct === null ? '' : x.pct >= 90 ? 'up' : x.pct >= 70 ? 'mid' : 'down' }; }), v => v + '%'); }
  }
  // Mensagens
  titulo('Mensagens', 'enviadas');
  const tipos = Object.entries(S.porTipo).sort((a,b) => b[1] - a[1]);
  if(!tipos.length) texto('Nenhuma mensagem pronta enviada pelo app neste período.', { c: MUT });
  else { const mx = tipos[0][1]; for(const [k, v] of tipos) hbar(k, v, mx); }
  if(per === 'Dia' && S.msgs.length){ y += 1; texto('Para quem', { b: true, s: 9.5, c: MUT });
    for(const m of [...S.msgs].sort((a,b) => a.em.localeCompare(b.em)).slice(0, 80)) texto(`${new Date(m.em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}  ${m.alvo_nome}  ·  ${m.tipo}`, { s: 9 }); }
  else if(per !== 'Dia'){ const sp = subPeriodos(per, ini, fim); if(sp.length > 1){ y += 2; texto('Mensagens por ' + (per === 'Trimestre' || per === 'Semestre' || per === 'Ano' ? 'mês' : 'dia'), { b: true, s: 9.5, c: MUT }); vbars(sp.map(([a, b, r]) => ({ r, v: S.msgs.filter(m => m.dia >= a && m.dia <= b).length }))); } }
  // Feedback
  if(!FN) titulo('Feedback do', per === 'Dia' ? 'dia' : 'período');
  if(FN){ /* já saiu no começo do PDF */ }
  else if(per === 'Dia'){
    const f = S.fbs[0] || (!pessoaId ? null : fbDe(ini));
    if(!f) texto('Feedback não enviado.', { c: MUT });
    else { espaco(10); selo('Nota ' + f.nota + '/5', M, y, f.nota >= 4 ? GRN : f.nota >= 3 ? YEL : RED, f.nota === 3 ? [0,0,0] : [255,255,255]); y += 7;
      const nums = FB_NUM.filter(([k]) => f[k] !== null && f[k] !== undefined).map(([k, l]) => `${l}: ${f[k]}`); if(nums.length) texto(nums.join('   ·   '), { s: 9.5 });
      if(f.caixa) texto(`Caixa: ${f.caixa}${f.caixa_dif ? ' (' + f.caixa_dif + ')' : ''}`, { s: 9.5 });
      for(const [k, l] of FB_CAMPOS) if(f[k]){ y += 1.5; texto(l, { b: true, s: 9.5, c: TEAL }); texto(f[k], { s: 9.5 }); } }
  } else {
    texto(`${S.fbs.length} feedback${S.fbs.length===1?'':'s'} enviado${S.fbs.length===1?'':'s'} · nota média ${fmtNota(S.nota)}${S.fbs.filter(f => f.caixa === 'Não bateu').length ? ' · caixa não bateu em ' + S.fbs.filter(f => f.caixa === 'Não bateu').length + ' dia(s)' : ''}.`, { s: 9.5 });
    const fd = S.fbs.filter(f => f.dados); if(fd.length){ const cs = fd.flatMap(f => fbCanc(f).map(c => ({ ...c, dia: f.dia })));
      texto(`Informado pela recepção em ${fd.length} dia${fd.length > 1 ? 's' : ''}: ${fd.reduce((s, f) => s + (f.dados.novos_clientes || 0), 0)} novos clientes · ${fd.reduce((s, f) => s + (f.planos || 0), 0)} novos assinantes · ${cs.length} cancelamentos.`, { s: 9.5 });
      if(cs.length){ y += 1.5; texto('Quem cancelou e por quê', { b: true, s: 9.5, c: TEAL }); for(const c of cs.slice(-40)) texto(`${fmtData(c.dia).slice(0,5)}  ${c.nome}  ·  ${fbMotivo(c)}`, { s: 9 }); } }
    const sp = subPeriodos(per, ini, fim); if(sp.length > 1 && S.fbs.length){ y += 2; texto('Nota média', { b: true, s: 9.5, c: MUT }); vbars(sp.map(([a, b, r]) => { const l = S.fbs.filter(f => f.dia >= a && f.dia <= b && f.nota); const v = l.length ? Math.round(l.reduce((s,f) => s + f.nota, 0) / l.length * 10) / 10 : null; return { r, v, c: v === null ? '' : v >= 4 ? 'up' : v >= 3 ? 'mid' : 'down' }; }), fmtNota); }
    for(const [k, l] of [['deu_errado','O que deu errado'],['clientes','Reclamações e elogios'],['precisa_dono','O que precisou do Vinicius']]){ const it = S.fbs.filter(f => f[k]).slice(-25); if(!it.length) continue; y += 1.5; texto(l, { b: true, s: 9.5, c: TEAL }); for(const f of it) texto(`${fmtData(f.dia).slice(0,5)}  ${f[k]}`, { s: 9 }); }
  }
  // VM Club
  titulo('Assinantes', 'VM Club');
  texto(`Assinantes ativos: ${S.ativos ?? '-'}${S.atrasados != null ? ` · clientes inadimplentes: ${S.atrasados}` : ''}`, { s: 9.5 });
  if(!FN) texto(`Novos: ${S.entraram} · cancelamentos: ${S.sairam} · cancelados que voltaram: ${Math.max(S.voltaram, S.recuperados)}`, { s: 9.5 });
  if(!FN && !hist.some(h => h.dia >= ini && h.dia <= fim)) texto('Os números de novos e cancelamentos vêm das importações de contratos feitas no período.', { s: 8.5, c: MUT });
  // Indicações
  titulo('Indicações', 'VM Club');
  texto(`${S.indReg.length} convidado${S.indReg.length===1?'':'s'} registrado${S.indReg.length===1?'':'s'} · ${S.indFech.length} fechou${S.indFech.length===1?'':'ram'} plano.`, { s: 9.5 });
  if(S.indReg.length && S.indReg.length <= 40) for(const i of S.indReg) texto(`${fmtData(i.dia).slice(0,5)}  ${i.convidado_nome}  ·  trazido por ${i.assinante_nome}  ·  ${i.status}`, { s: 9 });
  // Clientes novos
  if(novosOk && !(FN && !S.novosCli.length)){ titulo('Clientes', FN ? 'novos já no sistema' : 'novos'); const nv = S.novosCli, na = nv.filter(assinDeNovo);
    texto(`${nv.length} cliente${nv.length===1?'':'s'} novo${nv.length===1?'':'s'} · ${na.length} virou${na.length===1?'':'ram'} assinante${nv.length ? ` (${Math.round(na.length / nv.length * 100)}%)` : ''}.`, { s: 9.5 });
    const pb = {}; for(const n of nv){ const k = n.barbeiro || 'Sem barbeiro'; pb[k] = (pb[k] || 0) + 1; } const l = Object.entries(pb).sort((a,b) => b[1] - a[1]);
    if(l.length){ y += 1; const mx = l[0][1]; for(const [k, v] of l) hbar(k, v, mx, k === 'Sem barbeiro' ? YEL : null); }
    if(per === 'Dia') for(const n of nv.slice(0, 40)) texto(`${n.nome}${n.barbeiro ? '  ·  com ' + n.barbeiro : ''}${assinDeNovo(n) ? '  ·  assinante' : ''}`, { s: 9 }); }
  // Lista de espera
  titulo('Lista de', 'espera');
  texto(`Entraram na lista: ${S.esperaIn.length} · agendados a partir da lista: ${S.agendados.length}`, { s: 9.5 });
  // Comprar e consertar
  titulo('Comprar e', 'consertar');
  texto(`Anotados: ${S.compAnot.length} · resolvidos: ${S.compResol.length}`, { s: 9.5 });
  for(const c of S.compAnot.slice(0, 40)) texto(`${c.urgencia}  ·  ${c.tipo}: ${c.descricao}`, { s: 9 });
  // Pendências e ideias
  if(S.itensCriados.length){ titulo('Pendências e', 'ideias'); for(const i of S.itensCriados.slice(0, 40)) texto(`${SEC[i.secao].nome.replace(/s$/, '')}: ${i.titulo}`, { s: 9 }); }
  const nomeArq = nomePdf(`VM-relatorio-${per.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}-${ini}${pessoa ? '-' + primeiro(pessoa.nome) : ''}.pdf`);
  const blob = doc.output('blob');
  relUltimo = { blob, nome: nomeArq, per, ini, fim };
  // cópia para o dono
  try{
    const path = `${ini}/${per.normalize('NFD').replace(/[̀-ͯ]/g,'')}-${pessoaId || 'equipe'}-${Date.now()}.pdf`;
    const up = await sb.storage.from('relatorios').upload(path, blob, { contentType: 'application/pdf' });
    if(!up.error){ const r = await sb.from('relatorios').insert({ periodo: per, ini, fim, pessoa: pessoaId || null, pessoa_nome: pessoa ? pessoa.nome : '', path, gerado_por: eu.id, gerado_nome: primeiro(eu.nome) }).select(); if(!r.error && r.data?.[0]) relLista.unshift(r.data[0]); }
  }catch(e){}
  atual = null; cliAtual = null; cliMsg = null;
  $('#frm').innerHTML = `<h2>PDF <span style="color:var(--teal)">pronto</span></h2>
  <p style="margin:0;color:#cfcfcf">Relatório ${esc(NOME_PER[per])} · ${esc(rotIntervalo(ini, fim))} · ${esc(nomeP)}</p>
  ${relUltimoAn ? `<div class="anl"><span class="chip s-${relUltimoAn.cls==='Positivo'?'ok':relUltimoAn.cls==='Médio'?'novo':'urg'}">${relUltimoAn.cls}</span><span>Pontuação ${relUltimoAn.pts}/100</span></div>${relUltimoAn.melhorar.length ? `<ul class="anl-l">${relUltimoAn.melhorar.slice(0,3).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}` : ''}
  ${FN ? `<p style="margin:0;font-size:13px;color:var(--yel)">${valores ? 'Este PDF tem os valores do caixa. Não envie no grupo da equipe.' : 'Os valores do caixa não saem neste PDF. O Vinicius vê no app.'}</p>` : ''}
  <p style="margin:0;font-size:13px;color:var(--mut)">${valores ? 'Baixe para guardar.' : navigator.canShare ? 'Toque em <b>Enviar no grupo</b> e escolha o grupo da equipe no WhatsApp.' : 'Baixe o PDF e anexe no grupo da equipe no WhatsApp.'} Uma cópia fica salva para o Vinicius.</p>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Fechar</button><button type="button" class="btn g" id="relBaixar">Baixar</button>${valores ? '' : navigator.canShare ? '<button type="button" class="btn wa" id="relShare">Enviar no grupo</button>' : '<a class="btn wa" href="https://web.whatsapp.com/" target="_blank" rel="noopener">Abrir WhatsApp</a>'}</div></div>`;
  if(!$('#dlg').open) $('#dlg').showModal(); render();
}
function baixarUltimo(){ if(!relUltimo) return; const u = URL.createObjectURL(relUltimo.blob), a = document.createElement('a'); a.href = u; a.download = relUltimo.nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
async function compartilharUltimo(){
  if(!relUltimo) return; const f = new File([relUltimo.blob], relUltimo.nome, { type: 'application/pdf' });
  try{ if(navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: relUltimo.nome }); else baixarUltimo(); }catch(e){ if(e.name !== 'AbortError') baixarUltimo(); }
}

/* ================= IMPORTAR PLANILHAS (central) ================= */
const TIPOS_PLANILHA = [
  {id:'clientes', nome:'Clientes', ic:'clientes', desc:'Cadastro de clientes do sistema da barbearia (nome, WhatsApp, nascimento, última visita). Importar de novo só atualiza e acrescenta os novos.'},
  {id:'financeiro', nome:'Financeiro (comandas e assinaturas)', ic:'financeiro', desc:'Relatório do sistema com ID da comanda, Profissional, Cliente, Tipo, Valor e Data. Pode mandar vários meses: o que já foi importado não duplica. Só dono e quem ele liberar.'},
  {id:'cashbarber', nome:'Relatórios do Cash Barber', ic:'cashbarber', desc:'Agendamentos e faltas (03), ausentes (16), cancelados com motivo (21), vendas do Club (22 e 30), pré-cancelados, aniversariantes (14), frequência (05), sem preferência (33), captação (11) e recompras. O app reconhece cada um sozinho.'},
  {id:'club', nome:'Contratos VM Club', ic:'vmclub', desc:'Relatório de contratos ativos do Cel Cash. Substitui a lista de assinantes inteira pela nova.'}
];
function viewImportar(){
  const quandoClub = assin[0]?.importado_em ? new Date(assin[0].importado_em).toLocaleDateString('pt-BR') : '';
  const info = { clientes: clientesOk ? `${clientes.length.toLocaleString('pt-BR')} clientes no app` : 'Falta criar a tabela (schema-clientes.sql)',
    financeiro: !finOk ? 'Falta criar a tabela ('+SQL_NOVO+')' : !finCarr ? 'Pronto para importar' : finTotal ? `${finTotal.toLocaleString('pt-BR')} lançamentos no app` : finAviso || 'Nada importado ainda',
    cashbarber: !cbOk ? 'Falta criar a tabela (schema-cashbarber.sql)' : !cbCarr ? 'Pronto para importar' : cb.length ? `${cb.length.toLocaleString('pt-BR')} linhas de relatórios no app` : 'Nada importado ainda',
    club: !assinOk ? 'Falta criar a tabela (schema-vmclub.sql)' : assin.length ? `${assin.length} contratos · importado em ${esc(quandoClub)}` : 'Nenhum contrato importado ainda' };
  return `<div class="hd"><h1>Importar <em>planilhas</em></h1></div>${brush}${ROBO_PAUSADO ? "" : blocoAtualizar()}${blocoBM()}${gestao() ? blocoBaixar() : ''}
  <details class="bm-av imp-av"${gestao() ? '' : ' open'}><summary>Avançado: importar uma planilha por vez</summary>
  <p class="lead">Escolha ou arraste a planilha (CSV ou Excel). O app reconhece sozinho se é de clientes ou de contratos e mostra um resumo antes de salvar.</p>
  <button type="button" class="drop" id="importarAuto">${IC(ICONES.importar)}<b>Escolher planilha</b><span>ou arraste o arquivo para cá</span></button>
  <h2 class="s">Tipos de planilha</h2>
  <div class="list">${TIPOS_PLANILHA.filter(t => t.id !== 'financeiro' || pode('financeiro')).map(t => `<div class="cli imp"><div class="cli-main" style="cursor:default"><h3>${IC(ICONES[t.ic])} ${esc(t.nome)}</h3>
    <p>${esc(t.desc)}</p><div class="meta"><span>${info[t.id]}</span></div></div>
    <div class="cli-acts"><button class="btn g" type="button" data-imptipo="${t.id}">Importar</button></div></div>`).join('')}
    <div class="cli imp"><div class="cli-main" style="cursor:default"><h3>${IC('<path d="M12 5v14M5 12h14"/>')} Outra planilha</h3><p>Tem outro relatório que quer ver aqui (agenda, caixa, produtos)? Me manda o arquivo que eu preparo a importação dele também.</p></div></div>
  </div</details>`;
}
async function lerAuto(arquivo){
  await carregaSheetJS();
  const wb = await abrePlanilha(arquivo);
  const linhas = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {defval:'', raw:false});
  if(!linhas.length) throw new Error('A planilha está vazia.');
  const cabs = Object.keys(linhas[0]).map(normCab);
  const tem = f => cabs.some(f);
  if(ehVendasCel(cabs)) return lerVendasCel(linhas, arquivo.name);
  const tcb = tipoCB(cabs); if(tcb) return lerCashBarber(tcb, linhas, arquivo.name);
  if(tem(h => h.includes('comanda')) && tem(h => h === 'tipo' || h.includes('valor'))) return lerFinanceiro(linhas, arquivo.name);
  if(tem(h => h.includes('plano')) && tem(h => h.includes('venc') || h.includes('valor') || h.includes('status'))){
    if(!gestao() || !assinOk) throw new Error('A tabela de assinantes ainda não existe no banco.');
    return lerContratos(arquivo);
  }
  if(tem(h => h.includes('nome') || h === 'cliente') && tem(h => ['whats','celular','telefone','fone','contato'].some(p => h.includes(p)))){
    if(!clientesOk) throw new Error('A tabela de clientes ainda não existe no banco.');
    return lerPlanilha(arquivo);
  }
  throw new Error('Não reconheci essa planilha. Ela precisa ter colunas de nome e telefone (clientes) ou de plano e vencimento (contratos).');
}
async function lerArquivo(f){
  try{ if(modoArquivo === 'club') await lerContratos(f); else if(modoArquivo === 'financeiro' || modoArquivo === 'cashbarber') await lerAuto(f); else if(modoArquivo === 'auto') await lerAuto(f); else await lerPlanilha(f); }
  catch(x){ toast(x.message || 'Não consegui ler a planilha.'); }
}

/* ================= CLIENTES NOVOS ================= */
let novos = [], novosOk = true, filtroNovos = 'todos', novoAtual = null;
async function carregarNovos(){
  if(!gestao()) return;
  const r = await sb.from('clientes_novos').select('*').order('primeiro_atendimento', {ascending:false}).range(0, 4999);
  if(r.error){ novosOk = false; novos = []; return; } novosOk = true; novos = r.data;
}
const assinDeNovo = n => n.telefone ? assin.find(a => a.telefone === n.telefone) : null;
const novosDoMes = (m = anoMes()) => novos.filter(n => (n.primeiro_atendimento || '').slice(0,7) === m);
const barbeirosLista = () => [...new Set([...perfis.filter(p => p.aprovado && p.papel !== 'recepcao').map(p => p.nome), ...novos.map(n => n.barbeiro)].filter(Boolean))].sort((a,b) => a.localeCompare(b));
const MODELOS_NOVO = [
  {id:'boasvindas', nome:'Boas-vindas', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Obrigado por vir cortar com a gente{com}! Esperamos que tenha curtido. Salva nosso número: por aqui você marca seu próximo horário rapidinho.'},
  {id:'avaliacao', nome:'Pedir avaliação', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Como ficou o corte? Se puder, deixa sua avaliação no Google pra gente. Ajuda muito!'},
  {id:'club', nome:'Oferta VM Club', txt:'Olá, {nome}! Aqui é da VM BARBEARIA. Que tal manter o visual sempre em dia? No VM Club você tem os planos Start, Prime e Black, com um valor fixo por mês e descontos em produtos e serviços extras. Quer que eu te mostre qual combina com você?'}
];
const txtNovo = (m, n) => preenche(m.txt.replace('{com}', n.barbeiro ? ' com o ' + n.barbeiro.split(' ')[0] : ''), n);
// ---- Clientes novos (05/12, pedido dele): período, quem VEIO x quem só fez cadastro, novos assinantes com boas-vindas do plano ----
let novPer = 'mes', novDe = '', novAte = '', novAba = 'clientes';
function perNovos(){
  const h = hoje(), m = anoMes();
  if(novPer === 'semana'){ const d = new Date(h + 'T12:00'), dw = (d.getDay() + 6) % 7; return { ini: addDias(h, -dw), fim: h, rot: 'esta semana' }; }
  if(novPer === '7d') return { ini: addDias(h, -6), fim: h, rot: 'últimos 7 dias' };
  if(novPer === 'mesant'){ const a = addMes(m, -1); return { ini: a + '-01', fim: ultDia(a), rot: nomeMes(a) }; }
  if(novPer === 'datas' && novDe && novAte) return { ini: novDe <= novAte ? novDe : novAte, fim: novDe <= novAte ? novAte : novDe, rot: `${fmtData(novDe)} a ${fmtData(novAte)}` };
  return { ini: m + '-01', fim: h, rot: 'este mês' };
}
// veio na barbearia: tem última visita na planilha, atendimento finalizado no Cash Barber ou barbeiro marcado
function veioNovo(n){
  const c = clientes.find(x => x.codigo === n.codigo); if(c && c.ultima_visita) return c.ultima_visita;
  const k = normCab(n.nome || ''); if(k){ const ag = cbDe('agendamentos').find(x => /finaliz/i.test(x.dados.status || '') && normCab(nomeAg(x.dados.cliente)) === k); if(ag) return ag.dia; }
  return n.barbeiro ? (n.primeiro_atendimento || '') : null;
}
const PLANO_INCLUI = {
  Start: 'até 4 serviços por mês, de segunda a quarta, agenda liberada toda semana, 8% de desconto em produtos e serviços extras e descontos nos parceiros',
  Prime: 'serviços ilimitados de segunda a sábado, agenda liberada toda semana, 10% de desconto em produtos e serviços extras e descontos nos parceiros',
  Black: 'serviços ilimitados de segunda a sábado, agenda liberada o mês todo com prioridade, até 4 horários agendados de uma vez, 10% de desconto em produtos e extras, descontos exclusivos Black e nos parceiros'
};
const linkAg = () => (cfg && cfg.link_agenda) || '';
const comLink = t => linkAg() ? `${t} Para marcar seus próximos horários é só usar este link: ${linkAg()}` : t;
const tipoPlano = p => /barba/i.test(p) && /corte/i.test(p) ? 'Corte e Barba' : /barba/i.test(p) ? 'Barba' : 'Corte';
// Página de boas-vindas de cada plano (22/12, pedido dele): 9 links em /bem-vindo, gerados por scripts/gerar-bem-vindo.js
const BV_URL = 'https://barbeariavm.com.br/bem-vindo/', BV_PLANOS = ['Start', 'Prime', 'Black'], BV_SERV = ['Corte', 'Barba', 'Corte e Barba'];
const bvLink = (plano, serv, nome) => { const n = primeiro(nome || ''); return BV_URL + (plano + '-' + serv).toLowerCase().replace(/ /g, '-') + (/^[A-Za-zÀ-ÿ'-]{2,20}$/.test(n) ? '?n=' + encodeURIComponent(n) : ''); };
// Uma mensagem só para tudo: o texto de Mensagens > Novos assinantes (dá para mudar lá)
const bvMsg = (plano, serv, nome) => { let t = dispModelo(DISP.find(x => x.k === 'bvclub')); const link = bvLink(plano, serv, nome); if(!nome) t = t.replace(/,?\s*\{nome\}/gi, '');
  t = dispFill(t, { nome: nome || '', plano: plano + ' ' + serv, inclui: PLANO_INCLUI[plano] }).replace(/\{pagina\}/gi, link); return t.includes(link) ? t : t + '\n' + link; };
const msgAssinante = v => BV_PLANOS.includes(familia(v.dados.plano || '')) ? bvMsg(familia(v.dados.plano), tipoPlano(v.dados.plano), v.dados.nome)
  : comLink(`Olá, ${primeiro(v.dados.nome)}! Seja muito bem-vindo ao VM Club! 🎉 Obrigado por confiar na VM BARBEARIA. Seu plano ${v.dados.plano} já está ativo.`);
// ---- Página "Boas-vindas VM Club" (22/12, pedido dele): os 9 links, a mensagem e a prévia do WhatsApp ----
const bvS = { nome: '', tel: '', plano: 'Start', serv: 'Corte' };
const bvSlug = (p, s) => (p + '-' + s).toLowerCase().replace(/ /g, '-');
const bvTel = () => { const t = numWa(bvS.tel); return /^55\d{10,11}$/.test(t) ? t : ''; };
const bvPrevia = () => `<b>Como chega no WhatsApp</b><div class="pq-wa-bolha"><div class="pq-wa-card"><img src="bem-vindo/${bvSlug(bvS.plano, bvS.serv)}/capa.jpg?v=2" alt=""><div><strong>Aí sim! Agora você faz parte do VM Club</strong><span>Seu plano ${esc(bvS.plano)} ${esc(bvS.serv)}: o que está incluso, como agendar e as regras.</span><small>barbeariavm.com.br</small></div></div><p>${esc(bvMsg(bvS.plano, bvS.serv, bvS.nome)).replace(/\n/g, '<br>')}</p></div>`;
const bvEnviar = () => `<a class="btn pr" target="_blank" rel="noopener" data-bv="wa" href="${esc(waTxt({ telefone: bvTel() }, bvMsg(bvS.plano, bvS.serv, bvS.nome)))}" ${bvTel() ? lg('Mensagens', 'Novos assinantes', bvS.nome || 'Novo assinante', bvTel()) : ''}>Enviar no WhatsApp</a>`;
const bvChips = (k, l) => `<div class="pf-chips">${l.map(x => `<button type="button" data-bvset="${k}" data-v="${x}" aria-pressed="${bvS[k] === x}">${x}</button>`).join('')}</div>`;
function viewBoasVindas(){
  return `<div class="hd"><div><p class="eyebrow">Para quem acabou de assinar</p><h1>Boas-vindas <em>VM Club</em></h1></div></div>${brush}
  <div class="bv-grid"><div class="chart ds-box bv-box"><h3>Montar a mensagem</h3>
    <label>Primeiro nome do cliente<input id="bvNome" maxlength="40" autocomplete="off" placeholder="Ex.: Carlos" value="${esc(bvS.nome)}"></label>
    <span class="bv-rot">Plano</span>${bvChips('plano', BV_PLANOS)}<span class="bv-rot">Serviço</span>${bvChips('serv', BV_SERV)}
    <label>WhatsApp com DDD (opcional)<input id="bvTel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="Ex.: 16 99999-9999" value="${esc(bvS.tel)}"><small>Sem o número, o WhatsApp abre para você escolher o contato.</small></label>
    <div class="ds-acts"><span id="bvEnv">${bvEnviar()}</span><button type="button" class="btn g" data-bv="msg">Copiar mensagem</button></div>
    <p class="count">Para mudar o texto: Mensagens, grupo Novos assinantes.</p></div>
  <div class="pq-wa" id="bvPrev">${bvPrevia()}</div></div>
  <h2 class="s">Os 9 links</h2><p class="count">Um para cada plano e serviço. Aqui eles vão sem o nome do cliente.</p>
  <div class="bv-links">${BV_PLANOS.map(p => `<div class="chart"><h3>${p}</h3>${BV_SERV.map(s => `<div class="bv-lk"><span>${s}</span><button type="button" class="btn g" data-bvcopia="${p}|${s}">Copiar link</button><a class="btn g" target="_blank" rel="noopener" href="/bem-vindo/${bvSlug(p, s)}?previa=1">Abrir</a></div>`).join('')}</div>`).join('')}</div>`;
}
const bvAtualiza = () => { $('#bvPrev').innerHTML = bvPrevia(); $('#bvEnv').innerHTML = bvEnviar(); };
document.addEventListener('input', e => { if(e.target.id === 'bvNome') bvS.nome = e.target.value.trim(); else if(e.target.id === 'bvTel') bvS.tel = e.target.value; else return; bvAtualiza(); });
document.addEventListener('click', async e => {
  const c = e.target.closest('[data-bvset]'); if(c){ bvS[c.dataset.bvset] = c.dataset.v; document.querySelectorAll(`[data-bvset="${c.dataset.bvset}"]`).forEach(x => x.setAttribute('aria-pressed', x === c)); bvAtualiza(); return; }
  const b = e.target.closest('[data-bv],[data-bvcopia]'); if(!b) return;
  if(b.dataset.bv === 'wa'){ if(bvS.tel.trim() && !bvTel()){ e.preventDefault(); toast('Confira o WhatsApp: precisa do DDD e do número.'); } return; }
  const [p, s] = (b.dataset.bvcopia || '').split('|'), t = p ? bvLink(p, s, '') : bvMsg(bvS.plano, bvS.serv, bvS.nome);
  try{ await navigator.clipboard.writeText(t); toast(p ? 'Link copiado! É só colar no WhatsApp.' : 'Mensagem copiada! É só colar no WhatsApp.'); }catch(x){ prompt('Copie:', t); } });
const MODELOS_VEIO = [
  { id: 'obrigado', nome: 'Agradecer a visita', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Muito obrigado pela visita{com}! Foi um prazer te receber. Esperamos te ver de novo em breve.' },
  { id: 'avaliacao', nome: 'Pedir avaliação', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Como ficou o corte? Se puder, deixa sua avaliação no Google pra gente. Ajuda muito!' },
  { id: 'club', nome: 'Oferta VM Club', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Que tal manter o visual sempre em dia? No VM Club você tem os planos Start, Prime e Black, com um valor fixo por mês e descontos em produtos e serviços extras. Quer que eu te mostre qual combina com você?' }
];
const MODELOS_CAD = [
  { id: 'convite', nome: 'Convidar para o 1º horário', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Vimos que você fez seu cadastro com a gente, obrigado! Que tal marcar seu primeiro horário? Vai ser um prazer te receber.' }
];
function viewNovos(){
  const cab = `<div class="hd"><div><p class="eyebrow">Quem chegou na barbearia</p><h1>Clientes <em>novos</em></h1></div></div>${brush}`;
  if(!novosOk) return cab + `<div class="empty">Falta criar a tabela de clientes novos no banco.<br>Rode o arquivo <b>schema-importacao-diaria-novos.sql</b> no SQL Editor do Supabase.</div>`;
  const P = perNovos(), noP = d => d && d >= P.ini && d <= P.fim;
  const doP = novos.filter(n => noP(n.primeiro_atendimento)), vieram = doP.filter(n => veioNovo(n)), cad = doP.filter(n => !veioNovo(n));
  const assinP = cbDe('vendas').filter(v => noP(v.dia)).sort((a, b) => b.dia.localeCompare(a.dia));
  const viraram = doP.filter(assinDeNovo), semB = vieram.filter(n => !n.barbeiro);
  const per = `<div class="nv-per"><div class="filt">${[['semana', 'Esta semana'], ['7d', '7 dias'], ['mes', 'Este mês'], ['mesant', 'Mês passado'], ['datas', 'Escolher datas']].map(([k, t]) => `<button data-novper="${k}" aria-pressed="${novPer === k}">${t}</button>`).join('')}</div>
    ${novPer === 'datas' ? `<div class="two nv-datas"><label>De<input type="date" id="novDe" value="${esc(novDe)}" max="${hoje()}"></label><label>Até<input type="date" id="novAte" value="${esc(novAte)}" max="${hoje()}"></label></div>` : ''}</div>`;
  const abas = `<div class="filt nv-abas"><button data-novaba="clientes" aria-pressed="${novAba === 'clientes'}">Clientes novos (${doP.length})</button><button data-novaba="assinantes" aria-pressed="${novAba === 'assinantes'}">Novos assinantes (${assinP.length})</button></div>`;
  const linkBox = admin() ? `<div class="nv-link"><label>Link para o cliente agendar (vai no fim das mensagens)<input id="novLink" maxlength="300" value="${esc(linkAg())}" placeholder="Cole aqui o link de agendamento da barbearia"></label><button type="button" class="btn g" data-novlink="1">Salvar link</button></div>` : '';
  if(novAba === 'assinantes'){
    const fams = {}; for(const v of assinP){ const f = familia(v.dados.plano); fams[f] = (fams[f] || 0) + 1; }
    return cab + per + abas + `<p class="lead">Quem fechou plano do VM Club ${esc(P.rot)} (relatório Vendas novas do Club). Toque em <b>Boas-vindas</b> para abrir o WhatsApp com a mensagem e o link da página do plano dele. Acabou de assinar e não está na lista? <button class="lnk" type="button" data-tab="boasvindas">Abrir Boas-vindas</button></p>
    <div class="flow"><div><strong>${assinP.length}</strong><span>novos assinantes</span></div>${FAM_ORDEM.filter(f => fams[f]).map(f => `<div><strong>${fams[f]}</strong><span>${esc(f)}</span></div>`).join('')}</div>${linkBox}
    <div class="list">${assinP.length ? assinP.slice(0, 200).map((v, i) => `<div class="cli"><div class="cli-main"><h3>${esc(v.dados.nome || 'Sem nome')}</h3><div class="meta"><span>fechou ${esc(fmtData(v.dia))}</span><span>${esc(v.dados.plano || '')}</span>${v.dados.tel ? `<span class="tel">${esc(fmtTel(v.dados.tel))}</span>` : ''}</div></div>
      <div class="cli-acts"><span class="chip s-ok">${esc(familia(v.dados.plano))}</span>${v.dados.tel ? `<a class="btn wa" href="${esc(waTxt({ telefone: v.dados.tel }, msgAssinante(v)))}" target="_blank" rel="noopener" ${lg('Novo assinante', 'Boas-vindas do plano', v.dados.nome, v.dados.tel)}>Boas-vindas</a>` : '<span class="chip s-off">sem telefone</span>'}</div></div>`).join('')
      : `<div class="empty">${cbCarr ? 'Nenhuma venda nova do Club neste período. Elas chegam pelo relatório "Vendas novas do Club" que o robô Bold baixa.' : 'Carregando…'}</div>`}</div>`;
  }
  let l = filtroNovos === 'vieram' ? vieram : filtroNovos === 'cadastro' ? cad : filtroNovos === 'sembarbeiro' ? semB : filtroNovos === 'assinantes' ? viraram : doP;
  const porB = {}; for(const n of vieram){ const k = n.barbeiro || 'Sem barbeiro'; porB[k] = porB[k] || { n: 0, a: 0 }; porB[k].n++; if(assinDeNovo(n)) porB[k].a++; }
  const rk = Object.entries(porB).sort((a,b) => b[1].n - a[1].n), conv = vieram.length ? Math.round(viraram.length / vieram.length * 100) : 0;
  return cab + per + abas + `<p class="lead">Quem apareceu pela primeira vez na planilha de clientes ${esc(P.rot)}. <b>Vieram</b> = já foram atendidos; <b>Só cadastro</b> = se cadastraram mas ainda não vieram. Toque em WhatsApp para mandar a mensagem pronta.</p>
  <div class="flow"><div><strong>${doP.length}</strong><span>clientes novos</span></div><div><strong class="t-up">${vieram.length}</strong><span>vieram na barbearia</span></div><div><strong class="t-mid">${cad.length}</strong><span>só fizeram cadastro</span></div><div><strong>${viraram.length}</strong><span>viraram assinante (<span class="${conv >= 20 ? 't-up' : conv >= 10 ? 't-mid' : 't-down'}">${conv}%</span>)</span></div></div>${linkBox}
  ${rk.length ? `<div class="chart"><h3>Clientes novos que vieram, por barbeiro</h3>${hbarras(rk.map(([k, v]) => ({ rotulo: k + (v.a ? ` · ${v.a} assinou` : ''), v: v.n })))}</div>` : ''}
  <div class="filt">${[['todos', 'Todos', doP.length], ['vieram', 'Vieram', vieram.length], ['cadastro', 'Só cadastro', cad.length], ['sembarbeiro', 'Sem barbeiro', semB.length], ['assinantes', 'Viraram assinante', viraram.length]].map(([k, t, q]) => `<button data-fnovos="${k}" aria-pressed="${filtroNovos === k}">${t} (${q})</button>`).join('')}</div>
  <div class="list">${l.length ? l.slice(0,200).map(n => { const a = assinDeNovo(n), v = veioNovo(n);
    return `<div class="cli"><button class="cli-main" type="button" data-novo="${esc(n.id)}"><h3>${esc(n.nome || 'Sem nome')}</h3>
    <div class="meta"><span>${v ? 'veio ' + esc(fmtData(v)) : 'cadastro ' + esc(fmtData(n.primeiro_atendimento))}</span>${v ? `<span>${n.barbeiro ? 'com ' + esc(n.barbeiro) : '<b class="t-down">marcar barbeiro</b>'}</span>` : ''}${n.telefone ? `<span class="tel">${esc(fmtTel(n.telefone))}</span>` : ''}</div>
    ${n.obs ? `<p class="obs">${esc(n.obs)}</p>` : ''}</button>
    <div class="cli-acts">${v ? '<span class="chip s-ok">Veio</span>' : '<span class="chip s-off">Só cadastro</span>'}${a ? `<span class="chip s-ok">Assinante ${esc(familia(a.plano))}</span>` : ''}${n.telefone ? `<button class="btn wa" type="button" data-msgnovo="${esc(n.id)}">WhatsApp</button>` : ''}</div></div>`; }).join('')
    : `<div class="empty">${filtroNovos === 'todos' ? `Nenhum cliente novo ${esc(P.rot)}. Eles aparecem quando a planilha de clientes é importada.` : 'Ninguém aqui.'}</div>`}</div>`;
}
function abrirNovo(id){
  const n = novos.find(x => x.id === id); if(!n) return; novoAtual = n; cliMsg = null; cliAtual = null; atual = null;
  const a = assinDeNovo(n);
  $('#frm').innerHTML = `<h2>${esc(n.nome || 'Cliente novo')}</h2>
  <p style="margin:0;color:var(--mut);font-size:13px">1º atendimento ${esc(fmtData(n.primeiro_atendimento))}${n.telefone ? ' · ' + esc(fmtTel(n.telefone)) : ''} · ${a ? 'assinante ' + esc(familia(a.plano)) : 'ainda não é assinante'}</p>
  <div class="two"><label>Quem atendeu<input id="n-barb" list="barbs" maxlength="60" value="${esc(n.barbeiro)}" placeholder="Nome do barbeiro"></label><label>1º atendimento<input id="n-dia" type="date" value="${esc(n.primeiro_atendimento || '')}" max="${hoje()}"></label></div>
  <datalist id="barbs">${barbeirosLista().map(x => `<option value="${esc(x)}">`).join('')}</datalist>
  ${pesqNovoHtml(n)}
  <label>Anotações<textarea id="n-obs" rows="3" placeholder="Ex.: gostou do degradê, quer voltar a cada 15 dias">${esc(n.obs)}</textarea></label>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="novo-ok">Salvar</button></div></div>`;
  $('#dlg').showModal();
}
function pesqNovoHtml(n){
  const c = pesqConv.find(x => x.novo_id === n.id), r = c ? pesqResp.find(x => x.token === c.token) : (n.telefone ? pesqResp.find(x => !x.token && x.telefone && tel9(x.telefone) === tel9(n.telefone)) : null);
  if(!r) return c ? '<p class="pq-dica">Pesquisa enviada, ainda sem resposta.</p>' : '';
  const i = pesqInfo(r); return `<div class="pq-ficha"><b>Pesquisa: ${esc(VM_PESQ.DESTINOS[i.destino].nome)}${i.plano ? ' · VM Club ' + esc(i.plano) : ''}${i.extra ? ' · Oferecer extra' : ''}</b><div class="pq-res">${pesqResumo(r)}</div></div>`;
}
function abrirMsgNovo(id){
  const n = novos.find(x => x.id === id); if(!n) return; cliMsg = null; cliAtual = null; atual = null;
  const base = veioNovo(n) ? MODELOS_VEIO : MODELOS_CAD, lista = (assinDeNovo(n) ? base.filter(m => m.id !== 'club') : base).map(m => ({ ...m, txt: m.id === 'obrigado' || m.id === 'convite' ? comLink(m.txt) : m.txt }));
  $('#frm').innerHTML = `<h2>Mensagem para <span style="color:var(--teal)">${esc(primeiro(n.nome) || 'cliente')}</span></h2>
  <p style="margin:0;color:var(--mut);font-size:13px">Toque numa mensagem para abrir o WhatsApp já com o texto.</p>
  ${ultimoContatoTxt(n.telefone)}<div class="msgs">${lista.map(m => `<a class="msg" href="${esc(waTxt(n, txtNovo(m, n)))}" target="_blank" rel="noopener" data-fecha="1" ${lg('Cliente novo', m.nome, n.nome, n.telefone)}><b>${esc(m.nome)}</b><span>${esc(txtNovo(m, n))}</span></a>`).join('')}</div>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Fechar</button></div></div>`;
  $('#dlg').showModal();
}
async function salvarNovo(b){
  if(!novoAtual) return; b.disabled = true;
  const up = { barbeiro: $('#n-barb').value.trim().slice(0,60), obs: $('#n-obs').value.trim().slice(0,2000) }; if($('#n-dia').value) up.primeiro_atendimento = $('#n-dia').value;
  const r = await sb.from('clientes_novos').update(up).eq('id', novoAtual.id).select();
  if(r.error || !r.data?.length){ toast('Não consegui salvar: ' + (r.error?.message || 'sem permissão')); b.disabled = false; return; }
  Object.assign(novoAtual, r.data[0]); novoAtual = null; $('#dlg').close(); toast('Salvo'); render();
}

/* ================= PESQUISA DO CLIENTE NOVO (08/12, pedido dele): link público + respostas com o que fazer + editar perguntas ================= */
let pesqResp = [], pesqConv = [], pesqOk = true, pesqCarr = false, pesqIndo = false, pesqAba = 'respostas', pesqFiltro = 'fazer', pesqQ = null, pesqQi = -1, pesqTok = {};
async function carregarPesq(){
  const [a, b] = await Promise.all([sb.from('pesquisa_respostas').select('*').order('criado_em', { ascending: false }).range(0, 1999), sb.from('pesquisa_convites').select('*').order('criado_em', { ascending: false }).range(0, 3999)]);
  if(a.error || b.error){ pesqOk = false; return; } pesqOk = true; pesqResp = a.data || []; pesqConv = b.data || [];
}
const pqEnt = () => tab === 'entrevista';
const pesqPergDe = m => m === 'ent' ? VM_ENT.lerPerguntas(cfg && cfg.entrevista_perguntas) : VM_PESQ.lerPerguntas(cfg && cfg.pesquisa_perguntas);
const pesqPerg = () => pqEnt() ? VM_ENT.lerPerguntas(cfg && cfg.entrevista_perguntas) : VM_PESQ.lerPerguntas(cfg && cfg.pesquisa_perguntas);
// Links enviados a clientes usam o domínio próprio; no demo ficam no endereço aberto.
const DOMINIO = 'https://barbeariavm.com.br', siteBase = () => window.VM_DEMO ? location.origin : DOMINIO;
// Textos salvos antes do domínio próprio podem ter o endereço antigo das páginas públicas.
const linkNovo = t => typeof t === 'string' ? t.replace(/(?:https?:\/\/)?(?:vmbarbearia|vm-gestao-two)\.vercel\.app(?=\/(?:p|links|nps|primeira-vez|historia|contrato|pesquisa|entrevista|bem-vindo)(?![\w-]))/g, DOMINIO) : t;
const pesqBase = () => siteBase() + '/pesquisa/';
const pesqLink = tok => pesqBase() + (window.VM_DEMO || tok ? '?' : '') + (tok ? 'c=' + tok : '') + (window.VM_DEMO ? (tok ? '&' : '') + 'demo=1' : '');
const diaSP = t => t ? new Date(t).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }) : '';
const pesqNovoToken = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', r = new Uint32Array(10); crypto.getRandomValues(r); return [...r].map(x => A[x % A.length]).join(''); };
const tel9 = t => soDig(t).slice(-9);
const tel55 = t => { const d = soDig(t); return d && d.length <= 11 ? '55' + d : d; };
function pesqInfo(x){
  const d = VM_PESQ.destino(x.perguntas || pesqPerg(), x.respostas || {}); if(x.telefone && soDig(x.telefone).length <= 11) x.telefone = tel55(x.telefone);
  const nv = x.token ? novos.find(n => (pesqConv.find(c => c.token === x.token) || {}).novo_id === n.id) : (x.telefone ? novos.find(n => n.telefone && tel9(n.telefone) === tel9(x.telefone)) : null);
  const barbeiro = x.barbeiro || (nv && nv.barbeiro) || '', base = (nv && nv.primeiro_atendimento) || String(x.criado_em || '').slice(0, 10);
  return { ...d, barbeiro, nv, chamarEm: base ? addDias(base, 25) : '' };
}
const PESQ_MSG = {
  plano: (x, i) => { const f = i.plano.split(' ')[0], inc = PLANO_INCLUI[f]; return `Olá, ${primeiro(x.nome)}! Aqui é da VM BARBEARIA. Obrigado por responder nossa pesquisa! Como você corta com frequência, o VM Club ${i.plano} combina muito com você${inc ? ': ' + inc : ''}. Quer que eu te explique como funciona?`; },
  chamar: (x) => comLink(`Olá, ${primeiro(x.nome)}! Aqui é da VM BARBEARIA. Obrigado por responder nossa pesquisa! Já está chegando a hora do próximo corte. Quer deixar seu horário marcado?`),
  atencao: (x) => `Olá, ${primeiro(x.nome)}! Aqui é o Vinicius, da VM BARBEARIA. Vi sua resposta na nossa pesquisa e quero muito entender o que podemos melhorar. Posso te ligar rapidinho?`
};
const PESQ_TXT0 = 'Olá, {nome}! Foi um prazer te atender aqui na VM BARBEARIA, esperamos ter você aqui mais vezes.\n\nVocê poderia responder este formulário rapidinho? Não gasta 2 minutinhos e será muito bom pra gente:\n{link}';
const pesqMsg = (nome, link, modelo) => { let t = modelo || dispModelo(DISP.find(x => x.k === 'pesqnovos')); if(!nome) t = t.replace(/,?\s*\{nome\}/gi, ''); t = t.replace(/\{nome\}/gi, nome).replace(/\{link\}/gi, link); return t.includes(link) ? t : t + '\n' + link; };
const pesqEnvio = (n, link) => pesqMsg(primeiro(n.nome), link);
const pesqPreviaMsg = (link, modelo, nome = 'João') => `<div class="pq-wa"><b>Prévia da mensagem no WhatsApp</b><div class="pq-wa-bolha"><div class="pq-wa-card"><img src="pesquisa/capa.jpg?v=4" alt=""><div><strong>Como foi o seu atendimento na VM?</strong><span>Sua opinião em 30 segundos. Ajude a gente a te atender cada vez melhor.</span><small>barbeariavm.com.br</small></div></div><p>${esc(pesqMsg(nome, link, modelo)).replace(/\n/g, '<br>')}</p></div><small>O nome e o link pessoal de cada cliente entram sozinhos. A imagem aparece quando a mensagem é enviada.</small></div>`;
const pesqTxtResp = (q, v) => q.tipo === 'nota' ? v + ' de ' + VM_PESQ.maxNota(q) : Array.isArray(v) ? v.join(', ') : String(v);
function pesqResumo(x){
  const l = VM_PESQ.lerPerguntas(x.perguntas || pesqPerg()), r = x.respostas || {};
  return l.filter(q => r[q.id] !== undefined && r[q.id] !== '' && !(Array.isArray(r[q.id]) && !r[q.id].length)).map(q => `<span><b>${esc(q.texto.replace(/[?:]$/, ''))}:</b> ${esc(pesqTxtResp(q, r[q.id]))}</span>`).join('');
}
// ---- Enviar para qualquer cliente: nome + WhatsApp, com link pessoal (22/12, pedido dele) ----
const pqS = { nome: '', tel: '', tk: '' };
const pqSTel = () => { const t = numWa(pqS.tel); return /^55\d{10,11}$/.test(t) ? t : ''; };
const pqSResp = () => { const t = pqSTel(); return t ? pesqResp.find(r => r.telefone && tel9(r.telefone) === tel9(t)) : null; };
// Mesmo WhatsApp já convidado e sem resposta: usa o link que ele já tem
function pqSConv(){ const t = pqSTel(); return t ? pesqConv.find(c => c.telefone && tel9(c.telefone) === tel9(t) && !pesqResp.some(r => r.token === c.token)) : null; }
const pqSTok = () => { const c = pqSConv(); if(c) return c.token; if(!pqS.tk) pqS.tk = pesqNovoToken(); return pqS.tk; };
const pqSMsg = () => pesqMsg(primeiro(pqS.nome), pesqLink(pqSTok()));
const pqSBotao = () => { const r = pqSResp(); return `<div class="ds-acts"><a class="btn pr" target="_blank" rel="noopener" data-pqs="wa" href="${esc(waTxt({ telefone: pqSTel() }, pqSMsg()))}" ${pqSTel() ? lg('Pesquisa', 'Pesquisa', pqS.nome, pqSTel()) : ''}>Enviar no WhatsApp</a><button type="button" class="btn g" data-pqs="msg">Copiar mensagem</button></div>${r ? `<p class="count">Esse número já respondeu em ${esc(fmtData(diaSP(r.criado_em)))}.</p>` : ''}`; };
const pqSPrevia = () => pesqPreviaMsg(pesqLink(pqSTok()), undefined, primeiro(pqS.nome) || 'João');
const pqSAtualiza = () => { $('#pqsEnv').innerHTML = pqSBotao(); $('#pqsPrev').innerHTML = pqSPrevia(); };
const viewPqEnviar = () => `<div class="bv-grid pq-ag"><div class="chart ds-box bv-box"><h3>Enviar pesquisa agora</h3>
    <label>Nome do cliente<input id="pqsNome" maxlength="80" autocomplete="off" placeholder="Ex.: Carlos Silva" value="${esc(pqS.nome)}"></label>
    <label>WhatsApp com DDD<input id="pqsTel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="Ex.: 16 99999-9999" value="${esc(pqS.tel)}"><small>Sem o número, o WhatsApp abre para você escolher o contato.</small></label>
    <div id="pqsEnv">${pqSBotao()}</div>
    <p class="count">O link é só dele: a resposta chega aqui com o nome, sem ele precisar digitar.</p></div>
  <div id="pqsPrev">${pqSPrevia()}</div></div>`;
async function pqSGrava(){ // registra o envio e limpa o quadro para o próximo
  const tk = pqSTok(), tel = pqSTel(), nv = tel ? novos.find(n => n.telefone && tel9(n.telefone) === tel9(tel)) : null;
  if(!pesqConv.some(c => c.token === tk)){
    const o = { token: tk, novo_id: nv ? nv.id : null, nome: pqS.nome, telefone: tel, barbeiro: (nv && nv.barbeiro) || '', primeiro_atendimento: (nv && nv.primeiro_atendimento) || null };
    const r = await sb.from('pesquisa_convites').insert(o).select();
    if(r.error){ toast('Não registrei o envio: ' + r.error.message); return false; }
    pesqConv.unshift(r.data[0] || { ...o, criado_em: new Date().toISOString() }); if(nv) pesqTok[nv.id] = tk;
  }
  pqS.nome = pqS.tel = pqS.tk = ''; if(tab === 'pesquisa') render(); return true;
}
document.addEventListener('input', e => { if(e.target.id === 'pqsNome') pqS.nome = e.target.value.trim(); else if(e.target.id === 'pqsTel') pqS.tel = e.target.value; else return; pqSAtualiza(); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-pqs]'); if(!b) return;
  const erro = pqS.nome.length < 2 ? 'Coloque o nome do cliente.' : pqS.tel.trim() && !pqSTel() ? 'Confira o WhatsApp: precisa do DDD e do número.' : '';
  if(erro){ e.preventDefault(); toast(erro); return; }
  if(b.dataset.pqs === 'wa'){ setTimeout(pqSGrava, 0); return; } // depois do clique, para o link abrir com o texto certo
  const t = pqSMsg(); try{ await navigator.clipboard.writeText(t); }catch(x){ prompt('Copie:', t); } if(await pqSGrava()) toast('Mensagem copiada! É só colar no WhatsApp.');
});
function viewPesquisa(){
  const cab = `<div class="hd"><div><p class="eyebrow">Quem veio pela 1ª vez</p><h1>Pesquisa do <em>cliente novo</em></h1></div></div>${brush}`;
  if(!pesqOk) return cab + `<div class="empty">Falta preparar a pesquisa no banco.<br>Rode o arquivo <b>schema-pesquisa-clientes-novos.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(!pesqCarr) return cab + '<div class="empty">Carregando…</div>';
  const link = pesqLink('');
  const box = `<div class="pq-link"><div><b>Link da pesquisa</b><code id="pqLink">${esc(link)}</code><small>Mande para o cliente novo no dia seguinte ao 1º corte. Ele responde no celular, sem login, e a resposta chega aqui.</small></div>
    <div class="pq-bts"><button type="button" class="btn t" id="pqCopiar">Copiar link</button><a class="btn g" href="${esc('https://wa.me/?text=' + encodeURIComponent(pesqMsg('', link)))}" target="_blank" rel="noopener">Mandar no WhatsApp</a><button type="button" class="btn g" id="pqPrevia">Ver como o cliente vê</button></div></div>`;
  const infos = pesqResp.map(x => ({ x, i: pesqInfo(x) })), abertos = infos.filter(o => !o.x.feito);
  const hj = hoje(), desde = addDias(hj, -30);
  const paraEnviar = novos.filter(n => n.telefone && veioNovo(n) && (n.primeiro_atendimento || '') >= desde);
  const conv = id => pesqConv.find(c => c.novo_id === id), respDe = c => c && pesqResp.find(r => r.token === c.token);
  const nPend = paraEnviar.filter(n => !conv(n.id)).length;
  const abas = `<div class="filt nv-abas"><button data-pqaba="respostas" aria-pressed="${pesqAba === 'respostas'}">Respostas (${pesqResp.length})</button><button data-pqaba="enviar" aria-pressed="${pesqAba === 'enviar'}">Enviar aos novos${nPend ? ` (${nPend})` : ''}</button>${admin() ? `<button data-pqaba="perguntas" aria-pressed="${pesqAba === 'perguntas'}">Perguntas</button>` : ''}</div>`;
  if(pesqAba === 'perguntas' && admin()) return cab + box + abas + viewPesqPerguntas();
  if(pesqAba === 'enviar'){
    const avul = pesqConv.filter(c => !c.novo_id && diaSP(c.criado_em) >= desde);
    return cab + box + abas + viewPqEnviar() + (avul.length ? `<h2 class="s">Enviadas por nome e número</h2><div class="list">${avul.map(c => { const r = respDe(c);
      return `<div class="cli"><div class="cli-main"><h3>${esc(c.nome || 'Sem nome')}</h3><div class="meta"><span>enviada ${esc(fmtData(diaSP(c.criado_em)))}</span>${c.telefone ? `<span class="tel">${esc(fmtTel(c.telefone))}</span>` : ''}</div></div>
      <div class="cli-acts">${r ? '<span class="chip s-ok">Respondeu</span>' : `<span class="chip s-and">Enviada</span><a class="btn wa" href="${esc(waTxt(c, pesqEnvio(c, pesqLink(c.token))))}" target="_blank" rel="noopener" ${lg('Pesquisa', 'Pesquisa', c.nome, c.telefone)}>Enviar de novo</a>`}</div></div>`; }).join('')}</div>` : '') + `<h2 class="s">Clientes novos dos últimos 30 dias</h2><p class="lead">Clientes novos que vieram nos últimos 30 dias. Toque em <b>Enviar pesquisa</b> para abrir o WhatsApp com a mensagem e o link pessoal dele (assim a resposta já chega com o nome e o barbeiro).</p>
    <div class="list">${paraEnviar.length ? paraEnviar.map(n => { const c = conv(n.id), r = respDe(c), v = veioNovo(n);
      if(!pesqTok[n.id]) pesqTok[n.id] = c ? c.token : pesqNovoToken(); const tk = pesqTok[n.id];
      return `<div class="cli"><div class="cli-main"><h3>${esc(n.nome || 'Sem nome')}</h3><div class="meta"><span>veio ${esc(fmtData(v))}</span>${n.barbeiro ? `<span>com ${esc(n.barbeiro)}</span>` : ''}<span class="tel">${esc(fmtTel(n.telefone))}</span></div></div>
      <div class="cli-acts">${r ? '<span class="chip s-ok">Respondeu</span>' : c ? '<span class="chip s-and">Enviada</span>' : '<span class="chip s-off">Não enviada</span>'}${r ? '' : `<a class="btn wa" href="${esc(waTxt(n, pesqEnvio(n, pesqLink(tk))))}" target="_blank" rel="noopener" data-pqenv="${esc(n.id)}" ${lg('Cliente novo', 'Pesquisa', n.nome, n.telefone)}>${c ? 'Enviar de novo' : 'Enviar pesquisa'}</a>`}</div></div>`; }).join('')
      : '<div class="empty">Nenhum cliente novo com telefone nos últimos 30 dias. Eles aparecem quando a planilha de clientes é importada.</div>'}</div>`;
  }
  const cont = k => abertos.filter(o => k === 'extra' ? o.i.extra : o.i.destino === k).length;
  const notas = infos.filter(o => o.i.nota !== null), media = notas.length ? notas.reduce((s, o) => s + o.i.nota, 0) / notas.length : null;
  const porB = {}; for(const o of notas){ const k = o.i.barbeiro || 'Sem barbeiro'; porB[k] = porB[k] || { s: 0, n: 0 }; porB[k].s += o.i.nota; porB[k].n++; }
  const nf = v => v.toFixed(1).replace('.', ',');
  let l = infos;
  if(pesqFiltro === 'fazer') l = abertos; else if(pesqFiltro === 'feitos') l = infos.filter(o => o.x.feito);
  else if(pesqFiltro === 'extra') l = abertos.filter(o => o.i.extra); else if(pesqFiltro !== 'todas') l = abertos.filter(o => o.i.destino === pesqFiltro);
  const ordem = { atencao: 0, plano: 1, chamar: 2 };
  if(pesqFiltro === 'fazer') l = [...l].sort((a, b) => ordem[a.i.destino] - ordem[b.i.destino] || String(b.x.criado_em).localeCompare(String(a.x.criado_em)));
  const D = VM_PESQ.DESTINOS;
  return cab + box + abas + `<p class="lead">Cada resposta já diz o que fazer: <b>Atenção do dono</b> (nota de 0 a 6 ou não pretende voltar), <b>Oferecer plano</b> (corta com frequência), <b>Chamar de novo</b> (25 dias depois do 1º corte) e a etiqueta <b>Oferecer extra</b> (faz barba ou tratamento).</p>
  <div class="flow pq-flow"><div class="pq-d"><strong class="t-down">${cont('atencao')}</strong><span>Atenção do dono</span></div><div class="pq-u"><strong class="t-up">${cont('plano')}</strong><span>Oferecer plano</span></div><div class="pq-m"><strong class="t-mid">${cont('chamar')}</strong><span>Chamar de novo</span></div><div><strong>${cont('extra')}</strong><span>Oferecer extra</span></div><div><strong>${media === null ? '–' : nf(media)}</strong><span>nota média (de 10)</span></div></div>
  ${Object.keys(porB).length ? `<div class="chart"><h3>Nota média por barbeiro (de 10)</h3>${hbarras(Object.entries(porB).map(([k, v]) => ({ rotulo: k, v: v.s / v.n, t: `${nf(v.s / v.n)} · ${v.n} resposta${v.n > 1 ? 's' : ''}`, c: v.s / v.n >= 9 ? '' : v.s / v.n >= 7 ? 'mid' : 'down' })).sort((a, b) => b.v - a.v))}</div>` : ''}
  <div class="filt">${[['fazer', 'A fazer', abertos.length], ['atencao', 'Atenção', cont('atencao')], ['plano', 'Oferecer plano', cont('plano')], ['chamar', 'Chamar de novo', cont('chamar')], ['extra', 'Oferecer extra', cont('extra')], ['feitos', 'Feitos', infos.length - abertos.length], ['todas', 'Todas', infos.length]].map(([k, t, q]) => `<button data-pqf="${k}" aria-pressed="${pesqFiltro === k}">${t} (${q})</button>`).join('')}</div>
  <div class="list">${l.length ? l.slice(0, 300).map(({ x, i }) => { const d = D[i.destino], tel = x.telefone;
    return `<div class="cli pq-r pq-${i.destino}${x.feito ? ' pq-feito' : ''}"><div class="cli-main"><h3>${esc(x.nome || 'Sem nome')}</h3>
      <div class="meta"><span>respondeu ${esc(fmtData(String(x.criado_em).slice(0, 10)))}</span>${i.barbeiro ? `<span>com ${esc(i.barbeiro)}</span>` : ''}${i.nota !== null ? `<span>nota <b>${nf(i.nota)}</b></span>` : ''}${tel ? `<span class="tel">${esc(fmtTel(tel))}</span>` : ''}</div>
      <p class="pq-o">${esc(d.d)}${i.destino === 'chamar' && i.chamarEm ? ` Chamar a partir de <b>${esc(fmtData(i.chamarEm))}</b>.` : ''}</p>
      <div class="pq-res">${pesqResumo(x)}</div></div>
      <div class="cli-acts"><span class="chip pq-c-${i.destino}">${esc(d.nome)}</span>${i.plano ? `<span class="chip s-ok">VM Club ${esc(i.plano)}</span>` : ''}${i.extra ? `<span class="chip s-novo">Oferecer extra${i.extras.length ? ': ' + esc(i.extras.join(', ')) : ''}</span>` : ''}
      ${tel ? `<a class="btn wa" href="${esc(waTxt({ telefone: tel }, PESQ_MSG[i.destino](x, i)))}" target="_blank" rel="noopener" ${lg('Pesquisa', d.nome, x.nome, tel)}>WhatsApp</a>` : ''}${tel && i.destino === 'atencao' ? `<a class="btn g" href="tel:+${esc(tel55(tel))}">Ligar</a>` : ''}
      <button type="button" class="btn g" data-pqfeito="${esc(x.id)}">${x.feito ? 'Desfazer' : 'Feito'}</button></div></div>`; }).join('')
    : `<div class="empty">${pesqResp.length ? 'Nada aqui.' : 'Nenhuma resposta ainda. Copie o link ou use a aba <b>Enviar aos novos</b>.'}</div>`}</div>`;
}
const PESQ_TIPOS = { nota: 'Nota de 0 a 10', opcoes: 'Escolher uma opção', varias: 'Marcar várias opções', texto: 'Texto livre' };
const PESQ_SINAIS = { '': 'Nada', plano: 'Oferecer plano', chamar: 'Chamar de novo', atencao: 'Atenção do dono', extra: 'Oferecer extra' };
function viewPesqPerguntas(){
  const l = pesqPerg();
  return `<p class="lead">Mude, crie, ordene ou desligue as perguntas. Em cada opção você escolhe <b>o que fazer</b> quando o cliente marcar ela; nota de 0 a 6 sempre vai para Atenção do dono. As respostas antigas continuam com as perguntas daquele dia.</p>
  <div class="pq-bts" style="margin-bottom:14px"><button type="button" class="btn t" data-pqedit="-1">+ Adicionar pergunta</button><button type="button" class="btn g" id="pqPrevia">Ver como o cliente vê</button>${cfg && cfg.pesquisa_perguntas ? '<button type="button" class="btn g" id="pqPadrao">Voltar às perguntas padrão</button>' : ''}</div>
  <div class="list">${l.map((q, k) => `<div class="cli pq-q${q.ativa === false ? ' pq-off' : ''}"><div class="cli-main"><h3><span class="pq-n">${k + 1}</span>${esc(q.texto)}</h3>
    <div class="meta"><span>${esc(PESQ_TIPOS[q.tipo] || q.tipo)}</span>${q.obrig ? '<span>obrigatória</span>' : '<span>opcional</span>'}${q.tipo === 'nota' && q.bold !== false ? '<span>conta na nota do barbeiro</span>' : ''}${q.ativa === false ? '<b class="t-down">desligada</b>' : ''}</div>
    ${(q.opcoes || []).length && q.tipo !== 'nota' && q.tipo !== 'texto' ? `<div class="pq-res">${q.opcoes.map(o => `<span>${esc(o.t)}${o.s ? ` → <b>${esc(PESQ_SINAIS[o.s])}${o.s === 'plano' && o.plano ? ' ' + esc(o.plano) : ''}</b>` : ''}</span>`).join('')}</div>` : ''}</div>
    <div class="cli-acts"><button type="button" class="btn g" data-pqmove="${k}" data-dir="-1" ${k === 0 ? 'disabled' : ''} aria-label="Subir">↑</button><button type="button" class="btn g" data-pqmove="${k}" data-dir="1" ${k === l.length - 1 ? 'disabled' : ''} aria-label="Descer">↓</button>
    <button type="button" class="btn g" data-pqliga="${k}">${q.ativa === false ? 'Ligar' : 'Desligar'}</button><button type="button" class="btn t" data-pqedit="${k}">Editar</button></div></div>`).join('')}</div>`;
}
async function pesqSalvarPerg(l, msg){
  const v = l ? JSON.stringify(l) : '', ch = pqEnt() ? 'entrevista_perguntas' : 'pesquisa_perguntas';
  const r = await sb.from('config').upsert({ chave: ch, valor: v }, { onConflict: 'chave' });
  if(r.error){ toast('Não salvou: ' + r.error.message); return false; }
  cfg[ch] = v; toast(msg || 'Perguntas salvas'); render(); return true;
}
function pesqDlg(){
  const q = pesqQ, ops = q.tipo === 'opcoes' || q.tipo === 'varias', ent = pqEnt(), TIPOS = ent ? ENT_TIPOS : PESQ_TIPOS;
  $('#frm').innerHTML = `<h2>${pesqQi < 0 ? 'Nova pergunta' : 'Editar pergunta'}</h2>
  <label>Pergunta<input id="pq-t" maxlength="140" value="${esc(q.texto)}" placeholder="${ent ? 'Ex.: Já trabalhou com atendimento por agenda?' : 'Ex.: O que achou do atendimento da recepção?'}"></label>
  <label>Explicação (opcional)<input id="pq-a" maxlength="100" value="${esc(q.ajuda || '')}" placeholder="Ex.: Pode marcar mais de um"></label>
  <div class="two"><label>Tipo de resposta<select id="pq-tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${q.tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label class="pq-chk"><input type="checkbox" id="pq-ob" ${q.obrig ? 'checked' : ''}> Obrigatória</label></div>
  ${q.tipo === 'nota' ? `<label class="pq-chk"><input type="checkbox" id="pq-bold" ${q.bold !== false ? 'checked' : ''}> Conta na nota do barbeiro</label><p class="pq-dica">Nota de 0 a 6 manda o cliente para <b>Atenção do dono</b>.</p>` : ''}
  ${ops ? `<p class="pq-dica" style="margin-top:6px"><b>Opções</b>${ent ? ':' : ' e o que fazer quando o cliente marcar cada uma:'}</p><div id="pq-ops">${(q.opcoes || []).map((o, k) => `<div class="pq-op"><input data-opt="${k}" maxlength="60" value="${esc(o.t)}" placeholder="Opção ${k + 1}">${ent ? '' : `<select data-ops="${k}">${Object.entries(PESQ_SINAIS).map(([s, t]) => `<option value="${s}" ${(o.s || '') === s ? 'selected' : ''}>${t}</option>`).join('')}</select>`}${!ent && o.s === 'plano' ? `<select data-opp="${k}">${['Start', 'Prime', 'Black'].map(p => `<option ${o.plano === p ? 'selected' : ''}>${p}</option>`).join('')}</select>` : ''}<button type="button" class="btn g" data-pqoprm="${k}" aria-label="Tirar opção">×</button></div>`).join('')}</div>
  <button type="button" class="btn g" id="pqOpAdd">+ Opção</button>` : ''}
  <div class="acts"><div>${pesqQi >= 0 ? '<button type="button" class="btn d" id="pqDel">Apagar pergunta</button>' : ''}</div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="pqOk">Salvar</button></div></div>`;
  if(!$('#dlg').open) $('#dlg').showModal();
}
function pesqLerDlg(){
  const q = pesqQ; q.texto = $('#pq-t').value.trim().slice(0, 140); q.ajuda = $('#pq-a').value.trim().slice(0, 100); q.obrig = $('#pq-ob').checked;
  if($('#pq-bold')) q.bold = $('#pq-bold').checked;
  if($('#pq-ops')) q.opcoes = (q.opcoes || []).map((o, k) => { const so = $(`[data-ops="${k}"]`), s = so ? so.value : '', p = $(`[data-opp="${k}"]`); return { t: $(`[data-opt="${k}"]`).value.trim().slice(0, 60), ...(s ? { s } : {}), ...(s === 'plano' ? { plano: p ? p.value : 'Start' } : {}) }; });
  q.tipo = $('#pq-tipo').value; if(q.tipo === 'nota' && !q.max) q.max = 10;
  if((q.tipo === 'opcoes' || q.tipo === 'varias') && !(q.opcoes || []).length) q.opcoes = [{ t: '', s: '' }, { t: '', s: '' }];
}
document.addEventListener('change', e => { if(!pesqQ || !$('#dlg').open) return; if(e.target.id === 'pq-tipo' || e.target.dataset.ops !== undefined){ pesqLerDlg(); pesqDlg(); } });
document.addEventListener('click', async e => {
  const env = e.target.closest('a[data-pqenv]');
  if(env){ const n = novos.find(x => x.id === env.dataset.pqenv); if(!n) return; const tk = pesqTok[n.id];
    if(!pesqConv.some(c => c.token === tk)){ const o = { token: tk, novo_id: n.id, nome: n.nome || '', telefone: n.telefone || '', barbeiro: n.barbeiro || '', primeiro_atendimento: n.primeiro_atendimento || null };
      const r = await sb.from('pesquisa_convites').insert(o).select(); if(r.error) toast('O link abriu, mas não registrei o envio: ' + r.error.message); else { pesqConv.unshift(r.data[0] || o); render(); } }
    return; }
  const b = e.target.closest('button'); if(!b) return;
  if(b.dataset.pqaba){ pesqAba = b.dataset.pqaba; render(); return; }
  if(b.dataset.pqf){ pesqFiltro = b.dataset.pqf; render(); return; }
  if(b.id === 'pqCopiar'){ const t = pesqLink(''); try{ await navigator.clipboard.writeText(t); toast('Link copiado! É só colar no WhatsApp.'); }catch(x){ const s = getSelection(), rg = document.createRange(); rg.selectNodeContents($('#pqLink')); s.removeAllRanges(); s.addRange(rg); toast('Segure no link para copiar'); } return; }
  if(b.id === 'pqPrevia'){ try{ localStorage.setItem(pqEnt() ? 'vm-ent-previa' : 'vm-pesq-previa', JSON.stringify(pesqPerg())); }catch(x){} window.open(location.origin + (pqEnt() ? '/entrevista/' : '/pesquisa/') + '?previa=1', '_blank', 'noopener'); return; }
  if(b.dataset.pqfeito){ const x = pesqResp.find(y => y.id === b.dataset.pqfeito); if(!x) return; b.disabled = true; const up = { feito: !x.feito, feito_em: !x.feito ? new Date().toISOString() : null };
    const r = await sb.from('pesquisa_respostas').update(up).eq('id', x.id).select(); if(r.error){ toast('Não salvou: ' + r.error.message); b.disabled = false; return; } Object.assign(x, up); toast(up.feito ? 'Marcado como feito' : 'Voltou para A fazer'); render(); return; }
  if(b.dataset.pqmove !== undefined){ const l = pesqPerg(), k = +b.dataset.pqmove, j = k + (+b.dataset.dir); if(j < 0 || j >= l.length) return; [l[k], l[j]] = [l[j], l[k]]; pesqSalvarPerg(l, 'Ordem salva'); return; }
  if(b.dataset.pqliga !== undefined){ const l = pesqPerg(), q = l[+b.dataset.pqliga]; q.ativa = q.ativa === false; pesqSalvarPerg(l, q.ativa ? 'Pergunta ligada' : 'Pergunta desligada'); return; }
  if(b.id === 'pqPadrao'){ if(confirm(pqEnt() ? 'Voltar às perguntas padrão? As suas mudanças nas perguntas somem (as fichas ficam).' : 'Voltar às 6 perguntas padrão? As suas mudanças nas perguntas somem (as respostas ficam).')) pesqSalvarPerg(null, 'Voltou ao padrão'); return; }
  if(b.dataset.pqedit !== undefined){ cliMsg = null; cliAtual = null; atual = null; novoAtual = null; pesqQi = +b.dataset.pqedit; pesqQ = pesqQi < 0 ? { id: 'q' + Date.now().toString(36), tipo: pqEnt() ? 'curto' : 'opcoes', texto: '', ativa: true, obrig: false, ...(pqEnt() ? {} : { opcoes: [{ t: '', s: '' }, { t: '', s: '' }] }) } : JSON.parse(JSON.stringify(pesqPerg()[pesqQi])); pesqDlg(); return; }
  if(!pesqQ || !$('#dlg').open) return;
  if(b.id === 'pqOpAdd'){ pesqLerDlg(); pesqQ.opcoes.push({ t: '', s: '' }); pesqDlg(); const ins = document.querySelectorAll('#pq-ops [data-opt]'); if(ins.length) ins[ins.length - 1].focus(); return; }
  if(b.dataset.pqoprm !== undefined){ pesqLerDlg(); pesqQ.opcoes.splice(+b.dataset.pqoprm, 1); pesqDlg(); return; }
  if(b.id === 'pqDel'){ if(!confirm('Apagar esta pergunta?')) return; const l = pesqPerg(); l.splice(pesqQi, 1); if(await pesqSalvarPerg(l, 'Pergunta apagada')){ $('#dlg').close(); pesqQ = null; } return; }
  if(b.id === 'pqOk'){ pesqLerDlg(); const q = pesqQ;
    if(q.texto.length < 3) return toast('Escreva a pergunta');
    if(q.tipo === 'opcoes' || q.tipo === 'varias'){ q.opcoes = q.opcoes.filter(o => o.t); if(q.opcoes.length < 2) return toast('Coloque pelo menos 2 opções'); if(new Set(q.opcoes.map(o => o.t)).size !== q.opcoes.length) return toast('Tem opção repetida'); } else delete q.opcoes;
    if(q.tipo !== 'nota') delete q.bold;
    const l = pesqPerg(); if(pesqQi < 0) l.push(q); else l[pesqQi] = q;
    b.disabled = true; if(await pesqSalvarPerg(l)){ $('#dlg').close(); pesqQ = null; } else b.disabled = false; return; }
});

/* ================= ENTREVISTA DE BARBEIROS (09/12, pedido dele): ficha do candidato em link público + fichas no app (só dono/admin) + editar perguntas ================= */
let entL = [], entOk = true, entCarr = false, entIndo = false, entAba = 'fichas', entFiltro = 'abertas';
async function carregarEnt(){ const r = await sb.from('entrevista_candidatos').select('*').order('criado_em', { ascending: false }).range(0, 999); if(r.error){ entOk = false; return; } entOk = true; entL = r.data || []; }
const entBase = () => siteBase() + '/entrevista/';
const entLink = () => entBase() + (window.VM_DEMO ? '?demo=1' : '');
const ENT_TIPOS = { curto: 'Resposta curta', texto: 'Texto livre', opcoes: 'Escolher uma opção', varias: 'Marcar várias opções' };
const entMsgConvite = l => `Olá! A VM BARBEARIA está com vaga para barbeiro. Se tiver interesse, preencha a Pré Entrevista (leva uns 3 minutos): ${l}`;
const ENT_MSG = {
  teste: x => `Olá, ${primeiro(x.nome)}! Aqui é o Vinicius, da VM BARBEARIA. Recebi sua ficha para a vaga de barbeiro e gostei do seu perfil. Você pode vir fazer um teste prático aqui na barbearia? Qual dia e horário ficam bons para você?`,
  aprovado: x => `Olá, ${primeiro(x.nome)}! Aqui é o Vinicius, da VM BARBEARIA. Boa notícia: você foi aprovado para a vaga de barbeiro! Vamos combinar os próximos passos?`,
  nao: x => `Olá, ${primeiro(x.nome)}! Aqui é o Vinicius, da VM BARBEARIA. Obrigado por mandar sua ficha. Por enquanto a vaga não combina com o seu perfil, mas vou guardar seus dados para uma próxima oportunidade. Sucesso!`,
  novo: x => `Olá, ${primeiro(x.nome)}! Aqui é o Vinicius, da VM BARBEARIA. Recebi sua ficha para a vaga de barbeiro. Podemos conversar?`
};
ENT_MSG.reserva = ENT_MSG.novo;
function entResumo(x){
  const l = VM_ENT.lerPerguntas(x.perguntas || pesqPerg()), r = x.respostas || {};
  return l.filter(q => r[q.id] !== undefined && r[q.id] !== '' && !(Array.isArray(r[q.id]) && !r[q.id].length)).map(q => `<span><b>${esc(q.texto.replace(/[?:]$/, ''))}:</b> ${esc(Array.isArray(r[q.id]) ? r[q.id].join(', ') : String(r[q.id]))}</span>`).join('');
}
function entDestaques(x){
  const l = VM_ENT.lerPerguntas(x.perguntas || pesqPerg()), r = x.respostas || {};
  return l.filter(q => q.destaque && r[q.id] !== undefined && r[q.id] !== '').map(q => `<span class="chip s-off">${esc([].concat(r[q.id]).join(', '))}</span>`).join('');
}
function viewEntrevista(){
  const cab = `<div class="hd"><div><p class="eyebrow">Vaga para barbeiro</p><h1>Pré Entrevista <em>VM Barbearia</em></h1></div></div>${brush}`;
  if(!entOk) return cab + `<div class="empty">Falta preparar a entrevista no banco.<br>Rode o arquivo <b>schema-entrevista-barbeiros.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(!entCarr) return cab + '<div class="empty">Carregando…</div>';
  const link = entLink();
  const box = `<div class="pq-link"><div><b>Link da Pré Entrevista</b><code id="entLink">${esc(link)}</code><small>Mande para quem quer a vaga (WhatsApp, Instagram, grupos de barbeiros). O candidato preenche no celular, sem login, e a ficha chega aqui. Só você e o admin veem.</small></div>
    <div class="pq-bts"><button type="button" class="btn t" id="entCopiar">Copiar link</button><a class="btn g" href="${esc('https://wa.me/?text=' + encodeURIComponent(entMsgConvite(link)))}" target="_blank" rel="noopener">Mandar no WhatsApp</a><button type="button" class="btn g" id="pqPrevia">Ver como o candidato vê</button></div></div>`;
  const abertas = entL.filter(x => x.status !== 'nao' && x.status !== 'aprovado');
  const abas = `<div class="filt nv-abas"><button data-entaba="fichas" aria-pressed="${entAba === 'fichas'}">Fichas (${entL.length})</button><button data-entaba="perguntas" aria-pressed="${entAba === 'perguntas'}">Perguntas</button></div>`;
  if(entAba === 'perguntas') return cab + box + abas + viewEntPerguntas();
  const S = VM_ENT.STATUS, cont = k => entL.filter(x => (x.status || 'novo') === k).length;
  let l = entFiltro === 'abertas' ? abertas : entFiltro === 'todas' ? entL : entL.filter(x => (x.status || 'novo') === entFiltro);
  return cab + box + abas + `<p class="lead">Cada ficha que chega entra como <b>Novo</b>. Leia, olhe o Instagram e mude a situação: <b>Chamar para teste</b>, <b>Aprovado</b>, <b>Guardar para depois</b> ou <b>Não serve agora</b>. O botão de WhatsApp já abre com a mensagem certa para cada situação.</p>
  <div class="flow pq-flow"><div class="pq-m"><strong class="t-mid">${cont('novo')}</strong><span>Novos</span></div><div class="pq-u"><strong class="t-up">${cont('teste')}</strong><span>Chamar para teste</span></div><div class="pq-u"><strong class="t-up">${cont('aprovado')}</strong><span>Aprovados</span></div><div><strong>${cont('reserva')}</strong><span>Guardados</span></div><div class="pq-d"><strong class="t-down">${cont('nao')}</strong><span>Não servem agora</span></div></div>
  <div class="filt">${[['abertas', 'Em aberto', abertas.length], ...Object.entries(S).map(([k, v]) => [k, v.nome, cont(k)]), ['todas', 'Todas', entL.length]].map(([k, t, q]) => `<button data-entf="${k}" aria-pressed="${entFiltro === k}">${esc(t)} (${q})</button>`).join('')}</div>
  <div class="list">${l.length ? l.slice(0, 300).map(x => { const st = x.status || 'novo', ig = (x.instagram || '').replace(/^@/, ''), tel = x.telefone;
    return `<div class="cli pq-r ent-r ent-${esc(st)}"><div class="cli-main"><h3>${esc(x.nome || 'Sem nome')}</h3>
      <div class="meta"><span>mandou ${esc(fmtData(String(x.criado_em).slice(0, 10)))}</span>${tel ? `<span class="tel">${esc(fmtTel(tel55(tel)))}</span>` : ''}${ig ? `<span>@${esc(ig)}</span>` : ''}</div>
      <div class="ent-dest">${entDestaques(x)}</div>
      <details class="ent-det"><summary>Ver ficha completa</summary><div class="pq-res">${entResumo(x)}</div></details>
      ${x.obs ? `<p class="pq-o"><b>Anotação:</b> ${esc(x.obs)}</p>` : ''}</div>
      <div class="cli-acts"><select class="papel" data-entst="${esc(x.id)}" aria-label="Situação de ${esc(x.nome)}">${Object.entries(S).map(([k, v]) => `<option value="${k}" ${st === k ? 'selected' : ''}>${esc(v.nome)}</option>`).join('')}</select>
      ${tel ? `<a class="btn wa" href="${esc(waTxt({ telefone: tel55(tel) }, (ENT_MSG[st] || ENT_MSG.novo)(x)))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${ig ? `<a class="btn g" href="https://instagram.com/${esc(encodeURIComponent(ig))}" target="_blank" rel="noopener">Instagram</a>` : ''}
      <button type="button" class="btn g" data-entobs="${esc(x.id)}">Anotar</button></div></div>`; }).join('')
    : `<div class="empty">${entL.length ? 'Nada aqui.' : 'Nenhuma ficha ainda. Copie o link e mande para quem quer a vaga.'}</div>`}</div>`;
}
function viewEntPerguntas(){
  const l = pesqPerg();
  return `<p class="lead">Mude, crie, ordene ou desligue as perguntas da ficha. <b>Nome, WhatsApp e Instagram</b> são pedidos sempre, no topo. As fichas antigas continuam com as perguntas daquele dia.</p>
  <div class="pq-bts" style="margin-bottom:14px"><button type="button" class="btn t" data-pqedit="-1">+ Adicionar pergunta</button><button type="button" class="btn g" id="pqPrevia">Ver como o candidato vê</button>${cfg && cfg.entrevista_perguntas ? '<button type="button" class="btn g" id="pqPadrao">Voltar às perguntas padrão</button>' : ''}</div>
  <div class="list">${l.map((q, k) => `<div class="cli pq-q${q.ativa === false ? ' pq-off' : ''}"><div class="cli-main"><h3><span class="pq-n">${k + 1}</span>${esc(q.texto)}</h3>
    <div class="meta"><span>${esc(ENT_TIPOS[q.tipo] || q.tipo)}</span>${q.obrig ? '<span>obrigatória</span>' : '<span>opcional</span>'}${q.ativa === false ? '<b class="t-down">desligada</b>' : ''}</div>
    ${(q.opcoes || []).length && (q.tipo === 'opcoes' || q.tipo === 'varias') ? `<div class="pq-res">${q.opcoes.map(o => `<span>${esc(o.t)}</span>`).join('')}</div>` : ''}</div>
    <div class="cli-acts"><button type="button" class="btn g" data-pqmove="${k}" data-dir="-1" ${k === 0 ? 'disabled' : ''} aria-label="Subir">↑</button><button type="button" class="btn g" data-pqmove="${k}" data-dir="1" ${k === l.length - 1 ? 'disabled' : ''} aria-label="Descer">↓</button>
    <button type="button" class="btn g" data-pqliga="${k}">${q.ativa === false ? 'Ligar' : 'Desligar'}</button><button type="button" class="btn t" data-pqedit="${k}">Editar</button></div></div>`).join('')}</div>`;
}
async function entSalvar(x, up, msg){ const r = await sb.from('entrevista_candidatos').update(up).eq('id', x.id).select(); if(r.error){ toast('Não salvou: ' + r.error.message); render(); return; } Object.assign(x, up); toast(msg); render(); }
document.addEventListener('change', e => { const s = e.target.closest('select[data-entst]'); if(!s) return; const x = entL.find(y => y.id === s.dataset.entst); if(x) entSalvar(x, { status: s.value }, 'Situação: ' + VM_ENT.STATUS[s.value].nome); });
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if(!b) return;
  if(b.dataset.entaba){ entAba = b.dataset.entaba; render(); return; }
  if(b.dataset.entf){ entFiltro = b.dataset.entf; render(); return; }
  if(b.id === 'entCopiar'){ const t = entLink(); try{ await navigator.clipboard.writeText(t); toast('Link copiado! É só colar no WhatsApp ou no Instagram.'); }catch(x){ const s = getSelection(), rg = document.createRange(); rg.selectNodeContents($('#entLink')); s.removeAllRanges(); s.addRange(rg); toast('Segure no link para copiar'); } return; }
  if(b.dataset.entobs){ const x = entL.find(y => y.id === b.dataset.entobs); if(!x) return; const v = prompt('Anotação sobre ' + (x.nome || 'o candidato') + ' (ex.: teste marcado dia 12 às 10h):', x.obs || ''); if(v === null) return; entSalvar(x, { obs: v.trim().slice(0, 300) }, 'Anotação salva'); return; }
});

/* ================= PESQUISA NPS (23/12, pedido dele): nota de 0 a 10 de todos os clientes, notas baixas para o dono falar e fila de envio da recepção ================= */
// Resultado e "Falar com o cliente": só dono e admin (o banco também barra). Recepção: só a fila de envio, sem ver as notas.
let npsResp = [], npsConv = [], npsOk = true, npsCarr = false, npsIndo = false, npsAba = 'resultado', npsPer = '90', npsVer = 'falar', npsEnvAba = 'fila', npsTodos = false, npsTok = {}, npsTxt = null;
const NPS_DIA = 15, NPS_COMECO = '2027-01-06', NPS_URL = 'https://barbeariavm.com.br/nps';
const NPS_GRUPO = { assinante: 'Assinante VM Club', frequente: 'Avulso que vem sempre', eventual: 'Veio 1 ou 2 vezes' };
const NPS_TXT0 = 'Oi, {nome}! Aqui é da VM BARBEARIA.\n\nDe 0 a 10, quanto você indicaria a VM para um amigo? Sua opinião nos ajuda a evoluir a VM em 2027.\n\nÉ só tocar na nota, leva menos de 1 minuto:\n{link}';
const npsLink = tok => window.VM_DEMO ? location.origin + '/nps/index.html?' + (tok ? 'c=' + tok + '&' : '') + 'demo=1' : NPS_URL + (tok ? '?c=' + tok : '');
const npsModelo = () => { if(npsTxt !== null) return npsTxt; try{ return JSON.parse((cfg && cfg.msg_disparo) || '{}').nps || NPS_TXT0; }catch(x){ return NPS_TXT0; } };
const npsMsg = (nome, tok) => pesqMsg(primeiro(nome), npsLink(tok), npsModelo());
const npsFalarMsg = x => `Olá, ${primeiro(x.nome)}! Aqui é o Vinicius, da VM BARBEARIA. Obrigado por responder a nossa pesquisa com sinceridade. Quero muito entender o que aconteceu e melhorar. Posso te ligar rapidinho?`;
const npsSinal = v => v === null ? '–' : (v > 0 ? '+' : '') + v;
const npsDia = t => t ? iso(new Date(t)) : '';
async function carregarNps(){
  const [a, b] = await Promise.all([tudo('nps_convites', '*', 'token'), admin() ? tudo('nps_respostas', '*', 'id') : { data: [] }]);
  if(a.error || b.error){ npsOk = false; return; }
  const rec = (x, y) => String(y.criado_em).localeCompare(String(x.criado_em));
  npsOk = true; npsConv = a.data.sort(rec); npsResp = b.data.sort(rec);
}
const npsBaixas = () => npsResp.filter(x => !x.feito && VM_NPS.faixa(x.nota) === 'detrator');
const npsGrupoDe = x => { if(x.grupo) return x.grupo; const t = tel9(x.telefone); return t.length >= 8 && assin.some(a => tel9(a.telefone) === t) ? 'assinante' : 'avulso'; };
// Quem recebe: veio nos últimos 60 dias (não hoje), tem telefone, não respondeu nem recebeu nos últimos 90 dias e não é cliente novo na 1ª visita.
// Ordem: assinantes, avulsos com 3+ visitas em 90 dias, quem veio 1 ou 2 vezes; dentro de cada grupo, a visita mais recente primeiro.
function npsFila(){
  const h = hoje(), d60 = addDias(h, -60), d90 = addDias(h, -90), V = {}, F = { novos: 0, semTel: 0, recentes: 0 };
  let ate = '';
  for(const a of agsFin()){ if(a.dia > h) continue; if(a.dia > ate) ate = a.dia; if(a.dia < d90) continue; const k = nomeN(a.cli); if(!k) continue;
    const v = V[k] = V[k] || { dias: new Set(), ult: '', prof: '', club: false }; v.dias.add(a.dia); if(a.dia >= v.ult){ v.ult = a.dia; v.prof = a.prof; } if(a.club) v.club = true; }
  const porNome = {}; for(const c of clientes){ const k = nomeN(c.nome || ''); if(!k) continue; const o = porNome[k]; if(!o || (c.ultima_visita || '') > (o.ultima_visita || '')) porNome[k] = c; if((c.ultima_visita || '') > ate && c.ultima_visita <= h) ate = c.ultima_visita; }
  const assN = new Map(), assT = new Set(); for(const a of assin){ const k = nomeN(a.nome || ''), t = tel9(a.telefone); if(k) assN.set(k, a); if(t.length >= 8) assT.add(t); }
  const novT = new Set(), novC = new Set(); for(const n of novos){ if((n.primeiro_atendimento || '') < d60) continue; const t = tel9(n.telefone); if(t.length >= 8) novT.add(t); if(n.codigo) novC.add(n.codigo); }
  const rec = new Set(npsConv.filter(c => npsDia(c.criado_em) >= d90 || npsDia(c.respondido_em) >= d90).map(c => tel9(c.telefone)));
  const pesq30 = new Set(pesqConv.filter(c => npsDia(c.criado_em) >= addDias(h, -30)).map(c => tel9(c.telefone)));
  const vis = new Set(), out = [];
  for(const k of new Set([...Object.keys(V), ...Object.keys(porNome)])){
    const v = V[k], c = porNome[k], a = assN.get(k), ult = [v ? v.ult : '', (c && c.ultima_visita) || ''].sort()[1];
    if(!ult || ult < d60 || ult >= h) continue;
    const tel = tel55((c && c.telefone) || (a && a.telefone) || ''), t = tel9(tel), n = v ? v.dias.size : 1;
    if(t.length < 8){ F.semTel++; continue; }
    if(vis.has(t)) continue; vis.add(t);
    const ass = !!a || assT.has(t) || !!(v && v.club);
    if((n <= 1 && (novT.has(t) || (c && novC.has(c.codigo)))) || pesq30.has(t)){ F.novos++; continue; }
    if(rec.has(t)){ F.recentes++; continue; }
    out.push({ id: t, nome: (c && c.nome) || (a && a.nome) || k, tel, n, ult, barb: (v && v.prof) || (c && c.barbeiro) || '', grupo: ass ? 'assinante' : n >= 3 ? 'frequente' : 'eventual' });
  }
  const O = { assinante: 0, frequente: 1, eventual: 2 };
  out.sort((x, y) => O[x.grupo] - O[y.grupo] || y.ult.localeCompare(x.ult) || x.nome.localeCompare(y.nome));
  return { l: out, F, ate };
}
const npsPreviaMsg = () => `<div class="pq-wa"><b>Prévia da mensagem no WhatsApp</b><div class="pq-wa-bolha"><div class="pq-wa-card"><img src="nps/capa.jpg?v=1" alt=""><div><strong>Sua opinião nos ajuda a evoluir a VM em 2027</strong><span>De 0 a 10, quanto você indicaria a VM? É só tocar na nota: leva menos de 1 minuto.</span><small>barbeariavm.com.br</small></div></div><p>${esc(npsMsg('João', 'exemplo')).replace(/\n/g, '<br>')}</p></div><small>O nome e o link pessoal de cada cliente entram sozinhos. Espere a imagem carregar no WhatsApp antes de enviar.</small></div>`;
function viewNps(){
  const cab = `<div class="hd"><div><p class="eyebrow">De 0 a 10, quanto indicaria a VM?</p><h1>Pesquisa <em>NPS</em></h1></div></div>${brush}`;
  if(!npsOk) return cab + `<div class="empty">Falta preparar a pesquisa NPS no banco.<br>Rode o arquivo <b>schema-nps.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(!npsCarr || !cbCarr || !pesqCarr) return cab + carregandoHTML('Juntando as respostas');
  const dono = admin(), aba = dono ? npsAba : 'enviar', baixas = npsBaixas().length;
  const abas = dono ? `<div class="filt nv-abas">${[['resultado', 'Resultado'], ['falar', 'Falar com o cliente' + (baixas ? ` (${baixas})` : '')], ['enviar', 'Enviar']].map(([k, t]) => `<button type="button" data-npsaba="${k}" aria-pressed="${aba === k}">${t}</button>`).join('')}</div>` : '';
  return cab + abas + (aba === 'enviar' ? npsViewEnviar() : aba === 'falar' ? npsViewFalar() : npsViewResultado());
}
function npsViewResultado(){
  const h = hoje(), m = anoMes(), ma = addMes(m, -1);
  const no = (de, ate) => npsResp.filter(x => { const d = npsDia(x.criado_em); return d >= de && d <= ate; });
  const [de, ate, ade, aate, antRot] = npsPer === 'mes' ? [m + '-01', h, ma + '-01', ma + '-31', 'no mês passado'] : npsPer === 'mesant' ? [ma + '-01', ma + '-31', addMes(m, -2) + '-01', addMes(m, -2) + '-31', 'no mês anterior'] : npsPer === 'tudo' ? ['0000', '9999', '9998', '9998', ''] : [addDias(h, -89), h, addDias(h, -179), addDias(h, -90), 'nos 90 dias anteriores'];
  const l = no(de, ate), C = VM_NPS.conta(l), A = VM_NPS.conta(no(ade, aate)), pct = k => C.n ? Math.round(C[k] / C.n * 100) : 0;
  const env = npsConv.filter(c => c.canal !== 'geral' && npsDia(c.criado_em) >= de && npsDia(c.criado_em) <= ate), resp = env.filter(c => c.respondido_em).length;
  const per = `<div class="filt">${[['90', 'Últimos 90 dias'], ['mes', 'Este mês'], ['mesant', 'Mês passado'], ['tudo', 'Tudo']].map(([k, t]) => `<button type="button" data-npsper="${k}" aria-pressed="${npsPer === k}">${t}</button>`).join('')}</div>`;
  if(!C.n) return per + `<div class="empty">${npsResp.length ? 'Nenhuma resposta nesse período.' : 'Nenhuma resposta ainda. Os envios ficam na aba <b>Enviar</b>.'}</div>`;
  const F = VM_NPS.FAIXAS, cor = C.nps >= 50 ? 'up' : C.nps >= 0 ? 'mid' : 'down', rot = C.nps >= 75 ? 'Excelente' : C.nps >= 50 ? 'Muito bom' : C.nps >= 0 ? 'Pode melhorar' : 'Atenção';
  const gr = {}; for(const x of l){ const g = npsGrupoDe(x) === 'assinante' ? 'Assinantes VM Club' : 'Avulsos'; (gr[g] = gr[g] || []).push(x); }
  const mot = k => { const o = {}; for(const x of l) if((VM_NPS.faixa(x.nota) === 'promotor') === (k === 'gosta')) for(const y of x.motivos || []) o[y] = (o[y] || 0) + 1; return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([r, v]) => ({ rotulo: r, v, t: v, c: k === 'gosta' ? '' : 'mid' })); };
  const g1 = mot('gosta'), g2 = mot('falta'), com = l.filter(x => x.comentario);
  return per + `<div class="chart nps-top"><div class="nps-n t-${cor}"><strong>${npsSinal(C.nps)}</strong><span>${rot}</span></div><div class="nps-x"><p><b>NPS da VM</b> com ${C.n} resposta${C.n > 1 ? 's' : ''}${A.n ? `. Era <b>${npsSinal(A.nps)}</b> ${antRot} (${A.n} resposta${A.n > 1 ? 's' : ''})` : ''}.</p>
      <div class="nps-bar" role="img" aria-label="${pct('promotor')}% promotores, ${pct('neutro')}% neutros, ${pct('detrator')}% detratores">${['promotor', 'neutro', 'detrator'].map(k => C[k] ? `<i class="${F[k].cor}" style="flex:${C[k]}"></i>` : '').join('')}</div>
      <div class="nps-leg">${['promotor', 'neutro', 'detrator'].map(k => `<span class="${F[k].cor}"><b>${pct(k)}%</b> ${F[k].nome}<small>${C[k]} · ${F[k].d}</small></span>`).join('')}</div>
      <p class="count">NPS = % de promotores menos % de detratores. Acima de 50 é muito bom, acima de 75 é excelente.${C.n < 100 ? ` Com 100 respostas o número fica mais confiável.` : ''}</p></div></div>
    <div class="flow nps-flow">${['Assinantes VM Club', 'Avulsos'].map(k => { const c = VM_NPS.conta(gr[k] || []); return `<div><strong>${npsSinal(c.nps)}</strong><span>${k} (${c.n} resposta${c.n === 1 ? '' : 's'})</span></div>`; }).join('')}<div><strong>${env.length ? Math.round(resp / env.length * 100) + '%' : '–'}</strong><span>responderam (${resp} de ${env.length} enviadas)</span></div></div>
    <div class="nps-2"><div class="chart"><h3>Do que mais gostam</h3><p class="count">Notas 9 e 10</p>${g1.length ? hbarras(g1) : '<p class="vazio">Sem motivos marcados.</p>'}</div><div class="chart"><h3>O que falta melhorar</h3><p class="count">Notas de 0 a 8</p>${g2.length ? hbarras(g2) : '<p class="vazio">Sem motivos marcados.</p>'}</div></div>
    ${com.length ? `<h2 class="s">O que escreveram (${com.length})</h2><div class="list">${com.slice(0, 100).map(x => npsCard(x)).join('')}</div>` : ''}`;
}
function npsCard(x, acoes){
  const f = VM_NPS.FAIXAS[VM_NPS.faixa(x.nota)], g = npsGrupoDe(x);
  return `<div class="cli nps-r ${f.cor}${acoes && x.feito ? ' pq-feito' : ''}"><div class="nps-nota ${f.cor}">${x.nota}</div><div class="cli-main" style="cursor:default"><h3>${esc(x.nome || 'Sem nome')}</h3>
    <div class="meta"><span>respondeu ${esc(fmtData(npsDia(x.criado_em)))}</span><span>${esc(NPS_GRUPO[g] || 'Avulso')}</span>${x.barbeiro ? `<span>com ${esc(x.barbeiro)}</span>` : ''}${x.telefone ? `<span class="tel">${esc(fmtTel(tel55(x.telefone)))}</span>` : ''}</div>
    ${(x.motivos || []).length ? `<p class="pq-o">${esc(x.motivos.join(', '))}</p>` : ''}${x.comentario ? `<p class="nps-com">“${esc(x.comentario)}”</p>` : ''}</div>
    ${acoes ? `<div class="cli-acts">${x.telefone ? `<a class="btn wa" href="${esc(waTxt({ telefone: tel55(x.telefone) }, npsFalarMsg(x)))}" target="_blank" rel="noopener" ${lg('Pesquisa NPS', 'Retorno', x.nome, tel55(x.telefone))}>WhatsApp</a><a class="btn g" href="tel:+${esc(tel55(x.telefone))}">Ligar</a>` : ''}<button type="button" class="btn g" data-npsfeito="${esc(x.id)}">${x.feito ? 'Desfazer' : 'Já falei'}</button></div>` : ''}</div>`;
}
function npsViewFalar(){
  const det = npsResp.filter(x => VM_NPS.faixa(x.nota) === 'detrator'), ab = det.filter(x => !x.feito), fe = det.filter(x => x.feito), l = npsVer === 'falar' ? ab : fe;
  return `<p class="lead">Quem deu nota de 0 a 6. Fale logo, de preferência no mesmo dia, e toque em <b>Já falei</b>.</p>
    <div class="filt"><button type="button" data-npsver="falar" aria-pressed="${npsVer === 'falar'}">Falta falar (${ab.length})</button><button type="button" data-npsver="feitos" aria-pressed="${npsVer === 'feitos'}">Já falei (${fe.length})</button></div>
    <div class="list">${l.slice(0, 300).map(x => npsCard(x, true)).join('') || `<div class="empty">${npsVer === 'falar' ? 'Nenhuma nota baixa esperando retorno.' : 'Ninguém aqui ainda.'}</div>`}</div>`;
}
function npsViewEnviar(){
  const { l, F, ate } = npsFila(), h = hoje(), meus = npsConv.filter(c => c.canal !== 'geral'), hj = meus.filter(c => npsDia(c.criado_em) === h).length, falta = Math.max(0, NPS_DIA - hj);
  const enviadas = meus.filter(c => npsDia(c.criado_em) >= addDias(h, -90)), cont = g => l.filter(x => x.grupo === g).length, velho = ate ? diasEntre(ate, h) : 999;
  const mostra = npsTodos ? l.slice(0, 300) : l.slice(0, falta), link = npsLink('');
  const botao = (p, tk, t) => `<a class="btn wa" href="${esc(waTxt({ telefone: p.tel }, npsMsg(p.nome, tk)))}" target="_blank" rel="noopener" data-npsenv="${esc(tk)}" ${lg('Pesquisa NPS', 'Convite', p.nome, p.tel)}>${t}</a>`;
  const sub = `<div class="filt"><button type="button" data-npsenvaba="fila" aria-pressed="${npsEnvAba === 'fila'}">Para enviar (${l.length})</button><button type="button" data-npsenvaba="enviadas" aria-pressed="${npsEnvAba === 'enviadas'}">Enviadas (${enviadas.length})</button></div>`;
  const topo = `${h < NPS_COMECO ? `<p class="nps-av">Os envios começam em <b>${esc(fmtData(NPS_COMECO))}</b>, na volta do recesso.</p>` : ''}
    <p class="lead">Toque em <b>Enviar</b> em cada pessoa: o WhatsApp abre com a mensagem pronta e o link pessoal, e o app marca como enviada.</p>
    <p class="nps-av${velho > 3 ? ' velho' : ''}">Visitas no app até <b>${ate ? esc(fmtData(ate)) : 'nenhuma data'}</b>. ${velho > 3 ? 'Para mandar perto do dia do corte, importe as planilhas <b>Agendamentos (Rel. 03)</b> e <b>Clientes</b>.' : 'Quem veio por último em cada grupo aparece primeiro.'}</p>
    <div class="flow nps-flow4"><div><strong class="${falta ? 't-mid' : 't-up'}">${hj} de ${NPS_DIA}</strong><span>enviadas hoje</span></div><div><strong>${cont('assinante')}</strong><span>1º assinantes</span></div><div><strong>${cont('frequente')}</strong><span>2º avulsos que vêm sempre</span></div><div><strong>${cont('eventual')}</strong><span>3º vieram 1 ou 2 vezes</span></div></div>`;
  const lista = npsEnvAba === 'enviadas'
    ? enviadas.slice(0, 300).map(c => `<div class="cli"><div class="cli-main" style="cursor:default"><h3>${esc(c.nome)}</h3><div class="meta"><span>enviada ${esc(fmtData(npsDia(c.criado_em)))}</span><span class="tel">${esc(fmtTel(c.telefone))}</span></div></div><div class="cli-acts">${c.respondido_em ? '<span class="chip s-ok">Respondeu</span>' : `<span class="chip s-and">Sem resposta</span>${botao({ nome: c.nome, tel: c.telefone }, c.token, 'Enviar de novo')}`}</div></div>`).join('') || '<div class="empty">Nada enviado nos últimos 90 dias.</div>'
    : mostra.map(p => { const tk = npsTok[p.id] = npsTok[p.id] || pesqNovoToken(); return `<div class="cli"><div class="cli-main" style="cursor:default"><h3>${esc(p.nome)}</h3><div class="meta"><span class="nps-g ${p.grupo}">${esc(NPS_GRUPO[p.grupo])}</span><span>veio ${esc(fmtData(p.ult))}${p.barb ? ' com ' + esc(p.barb) : ''}</span><span class="tel">${esc(fmtTel(p.tel))}</span></div></div><div class="cli-acts">${botao(p, tk, 'Enviar')}</div></div>`; }).join('')
      || `<div class="empty">${l.length ? 'Meta de hoje feita. 👏 Amanhã tem mais.' : 'Ninguém para enviar agora. A lista vem das planilhas importadas.'}</div>`;
  return topo + sub + `<div class="list">${lista}</div>
    ${npsEnvAba === 'fila' && l.length > falta ? `<button type="button" class="btn g" id="npsTodos" style="margin:10px 0 0">${npsTodos ? 'Mostrar só os de hoje' : `Ver a fila inteira (${l.length})`}</button>` : ''}
    <p class="count" style="margin:14px 0">Fora da lista: ${F.recentes} que receberam ou responderam nos últimos 90 dias, ${F.novos} clientes novos (têm a pesquisa deles), ${F.semTel} sem telefone, quem veio hoje (entra amanhã) e quem não vem há mais de 60 dias.</p>
    <div class="chart ds-box"><h3>Mensagem</h3>${admin() ? `<label>Texto <small style="color:#737373">({nome} e {link} o app troca sozinho; deixe o {link} no fim)</small><textarea id="npsTxt" rows="8" maxlength="1000">${esc(npsModelo())}</textarea></label><div class="ds-acts"><button type="button" class="btn g" data-npssalva="1">Salvar este texto</button>${npsModelo() !== NPS_TXT0 ? '<button type="button" class="btn g" data-npssalva="0">Voltar ao texto padrão</button>' : ''}</div>` : ''}<div style="margin-top:12px">${npsPreviaMsg()}</div></div>
    <div class="pq-link"><div><b>Link geral</b><code>${esc(link)}</code><small>Para quem não recebeu o link pessoal. Pede nome e WhatsApp antes de enviar.</small></div><div class="pq-bts"><button type="button" class="btn t" data-fmcopiar="nps">Copiar link</button><a class="btn g" href="${esc((window.VM_DEMO ? location.origin + '/nps/index.html' : NPS_URL) + '?previa=1&nome=Carlos')}" target="_blank" rel="noopener">Ver como o cliente vê</a></div></div>`;
}
document.addEventListener('input', e => { if(e.target.id === 'npsTxt') npsTxt = e.target.value; });
document.addEventListener('change', e => { if(e.target.id === 'npsTxt') render(); });
document.addEventListener('click', async e => {
  const env = e.target.closest('a[data-npsenv]');
  if(env){ const tk = env.dataset.npsenv; if(npsConv.some(c => c.token === tk)) return; const p = npsFila().l.find(x => npsTok[x.id] === tk); if(!p) return;
    const r = await sb.from('nps_convites').insert({ token: tk, nome: p.nome, telefone: p.tel, barbeiro: p.barb, grupo: p.grupo, ultima_visita: p.ult }).select();
    if(r.error) toast('O WhatsApp abriu, mas não registrei o envio: ' + r.error.message); else { npsConv.unshift(r.data[0]); render(); } return; }
  const b = e.target.closest('button'); if(!b) return; const D = b.dataset;
  if(D.sitenps){ tab = 'nps'; npsAba = D.sitenps; try{ history.replaceState(null, '', '#nps'); }catch(x){} render(); scrollTo(0, 0); return; }
  if(D.npsir){ npsAba = 'enviar'; if(tab === 'nps') render(); return; }
  if(D.npsaba){ npsAba = D.npsaba; render(); return; }
  if(D.npsper){ npsPer = D.npsper; render(); return; }
  if(D.npsver){ npsVer = D.npsver; render(); return; }
  if(D.npsenvaba){ npsEnvAba = D.npsenvaba; render(); return; }
  if(b.id === 'npsTodos'){ npsTodos = !npsTodos; render(); return; }
  if(D.npsfeito){ const x = npsResp.find(y => y.id === D.npsfeito); if(!x) return; b.disabled = true; const up = { feito: !x.feito, feito_em: x.feito ? null : new Date().toISOString() };
    const r = await sb.from('nps_respostas').update(up).eq('id', x.id).select(); if(r.error){ toast('Não salvou: ' + r.error.message); b.disabled = false; return; } Object.assign(x, up); toast(up.feito ? 'Marcado: já falei' : 'Voltou para Falta falar'); render(); return; }
  if(D.npssalva && admin()){ let o = {}; try{ o = JSON.parse(cfg.msg_disparo || '{}'); }catch(x){} const v = $('#npsTxt').value.trim().slice(0, 1000);
    if(D.npssalva === '0' || !v || v === NPS_TXT0) delete o.nps; else o.nps = v; const val = JSON.stringify(o);
    const r = await sb.from('config').upsert({ chave: 'msg_disparo', valor: val }, { onConflict: 'chave' }); if(r.error) return toast('Não salvou: ' + r.error.message); cfg.msg_disparo = val; npsTxt = null; toast('Texto salvo para todos.'); render(); }
});

/* ================= FORMULÁRIOS (09/12, pedido dele): lista de todos os formulários; ao tocar, abre respostas, informações e perguntas ================= */
function formPend(){ let n = 0; if(gestao() && pesqCarr) n += pesqResp.filter(x => !x.feito).length; if(admin() && entCarr) n += entL.filter(x => (x.status || 'novo') === 'novo').length; if(admin() && npsCarr) n += npsBaixas().length; return n; }
function formLista(){
  const l = [];
  if(pode('pesquisa') && gestao()) l.push({ k: 'pesquisa', nome: 'Pesquisa do cliente novo', para: 'Clientes que vieram pela 1ª vez', d: 'Nota do corte, se pretende voltar, frequência, extras e como conheceu a VM. Cada resposta já diz o que fazer (atenção do dono, oferecer plano, chamar de novo).',
    link: pesqLink(''), quem: 'Dono, admin e recepção', ok: pesqOk, carr: pesqCarr, total: pesqResp.length, pend: pesqResp.filter(x => !x.feito).length, pendNome: 'a fazer', ult: pesqResp[0] && pesqResp[0].criado_em, nPerg: pesqPergDe('pesq').filter(q => q.ativa !== false).length, sql: 'schema-pesquisa-clientes-novos.sql' });
  if(pode('nps')) l.push({ k: 'nps', nome: 'Pesquisa NPS', para: 'Assinantes e avulsos que já são clientes', d: 'De 0 a 10, quanto indicaria a VM, com o motivo da nota. Mostra o NPS da barbearia e quem deu nota baixa, para o dono falar.',
    link: npsLink(''), quem: 'Notas: dono e admin · Envio: recepção', ok: npsOk, carr: npsCarr, total: npsConv.filter(c => c.respondido_em).length, pend: admin() ? npsBaixas().length : 0, pendNome: 'para falar', ult: npsConv.map(c => c.respondido_em || '').sort().pop(), nPerg: 2, semPerg: true, sql: 'schema-nps.sql' });
  if(admin()) l.push({ k: 'entrevista', nome: 'Pré Entrevista VM Barbearia', para: 'Barbeiros que querem a vaga', d: 'Ficha do candidato: experiência, especialidades, clientes por dia, clientela própria, dias e horários, quando pode começar e Instagram com os cortes.',
    link: entLink(), quem: 'Só dono e admin', ok: entOk, carr: entCarr, total: entL.length, pend: entL.filter(x => (x.status || 'novo') === 'novo').length, pendNome: entL.filter(x => (x.status || 'novo') === 'novo').length === 1 ? 'nova' : 'novas', ult: entL[0] && entL[0].criado_em, nPerg: pesqPergDe('ent').filter(q => q.ativa !== false).length + 3, sql: 'schema-entrevista-barbeiros.sql' });
  return l;
}
function viewFormularios(){
  const l = formLista();
  return `<div class="hd"><div><p class="eyebrow">Links que você manda pelo WhatsApp</p><h1>Formu<em>lários</em></h1></div></div>${brush}
  <p class="lead">Todos os formulários da VM num lugar só. Toque em um para ver as <b>respostas</b>, as <b>informações</b> e <b>editar as perguntas</b>.</p>
  <div class="fm-lista">${l.map(f => `<div class="fm-card" role="button" tabindex="0" data-fmabrir="${f.k}">
    <div class="fm-top"><div><h3>${esc(f.nome)}</h3><p class="fm-para">${esc(f.para)}</p></div>${!f.ok ? '<span class="chip s-off">Falta preparar</span>' : f.pend ? `<span class="chip pq-c-chamar">${f.pend} ${f.pendNome}</span>` : ''}</div>
    <p class="fm-d">${esc(f.d)}</p>
    <div class="fm-num"><span><b>${f.carr ? f.total : '…'}</b>respostas</span><span><b>${f.nPerg}</b>perguntas</span><span><b>${f.ult ? esc(fmtData(String(f.ult).slice(0, 10))) : '–'}</b>última resposta</span><span><b class="fm-quem">${esc(f.quem)}</b>quem vê</span></div>
    <code class="fm-link">${esc(f.link)}</code>
    ${!f.ok ? `<p class="pq-dica">Rode o arquivo <b>${f.sql}</b> no SQL Editor do Supabase para começar a receber.</p>` : ''}
    <div class="pq-bts"><button type="button" class="btn t" data-fmabrir="${f.k}">Abrir</button><button type="button" class="btn g" data-fmcopiar="${f.k}">Copiar link</button>${f.semPerg ? '' : `<button type="button" class="btn g" data-fmabrir="${f.k}" data-fmperg="1">Editar perguntas</button>`}</div></div>`).join('')}</div>`;
}
document.addEventListener('click', async e => {
  const c = e.target.closest('[data-fmcopiar]');
  if(c){ e.stopPropagation(); const t = c.dataset.fmcopiar === 'entrevista' ? entLink() : c.dataset.fmcopiar === 'nps' ? npsLink('') : pesqLink(''); try{ await navigator.clipboard.writeText(t); toast('Link copiado! É só colar no WhatsApp.'); }catch(x){ toast(t); } return; }
  const a = e.target.closest('[data-fmabrir]'); if(!a) return;
  const b = e.target.closest('button'); const perg = b && b.dataset.fmperg;
  if(a.dataset.fmabrir === 'entrevista') entAba = perg ? 'perguntas' : 'fichas'; else if(a.dataset.fmabrir === 'nps') npsAba = 'resultado'; else pesqAba = perg ? 'perguntas' : 'respostas';
  tab = a.dataset.fmabrir; try{ history.replaceState(null, '', '#' + tab); }catch(x){} render(); scrollTo(0, 0);
});
document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.matches && e.target.matches('.fm-card')) e.target.click(); });

/* ================= PERFIS E PERMISSÕES ================= */
const PAPEIS = { dono:'Dono', admin:'Admin', recepcao:'Recepção', equipe:'Barbeiro' };
const SECOES = [['painel','Dashboard'],['gestaodono','Gestão do dono'],['metas','Metas do mês'], ...ORDER.map(k => [k, SEC[k].nome]),
  ['espera','Aguardando horário'],['clientes','Clientes'],['novos','Clientes novos'],['pesquisa','Pesquisa do cliente novo'],['disparos','Mensagens'],['ausentes','Clientes ausentes'],['possiveis','Possíveis assinantes'],['caixa','Lançar entradas e saídas'],['servicos','Serviços e preços'],['agenda','Agenda'],['rotina','Rotina da recepção'],['comprar','Comprar e consertar'],
  ['vmclub','Gestão de assinantes'],['indicacoes','Indicações VM Club'],['cashbarber','Cash Barber'],['bold','Robô Bold'],['financeiro','Financeiro'],['importar','Importar planilhas']];
const PADRAO_ACESSO = {
  recepcao: ['painel','metas',...ORDER,'espera','clientes','novos','pesquisa','disparos','ausentes','possiveis','caixa','servicos','agenda','rotina','comprar','vmclub','indicacoes','cashbarber','importar'],
  equipe: ['painel',...ORDER,'espera','clientes','comprar']
};
const acessosDe = p => p.papel === 'dono' || p.papel === 'admin' ? SECOES.map(s => s[0]) : Array.isArray(p.acessos) ? p.acessos : (PADRAO_ACESSO[p.papel] || PADRAO_ACESSO.equipe);
function pode(k){
  if(!eu) return false; if(admin()) return true;
  if(k === 'equipe' || k === 'admin' || k === 'performance' || k === 'entrevista' || k === 'emails') return false; if(k === 'formularios') return pode('pesquisa') && gestao(); if(k === 'painel' || k === 'hoje') return true;
  if(k === 'nps') return pode('pesquisa') && gestao();
  if(k === 'boasvindas') return pode('novos') && gestao();
  if(k === 'todoslinks') return gestao();
  if(k === 'feedback') return pode('rotina') && gestao();
  if(k === 'meudesempenho') return !!meuBarb();
  return acessosDe(eu).includes(k);
}
const SQL_LINK = 'https://supabase.com/dashboard/project/ivdehgxtwsewgapkieac/sql/new';
const SQL_NOVO = 'schema-perfis-financeiro-metas-admin.sql';
const faltaSQL = (o) => `<div class="empty">Falta preparar ${o} no banco.<br>Rode o arquivo <b>${SQL_NOVO}</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
// nome dos PDFs baixados: MAIÚSCULO, sem traço, mês por extenso (pedido 07/12): "PAGAMENTO GABRIEL PRADO DEZEMBRO 2026.pdf"
const MESES_UP = ['JANEIRO', 'FEVEREIRO', 'MARCO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
function nomePdf(n){ if(!/\.pdf$/i.test(n || '')) return n; let b = n.replace(/\.pdf$/i, '');
  b = b.replace(/(\d{4})-(\d{2})-(\d{2})/g, (_, a, m, d) => `${d}.${m}.${a}`).replace(/(\d{4})-(\d{2})(?!\d)/g, (_, a, m) => `${MESES_UP[+m - 1] || m} ${a}`);
  return b.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + '.pdf'; }
const baixarBlob = (blob, nome) => { nome = nomePdf(nome); const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
async function tudo(tabela, sel = '*', ordem){
  let out = [];
  for(let i = 0; ; i += 1000){
    let q = sb.from(tabela).select(sel); if(ordem) q = q.order(ordem); q = q.range(i, i + 999);
    const r = await q; if(r.error) return { error: r.error, data: out };
    out = out.concat(r.data || []); if(!r.data || r.data.length < 1000) return { data: out };
  }
}
function equipe(){
  const secs = SECOES.filter(s => s[0] !== 'painel');
  const opts = (p, attr) => `<select class="papel" ${attr}="${esc(p.id)}" aria-label="Perfil de ${esc(p.nome)}">${(eu.papel === 'dono' ? ['dono','admin','recepcao','equipe'] : ['recepcao','equipe']).map(v => `<option value="${v}" ${p.papel === v ? 'selected' : ''}>${PAPEIS[v]}</option>`).join('')}</select>`;
  const cartao = p => {
    const dono = p.papel === 'dono', adm = dono || p.papel === 'admin', ac = acessosDe(p), custom = Array.isArray(p.acessos), mexe = p.id !== eu.id && (!dono || eu.papel === 'dono') && !(p.papel === 'admin' && eu.papel !== 'dono'); // dono pode dar ou tirar a função de dono de outra pessoa (pedido 08/12)
    return `<div class="pc"><div class="pc-top"><div class="pc-nome"><b>${esc(p.nome)}</b>${chip(PAPEIS[p.papel] || 'Barbeiro')}${p.id === eu.id ? '<small>você</small>' : ''}</div>
      ${mexe ? `<div class="pc-acts">${opts(p, 'data-papel')}<button class="btn g" type="button" data-bloq="${esc(p.id)}">Bloquear</button></div>` : ''}</div>
      ${adm ? `<p class="pc-info">${dono ? 'Dono' : 'Admin'}: vê e mexe em tudo, inclusive Financeiro, Equipe e Administração.</p>`
      : `<div class="pc-secs">${secs.map(([k, n]) => `<label class="pc-sec"><input type="checkbox" data-acc="${k}" data-pessoa="${esc(p.id)}" ${ac.includes(k) ? 'checked' : ''} ${mexe ? '' : 'disabled'}><span>${esc(n)}</span></label>`).join('')}</div>
        <p class="pc-info">${custom ? `Seções escolhidas por você. ${mexe ? `<button class="lnk" type="button" data-accpadrao="${esc(p.id)}">Voltar ao padrão de ${PAPEIS[p.papel]}</button>` : ''}` : `Padrão de ${PAPEIS[p.papel] || 'Barbeiro'}. Marque ou desmarque para escolher o que a pessoa vê.`}</p>`}
    </div>`;
  };
  const espera = p => `<div class="pessoa"><span><b>${esc(p.nome)}</b> ${chip('Aguardando')}</span><div>${opts(p, 'data-aprovpapel')}<button class="btn t" type="button" data-aprov="${esc(p.id)}">Liberar acesso</button><button class="btn d" type="button" data-recusa="${esc(p.id)}">Recusar</button></div></div>`;
  const esp = perfis.filter(p => !p.aprovado), ok = perfis.filter(p => p.aprovado).sort((a, b) => ['dono','admin','recepcao','equipe'].indexOf(a.papel) - ['dono','admin','recepcao','equipe'].indexOf(b.papel));
  const nomeSec = k => (SECOES.find(s => s[0] === k) || [k, k])[1];
  return `<div class="hd"><div><p class="eyebrow">Quem entra e o que cada um vê</p><h1>Sua <em>equipe</em></h1></div></div>${brush}
  <p class="lead">Cada pessoa cria a própria conta no app e só entra depois que você liberar. Escolha o perfil e, se quiser, marque seção por seção o que a pessoa pode ver.</p>
  <div class="perfis3">
    <div><b>Admin</b><span>Vê e mexe em tudo, como você: Financeiro, Equipe e Administração.</span></div>
    <div><b>Recepção</b><span>${PADRAO_ACESSO.recepcao.filter(k => k !== 'painel' && !ORDER.includes(k)).map(nomeSec).join(', ')} e as 6 seções.</span></div>
    <div><b>Barbeiro</b><span>${PADRAO_ACESSO.equipe.filter(k => k !== 'painel' && !ORDER.includes(k)).map(nomeSec).join(', ')} e as 6 seções. Metas por barbeiro chegam depois.</span></div>
  </div>
  <h2 class="s">Esperando aprovação</h2><div class="list">${esp.length ? esp.map(espera).join('') : '<div class="empty">Ninguém esperando.</div>'}</div>
  <h2 class="s" style="margin-top:22px">Com acesso</h2><div class="pcs">${ok.map(cartao).join('')}</div>
  ${admin() ? blocoBarbs() : ''}`;
}
async function mudaPerfil(id, campos, msg){
  let r = await sb.from('perfis').update(campos).eq('id', id).select();
  if(r.error && /acessos|papel_check|check constraint/i.test(r.error.message)){ toast('Antes, rode o arquivo ' + SQL_NOVO + ' no Supabase.'); carregar(); return false; }
  if(r.error || !r.data?.length){ toast('Não foi possível alterar.'); carregar(); return false; }
  toast(msg); carregar(); return true;
}
document.addEventListener('change', e => {
  const c = e.target.closest('input[data-acc]'); if(!c) return;
  const p = perfis.find(x => x.id === c.dataset.pessoa); if(!p) return;
  const l = new Set(acessosDe(p)); if(c.checked) l.add(c.dataset.acc); else l.delete(c.dataset.acc); l.add('painel');
  mudaPerfil(p.id, { acessos: SECOES.map(s => s[0]).filter(k => l.has(k)) }, c.checked ? 'Seção liberada' : 'Seção escondida');
});

/* ================= FINANCEIRO ================= */
let finDe = '', finAte = '';
let fin = [], finOk = true, finPer = 'mes', impFin = null, finImps = [], finTotal = 0, finAviso = '';
const brl = (v, dec = 2) => (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: dec, maximumFractionDigits: dec });
const brlK = v => v >= 1000 ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : brl(v, 0);
const numBR = v => { if(typeof v === 'number') return v; const s = String(v ?? '').replace(/[^\d,.-]/g, ''); if(!s) return 0; return Number(/,/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s) || 0; };
const nomeN = s => normCab(s).replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
// na agenda do Cash Barber o campo cliente vem com contato e e-mail colados depois do nome (08/12): fica só o nome
const nomeAg = s => String(s || '').replace(/\S+@\S+/g, ' ').split(/[\d(+\n\r|]/)[0].replace(/[-–·,;:]+\s*$/, '').trim();
function dataHoraBR(v){
  if(typeof v === 'number'){ const d = new Date(Math.round((v - 25569) * 1440) * 6e4); return d.toISOString().slice(0, 16); }
  const s = String(v ?? '').trim(); let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:[ T,]+(\d{1,2}):(\d{2}))?/);
  if(m){ const a = m[3].length === 2 ? '20' + m[3] : m[3]; return `${a}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}T${(m[4]||'00').padStart(2,'0')}:${m[5]||'00'}`; }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); if(m) return `${m[1]}-${m[2]}-${m[3]}T${m[4]||'00'}:${m[5]||'00'}`;
  return '';
}
function agregaFin(l){ // linhas soltas -> mesmo formato do resumo do banco
  const m = new Map();
  for(const f of l){ const pago = Number(f.valor) > 0, k = f.dia + '|' + f.tipo + '|' + f.profissional + '|' + pago; let x = m.get(k);
    if(!x){ x = { dia: f.dia, tipo: f.tipo, profissional: f.profissional, pago, n: 0, valor: 0, en: 0, ev: 0 }; m.set(k, x); }
    x.n++; x.valor += Number(f.valor) || 0; if(f.externo){ x.en++; x.ev += Number(f.valor) || 0; } }
  return [...m.values()];
}
async function carregarFin(){
  if(!pode('financeiro')) return;
  finAviso = '';
  const r = await sb.rpc('fin_resumo');
  if(!r.error && r.data && Array.isArray(r.data.linhas)){
    finOk = true; fin = (r.data.linhas || []).map(x => ({ ...x, valor: Number(x.valor) || 0, ev: Number(x.ev) || 0 }));
    finImps = r.data.imps || []; finTotal = r.data.total || 0; return;
  }
  const t = await tudo('financeiro', 'dia,tipo,profissional,valor,externo,importado_em', 'id');
  if(t.error){ finOk = !/does not exist|relation|schema cache/i.test(t.error.message); fin = []; finTotal = 0; finAviso = finOk ? 'Não consegui ler o financeiro: ' + t.error.message : ''; return; }
  finOk = true; fin = agregaFin(t.data); finTotal = t.data.length;
  const im = {}; for(const f of t.data){ const d = (f.importado_em || '').slice(0, 10); im[d] = (im[d] || 0) + 1; }
  finImps = Object.entries(im).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 10).map(([d, n]) => ({ d, n }));
  if(!finTotal){ const c = await sb.from('financeiro').select('id', { count: 'exact', head: true }); if(c.count) finAviso = `O banco tem ${c.count} lançamentos, mas não consegui carregar.${r.error ? ' (' + r.error.message + ')' : ''}`; }
}
async function prepFin(linhas){
  const cabs = Object.keys(linhas[0]), A = t => acha(cabs, t);
  const col = { id: A(h => h.includes('id da comanda') || h === 'comanda' || h === 'id'), prof: A(h => h.includes('profissional') || h.includes('barbeiro')), cli: A(h => h.includes('cliente')),
    tipo: A(h => h === 'tipo'), ext: A(h => h.includes('externo')), valor: A(h => h.includes('valor')), data: A(h => h.includes('data')) };
  if(!col.valor || !col.data) throw new Error('Não achei as colunas de valor e data nessa planilha.');
  const na = v => { const s = String(v ?? '').trim(); return /^n\/?a$/i.test(s) ? '' : s; };
  const vistos = new Map(), lista = []; let semData = 0;
  for(const l of linhas){
    const dh = dataHoraBR(l[col.data]); if(!dh){ semData++; continue; }
    const tipo = /assin/i.test(l[col.tipo]) ? 'Assinatura' : 'Comanda', id = na(l[col.id]), cli = na(l[col.cli]).replace(/\s+/g, ' ').slice(0, 120), valor = Math.round(numBR(l[col.valor]) * 100) / 100;
    const base = tipo === 'Comanda' && id ? 'C|' + id : 'A|' + nomeN(cli.replace(/#\s*\d+\s*$/, '')) + '|' + valor.toFixed(2) + '|' + dh; const n = (vistos.get(base) || 0) + 1; vistos.set(base, n);
    if(n > 1 && tipo === 'Assinatura') continue; // assinatura repetida (mesmo cliente, valor e minuto) é a mesma cobrança
    lista.push({ chave: n > 1 ? base + '#' + n : base, comanda: id.slice(0, 40), profissional: na(l[col.prof]).slice(0, 80), cliente: cli, tipo, externo: /^s/i.test(na(l[col.ext])), valor, data_hora: dh + ':00', dia: dh.slice(0, 10) });
  }
  if(!lista.length) throw new Error('Nenhuma linha com data nessa planilha.');
  const dias = lista.map(x => x.dia).sort(), ja = new Set();
  const chA = x => 'A|' + nomeN(String(x.cliente || '').replace(/#\s*\d+\s*$/, '')) + '|' + Number(x.valor).toFixed(2) + '|' + String(x.data_hora || '').slice(0, 16).replace(' ', 'T');
  for(let i = 0; ; i += 1000){ const r = await sb.from('financeiro').select('chave,tipo,cliente,valor,data_hora').gte('dia', dias[0]).lte('dia', dias[dias.length - 1]).order('id').range(i, i + 999);
    if(r.error) throw new Error('Não consegui conferir o que já foi importado: ' + r.error.message); for(const x of r.data){ ja.add(x.chave); if(x.tipo === 'Assinatura') ja.add(chA(x)); } if(r.data.length < 1000) break; }
  const novas = lista.filter(x => !ja.has(x.chave) && !(x.tipo === 'Assinatura' && ja.has(chA(x))));
  return { lista, novas, semData };
}
async function lerFinanceiro(linhas, arquivo){
  if(!pode('financeiro')) throw new Error('Só o dono e quem ele liberar importam o financeiro.');
  if(!finOk) throw new Error('A tabela do financeiro ainda não existe. Rode o arquivo ' + SQL_NOVO + ' no Supabase.');
  const { lista, novas, semData } = await prepFin(linhas);
  impFin = { arquivo, lista, novas, semData }; telaFin();
}
function telaFin(){
  const { arquivo, lista, novas, semData } = impFin, s = finStats(lista), dias = lista.map(x => x.dia).sort();
  cliAtual = null; atual = null;
  const porP = Object.entries(s.porProf).sort((a, b) => b[1].r - a[1].r);
  $('#frm').innerHTML = `<h2>Importar <span style="color:var(--teal)">financeiro</span></h2>
  <p style="margin:0;color:var(--mut)">${esc(arquivo)} · ${lista.length} linhas · ${esc(fmtData(dias[0]))} a ${esc(fmtData(dias[dias.length - 1]))}</p>
  <div class="kpis kpis-dlg">
    <div class="kpi"><strong>${brl(s.total)}</strong><span>total no arquivo</span></div>
    <div class="kpi"><strong>${s.comN}</strong><span>comandas</span><small>${brl(s.comR)}</small></div>
    <div class="kpi"><strong>${s.assN}</strong><span>assinaturas</span><small>${brl(s.assR)}</small></div>
  </div>
  <p style="margin:0"><b>${novas.length}</b> linha${novas.length === 1 ? '' : 's'} nova${novas.length === 1 ? '' : 's'} · ${lista.length - novas.length} já estava${lista.length - novas.length === 1 ? '' : 'm'} no app (não duplica)${semData ? ` · ${semData} sem data ignorada${semData > 1 ? 's' : ''}` : ''}</p>
  ${porP.length ? `<div class="planos">${porP.slice(0, 8).map(([k, v]) => `<div class="pl"><span class="pl-n">${esc(k)}</span><span class="pl-bar"><i style="width:${(v.r / (porP[0][1].r || 1) * 100).toFixed(1)}%"></i></span><span class="pl-v">${brl(v.r, 0)}</span></div>`).join('')}</div>` : ''}
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="fin-ok" ${novas.length ? '' : 'disabled'}>${novas.length ? 'Salvar ' + novas.length + ' linhas' : 'Nada novo'}</button></div></div>`;
  $('#dlg').showModal();
}
async function confirmaFin(btn){
  const { novas } = impFin; btn.disabled = true; btn.textContent = 'Salvando…';
  for(let i = 0; i < novas.length; i += 500){
    const r = await sb.from('financeiro').upsert(novas.slice(i, i + 500), { onConflict: 'chave', ignoreDuplicates: true });
    if(r.error){ toast('Não consegui salvar: ' + r.error.message); btn.disabled = false; btn.textContent = 'Tentar de novo'; return; }
  }
  marcaImp(['rel20']); await carregarFin(); const nb = await preencheBarbeiros(impFin.lista); impFin = null; $('#dlg').close();
  toast(`Financeiro importado: ${novas.length} linhas${nb ? ` · ${nb} cliente${nb > 1 ? 's' : ''} novo${nb > 1 ? 's' : ''} ganhou barbeiro` : ''}`); render();
}
async function preencheBarbeiros(lista){ // usa o Profissional das comandas para marcar quem atendeu os Clientes novos
  if(!novosOk || !gestao()) return 0;
  const por = new Map(); for(const f of lista){ if(f.tipo !== 'Comanda' || !f.profissional || !f.cliente) continue; const k = nomeN(f.cliente); if(!por.has(k)) por.set(k, []); por.get(k).push(f); }
  const muda = [];
  for(const n of novos.filter(x => !x.barbeiro)){
    const l = por.get(nomeN(n.nome)); if(!l) continue;
    const f = l.find(x => x.dia >= (n.primeiro_atendimento || '')) || l[0]; muda.push([n, f.profissional.slice(0, 60)]);
  }
  let ok = 0;
  for(const [n, b] of muda){ const r = await sb.from('clientes_novos').update({ barbeiro: b }).eq('id', n.id).select(); if(!r.error && r.data?.length){ n.barbeiro = b; ok++; } }
  return ok;
}
function finStats(l){
  const s = { total: 0, comN: 0, comR: 0, pagas: 0, zero: 0, assN: 0, assR: 0, extN: 0, extR: 0, porProf: {}, porDia: {}, porMes: {} };
  for(const f of l){
    const n = f.n ?? 1, v = f.valor, pago = f.pago ?? v > 0, m = f.dia.slice(0, 7);
    s.total += v; s.porDia[f.dia] = (s.porDia[f.dia] || 0) + v; s.porMes[m] = s.porMes[m] || { com: 0, ass: 0, n: 0, pagas: 0 };
    s.extN += f.en ?? (f.externo ? 1 : 0); s.extR += f.ev ?? (f.externo ? v : 0);
    if(f.tipo === 'Assinatura'){ s.assN += n; s.assR += v; s.porMes[m].ass += v; continue; }
    s.comN += n; s.comR += v; s.porMes[m].com += v; s.porMes[m].n += n; if(pago){ s.pagas += n; s.porMes[m].pagas += n; } else s.zero += n;
    const k = f.profissional || 'Sem profissional'; s.porProf[k] = s.porProf[k] || { n: 0, r: 0, zero: 0 }; s.porProf[k].n += n; s.porProf[k].r += v; if(!pago) s.porProf[k].zero += n;
  }
  s.ticket = s.pagas ? s.comR / s.pagas : 0; return s;
}
const addMes = (m, n) => { const d = new Date(m + '-15T12:00'); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
const ultDia = m => iso(new Date(+m.slice(0, 4), +m.slice(5, 7), 0));
const nomeMes = (m, longo) => new Date(m + '-15T12:00').toLocaleDateString('pt-BR', longo ? { month: 'long', year: 'numeric' } : { month: 'short' }).replace('.', '');
function finIntervalo(per){
  const m = anoMes();
  if(per === 'mes') return [m + '-01', hoje(), [addMes(m, -1) + '-01', addMes(m, -1) + '-' + hoje().slice(8, 10)]];
  if(per === 'ant'){ const a = addMes(m, -1); return [a + '-01', ultDia(a), [addMes(a, -1) + '-01', ultDia(addMes(a, -1))]]; }
  if(per === 'per'){ const a = finDe || anoMes() + '-01', b = finAte && finAte >= a ? finAte : hoje(), dd = diasEntre(a, b) + 1; return [a, b, [addDias(a, -dd), addDias(a, -1)]]; }
  const n = per === '3m' ? 3 : per === '6m' ? 6 : per === '12m' ? 12 : 0;
  if(n){ const a = addMes(m, -(n - 1)); return [a + '-01', hoje(), [addMes(a, -n) + '-01', ultDia(addMes(m, -n))]]; }
  return ['0000-01-01', '9999-12-31', null];
}
// meta diária de comandas avulsas: (meta do mês − assinaturas) com peso por dia da semana; o que faltar vai para os dias seguintes
const FERIADOS = ['12-25', '01-01'];
function metaDiaria(mes){
  const M = metaDe(mes, 'casa'); if(!M || !M.fat) return null;
  const ehAv = f => f.tipo !== 'Assinatura', dias = [];
  for(let d = mes + '-01'; d <= ultDia(mes); d = addDias(d, 1)){ const w = new Date(d + 'T12:00').getDay(); if(w && !FERIADOS.includes(d.slice(5))) dias.push(d); }
  const h0 = addDias(mes + '-01', -91), soma = [0, 0, 0, 0, 0, 0, 0], qt = [0, 0, 0, 0, 0, 0, 0], porD = {};
  for(const f of fin) if(f.dia >= h0 && f.dia < mes + '-01' && ehAv(f)) porD[f.dia] = (porD[f.dia] || 0) + f.valor;
  for(const [d, v] of Object.entries(porD)){ const w = new Date(d + 'T12:00').getDay(); soma[w] += v; qt[w]++; }
  const med = soma.map((v, i) => qt[i] ? v / qt[i] : 0), mm = med.slice(1).filter(Boolean), base = mm.length ? mm.reduce((t, v) => t + v, 0) / mm.length : 0;
  const PADRAO = [0, 0.8, 0.85, 1, 1, 1.2, 1.15], peso = d => { const w = new Date(d + 'T12:00').getDay(); return base && med[w] ? med[w] / base : PADRAO[w]; };
  const doMes = fin.filter(f => f.dia.slice(0, 7) === mes), real = {}; for(const f of doMes) if(ehAv(f)) real[f.dia] = (real[f.dia] || 0) + f.valor;
  const assAgora = doMes.filter(f => !ehAv(f)).reduce((t, f) => t + f.valor, 0), assAnt = fin.filter(f => f.dia.slice(0, 7) === addMes(mes, -1) && !ehAv(f)).reduce((t, f) => t + f.valor, 0);
  const assin = Math.max(assAgora, assAnt), metaAv = Math.max(0, M.fat - assin);
  let feito = 0, plano = 0; const out = [];
  for(let i = 0; i < dias.length; i++){ const d = dias[i], resto = dias.slice(i).reduce((t, x) => t + peso(x), 0), meta = Math.max(0, metaAv - plano) * peso(d) / (resto || 1), v = real[d] || 0;
    out.push({ d, meta, v, fut: d > hoje() }); if(d <= hoje()){ feito += v; plano += v; } else plano += meta; }
  return { dias: out, metaAv, assin, fat: M.fat, feito, falta: Math.max(0, metaAv - feito) };
}
function viewFin(){
  const cab = `<div class="hd"><div><p class="eyebrow">Só você e quem você liberar veem</p><h1>Finan<em>ceiro</em></h1></div></div>${brush}`;
  if(!finOk) return cab + faltaSQL('o Financeiro');
  if(finAviso) return cab + `<div class="empty">${esc(finAviso)}<br>Rode o arquivo <b>schema-financeiro-resumo.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor</a> e atualize a página.</div>`;
  if(!fin.length) return cab + `<p class="lead">Importe o relatório de comandas e assinaturas do sistema da barbearia. Pode mandar vários meses de uma vez: o app não duplica o que já foi importado.</p>
    <button type="button" class="drop" data-imptipo="financeiro">${IC(ICONES.importar)}<b>Importar relatório financeiro</b><span>CSV ou Excel, com ID da comanda, Profissional, Cliente, Tipo, Valor e Data</span></button>`;
  const [ini, fim, ant] = finIntervalo(finPer), l = fin.filter(f => f.dia >= ini && f.dia <= fim), s = finStats(l);
  const p = ant ? finStats(fin.filter(f => f.dia >= ant[0] && f.dia <= ant[1])) : null;
  const dlt = (a, b) => { if(!p || !b) return ''; const d = Math.round((a - b) / b * 100); return d ? `<span class="${d > 0 ? 't-up' : 't-down'}">${seta(d > 0)} ${d > 0 ? '+' : ''}${d}% vs período anterior</span>` : 'igual ao período anterior'; };
  const kpi = (v, t, sub) => `<div class="kpi"><strong>${v}</strong><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const mesAtual = finPer === 'mes', diaN = +hoje().slice(8, 10), diasMes = +ultDia(anoMes()).slice(8, 10), proj = mesAtual ? projCasa(anoMes()).proj : 0;
  const mesesL = Object.keys(s.porMes).sort(), diasL = Object.keys(s.porDia).sort();
  const porDiaG = finPer === 'mes' || finPer === 'ant' || (finPer === 'per' && diasEntre(ini, fim) <= 62);
  const serie = porDiaG ? diasL.map(d => ({ rotulo: d.slice(8, 10), v: Math.round(s.porDia[d]), t: '', dica: `${fmtData(d)}: ${brl(s.porDia[d])}` }))
    : mesesL.map(m => ({ rotulo: nomeMes(m), v: Math.round(s.porMes[m].com + s.porMes[m].ass), t: brlK(s.porMes[m].com + s.porMes[m].ass), dica: `${nomeMes(m, 1)}: ${brl(s.porMes[m].com + s.porMes[m].ass)}` }));
  const porP = Object.entries(s.porProf).sort((a, b) => b[1].r - a[1].r);
  const todos = finStats(fin), mesesT = Object.keys(todos.porMes).sort().reverse().slice(0, 12);
  const PER = [['mes','Este mês'],['ant','Mês passado'],['3m','3 meses'],['6m','6 meses'],['12m','12 meses'],['tudo','Tudo'],['per','Escolher período']];
  return cab + `<div class="filt">${PER.map(([k, n]) => `<button type="button" data-finper="${k}" aria-pressed="${finPer === k}">${n}</button>`).join('')}<button type="button" data-imptipo="financeiro" class="fin-imp">${IC(ICONES.importar)} Importar</button></div>${admin() ? `<div class="pf-acts" style="margin:0 0 14px"><button type="button" class="btn pr" data-pffolha="1">Folha de pagamento do mês</button></div>` : ''}
  ${finPer === 'per' ? `<div class="fin-per"><label>De <input type="date" id="finDe" value="${esc(ini)}"></label><label>Até <input type="date" id="finAte" value="${esc(fim)}"></label><small>${esc(fmtData(ini))} a ${esc(fmtData(fim))} · comparado com os ${diasEntre(ini, fim) + 1} dias antes</small></div>` : ''}
  <div class="kpis">
    ${kpi(brl(s.total, 0), 'faturamento', dlt(s.total, p?.total))}
    ${kpi(brl(s.comR, 0), 'comandas', [`${s.pagas} atendimento${s.pagas === 1 ? '' : 's'} avulso${s.pagas === 1 ? '' : 's'}`, dlt(s.comR, p?.comR)].filter(Boolean).join(' · '))}
    ${kpi(brl(s.assR, 0), 'assinaturas VM Club', [`${s.assN} cobrança${s.assN === 1 ? '' : 's'}`, dlt(s.assR, p?.assR)].filter(Boolean).join(' · '))}
    ${kpi(brl(s.ticket), 'ticket médio do avulso', dlt(s.ticket, p?.ticket))}
    ${kpi(s.zero, 'atendimentos de assinante', s.comN ? `${Math.round(s.zero / s.comN * 100)}% dos atendimentos (comanda R$ 0,00 / convênio)` : 'comanda R$ 0,00 / convênio')}
    ${kpi(s.extN, 'pagamentos externos', s.extN ? brl(s.extR) : 'nenhum')}
    ${mesAtual ? kpi(brl(proj, 0), 'projeção do mês', `dia ${projCasa(anoMes()).dp} de ${DIAS_TRAB_MES} de trabalho · mesma conta em todo o app`) : ''}
  </div>
  <div class="charts">
    ${(() => { const MD = porDiaG && ini.slice(0, 7) === fim.slice(0, 7) ? metaDiaria(ini.slice(0, 7)) : null; if(!MD) return '';
      const hj = MD.dias.find(x => x.d === hoje()), ser = MD.dias.map(x => ({ rotulo: x.d.slice(8, 10), v: x.fut ? 0 : Math.round(x.v), meta: Math.round(x.meta), fut: x.fut, c: x.fut ? '' : x.v >= x.meta ? 'up' : x.d === hoje() ? 'mid' : 'down', dica: `${fmtData(x.d).slice(0, 5)} ${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(x.d + 'T12:00').getDay()]}: ${x.fut ? 'meta' : brl(x.v, 0) + ' de'} ${brl(x.meta, 0)}` }));
      return `<div class="chart chart-w"><h3>Comandas avulsas por dia x meta</h3>${barras(ser, 'Comandas avulsas por dia e meta')}
      <p class="pf-sub">Meta do mês ${brl(MD.fat, 0)} − assinaturas ${brl(MD.assin, 0)} = <b>${brl(MD.metaAv, 0)} em avulsas</b>. Feito: ${brl(MD.feito, 0)} · faltam ${brl(MD.falta, 0)}${hj ? ` · <b>meta de hoje: ${brl(hj.meta, 0)}</b>` : ''}. O tracinho é a meta do dia: segunda e terça pesam menos, sexta e sábado mais (pelo seu histórico), e o que faltar vai para os dias seguintes. Verde bateu, vermelho não bateu.</p></div>`; })()}
    <div class="chart chart-w"><h3>${porDiaG ? 'Faturamento por dia' : 'Faturamento por mês'}</h3>${serie.length ? barras(serie, 'Faturamento') : '<p class="vazio">Sem lançamentos no período.</p>'}</div>
    <div class="chart"><h3>Por barbeiro (valor dos avulsos)</h3>${porP.length ? hbarras(porP.map(([k, v]) => ({ rotulo: `${k} · ${v.n - v.zero} avulso${v.n - v.zero === 1 ? '' : 's'} · ${v.zero} assinante${v.zero === 1 ? '' : 's'}`, v: Math.round(v.r), t: brl(v.r, 0) }))) : '<p class="vazio">Sem comandas no período.</p>'}</div>
    <div class="chart"><h3>De onde vem o dinheiro</h3>${s.total ? hbarras([{ rotulo: 'Comandas', v: Math.round(s.comR), t: brl(s.comR, 0) }, { rotulo: 'Assinaturas', v: Math.round(s.assR), t: brl(s.assR, 0), c: 'up' }]) : '<p class="vazio">Sem valores no período.</p>'}
      ${s.total ? `<p class="vazio">Assinaturas são ${Math.round(s.assR / s.total * 100)}% do faturamento.</p>` : ''}</div>
  </div>
  ${fluxoCaixaHTML(ini, fim, s.total)}
  <h2 class="s">Balanço por mês</h2>
  <div class="tabela"><table><thead><tr><th>Mês</th><th>Comandas</th><th>Assinaturas</th><th>Total</th><th>Avulsos</th><th>Assinantes</th><th>Ticket avulso</th></tr></thead><tbody>
  ${mesesT.map(m => { const x = todos.porMes[m], t = x.com + x.ass; return `<tr><td>${esc(nomeMes(m, 1))}${m === anoMes() ? ' <small>(parcial)</small>' : ''}</td><td>${brl(x.com, 0)}</td><td>${brl(x.ass, 0)}</td><td><b>${brl(t, 0)}</b></td><td>${x.pagas}</td><td>${x.n - x.pagas}</td><td>${brl(x.pagas ? x.com / x.pagas : 0)}</td></tr>`; }).join('')}
  </tbody></table></div>
  <h2 class="s">Últimas importações</h2>
  <div class="list">${finImps.slice(0, 5).map(({ d, n }) => `<div class="pessoa"><span>${esc(fmtData(d))}</span><span>${n} linha${n > 1 ? 's' : ''}</span></div>`).join('')}</div>
  <p class="note">Os valores do Financeiro aparecem só aqui. No resto do app continuam só as quantidades.</p>`;
}

/* ================= METAS DO MÊS ================= */
let metas = [], metasOk = true, mesMeta = anoMes();
const METAS = [
  { k: 'assinantes', nome: 'Assinantes novos no VM Club' },
  { k: 'clientes', nome: 'Clientes novos' },
  { k: 'indicacoes', nome: 'Indicações que fecharam plano' },
  { k: 'recuperados', nome: 'Cancelados recuperados' },
  { k: 'inadimplentes', nome: 'Inadimplentes (no máximo)', max: true },
  { k: 'nota', nome: 'Nota média do feedback', media: true, dec: true },
  { k: 'tarefas', nome: 'Tarefas da recepção feitas (%)', media: true }
];
async function carregarMetas(){
  const r = await sb.from('metas').select('*'); if(r.error){ metasOk = false; metas = []; return; } metasOk = true; metas = r.data;
}
const metaDe = (m, alvo = 'geral') => metas.find(x => x.mes === m && x.alvo === alvo)?.dados || null;
function realMeta(k, m){
  const doMes = t => (t || '').slice(0, 7) === m;
  if(k === 'assinantes') return hist.filter(h => doMes(h.dia)).reduce((s, h) => s + h.entraram, 0);
  if(k === 'clientes') return novosDoMes(m).length;
  if(k === 'indicacoes') return indic.filter(i => i.status === 'Fechou plano' && doMes(i.fechou_em || i.dia)).length;
  if(k === 'recuperados') return canc.filter(c => doMes(c.voltou_em)).length;
  if(k === 'inadimplentes'){ if(m === anoMes()) return assin.filter(a => /atras/i.test(a.status)).length; const h = hist.filter(x => doMes(x.dia)).pop(); return h ? h.atrasados : null; }
  if(k === 'nota'){ const f = feedbacks.filter(x => doMes(x.dia) && x.nota); return f.length ? Math.round(f.reduce((s, x) => s + x.nota, 0) / f.length * 10) / 10 : null; }
  if(k === 'tarefas'){ let t = 0, f = 0; for(let d = m + '-01'; d <= ultDia(m) && d <= hoje(); d = addDias(d, 1)){ const x = resumoDia(d); t += x.total; f += x.feitas; } return t ? Math.round(f / t * 100) : null; }
  return null;
}
function ritmo(m){ if(m < anoMes()) return 1; if(m > anoMes()) return 0; return +hoje().slice(8, 10) / +ultDia(m).slice(8, 10); }
function avalia(def, meta, real, m){
  if(real === null || real === undefined) return { c: '', txt: 'sem dados ainda', pct: 0 };
  const fmtN = v => def.dec ? String(v).replace('.', ',') : v;
  if(def.max){ const c = real <= meta ? 'up' : real <= meta * 1.25 + 1 ? 'mid' : 'down'; return { c, pct: meta ? Math.min(100, real / meta * 100) : (real ? 100 : 0), txt: real <= meta ? 'dentro do limite' : `${fmtN(real - meta)} acima do limite` }; }
  if(def.media){ const c = real >= meta ? 'up' : real >= meta * 0.9 ? 'mid' : 'down'; return { c, pct: Math.min(100, real / (meta || 1) * 100), txt: real >= meta ? 'na meta' : `faltam ${fmtN(Math.round((meta - real) * 10) / 10)}` }; }
  const r = ritmo(m), esp = meta * r, c = real >= meta ? 'up' : real >= esp ? 'up' : real >= esp * 0.8 ? 'mid' : 'down';
  return { c, pct: Math.min(100, real / (meta || 1) * 100), ritmo: r < 1 ? r * 100 : null, txt: real >= meta ? 'meta batida!' : r < 1 ? (real >= esp ? `no ritmo · faltam ${meta - real}` : `abaixo do ritmo · faltam ${meta - real}`) : `faltaram ${meta - real}` };
}
function barrasMetas(m, compacto){
  const d = metaDe(m); if(!d) return '';
  return `<div class="metas${compacto ? ' compacto' : ''}">${METAS.filter(x => d[x.k] !== undefined && d[x.k] !== null && d[x.k] !== '').map(x => {
    const meta = Number(d[x.k]), real = realMeta(x.k, m), a = avalia(x, meta, real, m), fmtN = v => v === null ? '-' : x.dec ? String(v).replace('.', ',') : v;
    return `<div class="mt"><div class="mt-t"><b>${esc(x.nome)}</b><span>${a.c === 'up' ? seta(true) : a.c === 'down' ? seta(false) : ''} ${fmtN(real)} <small>/ ${fmtN(meta)}</small></span></div>
      <div class="mt-bar"><i class="${a.c}" style="width:${a.pct.toFixed(1)}%"></i>${a.ritmo !== null && a.ritmo !== undefined ? `<s style="left:${a.ritmo.toFixed(1)}%" title="Onde deveria estar hoje"></s>` : ''}</div>
      <small class="${a.c ? 't-' + a.c : ''}">${esc(a.txt)}</small></div>`; }).join('')}</div>`;
}
function resumoMetas(m){ const d = metaDe(m); if(!d) return null; let ok = 0, n = 0; for(const x of METAS){ if(d[x.k] === undefined || d[x.k] === null || d[x.k] === '') continue; n++; const a = avalia(x, Number(d[x.k]), realMeta(x.k, m), m); if(a.c === 'up') ok++; } return { ok, n }; }
function viewMetas(){
  const cab = `<div class="hd"><div><p class="eyebrow">${esc(nomeMes(mesMeta, 1))}</p><h1>Metas do <em>mês</em></h1></div>
    <div class="mes-nav"><button type="button" class="btn g" data-mesmeta="-1" aria-label="Mês anterior">‹</button><button type="button" class="btn g" data-mesmeta="0">Este mês</button><button type="button" class="btn g" data-mesmeta="1" aria-label="Próximo mês">›</button></div></div>${brush}`;
  if(!metasOk) return cab + faltaSQL('as Metas');
  const d = metaDe(mesMeta), antes = metaDe(addMes(mesMeta, -1)), r = resumoMetas(mesMeta);
  const acoes = admin() ? `<div class="mt-acts"><button type="button" class="btn y" data-metaedit="1">${d ? 'Editar metas' : 'Definir metas'}</button>${antes ? '<button type="button" class="btn g" data-metacopia="1">Copiar do mês passado</button>' : ''}</div>` : '';
  const novosB = {}; for(const n of novosDoMes(mesMeta)){ const k = n.barbeiro || 'Sem barbeiro'; novosB[k] = (novosB[k] || 0) + 1; }
  return cab + `<p class="lead">A barra mostra quanto já foi feito. O tracinho mostra onde deveria estar hoje para bater a meta no fim do mês. Verde: no ritmo. Amarelo: um pouco atrás. Vermelho: precisa de atenção.</p>
  ${acoes}
  ${d ? `<div class="flow"><div><strong>${r.ok}/${r.n}</strong><span>metas no ritmo</span></div><div><strong>${Math.round(ritmo(mesMeta) * 100)}%</strong><span>do mês já passou</span></div><div><strong>${mesMeta === anoMes() ? +ultDia(mesMeta).slice(8, 10) - +hoje().slice(8, 10) : 0}</strong><span>dias para acabar</span></div></div>${barrasMetas(mesMeta)}`
    : `<div class="empty">Nenhuma meta definida para ${esc(nomeMes(mesMeta, 1))}.${admin() ? '<br>Toque em <b>Definir metas</b>.' : ''}</div>`}
  <h2 class="s">Metas por barbeiro</h2>
  <p class="lead">Próximo passo: meta de clientes novos e de planos vendidos para cada barbeiro. Por enquanto, veja quantos clientes novos cada um atendeu no mês.</p>
  <div class="chart">${Object.keys(novosB).length ? hbarras(Object.entries(novosB).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ rotulo: k, v, c: k === 'Sem barbeiro' ? 'mid' : '' }))) : '<p class="vazio">Aparece quando a planilha de clientes trouxer clientes novos.</p>'}</div>`;
}
function abrirMetas(copiar){
  const d = (copiar ? metaDe(addMes(mesMeta, -1)) : metaDe(mesMeta)) || {};
  cliAtual = null; atual = null;
  $('#frm').innerHTML = `<h2>Metas de <span style="color:var(--teal)">${esc(nomeMes(mesMeta, 1))}</span></h2>
  <p style="margin:0;color:var(--mut)">Deixe em branco o que não quiser acompanhar.${copiar ? ' Valores copiados do mês passado.' : ''}</p>
  <div class="two">${METAS.map(x => `<label>${esc(x.nome)}<input type="number" inputmode="decimal" min="0" step="${x.dec ? '0.1' : '1'}" ${x.k === 'nota' ? 'max="5"' : x.k === 'tarefas' ? 'max="100"' : ''} data-meta="${x.k}" value="${esc(d[x.k] ?? '')}"></label>`).join('')}</div>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="meta-ok">Salvar metas</button></div></div>`;
  $('#dlg').showModal();
}
async function salvarMetas(btn){
  const dados = {}; document.querySelectorAll('[data-meta]').forEach(i => { if(i.value !== '') dados[i.dataset.meta] = Number(i.value); });
  btn.disabled = true;
  const r = await sb.from('metas').upsert({ mes: mesMeta, alvo: 'geral', dados, atualizado_em: new Date().toISOString() }, { onConflict: 'mes,alvo' }).select();
  if(r.error){ toast('Não consegui salvar: ' + r.error.message); btn.disabled = false; return; }
  await carregarMetas(); $('#dlg').close(); toast('Metas salvas'); render();
}

/* ================= GESTÃO DO DONO ================= */
function viewDono(){
  const m = anoMes(), ma = addMes(m, -1), doMes = (t, x) => (t || '').slice(0, 7) === x;
  const hm = x => hist.filter(h => doMes(h.dia, x)), soma = (l, k) => l.reduce((s, h) => s + h[k], 0);
  const entr = soma(hm(m), 'entraram'), entrA = soma(hm(ma), 'entraram'), sai = soma(hm(m), 'sairam'), saiA = soma(hm(ma), 'sairam');
  const nov = novosDoMes(m).length, novA = novosDoMes(ma).length, conv = novosDoMes(m).filter(assinDeNovo).length;
  const fec = realMeta('indicacoes', m), fecA = realMeta('indicacoes', ma), rec = realMeta('recuperados', m), recA = realMeta('recuperados', ma);
  const atr = assin.filter(a => /atras/i.test(a.status)).length, cancA = canc.filter(c => c.status === 'A contatar').length;
  const fb30 = feedbacks.filter(f => f.dia >= addDias(hoje(), -29) && f.nota), nota = fb30.length ? fb30.reduce((s, f) => s + f.nota, 0) / fb30.length : null;
  const fbAnt = feedbacks.filter(f => f.dia >= addDias(hoje(), -59) && f.dia < addDias(hoje(), -29) && f.nota), notaA = fbAnt.length ? fbAnt.reduce((s, f) => s + f.nota, 0) / fbAnt.length : null;
  let t7 = 0, f7 = 0; for(let k = 0; k < 7; k++){ const x = resumoDia(addDias(hoje(), -k)); t7 += x.total; f7 += x.feitas; } const tar = t7 ? f7 / t7 : null;
  const rm = metasOk ? resumoMetas(m) : null;
  const sFin = pode('financeiro') && fin.length ? [finStats(fin.filter(f => doMes(f.dia, m))), finStats(fin.filter(f => f.dia >= ma + '-01' && f.dia <= ma + '-' + hoje().slice(8, 10)))] : null;
  // nota de saúde (0 a 100), só com o que tem dado
  const partes = [];
  if(tar !== null) partes.push(['Rotina da recepção', tar, 25]);
  if(nota !== null) partes.push(['Feedback do dia', (nota - 1) / 4, 20]);
  if(assin.length) partes.push(['Inadimplência', Math.max(0, 1 - atr / assin.length * 5), 20]);
  if(rm && rm.n) partes.push(['Metas no ritmo', rm.ok / rm.n, 20]);
  if(entr || sai) partes.push(['Entradas x saídas do VM Club', entr + sai ? entr / (entr + sai) : 0.5, 15]);
  const pesoT = partes.reduce((s, p) => s + p[2], 0), score = pesoT ? Math.round(partes.reduce((s, p) => s + p[1] * p[2], 0) / pesoT * 100) : null;
  const cor = score === null ? '' : score >= 75 ? 'up' : score >= 55 ? 'mid' : 'down';
  const comp = (v, a, inv, dec) => { if(v === null || a === null || v === undefined || a === undefined) return ''; const d = Math.round((v - a) * (dec ? 10 : 1)) / (dec ? 10 : 1); if(!d) return 'igual ao mês passado'; const bom = (d > 0) !== !!inv; return `<span class="${bom ? 't-up' : 't-down'}">${d > 0 ? '+' : ''}${String(d).replace('.', ',')} vs mês passado</span>`; };
  const kpi = (v, t, sub) => `<div class="kpi"><strong>${v}</strong><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  // dicas por regras
  const dicas = [];
  if(atr) dicas.push(['down', `${atr} assinante${atr > 1 ? 's' : ''} inadimplente${atr > 1 ? 's' : ''}. Cobre hoje pelo WhatsApp antes que vire cancelamento.`, 'vmclub']);
  if(cancA) dicas.push(['mid', `${cancA} cancelado${cancA > 1 ? 's' : ''} ainda sem contato. Uma mensagem de reconquista recupera parte deles.`, 'vmclub']);
  if(sai > entr) dicas.push(['down', `Saíram mais assinantes (${sai}) do que entraram (${entr}) este mês. Reforce a oferta do VM Club para os clientes novos.`, 'novos']);
  if(nov >= 5 && conv / nov < 0.1) dicas.push(['mid', `Só ${conv} de ${nov} clientes novos viraram assinante. Combine com os barbeiros de oferecer o plano no fim do corte.`, 'novos']);
  if(tar !== null && tar < 0.8) dicas.push(['mid', `A recepção fez ${Math.round(tar * 100)}% das tarefas nos últimos 7 dias. Vale conversar na reunião de quinta.`, 'rotina']);
  if(nota !== null && nota < 3.5) dicas.push(['down', `A nota média do feedback está em ${nota.toFixed(1).replace('.', ',')}. Leia o que deu errado nos últimos dias.`, 'feedback']);
  const caixa = feedbacks.filter(f => f.dia >= addDias(hoje(), -29) && /n[aã]o/i.test(f.caixa)).length; if(caixa) dicas.push(['down', `O caixa não bateu em ${caixa} dia${caixa > 1 ? 's' : ''} no último mês.`, 'feedback']);
  const precisa = feedbacks.filter(f => f.dia >= addDias(hoje(), -6) && (f.precisa_dono || '').trim()); if(precisa.length) dicas.push(['mid', `A recepção pediu sua ajuda em ${precisa.length} dia${precisa.length > 1 ? 's' : ''} desta semana.`, 'feedback']);
  if(metasOk && metaDe(m)) for(const x of METAS){ const d = metaDe(m); if(d[x.k] === undefined) continue; const a = avalia(x, Number(d[x.k]), realMeta(x.k, m), m); if(a.c === 'down') dicas.push(['down', `Meta "${x.nome}": ${a.txt}.`, 'metas']); }
  else if(metasOk && admin()) dicas.push(['mid', 'Defina as metas do mês para acompanhar o ritmo da equipe.', 'metas']);
  const sum = clientes.filter(sumido).length; if(sum) dicas.push(['mid', `${sum.toLocaleString('pt-BR')} clientes sumidos há mais de 60 dias. Uma campanha de volta pode encher a agenda dos dias fracos.`, 'clientes']);
  if(sFin && sFin[1].ticket && sFin[0].ticket < sFin[1].ticket * 0.9) dicas.push(['mid', `O ticket médio da comanda caiu para ${brl(sFin[0].ticket)} (era ${brl(sFin[1].ticket)}). Ofereça barba, extras (${sugExtras()}) e produtos no atendimento.`, 'financeiro']);
  const urg = compOk ? comprasAbertas().filter(c => c.urgencia === 'Urgente').length : 0; if(urg) dicas.push(['down', `${urg} item${urg > 1 ? 's' : ''} urgente${urg > 1 ? 's' : ''} para comprar ou consertar.`, 'comprar']);
  // tendência
  const meses6 = []; for(let k = 5; k >= 0; k--) meses6.push(addMes(m, -k));
  const ativosM = meses6.map((x, i) => { const h = hm(x).pop(); return { rotulo: nomeMes(x), v: h ? h.ativos : 0 }; });
  const novosM = meses6.map(x => ({ rotulo: nomeMes(x), v: novosDoMes(x).length }));
  const fatM = pode('financeiro') && fin.length ? meses6.map(x => { const v = fin.filter(f => doMes(f.dia, x)).reduce((s, f) => s + f.valor, 0); return { rotulo: nomeMes(x), v: Math.round(v), t: v ? brlK(v) : '', dica: `${nomeMes(x, 1)}: ${brl(v)}` }; }) : null;
  const cores = l => l.map((x, i) => ({ ...x, c: i === 0 ? '' : x.v > l[i - 1].v ? 'up' : x.v < l[i - 1].v ? 'down' : 'mid' }));
  const pos = fb30.filter(f => f.nota >= 4).length, med = fb30.filter(f => f.nota === 3).length, neg = fb30.filter(f => f.nota <= 2).length;
  const R = 52, C = 2 * Math.PI * R;
  return `<div class="hd"><div><p class="eyebrow">${esc(diaLongo(hoje()))}</p><h1>Gestão do <em>dono</em></h1></div><button type="button" class="btn y" data-pdfmes="1">${IC(ICONES.relatorio)}PDF do mês</button></div>${brush}${blocoFatDono()}
  <div class="dono-top">
    <div class="chart saude"><h3>Saúde da barbearia</h3>
      <div class="saude-in"><svg viewBox="0 0 120 120" width="132" height="132" role="img" aria-label="Nota ${score ?? '-'} de 100"><circle cx="60" cy="60" r="${R}" fill="none" stroke="#ececec" stroke-width="10"/>${score !== null ? `<circle cx="60" cy="60" r="${R}" fill="none" class="ring-${cor}" stroke-width="10" stroke-dasharray="${(C * score / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''}<text x="60" y="66" text-anchor="middle" font-size="30" font-weight="700" fill="#0a0a0a">${score ?? '-'}</text></svg>
      <div class="saude-l">${partes.length ? partes.map(p => `<div><span>${esc(p[0])}</span><b class="t-${p[1] >= 0.75 ? 'up' : p[1] >= 0.55 ? 'mid' : 'down'}">${Math.round(p[1] * 100)}</b></div>`).join('') : '<p class="vazio">A nota aparece quando houver rotina, feedbacks e contratos importados.</p>'}</div></div></div>
    <div class="chart"><h3>O que fazer esta semana</h3>${dicas.length ? `<div class="dicas">${dicas.slice(0, 7).map(([c, t, k]) => `<button type="button" class="dica" data-tab="${k}"><i class="b-${c}"></i><span>${esc(t)}</span></button>`).join('')}</div>` : '<p class="vazio">Tudo no ritmo. Bom trabalho!</p>'}</div>
  </div>
  <h2 class="s">Resultados do mês</h2>
  <div class="kpis">
    ${sFin ? kpi(brl(sFin[0].total, 0), 'faturamento no mês', (sFin[1].total ? (d => `<span class="${d >= 0 ? 't-up' : 't-down'}">${d > 0 ? '+' : ''}${d}% vs mesmo dia do mês passado</span>`)(Math.round((sFin[0].total - sFin[1].total) / sFin[1].total * 100)) : '')) : ''}
    ${kpi(assin.length, 'assinantes ativos', atr ? `<span class="t-down">${atr} inadimplente${atr > 1 ? 's' : ''}</span>` : 'nenhum inadimplente')}
    ${kpi(entr, 'novos assinantes', comp(entr, entrA))}
    ${kpi(sai, 'cancelamentos', comp(sai, saiA, true))}
    ${kpi(nov, 'clientes novos', comp(nov, novA))}
    ${kpi(fec, 'indicações que fecharam', comp(fec, fecA))}
    ${kpi(rec, 'cancelados recuperados', comp(rec, recA))}
    ${kpi(nota === null ? '-' : nota.toFixed(1).replace('.', ','), 'nota do feedback (30 dias)', comp(nota === null ? null : Math.round(nota * 10) / 10, notaA === null ? null : Math.round(notaA * 10) / 10, false, true).replace('mês passado', '30 dias antes'))}
    ${kpi(tar === null ? '-' : Math.round(tar * 100) + '%', 'tarefas feitas (7 dias)', t7 ? `${f7} de ${t7}` : '')}
  </div>
  ${metasOk && metaDe(m) ? `<h2 class="s">Metas do mês</h2>${barrasMetas(m, true)}` : ''}
  <h2 class="s">Feedback da recepção (30 dias)</h2>
  <div class="flow fb3"><div><strong>${pos}</strong><span>dias positivos (nota 4 ou 5)</span></div><div><strong>${med}</strong><span>dias médios (nota 3)</span></div><div><strong>${neg}</strong><span>dias negativos (nota 1 ou 2)</span></div></div>
  ${precisa.length || feedbacks.some(f => f.dia >= addDias(hoje(), -29) && (f.precisa_dono || '').trim()) ? `<div class="chart"><h3>Precisou de você</h3><div class="precisa">${feedbacks.filter(f => f.dia >= addDias(hoje(), -29) && (f.precisa_dono || '').trim()).slice(0, 6).map(f => `<p><b>${esc(fmtData(f.dia))}</b> ${esc(f.precisa_dono)}</p>`).join('')}</div></div>` : ''}
  <h2 class="s">Tendência (6 meses)</h2>
  <div class="charts">
    <div class="chart"><h3>Assinantes ativos</h3>${hist.length ? barras(cores(ativosM), 'Assinantes ativos por mês') : '<p class="vazio">Aparece com as importações de contratos.</p>'}</div>
    <div class="chart"><h3>Clientes novos</h3>${novos.length ? barras(cores(novosM), 'Clientes novos por mês') : '<p class="vazio">Aparece com a planilha de clientes.</p>'}</div>
    ${fatM ? `<div class="chart"><h3>Faturamento</h3>${barras(cores(fatM), 'Faturamento por mês')}</div>` : ''}
  </div>`;
}

/* ================= ADMINISTRAÇÃO ================= */
const TABELAS = ['perfis','itens','clientes','clientes_novos','assinaturas','cancelados','club_historico','indicacoes','config','tarefas','tarefas_feitas','feedbacks','compras','contatos','relatorios','metas','financeiro','cb_registros','bold_execucoes','bold_pedidos','push_inscricoes','barbeiros','bold_comandos','assin_eventos','email_campanhas','email_saidas','email_extras'];
const SQLS = [
  ['schema-supabase.sql','Base do app (equipe e 6 seções)','perfis'], ['schema-clientes.sql','Clientes e lista de espera','clientes'], ['schema-vmclub.sql','Assinantes VM Club','assinaturas'],
  ['schema-cancelados.sql','Cancelados do VM Club','cancelados'], ['schema-rotina.sql','Rotina da recepção e feedback','feedbacks'], ['schema-comprar-consertar.sql','Comprar e consertar','compras'],
  ['schema-indicacoes-painel.sql','Indicações e gráficos','indicacoes'], ['schema-relatorios.sql','Relatórios em PDF e histórico de mensagens','relatorios'],
  ['schema-importacao-diaria-novos.sql','Importação diária e Clientes novos','clientes_novos'], [SQL_NOVO,'Perfis, Financeiro, Metas e backup','metas'], ['schema-cashbarber.sql','Relatórios do Cash Barber','cb_registros'], ['schema-bold.sql','Diário do robô Bold','bold_execucoes'], ['schema-bold-atualizar.sql','Botão Atualizar planilhas agora','bold_comandos'], ['schema-nps.sql','Pesquisa NPS dos clientes','nps_convites'], ['schema-gestao-assinantes.sql','Gestão de assinantes (fila e histórico)','assin_eventos'], ['schema-emails.sql','E-mails aos clientes','email_campanhas']
];
let adm = null, admCarregando = false, restaura = null;
async function carregarAdmin(){
  if(admCarregando) return; admCarregando = true;
  const cont = await Promise.all(TABELAS.concat('backups').map(t => sb.from(t).select('*', { count: 'exact', head: true }).then(r => [t, r.error ? null : r.count])));
  const tam = await sb.rpc('tamanho_banco'), bk = await sb.from('backups').select('dia,linhas,criado_em').order('dia', { ascending: false });
  adm = { cont: Object.fromEntries(cont), tam: tam.error ? null : tam.data, bks: bk.error ? null : bk.data };
  admCarregando = false; if(tab === 'admin') render();
}
const diasDesdeBackup = () => { const d = cfg.ultimo_backup; return d ? diasEntre(d.slice(0, 10), hoje()) : null; };
function viewAdmin(){
  const cab = `<div class="hd"><div><p class="eyebrow">Só dono e admin</p><h1>Adminis<em>tração</em></h1></div></div>${brush}`;
  if(!adm){ carregarAdmin(); return cab + carregandoHTML('Carregando'); }
  const ub = cfg.ultimo_backup, db = diasDesdeBackup(), mb = adm.tam ? adm.tam / 1048576 : null;
  const linhas = TABELAS.reduce((s, t) => s + (adm.cont[t] || 0), 0);
  const porPapel = k => perfis.filter(p => p.aprovado && p.papel === k).length;
  return cab + `<p class="lead">Cópias de segurança, tamanho do banco, usuários e os arquivos SQL que precisam estar rodados. Faça o backup uma vez por semana e guarde no Google Drive.</p>
  <div class="adm">
    <div class="chart"><h3>Backup completo</h3><p class="vazio">Baixa todos os dados do app (${linhas.toLocaleString('pt-BR')} linhas). ${ub ? `Último backup: <b class="${db > 7 ? 't-down' : ''}">${esc(fmtData(ub.slice(0, 10)))}</b>${db > 7 ? ' (mais de 7 dias)' : ''}.` : '<b class="t-down">Nenhum backup baixado ainda.</b>'}</p>
      <div class="adm-b"><button type="button" class="btn t" data-bk="json">Baixar backup (.json)</button><button type="button" class="btn g" data-bk="xlsx">Planilha Excel</button></div></div>
    <div class="chart"><h3>Restaurar backup</h3><p class="vazio">Escolha um arquivo de backup. O app mostra o que está faltando e só coloca de volta o que sumiu. Nada que já existe é apagado ou trocado.</p>
      <div class="adm-b"><button type="button" class="btn g" data-bk="restaurar">Escolher arquivo de backup</button></div>${restaura ? restauraHTML() : ''}</div>
    <div class="chart"><h3>Backup automático no servidor</h3>${adm.bks === null ? `<p class="vazio">Ainda não ligado. Rode o arquivo <b>${SQL_NOVO}</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor</a>.</p>` : `<p class="vazio">Todo dia às 3h30 o banco guarda uma cópia. Ficam os últimos 5 dias.</p>
      <div class="bks">${adm.bks.length ? adm.bks.map(b => `<div class="bk"><span><b>${esc(fmtData(b.dia))}</b><small>${b.linhas.toLocaleString('pt-BR')} linhas · ${new Date(b.criado_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small></span><span><button type="button" class="btn g" data-bkdia="${esc(b.dia)}">Baixar</button><button type="button" class="btn g" data-bkvolta="${esc(b.dia)}">Voltar para este dia</button></span></div>`).join('') : '<p class="vazio">Nenhuma cópia ainda.</p>'}</div>
      <div class="adm-b"><button type="button" class="btn y" data-bk="agora">Fazer uma cópia agora</button></div>`}</div>
    <div class="chart"><h3>Tamanho do banco</h3>${mb !== null ? `<div class="mt-bar"><i class="${mb > 400 ? 'down' : mb > 300 ? 'mid' : 'up'}" style="width:${Math.min(100, mb / 5).toFixed(1)}%"></i></div><p class="vazio"><b>${mb.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB</b> de 500 MB do plano grátis (${(mb / 5).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%).</p>` : '<p class="vazio">Aparece depois de rodar o SQL novo.</p>'}
      <div class="tbls">${TABELAS.map(t => `<span>${esc(t)}<b>${adm.cont[t] === null ? '—' : adm.cont[t].toLocaleString('pt-BR')}</b></span>`).join('')}</div></div>
    <div class="chart"><h3>Usuários</h3><div class="tbls"><span>Dono<b>${porPapel('dono')}</b></span><span>Admin<b>${porPapel('admin')}</b></span><span>Recepção<b>${porPapel('recepcao')}</b></span><span>Barbeiros<b>${porPapel('equipe')}</b></span><span>Esperando<b>${perfis.filter(p => !p.aprovado).length}</b></span></div>
      <div class="adm-b"><button type="button" class="btn g" data-tab="equipe">Abrir Equipe</button></div></div>
    <div class="chart"><h3>SQLs do banco</h3><p class="vazio">Cada arquivo prepara uma parte do app. O app confere sozinho o que já foi rodado.</p>
      <div class="sqls">${SQLS.map(([f, d, t]) => { const ok = adm.cont[t] !== null && adm.cont[t] !== undefined; return `<div class="sq"><i class="${ok ? 'b-up' : 'b-down'}"></i><span><b>${esc(d)}</b><small>${esc(f)}</small></span><em class="${ok ? 't-up' : 't-down'}">${ok ? 'rodado' : 'falta rodar'}</em></div>`; }).join('')}</div>
      <div class="adm-b"><a class="btn g" href="${SQL_LINK}" target="_blank" rel="noopener">Abrir SQL Editor</a></div></div>
    <div class="chart"><h3>Segurança</h3><div class="sqls">${[
      ['Cada tabela só abre para quem você liberou', true], ['Financeiro só para dono, admin e quem você marcar', adm.cont.financeiro !== null], ['A chave secreta do Supabase nunca fica no app', true],
      ['Planilhas de clientes não vão para o GitHub', true], ['Backup automático no servidor ligado', !!(adm.bks && adm.bks.length)], ['Backup baixado nos últimos 7 dias', db !== null && db <= 7]
    ].map(([t, ok]) => `<div class="sq"><i class="${ok ? 'b-up' : 'b-mid'}"></i><span><b>${esc(t)}</b></span><em class="${ok ? 't-up' : 't-mid'}">${ok ? 'ok' : 'atenção'}</em></div>`).join('')}</div>
      <p class="vazio">Confira também se o repositório no GitHub está como <b>privado</b>.</p></div>
  </div>`;
}
async function juntaTudo(){
  const out = {}, falhou = [];
  for(const t of TABELAS){ const r = await tudo(t); if(r.error) falhou.push(t); else out[t] = r.data; }
  return { out, falhou };
}
async function marcaBackup(){ const v = new Date().toISOString(); const r = await sb.from('config').upsert({ chave: 'ultimo_backup', valor: v }, { onConflict: 'chave' }); if(!r.error) cfg.ultimo_backup = v; }
async function backup(tipo, btn){
  if(tipo === 'restaurar'){ $('#bkArquivo').value = ''; $('#bkArquivo').click(); return; }
  if(tipo === 'agora'){ btn.disabled = true; btn.textContent = 'Copiando…'; const r = await sb.rpc('fazer_backup'); if(r.error) toast('Não consegui: ' + r.error.message); else toast(`Cópia feita: ${r.data} linhas`); adm = null; render(); return; }
  btn.disabled = true; const txt = btn.textContent; btn.textContent = 'Juntando os dados…';
  try{
    const { out, falhou } = await juntaTudo(), nome = 'backup-vm-gestao-' + hoje();
    if(tipo === 'json') baixarBlob(new Blob([JSON.stringify({ app: 'VM Gestão', versao: 1, gerado_em: new Date().toISOString(), tabelas: out })], { type: 'application/json' }), nome + '.json');
    else { await carregaSheetJS(); const wb = XLSX.utils.book_new();
      for(const [t, l] of Object.entries(out)){ const ws = XLSX.utils.json_to_sheet(l.map(x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v !== null && typeof v === 'object' ? JSON.stringify(v) : v])))); XLSX.utils.book_append_sheet(wb, ws, t.slice(0, 31)); }
      XLSX.writeFile(wb, nome + '.xlsx'); }
    await marcaBackup(); toast('Backup baixado' + (falhou.length ? ` (sem: ${falhou.join(', ')})` : ''));
  } catch(x){ toast('Não consegui gerar o backup.'); }
  btn.disabled = false; btn.textContent = txt; render();
}
const chaveDe = (t, x) => t === 'config' ? x.chave : t === 'metas' ? x.mes + '|' + x.alvo : x.id;
async function preparaRestauracao(dados, origem){
  const tabs = dados.tabelas || dados; restaura = { origem, linhas: [], carregando: true }; render();
  for(const t of TABELAS){
    if(t === 'perfis' || !Array.isArray(tabs[t])) continue;
    const sel = t === 'config' ? 'chave' : t === 'metas' ? 'mes,alvo' : 'id';
    const r = await tudo(t, sel); if(r.error){ restaura.linhas.push({ t, total: tabs[t].length, faltam: [], erro: true }); continue; }
    const ja = new Set(r.data.map(x => chaveDe(t, x)));
    restaura.linhas.push({ t, total: tabs[t].length, faltam: tabs[t].filter(x => !ja.has(chaveDe(t, x))) });
  }
  restaura.carregando = false; render();
}
function restauraHTML(){
  if(restaura.carregando) return '<p class="vazio">Comparando com o banco…</p>';
  const falta = restaura.linhas.reduce((s, l) => s + l.faltam.length, 0);
  return `<div class="rest"><p class="vazio">Arquivo: <b>${esc(restaura.origem)}</b></p><div class="tbls">${restaura.linhas.map(l => `<span>${esc(l.t)}<b class="${l.erro ? 't-down' : l.faltam.length ? 't-mid' : 't-up'}">${l.erro ? 'sem tabela' : l.faltam.length ? l.faltam.length + ' faltando' : 'igual'}</b></span>`).join('')}</div>
    <div class="adm-b">${falta ? `<button type="button" class="btn y" data-bk="volta">Colocar de volta ${falta} linha${falta > 1 ? 's' : ''}</button>` : '<span class="t-up">Nada faltando: o banco já tem tudo deste backup.</span>'}<button type="button" class="btn g" data-bk="fecharrest">Fechar</button></div></div>`;
}
async function restaurar(btn){
  btn.disabled = true; btn.textContent = 'Restaurando…'; let ok = 0; const erros = [];
  for(const l of restaura.linhas){
    for(let i = 0; i < l.faltam.length; i += 500){ const r = await sb.from(l.t).upsert(l.faltam.slice(i, i + 500), { ignoreDuplicates: true }); if(r.error){ erros.push(l.t); break; } ok += Math.min(500, l.faltam.length - i); }
  }
  restaura = null; adm = null; toast(`${ok} linha${ok === 1 ? '' : 's'} de volta${erros.length ? ' · não deu em: ' + erros.join(', ') : ''}`);
  await Promise.all([carregar(), carregarClientes(), carregarAssin(), carregarRotina(), carregarCompras(), carregarIndic(), carregarNovos(), carregarMetas(), carregarFin()]); render();
}
document.addEventListener('change', async e => {
  if(e.target.id !== 'bkArquivo' || !e.target.files?.[0]) return;
  const f = e.target.files[0];
  try{ const j = JSON.parse(await f.text()); await preparaRestauracao(j, f.name); } catch(x){ restaura = null; toast('Esse arquivo não é um backup do app.'); render(); }
});

/* eventos das partes novas */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if(!b) return;
  if(b.dataset.finper){ finPer = b.dataset.finper; render(); return; }
  if(b.id === 'fin-ok'){ confirmaFin(b); return; }
  if(b.dataset.mesmeta !== undefined){ const n = +b.dataset.mesmeta; mesMeta = n ? addMes(mesMeta, n) : anoMes(); render(); return; }
  if(b.dataset.metaedit){ abrirMetas(false); return; }
  if(b.dataset.metacopia){ abrirMetas(true); return; }
  if(b.id === 'meta-ok'){ salvarMetas(b); return; }
  if(b.dataset.pdfmes){ b.disabled = true; try{ await gerarRelatorio('Mês', hoje()); } finally { b.disabled = false; } return; }
  if(b.dataset.accpadrao){ mudaPerfil(b.dataset.accpadrao, { acessos: null }, 'Voltou ao padrão do perfil'); return; }
  if(b.dataset.bk === 'volta'){ restaurar(b); return; }
  if(b.dataset.bk === 'fecharrest'){ restaura = null; render(); return; }
  if(b.dataset.bk){ backup(b.dataset.bk, b); return; }
  if(b.dataset.bkdia || b.dataset.bkvolta){
    const d = b.dataset.bkdia || b.dataset.bkvolta; b.disabled = true;
    const r = await sb.from('backups').select('dados').eq('dia', d).single(); b.disabled = false;
    if(r.error){ toast('Não consegui abrir a cópia.'); return; }
    if(b.dataset.bkdia) baixarBlob(new Blob([JSON.stringify({ app: 'VM Gestão', versao: 1, gerado_em: d, tabelas: r.data.dados })], { type: 'application/json' }), 'backup-servidor-' + d + '.json');
    else { await preparaRestauracao(r.data.dados, 'cópia do servidor de ' + fmtData(d)); document.querySelector('.rest')?.scrollIntoView({ block: 'center' }); }
  }
});

/* ================= RELATÓRIOS DO CASH BARBER ================= */
let cb = [], cbOk = true, impCb = null, cbPer = 30, cbEm = 0;
const CB = {
  agendamentos: { nome: 'Agendamentos e faltas', rel: 'Relatório 03', foto: false },
  ausentes: { nome: 'Clientes ausentes', rel: 'Relatório 16', foto: true },
  cancmotivo: { nome: 'Cancelados do Club com motivo', rel: 'Relatório 21', foto: false },
  precancel: { nome: 'Pré-cancelados do Club', rel: 'Pré-cancelado', foto: true },
  vendas: { nome: 'Vendas novas do Club', rel: 'Relatório 22', foto: false },
  vendasorigem: { nome: 'Vendas do Club por origem', rel: 'Relatório 30', foto: false },
  aniversariantes: { nome: 'Aniversariantes', rel: 'Relatório 14', foto: true },
  frequencia: { nome: 'Frequência dos clientes', rel: 'Relatório 05', foto: true },
  sempref: { nome: 'Clientes sem preferência de barbeiro', rel: 'Relatório 33', foto: false },
  captacao: { nome: 'Captação (como conheceu)', rel: 'Relatório 11', foto: false },
  recompras: { nome: 'Recompras', rel: 'Recompras', foto: true }
};
const CB_MSG = {
  faltou: 'Olá, {nome}! Aqui é da VM BARBEARIA. Sentimos sua falta no seu horário. Quer remarcar? É só responder aqui.',
  ausente: 'Olá, {nome}! Aqui é da VM BARBEARIA. Faz tempo que você não aparece por aqui! Bora marcar um horário para deixar o visual em dia?',
  precancel: 'Olá, {nome}! Aqui é da VM BARBEARIA. Vimos que seu plano do VM Club vai ser cancelado. Aconteceu alguma coisa? Queremos te ajudar a continuar com a gente.',
  recompra: 'Olá, {nome}! Aqui é da VM BARBEARIA. Já está na hora de repor: {item}. Quer que a gente separe pra você?'
};
function dataLivre(v){ // dd/mm/aaaa [hh:mm], aaaa-m-d, aaaa-mm-dd -> {dia, dh}
  const s = String(v ?? '').trim(); let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if(m){ const dia = `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`; return { dia, dh: m[4] ? `${dia}T${m[4].padStart(2,'0')}:${m[5]}` : dia }; }
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{2}):(\d{2}))?/);
  if(m){ const dia = `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`; return { dia, dh: m[4] ? `${dia}T${m[4]}:${m[5]}` : dia }; }
  return { dia: null, dh: '' };
}
function tipoCB(cabs){ // cabs normalizados
  const t = h => cabs.includes(h), tem = f => cabs.some(f);
  if(t('cpf') || (t('nome') && (t('id') || t('data de cadastro')))) return null; // planilha de clientes do sistema
  if(t('status do cliente') && t('origem agendamento')) return 'agendamentos';
  if(t('data ultima visita') && cabs.length <= 5) return 'ausentes';
  if(t('data de cancelamento') && t('motivo')) return 'cancmotivo';
  if(t('nome do plano') && t('data de assinatura')) return 'vendas';
  if(tem(h => h.startsWith('quem indicou'))) return 'vendasorigem';
  if(t('id') && t('data cancelamento') && t('status')) return 'precancel';
  if(t('data de nascimento') && t('nome') && cabs.length <= 5) return 'aniversariantes';
  if(t('status do agendamento') && t('origem do agendamento')) return 'sempref';
  if(t('como conheceu')) return 'captacao';
  if(t('item para recompra')) return 'recompras';
  if(t('cliente') && t('profissional') && tem(h => /^\d{2}\/\d{4}$/.test(h))) return 'frequencia';
  return null;
}
function linhasCB(tipo, linhas){
  const out = [], rodape = l => { const v = Object.values(l).map(x => String(x ?? '').trim()); return !v.some(Boolean) || v.some(x => /^total/i.test(x)); };
  const C = l => { const o = {}; for(const [k, v] of Object.entries(l)) o[normCab(k)] = String(v ?? '').trim(); return o; };
  const na = v => /^n\/?a$/i.test(v) ? '' : v, pessoa = (nome, tel) => normTel(tel) || normCab(nome);
  for(const raw of linhas){
    if(rodape(raw)) continue; const l = C(raw); let r = null;
    if(tipo === 'agendamentos'){ const d = dataLivre(l['data e hora']); if(!d.dia) continue;
      r = { chave: `ag|${l.profissional}|${normCab(l.cliente)}|${d.dh}`, dia: d.dia, dados: { prof: l.profissional, cliente: l.cliente, origem: l['origem agendamento'], clube: l['acesso ao clube'], status: l.status, scli: l['status do cliente'], dh: d.dh } }; }
    else if(tipo === 'ausentes'){ const d = dataLivre(l['data ultima visita']); if(!l.nome) continue;
      r = { chave: `au|${pessoa(l.nome, l.telefone)}`, dia: d.dia, dados: { nome: l.nome, tel: normTel(l.telefone) } }; }
    else if(tipo === 'cancmotivo'){ const d = dataLivre(l['data de cancelamento']); if(!l.cliente) continue;
      r = { chave: `cm|${pessoa(l.cliente, l.telefone)}|${l.plano}|${d.dia}`, dia: d.dia, dados: { nome: l.cliente, tel: normTel(l.telefone), plano: l.plano, motivo: na(l.motivo) || 'Não informado', desde: dataLivre(l['data assinatura']).dia, por: na(l.usuario) } }; }
    else if(tipo === 'vendas'){ const d = dataLivre(l['data de assinatura']); if(!l.cliente) continue;
      r = { chave: `vn|${pessoa(l.cliente, l.telefone)}|${l['nome do plano']}|${d.dia}`, dia: d.dia, dados: { nome: l.cliente, tel: normTel(l.telefone), plano: l['nome do plano'], status: l.status } }; }
    else if(tipo === 'vendasorigem'){ const k = Object.keys(l).find(h => h.startsWith('quem indicou')), d = dataLivre(l['data da compra']); if(!l.cliente || !d.dia) continue;
      r = { chave: `vo|${normCab(l.cliente)}|${l.plano}|${d.dia}`, dia: d.dia, dados: { nome: l.cliente, plano: l.plano, origem: l[k] || 'Não informado' } }; }
    else if(tipo === 'precancel'){ const d = dataLivre(l['data cancelamento']); if(!l.cliente) continue;
      r = { chave: `pc|${l.id || normCab(l.cliente)}`, dia: d.dia, dados: { nome: l.cliente, status: l.status, id: l.id } }; }
    else if(tipo === 'aniversariantes'){ const d = dataLivre(l['data de nascimento']); if(!l.nome) continue;
      r = { chave: `an|${pessoa(l.nome, l.telefone)}`, dia: null, dados: { nome: l.nome, tel: normTel(l.telefone), nasc: d.dia } }; }
    else if(tipo === 'sempref'){ const d = dataLivre(l['data do agendamento']); if(!l.cliente || !d.dia) continue;
      r = { chave: `sp|${l.profissional}|${normCab(l.cliente)}|${d.dh}`, dia: d.dia, dados: { prof: l.profissional, nome: l.cliente, tel: normTel(l.telefone), status: l['status do agendamento'], origem: l['origem do agendamento'] } }; }
    else if(tipo === 'captacao'){ const d = dataLivre(l['data de cadastro']); if(!l.cliente) continue;
      r = { chave: `cp|${normCab(l.cliente)}|${d.dia}`, dia: d.dia, dados: { nome: l.cliente, como: na(l['como conheceu']) || 'Não informado', indicado: na(l['indicado por']) } }; }
    else if(tipo === 'recompras'){ const d = dataLivre(l['data da recompra']); if(!l.cliente) continue;
      r = { chave: `rc|${pessoa(l.cliente, l.telefone)}|${l['item para recompra']}|${dataLivre(l['data da compra']).dia}`, dia: d.dia, dados: { nome: l.cliente, tel: normTel(l.telefone), item: l['item para recompra'], compra: dataLivre(l['data da compra']).dia } }; }
    else if(tipo === 'frequencia'){ if(!l.cliente) continue; const meses = {};
      for(const [k, v] of Object.entries(l)) if(/^\d{2}\/\d{4}$/.test(k)) meses[k.slice(3) + '-' + k.slice(0, 2)] = Number(v) || 0;
      r = { chave: `fq|${normCab(l.cliente)}|${l.profissional}`, dia: null, dados: { nome: l.cliente, prof: l.profissional, meses } }; }
    if(r){ r.tipo = tipo; r.chave = r.chave.slice(0, 300); out.push(r); }
  }
  const u = new Map(); for(const r of out) u.set(r.chave, r); return [...u.values()];
}
async function lerCashBarber(tipo, linhas, arquivo){
  if(!cbCarr){ cbCarr = true; await carregarCB(); }
  if(!gestao()) throw new Error('Só dono e recepção importam os relatórios do Cash Barber.');
  if(!cbOk) throw new Error('Falta criar a tabela do Cash Barber. Rode o arquivo schema-cashbarber.sql no Supabase.');
  const lista = linhasCB(tipo, linhas); if(!lista.length) throw new Error('Nenhuma linha válida nesse relatório.');
  impCb = { tipo, lista, arquivo }; cliAtual = null; atual = null;
  const ja = new Set(cb.filter(x => x.tipo === tipo).map(x => x.chave)), novas = lista.filter(x => !ja.has(x.chave)).length, T = CB[tipo];
  $('#frm').innerHTML = `<h2>Cash Barber · <span style="color:var(--teal)">${esc(T.nome)}</span></h2>
  <p style="margin:0;color:var(--mut)">${esc(arquivo)} · ${esc(T.rel)} · ${lista.length} linha${lista.length > 1 ? 's' : ''}</p>
  <p style="margin:0">${T.foto ? `Esta lista <b>substitui</b> a anterior (${cb.filter(x => x.tipo === tipo).length} hoje no app).` : `<b>${novas}</b> nova${novas === 1 ? '' : 's'} · ${lista.length - novas} já estava${lista.length - novas === 1 ? '' : 'm'} no app (atualiza, não duplica).`}</p>
  ${tipo === 'cancmotivo' && cancOk ? `<p style="margin:0;color:var(--mut)">O motivo também vai para a lista de Cancelados do VM Club.</p>` : ''}
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="cb-ok">Salvar</button></div></div>`;
  $('#dlg').showModal();
}
async function confirmaCB(btn){
  const { tipo, lista } = impCb; btn.disabled = true; btn.textContent = 'Salvando…';
  try{
    if(CB[tipo].foto){ const d = await sb.from('cb_registros').delete().eq('tipo', tipo); if(d.error) throw d.error; }
    const agora = new Date().toISOString();
    for(let i = 0; i < lista.length; i += 500){ const r = await sb.from('cb_registros').upsert(lista.slice(i, i + 500).map(x => ({ ...x, importado_em: agora })), { onConflict: 'chave' }); if(r.error) throw r.error; }
    let mot = 0;
    if(tipo === 'cancmotivo' && cancOk) for(const x of lista){
      const c = canc.find(c => (x.dados.tel && c.telefone === x.dados.tel) || normCab(c.nome) === normCab(x.dados.nome)); if(!c || c.motivo === x.dados.motivo) continue;
      const r = await sb.from('cancelados').update({ motivo: x.dados.motivo }).eq('id', c.id).select(); if(!r.error && r.data?.length){ c.motivo = x.dados.motivo; mot++; } }
    marcaImp([Object.keys(CB_TIPO_DE).find(k => CB_TIPO_DE[k] === tipo) || tipo]);
    await carregarCB(); impCb = null; $('#dlg').close(); $('#frm').innerHTML = '';
    toast(`Cash Barber importado: ${CB[tipo].nome} · ${lista.length} linha${lista.length > 1 ? 's' : ''}${mot ? ` · ${mot} motivo${mot > 1 ? 's' : ''} nos Cancelados` : ''}`); render();
  } catch(x){ toast('Erro ao importar Cash Barber: ' + (x.message || x)); btn.disabled = false; btn.textContent = 'Tentar de novo'; }
}
async function carregarCB(){
  if(!gestao()) return;
  const desde = addDias(hoje(), -120); let out = [];
  for(let i = 0; ; i += 1000){
    const r = await sb.from('cb_registros').select('tipo,chave,dia,dados,importado_em').neq('tipo', 'hist_v2').or(`dia.gte.${desde},dia.is.null,tipo.in.(ausentes,precancel,aniversariantes,frequencia,recompras)`).order('chave').range(i, i + 999);
    if(r.error){ cbOk = !/does not exist|relation|schema cache/i.test(r.error.message); if(!cbOk) cb = []; cbEmMem = true; return; }
    out = out.concat(r.data); if(r.data.length < 1000) break;
  }
  cbOk = true; cb = out; cbEm = Date.now(); cbEmMem = true;
}
const cbDe = t => cb.filter(x => x.tipo === t);
const telPorNome = nome => { const k = normCab(nome); return (assin.find(a => normCab(a.nome) === k) || clientes.find(c => normCab(c.nome) === k) || {}).telefone || ''; };
const zapCB = (tipo, nome, tel, txt) => tel ? `<a class="btn g cb-zap" href="${esc(waTxt({ telefone: tel }, txt))}" target="_blank" rel="noopener" ${lg('Cash Barber', tipo, nome, tel)}>WhatsApp</a>` : '<span class="vazio">sem telefone</span>';
function viewCB(){
  const cab = `<div class="hd"><div><p class="eyebrow">Relatórios importados do sistema</p><h1>Cash <em>Barber</em></h1></div></div>${brush}`;
  if(!cbOk) return cab + `<div class="empty">Falta preparar o banco para os relatórios do Cash Barber.<br>Rode o arquivo <b>schema-cashbarber.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(!cb.length) return cab + `<div class="empty">Nenhum relatório do Cash Barber importado ainda.<br>Importe em <button class="lnk" type="button" data-tab="importar">Importar planilhas</button> ou deixe o robô Bold fazer isso todo dia.</div>`;
  const ult = {}; for(const x of cb){ if(!ult[x.tipo] || x.importado_em > ult[x.tipo]) ult[x.tipo] = x.importado_em; }
  const ini = addDias(hoje(), -(cbPer - 1)), em = x => x.dia && x.dia >= ini && x.dia <= hoje();
  const ag = cbDe('agendamentos').filter(em), fin = ag.filter(x => /finaliz/i.test(x.dados.status)), falt = ag.filter(x => /faltou/i.test(x.dados.scli)), cancA = ag.filter(x => /cancel/i.test(x.dados.status) && !/faltou/i.test(x.dados.scli));
  const pctF = ag.length ? Math.round(falt.length / ag.length * 100) : 0;
  const conta = (l, f) => { const m = {}; for(const x of l){ const k = f(x) || 'Não informado'; m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([rotulo, v]) => ({ rotulo, v })); };
  const faltProf = {}; for(const x of ag){ const k = x.dados.prof || 'Sem barbeiro'; faltProf[k] = faltProf[k] || { n: 0, f: 0 }; faltProf[k].n++; if(/faltou/i.test(x.dados.scli)) faltProf[k].f++; }
  const falt7 = cbDe('agendamentos').filter(x => x.dia >= addDias(hoje(), -6) && /faltou/i.test(x.dados.scli)).sort((a, b) => b.dados.dh.localeCompare(a.dados.dh));
  // 12/12: ausentes, frequência, sem preferência e aniversariantes saem da agenda e dos clientes quando o relatório não foi baixado
  const agF = cbDe('agendamentos').filter(x => /finaliz/i.test(x.dados.status || '')).sort((a, b) => (a.dados.dh || '').localeCompare(b.dados.dh || ''));
  const ausD = () => clientes.filter(sumido).sort((a, b) => b.ultima_visita.localeCompare(a.ultima_visita)).map(c => ({ dia: c.ultima_visita, dados: { nome: c.nome, tel: c.telefone } }));
  const freqD = (mA, mB) => { const u = {}; for(const x of agF){ const k = normCab(nomeAg(x.dados.cliente)), m = (x.dia || '').slice(0, 7); if(!k) continue; u[k] = u[k] || { a: null, b: false }; if(m === mA) u[k].a = x.dados.prof; if(m === mB) u[k].b = true; } return Object.values(u).filter(o => o.a && !o.b).map(o => ({ dados: { prof: o.a } })); };
  const spD = () => { const u = {}; for(const x of agF.filter(em)){ const k = normCab(nomeAg(x.dados.cliente)); if(!k) continue; u[k] = u[k] || { ps: new Set(), prof: '', origem: '' }; u[k].ps.add(x.dados.prof); u[k].prof = x.dados.prof; u[k].origem = x.dados.origem; } return Object.values(u).filter(o => o.ps.size > 1).map(o => ({ dados: { prof: o.prof, origem: o.origem } })); };
  const aus = cbDe('ausentes').length ? cbDe('ausentes').sort((a, b) => (b.dia || '').localeCompare(a.dia || '')) : ausD(), pre = cbDe('precancel').filter(x => /aguard/i.test(x.dados.status)).sort((a, b) => (a.dia || '').localeCompare(b.dia || ''));
  const cm = cbDe('cancmotivo').filter(em), vn = cbDe('vendas').filter(em), vo = cbDe('vendasorigem').filter(em), cp = cbDe('captacao').filter(em), sp = cbDe('sempref').length ? cbDe('sempref').filter(em) : spD();
  const rec = cbDe('recompras').filter(x => x.dia && x.dia <= addDias(hoje(), 7) && x.dia >= addDias(hoje(), -30)).sort((a, b) => a.dia.localeCompare(b.dia));
  const mes = anoMes(), mesA = addMes(mes, -1), fq = cbDe('frequencia'), naoVoltou = fq.length ? fq.filter(x => (x.dados.meses[mesA] || 0) > 0 && !(x.dados.meses[mes] || 0)) : freqD(mesA, mes);
  const niver = cbDe('aniversariantes').filter(x => x.dados.nasc && x.dados.nasc.slice(5) === hoje().slice(5));
  { const ja = new Set(niver.map(x => normCab(x.dados.nome))); for(const c of clientes) if(c.nascimento && c.nascimento.slice(5) === hoje().slice(5) && !ja.has(normCab(c.nome))) niver.push({ dados: { nome: c.nome, tel: c.telefone, nasc: c.nascimento } }); }
  const kpi = (v, t, sub) => `<div class="kpi"><strong>${v}</strong><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const quando = t => ult[t] ? new Date(ult[t]).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'nunca';
  const lista = (l, f, vazio, max = 12) => l.length ? `<div class="cb-l">${l.slice(0, max).map(f).join('')}${l.length > max ? `<p class="vazio">+ ${l.length - max} na lista</p>` : ''}</div>` : `<p class="vazio">${vazio}</p>`;
  const PER = [[7, '7 dias'], [30, '30 dias'], [90, '90 dias']];
  return cab + `<p class="lead">Faltas, clientes sumidos, cancelamentos e vendas do VM Club, direto dos relatórios do Cash Barber. As mensagens prontas abrem o WhatsApp.</p>
  <div class="filt">${PER.map(([k, n]) => `<button type="button" data-cbper="${k}" aria-pressed="${cbPer === k}">${n}</button>`).join('')}</div>
  <h2 class="s">Agendamentos e faltas</h2>
  <div class="kpis">${kpi(ag.length, 'agendamentos', `atualizado ${quando('agendamentos')}`)}${kpi(fin.length, 'finalizados', '')}${kpi(`<b class="${pctF <= 5 ? 't-up' : pctF <= 10 ? 't-mid' : 't-down'}">${falt.length}</b>`, 'faltas', `${pctF}% dos agendamentos`)}${kpi(cancA.length, 'cancelados', '')}${kpi(ag.filter(x => /app/i.test(x.dados.origem)).length, 'marcados pelo app', `${ag.filter(x => /recep/i.test(x.dados.origem)).length} pela recepção`)}</div>
  <div class="charts">
    <div class="chart"><h3>Faltas por barbeiro</h3>${Object.keys(faltProf).length ? hbarras(Object.entries(faltProf).sort((a, b) => b[1].f - a[1].f).map(([k, v]) => ({ rotulo: `${k} · ${v.n} agend.`, v: v.f, c: v.n && v.f / v.n > 0.1 ? 'down' : v.f ? 'mid' : 'up' }))) : '<p class="vazio">Sem agendamentos no período.</p>'}</div>
    <div class="chart"><h3>Faltaram nos últimos 7 dias</h3>${lista(falt7, x => { const tel = telPorNome(nomeAg(x.dados.cliente)); return `<div class="cb-i"><span><b>${esc(nomeAg(x.dados.cliente))}</b><small>${esc(fmtData(x.dia))} ${esc(x.dados.dh.slice(11, 16))} · ${esc(x.dados.prof)}</small></span>${zapCB('Faltou', x.dados.cliente, tel, preenche(CB_MSG.faltou, { nome: x.dados.cliente }))}</div>`; }, 'Ninguém faltou nos últimos 7 dias.')}</div>
  </div>
  <h2 class="s">VM Club</h2>
  <div class="charts">
    <div class="chart"><h3>Vão cancelar (pré-cancelados)</h3>${lista(pre, x => { const tel = telPorNome(x.dados.nome), d = x.dia ? diasEntre(hoje(), x.dia) : null; return `<div class="cb-i"><span><b>${esc(x.dados.nome)}</b><small>${x.dia ? `cancela em ${esc(fmtData(x.dia))}${d !== null ? ` (${d < 0 ? 'já passou' : d === 0 ? 'hoje' : 'faltam ' + d + ' dias'})` : ''}` : ''}</small></span>${zapCB('Pré-cancelado', x.dados.nome, tel, preenche(CB_MSG.precancel, { nome: x.dados.nome }))}</div>`; }, 'Nenhum pré-cancelado aguardando.')}</div>
    <div class="chart"><h3>Motivos de cancelamento</h3>${cm.length ? hbarras(conta(cm, x => x.dados.motivo).map(x => ({ ...x, c: /financ|reajuste|cobran/i.test(x.rotulo) ? 'mid' : /insatisf|saída de prof/i.test(x.rotulo) ? 'down' : '' }))) : '<p class="vazio">Sem cancelamentos no período.</p>'}<p class="vazio">${cm.length} cancelamento${cm.length === 1 ? '' : 's'} · atualizado ${quando('cancmotivo')}</p></div>
    <div class="chart"><h3>Vendas novas por plano</h3>${vn.length ? hbarras(conta(vn, x => familia(x.dados.plano)).map(x => ({ ...x, c: 'up' }))) : '<p class="vazio">Sem vendas no período.</p>'}${vo.length ? `<h3 style="margin-top:8px">Por origem</h3>${hbarras(conta(vo, x => x.dados.origem))}` : ''}</div>
  </div>
  <h2 class="s">Clientes para chamar</h2>
  <div class="charts">
    <div class="chart"><h3>Clientes ausentes (${aus.length})</h3>${lista(aus, x => `<div class="cb-i"><span><b>${esc(x.dados.nome)}</b><small>${x.dia ? `última visita ${esc(fmtData(x.dia))} · ${diasEntre(x.dia, hoje())} dias` : ''}</small></span>${zapCB('Ausente', x.dados.nome, x.dados.tel, preenche(CB_MSG.ausente, { nome: x.dados.nome }))}</div>`, 'Nenhum cliente ausente na última importação.')}</div>
    <div class="chart"><h3>Recompras (próximos 7 dias)</h3>${lista(rec, x => `<div class="cb-i"><span><b>${esc(x.dados.nome)}</b><small>${esc(x.dados.item)} · ${esc(fmtData(x.dia))}</small></span>${zapCB('Recompra', x.dados.nome, x.dados.tel, preenche(CB_MSG.recompra, { nome: x.dados.nome }).replace('{item}', x.dados.item))}</div>`, 'Nenhuma recompra para os próximos dias.')}</div>
    <div class="chart"><h3>Não voltaram este mês (${naoVoltou.length})</h3><p class="vazio">Vieram em ${esc(nomeMes(mesA, 1))} e ainda não em ${esc(nomeMes(mes, 1))}.</p>${naoVoltou.length ? hbarras(conta(naoVoltou, x => x.dados.prof).map(x => ({ ...x, c: 'mid' }))) : ''}</div>
    <div class="chart"><h3>Aniversariantes de hoje</h3>${lista(niver, x => `<div class="cb-i"><span><b>${esc(x.dados.nome)}</b></span>${zapCB('Aniversário', x.dados.nome, x.dados.tel, preenche('Olá, {nome}! A VM BARBEARIA te deseja um feliz aniversário! Passa aqui para comemorar com um visual novo.', { nome: x.dados.nome }))}</div>`, 'Ninguém faz aniversário hoje.')}</div>
  </div>
  <h2 class="s">Captação</h2>
  <div class="charts">
    <div class="chart"><h3>Como conheceram a barbearia</h3>${cp.length ? hbarras(conta(cp, x => x.dados.como)) : '<p class="vazio">Sem cadastros no período.</p>'}</div>
    <div class="chart"><h3>Sem preferência de barbeiro</h3>${sp.length ? hbarras(conta(sp, x => x.dados.prof)) : '<p class="vazio">Sem dados no período.</p>'}${sp.length ? `<p class="vazio">${sp.length} agendamento${sp.length > 1 ? 's' : ''} · ${sp.filter(x => /recep/i.test(x.dados.origem)).length} pela recepção</p>` : ''}</div>
  </div>
  <h2 class="s">Última importação de cada relatório</h2>
  <div class="tbls cb-ult">${Object.entries(CB).map(([k, t]) => `<span>${esc(t.nome)}<b>${esc(quando(k))}</b></span>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if(!b) return;
  if(b.id === 'cb-ok'){ confirmaCB(b); return; }
  if(b.dataset.cbper){ cbPer = +b.dataset.cbper; render(); }
});

/* ================= ROBÔ BOLD (diário das rodadas) ================= */
let boldL = [], boldOk = true, boldCarr = false;
async function carregarBold(){
  const r = await sb.from('bold_execucoes').select('*').order('inicio', { ascending: false }).range(0, 199);
  if(r.error){ boldOk = !/does not exist|relation|schema cache/i.test(r.error.message); boldL = []; return; } boldOk = true; boldL = r.data;
}
// O Bold chama no fim de cada rodada: await window.vmBoldRegistrar({inicio, fim, turno, status, resumo, itens:[{relatorio, baixadas, importadas, ok, erro}], maquina})
window.vmBoldRegistrar = async o => {
  try{
    if(!eu) return { ok: false, erro: 'não está logado' };
    const st = ['ok','parcial','erro'].includes(o?.status) ? o.status : (Array.isArray(o?.itens) && o.itens.some(i => i && i.ok === false) ? (o.itens.some(i => i && i.ok) ? 'parcial' : 'erro') : 'ok');
    const itens = (Array.isArray(o?.itens) ? o.itens : []).slice(0, 60).map(i => ({ relatorio: String(i?.relatorio ?? '').slice(0, 80), baixadas: Number(i?.baixadas) || 0, importadas: Number(i?.importadas) || 0, ok: i?.ok !== false, erro: String(i?.erro ?? '').slice(0, 300) }));
    const row = { inicio: o?.inicio || new Date().toISOString(), fim: o?.fim || new Date().toISOString(), turno: String(o?.turno ?? '').slice(0, 20), status: st, resumo: String(o?.resumo ?? '').slice(0, 1000), itens, maquina: String(o?.maquina ?? '').slice(0, 60) };
    const r = await sb.from('bold_execucoes').insert(row);
    if(r.error) return { ok: false, erro: r.error.message };
    if(o?.pedido) await fechaPedido(o.pedido, st, o?.resumo || '');
    const nOk = itens.filter(i => i.ok).length;
    const push = await enviarPush(st === 'ok' ? 'Planilhas atualizadas' : nOk ? 'Planilhas atualizadas com erro. Toque para ver' : 'Planilhas não atualizadas. Toque para ver');
    if(boldCarr){ await carregarBold(); if(tab === 'bold') render(); }
    return { ok: true, push };
  } catch(x){ return { ok: false, erro: String(x?.message || x) }; }
};
function viewBold(){
  const cab = `<div class="hd"><div><p class="eyebrow">O robô que importa os relatórios sozinho</p><h1>Robô <em>Bold</em></h1></div></div>${brush}`;
  if(!boldOk) return cab + `<div class="empty">Falta preparar o banco para o diário do Bold.<br>Rode o arquivo <b>schema-bold.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  const agora = new Date(), prox = [7, 13].map(h => { const d = new Date(agora); d.setHours(h, 0, 0, 0); if(d <= agora) d.setDate(d.getDate() + 1); return d; }).sort((a, b) => a - b)[0];
  const proxTxt = prox.toLocaleString('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
  const COR = { ok: 'up', parcial: 'mid', erro: 'down' }, TXT = { ok: 'Deu tudo certo', parcial: 'Deu certo em parte', erro: 'Deu erro' };
  const hora = t => t ? new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
  const dur = x => x.fim && new Date(x.fim) - new Date(x.inicio) < 864e4 ? Math.max(1, Math.round((new Date(x.fim) - new Date(x.inicio)) / 60000)) + ' min' : '';
  const itensH = x => (x.itens || []).length ? `<div class="bold-itens">${x.itens.map(i => `<div class="bi"><i class="${i.ok ? 'b-up' : 'b-down'}"></i><span><b>${esc(i.relatorio)}</b>${i.erro ? `<small class="t-down">${esc(i.erro)}</small>` : ''}</span><em>${i.importadas}${i.baixadas && i.baixadas !== i.importadas ? ` de ${i.baixadas}` : ''} linha${i.importadas === 1 ? '' : 's'}</em></div>`).join('')}</div>` : '';
  const ult = boldL[0];
  const dias = {}; for(const x of boldL){ const d = iso(new Date(x.inicio)); (dias[d] = dias[d] || []).push(x); }
  const sem = []; for(let k = 13; k >= 0; k--){ const d = addDias(hoje(), -k), l = dias[d] || []; const pior = l.some(x => x.status === 'erro') ? 'down' : l.some(x => x.status === 'parcial') ? 'mid' : l.length ? 'up' : ''; sem.push(`<span class="bd ${pior ? 'b-' + pior : ''}" title="${esc(fmtData(d))}: ${l.length ? l.length + ' rodada' + (l.length > 1 ? 's' : '') : 'não rodou'}">${d.slice(8, 10)}</span>`); }
  return cab + `<p class="lead">Todo dia o Bold abre o Cash Barber, baixa os relatórios e importa aqui no app. Cada rodada fica registrada nesta página, com o que deu certo e o que deu erro.</p>
  ${ult ? `<div class="chart bold-ult bold-${COR[ult.status]}"><div class="bold-top"><span class="bold-st"><i class="b-${COR[ult.status]}"></i>${TXT[ult.status]}</span><small>Última rodada: ${esc(diaLongo(iso(new Date(ult.inicio))))}, ${hora(ult.inicio)}${ult.turno ? ' · ' + esc(ult.turno) : ''}${dur(ult) ? ' · ' + dur(ult) : ''}</small></div>${ult.resumo ? `<p class="bold-res">${esc(ult.resumo)}</p>` : ''}${itensH(ult)}</div>` : '<div class="empty">O Bold ainda não registrou nenhuma rodada.</div>'}
  <div class="kpis"><div class="kpi"><strong>${esc(proxTxt.replace(/^./, c => c.toUpperCase()))}</strong><span>próxima rodada prevista</span><small>rodadas às 7h e às 13h</small></div>
  <div class="kpi"><strong>${boldL.filter(x => new Date(x.inicio) > new Date(Date.now() - 7 * 864e5)).length}</strong><span>rodadas em 7 dias</span><small>${boldL.filter(x => x.status !== 'ok' && new Date(x.inicio) > new Date(Date.now() - 7 * 864e5)).length} com problema</small></div></div>
  ${blocoAtualizar()}
  ${blocoPush()}
  ${dicasBold()}
  <h2 class="s">Últimos 14 dias</h2><div class="bold-dias">${sem.join('')}</div>
  <h2 class="s">Dia a dia</h2>
  <div class="list">${Object.keys(dias).sort().reverse().slice(0, 30).map(d => `<div class="chart"><h3>${esc(diaLongo(d).replace(/^./, c => c.toUpperCase()))}</h3>${dias[d].map(x => `<div class="bold-run"><div class="bold-top"><span class="bold-st"><i class="b-${COR[x.status]}"></i>${hora(x.inicio)}${x.turno ? ' · ' + esc(x.turno) : ''} · ${TXT[x.status]}</span><small>${dur(x)}${x.maquina ? ' · ' + esc(x.maquina) : ''}</small></div>${x.resumo ? `<p class="bold-res">${esc(x.resumo)}</p>` : ''}${itensH(x)}</div>`).join('')}</div>`).join('') || '<div class="empty">Nada por aqui ainda.</div>'}</div>`;
}

/* ================= VM CLUB: ASSINANTES QUE MAIS USAM (ranking + upgrade) ================= */
// Regras de upgrade (fácil de mudar): plano atual, mínimo de usos no mês, plano sugerido
const UPGRADE = [
  { de: /\(antigo\)|\bvip\b/i, min: 5, para: 'Prime ou Black', porque: 'plano antigo e usa muito (prioridade 1)' },
  { de: /start/i, min: 4, para: 'Prime', porque: 'chegou ao limite de 4 serviços do Start' },
  { de: /prime/i, min: 5, para: 'Black', porque: 'usa muito o Prime' }
];
let usoMes = '';
const nivelPlano = p => /black/i.test(p) ? 'Black' : /prime/i.test(p) ? 'Prime' : /start/i.test(p) ? 'Start' : 'Outro';
const regraUp = (plano, n) => UPGRADE.find(r => r.de.test(plano || '') && n >= r.min);
function usosClub(){
  // atendimentos finalizados com "Acesso ao clube = Sim", por mês e por nome
  const m = {};
  for(const x of cbDe('agendamentos')){
    if(!/finaliz/i.test(x.dados.status || '') || !/^s/i.test(x.dados.clube || '') || !x.dia) continue;
    const mes = x.dia.slice(0, 7), k = normCab(nomeAg(x.dados.cliente)); if(!k) continue;
    const o = ((m[mes] = m[mes] || {})[k] = m[mes][k] || { nome: nomeAg(x.dados.cliente), n: 0, prof: {} });
    o.n++; o.prof[x.dados.prof || '?'] = (o.prof[x.dados.prof || '?'] || 0) + 1;
  }
  return m;
}
function listaUso(){
  if(!cbCarr) return carregandoHTML('Carregando os atendimentos');
  if(!cbOk) return '<div class="empty">Falta preparar o banco dos relatórios do Cash Barber (schema-cashbarber.sql).</div>';
  const U = usosClub(), meses = Object.keys(U).sort().reverse();
  if(!meses.length) return '<div class="empty">Ainda não há atendimentos de assinante importados. Importe o Relatório 03 (Agendamentos) do Cash Barber.</div>';
  if(!meses.includes(usoMes)) usoMes = meses[0];
  const doMes = U[usoMes];
  const porNome = {}; for(const a of assin) porNome[normCab(a.nome)] = a;
  const linhas = assin.map(a => { const u = doMes[normCab(a.nome)]; return { a, n: u ? u.n : 0, prof: u ? Object.entries(u.prof).sort((x, y) => y[1] - x[1])[0][0] : '' }; });
  // quem usou como assinante mas não está na lista de contratos atual
  for(const [k, u] of Object.entries(doMes)) if(!porNome[k]) linhas.push({ a: { nome: u.nome, plano: 'Plano não encontrado', telefone: '' }, n: u.n, prof: Object.entries(u.prof).sort((x, y) => y[1] - x[1])[0][0] });
  const seguidos = a => { let c = 0; for(const mes of meses.filter(x => x <= usoMes)){ const u = U[mes][normCab(a.nome)]; if(u && regraUp(a.plano, u.n)) c++; else break; } return c; };
  for(const l of linhas){ l.up = regraUp(l.a.plano, l.n); l.seg = l.up ? seguidos(l.a) : 0; }
  const up = linhas.filter(l => l.up), zero = linhas.filter(l => !l.n && l.a.id);
  const usaram = linhas.filter(l => l.n).sort((x, y) => y.n - x.n || x.a.nome.localeCompare(y.a.nome));
  const sub = usoSub || 'ranking';
  const lista = sub === 'upgrade' ? up.sort((x, y) => y.n - x.n) : sub === 'zero' ? zero : usaram;
  const msgUp = l => `Olá, ${primeiro(l.a.nome)}! Aqui é da VM Barbearia. Vimos que você está aproveitando muito o seu plano ${nivelPlano(l.a.plano)}, que bom! Tenho uma condição especial para você passar para o ${l.up.para}, com mais vantagens. Posso te explicar?`;
  const msgZero = l => `Olá, ${primeiro(l.a.nome)}! Aqui é da VM Barbearia. Sentimos sua falta este mês! Seu plano VM Club está ativo, quer que eu já reserve um horário para você?`;
  const item = (l, i) => `<div class="cli uso"><div class="cli-main" style="cursor:default"><h3>${sub === 'ranking' ? `<span class="uso-pos">${i + 1}º</span>` : ''}<span class="fc-link" data-ficha="${esc(l.a.nome || '')}" data-fichatel="${esc(l.a.telefone || '')}">${esc(l.a.nome || 'Sem nome')}</span></h3>
    <div class="meta"><span>${esc(l.a.plano)}</span>${l.prof ? `<span>mais com ${esc(l.prof)}</span>` : ''}${l.up ? `<span class="selo-up">Oferecer upgrade: ${esc(l.up.para)}</span>${l.seg > 1 ? `<span>${l.seg} meses seguidos</span>` : ''}` : ''}</div>
    ${l.up ? `<small class="uso-pq">${esc(l.up.porque)}</small>` : ''}</div>
    <div class="cli-acts"><span class="uso-n"><b>${l.n}</b> uso${l.n === 1 ? '' : 's'}</span>${l.a.telefone && (l.up || !l.n) ? `<a class="btn wa" href="${esc(waTxt(l.a, l.up ? msgUp(l) : msgZero(l)))}" target="_blank" rel="noopener" ${lg('VM Club uso', l.up ? 'Upgrade' : 'Não usou', l.a.nome, l.a.telefone)}>WhatsApp</a>` : ''}</div></div>`;
  return `<p class="count">Atendimentos finalizados com acesso ao clube (Relatório 03 do Cash Barber), comparados com a lista de contratos. Quem usa muito é sinal para oferecer um plano maior.</p>
  <div class="filt uso-meses">${meses.slice(0, 4).map(m => `<button data-usomes="${m}" aria-pressed="${m === usoMes}">${esc(nomeMes(m, true))}</button>`).join('')}</div>
  <div class="flow"><div><strong>${usaram.length}</strong><span>assinantes usaram no mês</span></div><div><strong>${up.length}</strong><span>para oferecer upgrade</span></div><div><strong>${zero.length}</strong><span>não usaram (risco de cancelar)</span></div></div>
  <div class="filt"><button data-usosub="ranking" aria-pressed="${sub === 'ranking'}">Ranking (${usaram.length})</button><button data-usosub="upgrade" aria-pressed="${sub === 'upgrade'}">Para upgrade (${up.length})</button><button data-usosub="zero" aria-pressed="${sub === 'zero'}">Usaram 0 vezes (${zero.length})</button></div>
  <div class="list">${(sub === 'ranking' ? lista.slice(0, 100) : lista.slice(0, 200)).map(item).join('') || '<div class="empty">Ninguém nesta lista.</div>'}</div>`;
}
let usoSub = 'ranking';
/* ================= MENSAGENS: página só de disparo (WhatsApp pronto por grupo) ================= */
let dispCat = 'niver', dispPerC = {}, dispDe = '', dispAte = '', dispFalta = false, dispTxt = {};
const DISP_PER0 = { niver: 'hoje', novos: '7d', pesqnovos: '30d', cadastro: '30d', bvclub: '7d', upgrade: 'mes', naousou: 'mesant', inadimplentes: 'tudo', sumidos: 'tudo' };
const dispPerDe = k => dispPerC[k] || DISP_PER0[k] || 'tudo';
function dispRange(k){
  const h = hoje(), per = dispPerDe(k), fut = k === 'niver', m = anoMes(), ma = addMes(m, -1), fimMes = x => iso(new Date(+x.slice(0, 4), +x.slice(5, 7), 0));
  if(per === 'hoje') return { ini: h, fim: h, rot: 'hoje' };
  if(per === '7d') return fut ? { ini: h, fim: addDias(h, 6), rot: 'nos próximos 7 dias' } : { ini: addDias(h, -6), fim: h, rot: 'nos últimos 7 dias' };
  if(per === '30d') return { ini: addDias(h, -29), fim: h, rot: 'nos últimos 30 dias' };
  if(per === 'mes') return { ini: m + '-01', fim: fimMes(m), rot: 'neste mês' };
  if(per === 'mesant') return { ini: ma + '-01', fim: fimMes(ma), rot: 'no mês passado' };
  if(per === 'datas'){ const a = dispDe || h, b = dispAte || h; return a <= b ? { ini: a, fim: b, rot: `de ${fmtData(a)} a ${fmtData(b)}` } : { ini: b, fim: a, rot: `de ${fmtData(b)} a ${fmtData(a)}` }; }
  return { ini: '0000-01-01', fim: '9999-12-31', rot: '', tudo: true };
}
const DISP = [
  { k: 'niver', nome: 'Aniversariantes', ic: '🎂', link: true, d: 'Quem faz aniversário. Mande no dia, de manhã.', txt: 'Olá, {nome}! A VM BARBEARIA te deseja um feliz aniversário! 🎉 Que seu dia seja incrível. Vem comemorar com o visual em dia, a casa é sua.' },
  { k: 'novos', nome: 'Clientes novos', ic: '👋', link: true, d: 'Vieram pela primeira vez. Agradeça a visita.', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Muito obrigado pela visita! Foi um prazer te receber. Esperamos te ver de novo em breve.' },
  { k: 'pesqnovos', nome: 'Pesquisa do cliente novo', ic: '📋', pesq: true, d: 'Clientes novos que já vieram: peça para responder a pesquisa. Cada um recebe o link pessoal, e a resposta chega com o nome e o barbeiro.', txt: PESQ_TXT0 },
  { k: 'cadastro', nome: 'Só fizeram cadastro', ic: '📝', link: true, d: 'Se cadastraram e ainda não vieram.', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Vimos que você fez seu cadastro com a gente, obrigado! Que tal marcar seu primeiro horário? Vai ser um prazer te receber.' },
  { k: 'bvclub', nome: 'Novos assinantes', ic: '⭐', link: false, d: 'Fecharam plano do VM Club. Boas-vindas com o link da página do plano de cada um.', txt: 'Aí sim, {nome}! 👊 Agora você faz parte do VM Club e vai manter seu visual sempre alinhado, pronto para qualquer ocasião. Preparamos uma página com tudo sobre o seu plano. É só abrir:\n{pagina}' },
  { k: 'upgrade', nome: 'Upgrade de plano', ic: '🚀', link: false, d: 'Assinantes que usam muito o plano: oferecer o plano acima.', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Vimos que você está aproveitando muito o seu plano {plano}, que bom! Tenho uma condição especial para você passar para o {novo}, com mais vantagens. Posso te explicar?' },
  { k: 'naousou', nome: 'Assinantes que não vieram', ic: '💤', link: true, d: 'Têm plano ativo e não vieram no período. Risco de cancelar.', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Sentimos sua falta este mês! Seu plano VM Club está ativo, quer que eu já reserve um horário para você?' },
  { k: 'inadimplentes', nome: 'Inadimplentes', ic: '💳', link: false, d: 'Mensalidade do VM Club em aberto. Cobre no mesmo dia, com jeito.', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Vimos que a mensalidade do seu {plano} com vencimento em {vencimento} ainda não aparece como paga. Pode ter sido só um problema no cartão. Se precisar de ajuda pra regularizar, é só chamar aqui. Obrigado!' },
  { k: 'sumidos', nome: 'Clientes sumidos', ic: '📣', link: true, d: 'Não vêm há muito tempo (relatório de ausentes e planilha de clientes).', txt: 'Olá, {nome}! Aqui é da VM BARBEARIA. Faz tempo que você não aparece por aqui! Bora marcar um horário para deixar o visual em dia?' }
];
const dispModelo = c => dispTxt[c.k] != null ? dispTxt[c.k] : (cfg && cfg.msg_disparo && (() => { try{ return JSON.parse(cfg.msg_disparo)[c.k]; }catch(x){ return null; } })()) || c.txt;
const dispFill = (t, p) => (p.venc ? t : t.replace(/\s*(com )?vencimento em \{vencimento\}/gi, '')).replace(/\{nome\}/gi, primeiro(p.nome) || '').replace(/\{plano\}/gi, p.plano || 'VM Club').replace(/\{novo\}/gi, p.novo || 'plano acima').replace(/\{inclui\}/gi, p.inclui || 'todos os benefícios do VM Club').replace(/\{vencimento\}/gi, p.venc || '').replace(/\s+([!?.,])/g, '$1');
function dispLista(k){
  const L = [], vis = new Set(), add = p => { const t = soDig(p.tel || ''); if(!p.nome || vis.has(t || p.nome)) return; vis.add(t || p.nome); L.push(p); };
  const h = hoje(), Rg = dispRange(k), noR = d => Rg.tudo || (d && d >= Rg.ini && d <= Rg.fim);
  if(k === 'niver'){
    const mds = new Set(); if(!Rg.tudo) for(let d = Rg.ini, i = 0; d <= Rg.fim && i < 370; d = addDias(d, 1), i++) mds.add(d.slice(5));
    const ok = md => md && (Rg.tudo || mds.has(md));
    for(const c of clientes) if(c.nascimento && ok(c.nascimento.slice(5))) add({ nome: c.nome, tel: c.telefone, info: 'faz ' + fmtData(c.nascimento).slice(0, 5), ord: c.nascimento.slice(5) });
    for(const x of cbDe('aniversariantes')) if(x.dados.nasc && ok(x.dados.nasc.slice(5))) add({ nome: x.dados.nome, tel: x.dados.tel, info: 'faz ' + fmtData(x.dados.nasc).slice(0, 5), ord: x.dados.nasc.slice(5) });
    return L.sort((a, b) => a.ord.localeCompare(b.ord));
  }
  if(k === 'novos' || k === 'cadastro' || k === 'pesqnovos'){
    for(const n of novos.filter(n => noR(n.primeiro_atendimento)).sort((a, b) => (b.primeiro_atendimento || '').localeCompare(a.primeiro_atendimento || ''))){
      const v = veioNovo(n); if(k === 'cadastro' ? v : !v) continue;
      if(k === 'pesqnovos'){ const cv = pesqConv.find(x => x.novo_id === n.id); if(cv && pesqResp.some(r => r.token === cv.token)) continue; if(!pesqTok[n.id]) pesqTok[n.id] = cv ? cv.token : pesqNovoToken(); }
      add({ nid: n.id, nome: n.nome, tel: n.telefone, info: v ? 'veio ' + fmtData(v) + (n.barbeiro ? ' com ' + n.barbeiro : '') : 'cadastro ' + fmtData(n.primeiro_atendimento) });
    }
    return L;
  }
  if(k === 'bvclub'){
    for(const v of cbDe('vendas').filter(v => noR(v.dia)).sort((a, b) => b.dia.localeCompare(a.dia))){ const f = familia(v.dados.plano);
      add({ nome: v.dados.nome, tel: v.dados.tel, info: 'fechou ' + fmtData(v.dia) + ' · ' + (v.dados.plano || ''), plano: f !== 'Outros' && f !== 'Planos antigos' ? f + ' ' + tipoPlano(v.dados.plano) : v.dados.plano, inclui: PLANO_INCLUI[f], planoOrig: v.dados.plano || '' }); }
    return L;
  }
  if(k === 'upgrade' || k === 'naousou'){
    let ini = Rg.ini, fim = Rg.fim, rot = Rg.rot;
    if(Rg.tudo){ const ms = cbDe('agendamentos').map(x => (x.dia || '').slice(0, 7)).filter(Boolean).sort(), m = ms[ms.length - 1]; if(!m) return L; ini = m + '-01'; fim = m + '-31'; rot = 'em ' + nomeMes(m); }
    const doP = {}; for(const x of cbDe('agendamentos')){ if(!x.dia || x.dia < ini || x.dia > fim || !/finaliz/i.test(x.dados.status || '') || !/^s/i.test(x.dados.clube || '')) continue; const kk = normCab(nomeAg(x.dados.cliente)); if(kk) doP[kk] = (doP[kk] || 0) + 1; }
    const esc30 = Math.max(1, Math.round((diasEntre(ini, fim > h ? h : fim) + 1) / 30));
    for(const a of assin){ const n = doP[normCab(a.nome)] || 0;
      if(k === 'upgrade'){ const r = UPGRADE.find(u => u.de.test(a.plano || '') && n >= u.min * esc30); if(r) add({ nome: a.nome, tel: a.telefone, info: `${a.plano} · usou ${n} vezes ${rot}`, plano: nivelPlano(a.plano), novo: r.para, ord: -n }); }
      else if(!n && !/atras/i.test(a.status)) add({ nome: a.nome, tel: a.telefone, info: `${a.plano} · não veio ${rot}` }); }
    return L.sort((a, b) => (a.ord || 0) - (b.ord || 0));
  }
  if(k === 'inadimplentes'){
    for(const a of assin.filter(a => /atras/i.test(a.status) && (Rg.tudo || noR(a.vencimento))).sort((a, b) => (a.vencimento || '').localeCompare(b.vencimento || '')))
      add({ nome: a.nome, tel: a.telefone, info: a.plano + (a.vencimento ? ` · venceu ${fmtData(a.vencimento)}` : ''), plano: (a.plano || '').replace(/\s*\(ANTIGO\)/i, ''), venc: a.vencimento ? fmtData(a.vencimento) : '' });
    return L;
  }
  if(k === 'sumidos'){
    for(const x of cbDe('ausentes').filter(x => Rg.tudo || noR(x.dia)).sort((a, b) => (b.dia || '').localeCompare(a.dia || ''))) add({ nome: x.dados.nome, tel: x.dados.tel, info: x.dia ? `última visita ${fmtData(x.dia)} · ${diasEntre(x.dia, h)} dias` : 'ausente' });
    for(const c of clientes.filter(c => sumido(c) && noR(c.ultima_visita)).sort((a, b) => b.ultima_visita.localeCompare(a.ultima_visita))) add({ nome: c.nome, tel: c.telefone, info: `última visita ${fmtData(c.ultima_visita)} · ${diasAte(c.ultima_visita)} dias` });
    return L;
  }
  return L;
}
const dispEnviado = (c, tel) => { if(!tel) return null; const lim = addDias(hoje(), c.k === 'niver' ? -5 : -30); return contatosRec.find(x => x.alvo_tel === tel && x.origem === 'Mensagens' && x.tipo === c.nome && x.dia >= lim); };
// ---- Clientes ausentes (página própria, pedido 07/12): filtros por dias e barbeiro, planilha e PDF ----
const ausMsg = x => `Oi, ${primeiro(x.c.nome)}! Aqui é da VM Barbearia. Faz ${x.dias} dias que você não vem e sentimos sua falta. Quer que eu reserve um horário${x.barb && !ehDonoNome(x.barb) ? ' com o ' + primeiro(x.barb) : ''} esta semana?`;
function viewAusentes(){
  const cab = `<div class="hd"><div><p class="eyebrow">Quem sumiu e precisa de um convite</p><h1>Clientes <em>ausentes</em></h1></div></div>${brush}`;
  if(!cbCarr) return cab + carregandoHTML('Juntando os clientes');
  const l = listaAusentes(), PRE = [[20, 40], [30, 45], [45, 60], [60, 90], [90, 180]], nomes = (barbsPerf().length ? barbsPerf() : BARB_OFICIAIS).slice().sort();
  const porB = {}; let semB = 0; for(const x of l){ if(x.barb && !ehDonoNome(x.barb) && ehBarbValido(x.barb)) porB[x.barb] = (porB[x.barb] || 0) + 1; else if(!x.barb) semB++; }
  return cab + `<div class="pf-acts pf-topo"><button type="button" class="btn pr" id="ausXls"${l.length ? '' : ' disabled'}>Baixar planilha (nome e número)</button><button type="button" class="btn t" id="ausPdf"${l.length ? '' : ' disabled'}>Baixar PDF</button></div>
    <div class="pf-perbar"><span class="pf-sub">Ausentes de</span><label class="pf-mes"><input type="number" min="1" max="999" id="ausDe" value="${ausDe}" style="width:70px"></label><span class="pf-sub">a</span><label class="pf-mes"><input type="number" min="1" max="999" id="ausAte" value="${ausAte}" style="width:70px"></label><span class="pf-sub">dias</span>
      <div class="pf-chips" style="margin:0">${PRE.map(([a, b]) => `<button type="button" data-ausfx="${a}-${b}" aria-pressed="${ausDe === a && ausAte === b}">${a}–${b}</button>`).join('')}</div>
      <label class="pf-mes">Barbeiro <select id="ausBarbSel"><option value="">Todos</option>${nomes.map(n => `<option ${ausBarb === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
    <div class="kpis">${[[l.length, 'clientes ausentes', `de ${ausDe} a ${ausAte} dias sem vir`], ...Object.entries(porB).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([b, q]) => [q, esc(b), 'último barbeiro'])].map(([v, t, s2]) => `<div class="kpi"><strong>${v}</strong><span>${t}</span><small>${s2}</small></div>`).join('')}</div>
    ${listaAusentes.fora ? `<p class="count">${listaAusentes.fora} cliente${listaAusentes.fora > 1 ? 's' : ''} desse intervalo já ${listaAusentes.fora > 1 ? 'têm' : 'tem'} horário marcado e não ${listaAusentes.fora > 1 ? 'aparecem' : 'aparece'} na lista.</p>` : ''}
    ${semB ? `<p class="count">${semB} sem o último barbeiro identificado (a visita não está nos agendamentos importados).</p>` : ''}
    <div class="list">${l.slice(0, 300).map(x => `<div class="pessoa"><span><b data-ficha="${esc(x.c.nome)}" data-fichatel="${esc(x.c.telefone || '')}" style="cursor:pointer">${esc(x.c.nome)}</b> <small class="count">${x.dias} dias · última vez ${esc(fmtData(x.uv))}${x.barb ? ' · ' + esc(x.barb) : ''}</small></span>${x.c.telefone ? `<a class="btn wa" target="_blank" rel="noopener" href="${esc(waTxt(x.c, ausMsg(x)))}">WhatsApp</a>` : '<small class="count">sem telefone</small>'}</div>`).join('') || '<div class="empty">Ninguém nesse intervalo.</div>'}</div>
    ${l.length > 300 ? `<p class="count">Mostrando 300 de ${l.length}. A planilha e o PDF trazem todos.</p>` : ''}`;
}
async function ausXls(){
  await carregarCB(); const l = listaAusentes(); await carregaSheetJS(); const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(l.map(x => ({ Nome: x.c.nome, 'Número': numWa(x.c.telefone), 'Dias sem vir': x.dias, 'Última visita': fmtData(x.uv), 'Último barbeiro': x.barb || '' })));
  ws['!cols'] = [{ wch: 34 }, { wch: 16 }, { wch: 12 }, { wch: 13 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Ausentes'); XLSX.writeFile(wb, `CLIENTES AUSENTES ${ausDe} A ${ausAte} DIAS${ausBarb ? ' ' + ausBarb.toUpperCase() : ''}.xlsx`);
}
async function ausPdf(){
  toast('Gerando o PDF…'); await carregarCB(); const l = listaAusentes(), A = await pdfAssets(), { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 14; let y = 0, pg = 0;
  const rod = () => { doc.setFont('X', 'normal'); doc.setFontSize(8); doc.setTextColor(115, 115, 115); doc.text('VM BARBEARIA · CNPJ 46.867.713/0001-58 · uso interno', M, 290); doc.text(`página ${pg}`, W - M, 290, { align: 'right' }); };
  const cols = [['Cliente', M], ['Número', 92], ['Dias', 128], ['Última visita', 142], ['Último barbeiro', 167]];
  const head = () => { doc.setFillColor(10, 10, 10); doc.rect(M, y - 4.6, W - 2 * M, 7, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(255, 255, 255); for(const [t, x] of cols) doc.text(t, x + 2, y); y += 7; };
  const pagina = () => { if(pg) { rod(); doc.addPage(); } pg++; doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST'); y = 18; if(pg > 1) head(); };
  pagina(); doc.addImage(A.logoP, 'PNG', M, 10, 32, 32 * 258 / 533, 'logoVMp', 'FAST'); y = 34;
  doc.setFont('X', 'bold'); doc.setFontSize(20); doc.setTextColor(10, 10, 10); doc.text('Clientes ausentes', M, y); y += 6;
  doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(115, 115, 115); doc.text(`${l.length} clientes de ${ausDe} a ${ausAte} dias sem vir${ausBarb ? ' · último barbeiro: ' + ausBarb : ''} · gerado em ${fmtData(hoje())}`, M, y); y += 9; head();
  l.forEach((x, i) => { if(y > 280) pagina(); if(i % 2){ doc.setFillColor(244, 244, 245); doc.rect(M, y - 4.4, W - 2 * M, 6.6, 'F'); }
    doc.setFont('X', 'normal'); doc.setFontSize(8.8); doc.setTextColor(30, 30, 30); const nm = doc.splitTextToSize(x.c.nome || '', 76)[0];
    doc.text(nm, M + 2, y); doc.text(x.c.telefone ? fmtTel(x.c.telefone) : '–', 94, y); doc.setTextColor(...(x.dias > 60 ? [229, 72, 77] : x.dias > 40 ? [161, 118, 0] : [30, 30, 30])); doc.text(String(x.dias), 130, y); doc.setTextColor(30, 30, 30); doc.text(fmtData(x.uv), 144, y); doc.text(x.barb || '–', 169, y); y += 6.6; });
  rod(); baixarBlob(doc.output('blob'), `clientes ausentes ${ausDe} a ${ausAte} dias${ausBarb ? ' ' + ausBarb : ''}.pdf`);
}
document.addEventListener('click', e => { const t = e.target.closest('#ausXls,#ausPdf'); if(!t) return; (t.id === 'ausXls' ? ausXls() : ausPdf()).catch(x => toast('Erro: ' + x.message)); });
// ================= POSSÍVEIS ASSINANTES (pedido 08/12) =================
// Clientes avulsos que já vêm com frequência de assinante: intervalo médio entre visitas <= psInt dias, pelo menos psMin visitas nos últimos 90 dias,
// última visita há até 45 dias e não é assinante (nem na lista do VM Club, nem com visita pelo clube). Visitas = agendamentos Finalizados do Cash Barber.
let psInt = 25, psMin = 3, psBarb = '';
function listaPossiveis(){
  const h = hoje(), ini = addDias(h, -90), V = {};
  for(const a of agsFin()){ if(a.dia < ini || a.dia > h) continue; const k = nomeN(a.cli); if(!k) continue; const v = V[k] = V[k] || { dias: new Set(), prof: {}, club: false, ult: '', profUlt: '' };
    v.dias.add(a.dia); if(a.prof){ v.prof[a.prof] = (v.prof[a.prof] || 0) + 1; if(a.dia >= v.ult) v.profUlt = a.prof; } if(a.club) v.club = true; if(a.dia > v.ult) v.ult = a.dia; }
  const assN = new Set(assin.map(a => nomeN(a.nome || ''))), assT = new Set(assin.map(a => String(a.telefone || '').replace(/\D/g, '').slice(-9)).filter(x => x.length >= 8));
  const cliPor = {}; for(const c of clientes){ const k = nomeN(c.nome || ''); if(k && !cliPor[k]) cliPor[k] = c; }
  const out = []; let fora = 0;
  for(const [k, v] of Object.entries(V)){
    const ds = [...v.dias].sort(), n = ds.length; if(n < psMin) continue;
    const media = diasEntre(ds[0], ds[n - 1]) / (n - 1), desde = diasEntre(v.ult, h);
    if(media > psInt || desde > 45) continue;
    const c = cliPor[k] || { nome: k.replace(/\b\w/g, x => x.toUpperCase()), telefone: '' }, tel = String(c.telefone || '').replace(/\D/g, '').slice(-9);
    if(v.club || assN.has(k) || (tel.length >= 8 && assT.has(tel))){ fora++; continue; }
    const barb = Object.entries(v.prof).sort((a, b) => b[1] - a[1] || (a[0] === v.profUlt ? -1 : 1))[0]?.[0] || '';
    if(psBarb && barb !== psBarb) continue;
    const plano = media <= 10 ? 'Prime' : 'Start';
    out.push({ c, n, media: Math.round(media * 10) / 10, ult: v.ult, desde, barb, plano, porMes: Math.round(30 / Math.max(media, 1) * 10) / 10 });
  }
  listaPossiveis.fora = fora;
  return out.sort((a, b) => a.media - b.media || b.n - a.n);
}
const psMsg = x => `Oi, ${primeiro(x.c.nome)}! Tudo bem? Aqui é da VM Barbearia. Vi que você vem com frequência (${x.n} vezes nos últimos 3 meses). Com o plano ${x.plano} do VM Club você paga um valor fixo por mês e ainda economiza. Quer que eu te explique como funciona?`;
function viewPossiveis(){
  const cab = `<div class="hd"><div><p class="eyebrow">Quem já vem como assinante, mas ainda paga avulso</p><h1>Possíveis <em>assinantes</em></h1></div></div>${brush}`;
  if(!cbCarr) return cab + carregandoHTML('Juntando os clientes');
  const l = listaPossiveis(), nomes = (barbsPerf().length ? barbsPerf() : BARB_OFICIAIS).slice().sort();
  const porB = {}; for(const x of l) if(x.barb && !ehDonoNome(x.barb)) porB[x.barb] = (porB[x.barb] || 0) + 1;
  const nP = l.filter(x => x.plano === 'Prime').length;
  return cab + `<div class="pf-acts pf-topo"><button type="button" class="btn pr" id="psXls"${l.length ? '' : ' disabled'}>Baixar planilha (nome e número)</button><button type="button" class="btn t" id="psPdf"${l.length ? '' : ' disabled'}>Baixar PDF</button></div>
    <div class="pf-perbar"><span class="pf-sub">Vem a cada</span><label class="pf-mes"><input type="number" min="3" max="60" id="psInt" value="${psInt}" style="width:64px"></label><span class="pf-sub">dias ou menos, com</span><label class="pf-mes"><input type="number" min="2" max="20" id="psMin" value="${psMin}" style="width:56px"></label><span class="pf-sub">visitas ou mais em 90 dias</span>
      <label class="pf-mes">Barbeiro <select id="psBarbSel"><option value="">Todos</option>${nomes.map(n => `<option ${psBarb === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
    <div class="kpis">${[[l.length, 'possíveis assinantes', `a cada ${psInt} dias ou menos`], [nP, 'para o Prime', 'vêm a cada 10 dias ou menos'], [l.length - nP, 'para o Start', 'vêm a cada 11 a ' + psInt + ' dias'], ...Object.entries(porB).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([b, q]) => [q, esc(b), 'barbeiro de costume'])].map(([v, t, s2]) => `<div class="kpi"><strong>${v}</strong><span>${t}</span><small>${s2}</small></div>`).join('')}</div>
    <p class="count">Conta as visitas finalizadas dos últimos 90 dias na agenda do Cash Barber. Só entra quem veio nos últimos 45 dias e não é assinante.${listaPossiveis.fora ? ` ${listaPossiveis.fora} com essa frequência já ${listaPossiveis.fora > 1 ? 'são assinantes e ficaram' : 'é assinante e ficou'} de fora.` : ''} Prime: vem a cada 10 dias ou menos (mais de 3 vezes por mês, o Start só tem 4 serviços de segunda a quarta).</p>
    <div class="list">${l.slice(0, 300).map(x => `<div class="pessoa"><span><b data-ficha="${esc(x.c.nome)}" data-fichatel="${esc(x.c.telefone || '')}" style="cursor:pointer">${esc(x.c.nome)}</b> <span class="selo-up">${x.plano}</span> <small class="count">${x.n} visitas em 90 dias · a cada ${fmtNum(x.media, 0)} dias · última ${esc(fmtData(x.ult))}${x.barb ? ' · ' + esc(x.barb) : ''}</small></span>${x.c.telefone ? `<a class="btn wa" target="_blank" rel="noopener" href="${esc(waTxt(x.c, psMsg(x)))}">WhatsApp</a>` : '<small class="count">sem telefone</small>'}</div>`).join('') || '<div class="empty">Ninguém com essa frequência agora.</div>'}</div>
    ${l.length > 300 ? `<p class="count">Mostrando 300 de ${l.length}. A planilha e o PDF trazem todos.</p>` : ''}`;
}
async function psXls(){
  await carregarCB(); const l = listaPossiveis(); await carregaSheetJS(); const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(l.map(x => ({ Nome: x.c.nome, 'Número': numWa(x.c.telefone), 'Plano sugerido': x.plano, 'Visitas em 90 dias': x.n, 'Vem a cada (dias)': x.media, 'Última visita': fmtData(x.ult), 'Barbeiro': x.barb || '' })));
  ws['!cols'] = [{ wch: 34 }, { wch: 16 }, { wch: 14 }, { wch: 17 }, { wch: 17 }, { wch: 13 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Possíveis assinantes'); XLSX.writeFile(wb, `POSSIVEIS ASSINANTES${psBarb ? ' ' + nomePdf(psBarb + '.pdf').replace(/\.pdf$/, '') : ''}.xlsx`);
}
async function psPdf(){
  toast('Gerando o PDF…'); await carregarCB(); const l = listaPossiveis(), A = await pdfAssets(), { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 14; let y = 0, pg = 0;
  const rod = () => { doc.setFont('X', 'normal'); doc.setFontSize(8); doc.setTextColor(115, 115, 115); doc.text('VM BARBEARIA · CNPJ 46.867.713/0001-58 · uso interno', M, 290); doc.text(`página ${pg}`, W - M, 290, { align: 'right' }); };
  const cols = [['Cliente', M], ['Número', 78], ['Plano', 112], ['Visitas', 128], ['A cada', 145], ['Última', 160], ['Barbeiro', 178]];
  const head = () => { doc.setFillColor(10, 10, 10); doc.rect(M, y - 4.6, W - 2 * M, 7, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(255, 255, 255); for(const [t, x] of cols) doc.text(t, x + 2, y); y += 7; };
  const pagina = () => { if(pg) { rod(); doc.addPage(); } pg++; doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST'); y = 18; if(pg > 1) head(); };
  pagina(); doc.addImage(A.logoP, 'PNG', M, 10, 32, 32 * 258 / 533, 'logoVMp', 'FAST'); y = 34;
  doc.setFont('X', 'bold'); doc.setFontSize(20); doc.setTextColor(10, 10, 10); doc.text('Possíveis assinantes', M, y); y += 6;
  doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(115, 115, 115); doc.text(`${l.length} clientes que vêm a cada ${psInt} dias ou menos (${psMin}+ visitas em 90 dias)${psBarb ? ' · barbeiro: ' + psBarb : ''} · gerado em ${fmtData(hoje())}`, M, y); y += 9; head();
  l.forEach((x, i) => { if(y > 280) pagina(); if(i % 2){ doc.setFillColor(244, 244, 245); doc.rect(M, y - 4.4, W - 2 * M, 6.6, 'F'); }
    doc.setFont('X', 'normal'); doc.setFontSize(8.6); doc.setTextColor(30, 30, 30); doc.text(doc.splitTextToSize(x.c.nome || '', 62)[0], M + 2, y); doc.text(x.c.telefone ? fmtTel(x.c.telefone) : '–', 80, y);
    doc.setFont('X', 'bold'); doc.setTextColor(...(x.plano === 'Prime' ? [17, 167, 101] : [30, 30, 30])); doc.text(x.plano, 114, y); doc.setFont('X', 'normal'); doc.setTextColor(30, 30, 30);
    doc.text(String(x.n), 130, y); doc.text(fmtNum(x.media, 0) + ' dias', 147, y); doc.text(fmtData(x.ult).slice(0, 5), 162, y); doc.text(doc.splitTextToSize(x.barb || '–', 16)[0], 180, y); y += 6.6; });
  rod(); baixarBlob(doc.output('blob'), `possiveis assinantes${psBarb ? ' ' + psBarb : ''}.pdf`);
}
document.addEventListener('click', e => { const t = e.target.closest('#psXls,#psPdf'); if(!t) return; (t.id === 'psXls' ? psXls() : psPdf()).catch(x => toast('Erro: ' + x.message)); });
document.addEventListener('change', e => { const id = e.target.id; if(id === 'psInt') psInt = Math.max(3, Math.round(Number(e.target.value) || 25)); else if(id === 'psMin') psMin = Math.max(2, Math.round(Number(e.target.value) || 3)); else if(id === 'psBarbSel') psBarb = e.target.value; else return; render(); });
// número pronto para disparo no WhatsApp: só dígitos, com 55 na frente (pedido 08/12)
const numWa = t => { let d = String(t || '').replace(/\D/g, ''); if(!d) return ''; if(d.length === 10 || d.length === 11) d = '55' + d; return d; };
function viewDisparos(){
  const cab = `<div class="hd"><div><p class="eyebrow">Disparo pelo WhatsApp</p><h1><em>Mensagens</em></h1></div></div>${brush}`;
  if(!cbCarr) return cab + carregandoHTML('Juntando as listas');
  const c = DISP.find(x => x.k === dispCat) || DISP[0], tudo = DISP.map(x => [x, x.k === c.k ? null : dispLista(x.k)]);
  const lista = dispLista(c.k), env = lista.filter(p => dispEnviado(c, p.tel)).length, mostra = dispFalta ? lista.filter(p => !dispEnviado(c, p.tel)) : lista;
  const modelo = dispModelo(c), txtDe = p => { if(c.pesq) return pesqMsg(primeiro(p.nome), pesqLink(pesqTok[p.nid] || 'exemplo'), modelo); if(c.k === 'bvclub') return msgAssinante({ dados: { nome: p.nome, plano: p.planoOrig } }); const t = dispFill(modelo, p); return c.link ? comLink(t) : t; };
  const cats = `<div class="ds-cats">${tudo.map(([x, l]) => { const n = l ? l.length : lista.length; return `<button type="button" class="ds-cat" data-dcat="${x.k}" aria-pressed="${x.k === c.k}"><span class="ds-ic">${x.ic}</span><b>${esc(x.nome)}</b><small>${n} ${n === 1 ? 'pessoa' : 'pessoas'}</small></button>`; }).join('')}${pode('nps') && npsOk && npsCarr && pesqCarr ? `<button type="button" class="ds-cat" data-tab="nps" data-npsir="1"><span class="ds-ic">💬</span><b>Pesquisa NPS</b><small>${npsFila().l.length} para enviar</small></button>` : ''}</div>`;
  const Rg = dispRange(c.k), pk = dispPerDe(c.k), rotP = { niver: 'Aniversário', novos: 'Primeira visita', pesqnovos: 'Primeira visita', cadastro: 'Data do cadastro', bvclub: 'Fechou o plano', upgrade: 'Uso do plano', naousou: 'Não veio', inadimplentes: 'Vencimento', sumidos: 'Última visita' }[c.k];
  const per = `<div class="ds-per"><span>${esc(rotP)}:</span><div class="filt">${[['hoje', 'Hoje'], ['7d', c.k === 'niver' ? 'Próximos 7 dias' : 'Últimos 7 dias'], ...(c.k === 'niver' ? [] : [['30d', 'Últimos 30 dias']]), ['mes', 'Este mês'], ['mesant', 'Mês passado'], ['datas', 'Escolher datas'], ['tudo', 'Tudo']].map(([k, t]) => `<button data-dper="${k}" aria-pressed="${pk === k}">${t}</button>`).join('')}</div>${pk === 'datas' ? `<div class="two"><label>De<input type="date" id="dsDe" value="${esc(Rg.ini)}"></label><label>Até<input type="date" id="dsAte" value="${esc(Rg.fim)}"></label></div>` : ''}</div>`;
  const vars = (c.txt.match(/\{\w+\}/g) || []).join(' ');
  return cab + `<p class="lead">Escolha o grupo, confira o texto e toque em <b>Enviar</b> em cada pessoa: o WhatsApp abre com a mensagem pronta e o app marca como enviado.</p>${cats}
  <div class="chart ds-box"><h3>${c.ic} ${esc(c.nome)}</h3><p class="count" style="margin:0 0 8px">${esc(c.d)}</p>${per}
    <label>Texto da mensagem <small style="color:#737373">(o que está entre chaves, como ${esc(vars)}, o app troca sozinho${c.link && linkAg() ? '; o link de agendamento vai no fim' : ''})</small><textarea id="dsTxt" rows="${c.pesq ? 6 : 4}" maxlength="1000">${esc(modelo)}</textarea></label>${c.pesq ? '<small style="color:#737373">{link} é o link pessoal da pesquisa. Deixe ele no fim para a imagem aparecer no WhatsApp.</small>' : ''}
    <div class="ds-acts">${admin() ? '<button type="button" class="btn g" data-dsalva="1">Salvar este texto</button>' : ''}${modelo !== c.txt ? '<button type="button" class="btn g" data-dpadrao="1">Voltar ao texto padrão</button>' : ''}</div>
    ${c.pesq ? pesqPreviaMsg(pesqLink('exemplo'), modelo) : lista[0] ? `<p class="ds-prev"><b>Como chega para ${esc(primeiro(lista[0].nome))}:</b> ${esc(txtDe(lista[0]))}</p>` : ''}</div>
  <div class="flow"><div><strong>${lista.length}</strong><span>na lista</span></div><div><strong class="t-up">${env}</strong><span>já enviadas</span></div><div><strong class="${lista.length - env ? 't-mid' : 't-up'}">${lista.length - env}</strong><span>falta enviar</span></div></div>
  <div class="filt"><button data-dfalta="0" aria-pressed="${!dispFalta}">Todos (${lista.length})</button><button data-dfalta="1" aria-pressed="${dispFalta}">Falta enviar (${lista.length - env})</button></div>
  <div class="list">${mostra.slice(0, 300).map(p => { const e = dispEnviado(c, p.tel);
    return `<div class="cli"><div class="cli-main" style="cursor:default"><h3>${esc(p.nome)}</h3><div class="meta"><span>${esc(p.info || '')}</span>${p.tel ? `<span class="tel">${esc(fmtTel(p.tel))}</span>` : ''}</div></div>
    <div class="cli-acts">${e ? `<span class="chip s-ok">Enviada ${diasEntre(e.dia, hoje()) === 0 ? 'hoje' : esc(fmtData(e.dia).slice(0, 5))}</span>` : ''}${p.tel ? `<a class="btn wa" href="${esc(waTxt({ telefone: p.tel }, txtDe(p)))}" target="_blank" rel="noopener" data-dsenv="1"${c.pesq && p.nid ? ` data-pqenv="${esc(p.nid)}"` : ''} ${lg('Mensagens', c.nome, p.nome, p.tel)}>${e ? 'Enviar de novo' : 'Enviar'}</a>` : '<span class="chip s-off">sem telefone</span>'}</div></div>`; }).join('')
    || `<div class="empty">${dispFalta && lista.length ? 'Tudo enviado neste grupo. 👏' : 'Ninguém neste grupo agora.'}</div>`}</div>`;
}
document.addEventListener('input', e => { if(e.target.id === 'dsTxt') dispTxt[dispCat] = e.target.value; });
document.addEventListener('change', e => { if(e.target.id === 'ctCat'){ const f = /^funcion/i.test(e.target.value); $('#ctDescL').textContent = f ? 'Nome do funcionário' : 'Descrição'; $('#ctDesc').placeholder = f ? 'Ex.: Ana' : 'Ex.: Aluguel'; $('#ctFuncDica').hidden = !f; } if(e.target.id === 'dsTxt') render(); if(e.target.id === 'dsDe' || e.target.id === 'dsAte'){ dispDe = $('#dsDe').value; dispAte = $('#dsAte').value; render(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dcat],[data-dper],[data-dfalta],[data-dsalva],[data-dpadrao],[data-dsenv]'); if(!b) return;
  if(b.dataset.dcat){ dispCat = b.dataset.dcat; dispFalta = false; render(); return; }
  if(b.dataset.dper){ dispPerC[dispCat] = b.dataset.dper; if(b.dataset.dper === 'datas' && !dispDe){ dispDe = addDias(hoje(), -6); dispAte = hoje(); } render(); return; }
  if(b.dataset.dfalta){ dispFalta = b.dataset.dfalta === '1'; render(); return; }
  if(b.dataset.dsenv){ setTimeout(render, 900); return; }
  if(b.dataset.dpadrao){ const c = DISP.find(x => x.k === dispCat); dispTxt[dispCat] = c.txt; if(!admin()) return render(); }
  if(b.dataset.dsalva || b.dataset.dpadrao){ if(!admin()) return; let o = {}; try{ o = JSON.parse(cfg.msg_disparo || '{}'); }catch(x){}
    const c = DISP.find(x => x.k === dispCat), v = ($('#dsTxt') ? $('#dsTxt').value : c.txt).trim().slice(0, 1000); if(b.dataset.dpadrao || v === c.txt) delete o[dispCat]; else o[dispCat] = v;
    const val = JSON.stringify(o); sb.from('config').upsert({ chave: 'msg_disparo', valor: val }, { onConflict: 'chave' }).then(r => { if(r.error) return toast('Não salvou: ' + r.error.message); cfg.msg_disparo = val; delete dispTxt[dispCat]; toast(b.dataset.dpadrao ? 'Voltou ao texto padrão.' : 'Texto salvo para todos.'); render(); }); }
});
/* ================= E-MAILS AOS CLIENTES (pedido 29/12): escolher quem recebe, escrever, testar e enviar ================= */
// Quem recebe = base de clientes + assinantes + ex-assinantes + planilha da Cel Cash, uma vez por pessoa.
// O envio é no servidor (api/email.js). Limite por dia e quem saiu da lista são conferidos no banco.
let emCarr = false, emIndo = false, emOk = true, emR = null, emSai = [], emExt = [], emLigado = null, emAba = 'escrever', emGrupo = 'todos', emBusca = '', emSel = new Set(), emMenores = false, emEnv = null, emRepete = false;
let emC = { assunto: '', titulo: '', texto: '', botao: '', link: '' }, emMod = '', emMemo = null;
const EM_MODELOS = [
  { k: 'falta', n: 'Sentimos sua falta', assunto: '{nome}, faz tempo que você não aparece', titulo: 'Sentimos sua falta', texto: 'Olá, {nome}! Tudo bem?\n\nFaz um tempo que você não vem na VM. Que tal marcar um horário esta semana e deixar o visual em dia?\n\nEscolha o melhor dia e horário pelo link abaixo.', botao: 'Marcar meu horário' },
  { k: 'club', n: 'Conhecer o VM Club', assunto: 'Já conhece o VM Club?', titulo: 'Seu visual em dia o mês inteiro', texto: 'Olá, {nome}!\n\nO VM Club é a assinatura da VM BARBEARIA: você paga um valor fixo por mês e vem com frequência, sem se preocupar a cada corte.\n\nSem fidelidade: você cancela quando quiser, avisando antes da cobrança do mês.', botao: 'Ver os planos', link: 'https://barbeariavm.com.br/p' },
  { k: 'volta', n: 'Volte para o Club', assunto: '{nome}, seu lugar no VM Club continua aqui', titulo: 'Quer voltar para o Club?', texto: 'Olá, {nome}!\n\nVocê já fez parte do VM Club e a gente gostaria de ter você de volta. Dá para escolher o plano que combina com a sua rotina de agora e trocar quando quiser.', botao: 'Ver os planos', link: 'https://barbeariavm.com.br/p' },
  { k: 'niver', n: 'Aniversário', assunto: 'Feliz aniversário, {nome}!', titulo: 'Feliz aniversário!', texto: 'Olá, {nome}!\n\nA VM BARBEARIA te deseja um feliz aniversário. Que seu novo ano seja incrível.\n\nVem comemorar com o visual em dia, a casa é sua.', botao: 'Marcar meu horário' },
  { k: 'aviso', n: 'Aviso aos clientes', assunto: 'Um aviso da VM BARBEARIA', titulo: 'Aviso aos clientes', texto: 'Olá, {nome}!\n\nEscreva aqui o aviso, por exemplo o horário de funcionamento no feriado.', botao: '' }
];
const EM_DOM = { 'gmail.con': 'gmail.com', 'gmail.comm': 'gmail.com', 'gmail.comh': 'gmail.com', 'gmail.vom': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.com.br': 'gmail.com', 'gmal.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gamail.com': 'gmail.com', 'gmaio.com': 'gmail.com', 'gmial.com': 'gmail.com', 'hotmaill.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmail.ciom': 'hotmail.com', 'hotamil.com': 'hotmail.com', 'hormail.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'outlook.con': 'outlook.com', 'outlok.com': 'outlook.com', 'iclud.com': 'icloud.com', 'incloud.com': 'icloud.com', 'icloud.com.br': 'icloud.com', 'yahoo.com.vr': 'yahoo.com.br', 'iahool.com': 'yahoo.com', 'yaho.com': 'yahoo.com' };
function emProblema(e){ // '' = pode receber
  if(!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e) || /\.\.|^\.|\.@/.test(e)) return 'endereço incompleto';
  const [u, d] = e.split('@'); if(EM_DOM[d]) return `escrito errado, deve ser ${u}@${EM_DOM[d]}`;
  if(/^(sem|nao|n)[._-]?(tem|possui|tenho)?[._-]?e?-?mail\d*$|^naotem|^teste?\d*$|^(asdf|qwer|xxx)/.test(u)) return 'e-mail inventado no cadastro';
  return '';
}
const emIdade = n => { if(!n) return null; const h = hoje(); return +h.slice(0, 4) - +n.slice(0, 4) - (h.slice(5) < n.slice(5) ? 1 : 0); };
function emBase(){
  const chave = [clientes, assin, canc, novos, emExt, emSai, emMenores];
  if(emMemo && emMemo.chave.every((x, i) => x === chave[i])) return emMemo;
  const P = new Map(), porTel = new Map(), porNome = new Map(), ruins = [], sairam = new Set(emSai.map(x => x.email)), nN = s => normCab(s || '').replace(/\s+/g, ' '), t9 = t => { const d = soDig(t || '').slice(-8); return d.length === 8 ? d : ''; };
  const novo = (e, nome, tel, o) => { const p = { e, nome: String(nome || '').trim(), tel: tel || '', plano: '', ...o }; P.set(e, p); if(t9(tel) && !porTel.has(t9(tel))) porTel.set(t9(tel), p); const k = nN(nome); if(k) porNome.set(k, porNome.has(k) ? null : p); return p; };
  const mail = x => String(x.email || '').trim().toLowerCase();
  const cods = new Set(novos.filter(n => (n.primeiro_atendimento || '') >= addDias(hoje(), -30)).map(n => n.codigo));
  let semMail = 0, menores = 0;
  for(const c of clientes){ const e = mail(c); if(!e){ semMail++; continue; } if(P.has(e)) continue;
    const id = emIdade(c.nascimento); novo(e, c.nome, c.telefone, { uv: c.ultima_visita || '', nasc: c.nascimento || '', cad: c.cadastro || '', novo: cods.has(c.codigo), menor: id !== null && id >= 0 && id < 18 }); }
  // assinante e ex-assinante: acha a pessoa pelo e-mail, telefone ou nome (se o nome não se repete); só cria outra se não achar
  const acha1 = x => P.get(mail(x)) || (t9(x.telefone) && porTel.get(t9(x.telefone))) || porNome.get(nN(x.nome));
  for(const a of assin){ const p = acha1(a) || (mail(a) ? novo(mail(a), a.nome, a.telefone) : null); if(p){ p.club = true; p.plano = p.plano || familia(a.plano); } }
  for(const a of canc){ if(a.status === 'Voltou') continue; const p = acha1(a) || (mail(a) ? novo(mail(a), a.nome, a.telefone) : null); if(p && !p.club) p.ex = true; }
  for(const x of emExt) if(!P.has(x.email) && !porNome.get(nN(x.nome))) novo(x.email, x.nome, '', {});
  const l = [];
  for(const p of P.values()){ const pr = emProblema(p.e); if(pr){ ruins.push({ ...p, pr }); continue; } if(sairam.has(p.e)) continue; if(p.menor){ menores++; if(!emMenores) continue; } l.push(p); }
  l.sort((a, b) => a.nome.localeCompare(b.nome));
  return emMemo = { chave, l, ruins, semMail, menores, porE: new Map(l.map(p => [p.e, p])) };
}
const EM_G = [
  ['todos', 'Toda a base', () => true], ['fora', 'Não são do Club', p => !p.club], ['club', 'Assinantes', p => p.club], ['Start', 'Plano Start', p => p.plano === 'Start'], ['Prime', 'Plano Prime', p => p.plano === 'Prime'], ['Black', 'Plano Black', p => p.plano === 'Black'],
  ['ex', 'Ex-assinantes', p => p.ex], ['novos', 'Novos (30 dias)', p => p.novo || (p.cad && p.cad >= addDias(hoje(), -30))], ['v90', 'Vieram nos últimos 90 dias', p => p.uv && diasAte(p.uv) <= 90], ['a90', 'Sem vir de 3 meses a 1 ano', p => p.uv && diasAte(p.uv) > 90 && diasAte(p.uv) <= 365], ['a365', 'Sem vir há mais de 1 ano', p => p.uv && diasAte(p.uv) > 365],
  ['nunca', 'Sem visita registrada', p => !p.uv && !p.club], ['niver', 'Aniversário este mês', p => p.nasc && p.nasc.slice(5, 7) === hoje().slice(5, 7)], ['sel', 'Selecionados', p => emSel.has(p.e)]
];
const emRec = () => new Set((emR && emR.recentes) || []);
function emListaAtual(){ const g = EM_G.find(x => x[0] === emGrupo) || EM_G[0], q = normCab(emBusca); return emBase().l.filter(p => g[2](p) && (!q || normCab(p.nome).includes(q) || p.e.includes(q))); }
const emSelL = () => { const B = emBase(); return [...emSel].map(e => B.porE.get(e)).filter(Boolean); };
const emAvulso = n => `${n.toLocaleString('pt-BR')} ${n === 1 ? 'cliente' : 'clientes'}`;

async function emCarrega(){
  const r = await sb.rpc('email_resumo'); emOk = !r.error || !/email_|schema cache|does not exist/i.test(r.error.message); if(r.error){ if(emOk) toast('Erro nos e-mails: ' + r.error.message); emR = null; return; }
  emR = r.data; const [s, x] = await Promise.all([tudo('email_saidas'), tudo('email_extras')]); if(!s.error) emSai = s.data; if(!x.error) emExt = x.data;
  if(s.error){ emOk = false; toast('Não consegui ler quem saiu da lista. Recarregue antes de enviar.'); return; }
  try{ emLigado = (await emApi({ acao: 'status' })).ligado; }catch(e){ emLigado = false; }
}
async function emApi(b){
  if(window.VM_DEMO) return (await sb.rpc('email_demo_api', b)).data; // demonstração: não chama o servidor e não envia nada
  const s = (await sb.auth.getSession()).data.session, r = await fetch('/api/email', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: window.VM_CONFIG.key, Authorization: 'Bearer ' + (s ? s.access_token : '') }, body: JSON.stringify(b) });
  const j = await r.json().catch(() => ({})); if(!r.ok || !j.ok) throw new Error(j.erro || 'erro ' + r.status); return j;
}
function emItens(){
  const l = emListaAtual(), rec = emRec();
  return `<p class="count">${emAvulso(l.length)} nesta lista${l.length > 200 ? '. Mostrando os 200 primeiros, use a busca para achar os outros' : ''}.</p><div class="list em-list">${l.slice(0, 200).map(p => `<label class="em-p"><input type="checkbox" data-emp="${esc(p.e)}" ${emSel.has(p.e) ? 'checked' : ''}><span><b>${esc(p.nome || p.e)}</b><small>${esc(p.e)}</small></span><em>${rec.has(p.e) ? '<i class="em-rec">recebeu há menos de 7 dias</i>' : ''}${p.club ? esc(p.plano === 'Outros' ? 'VM Club' : p.plano) : p.ex ? 'ex-assinante' : p.uv ? 'veio ' + esc(fmtData(p.uv)) : ''}</em></label>`).join('') || '<div class="empty">Ninguém nesta lista.</div>'}</div>`;
}
const emBarra = () => { const n = emSelL().length; return `<span><b>${n.toLocaleString('pt-BR')}</b> ${n === 1 ? 'selecionado' : 'selecionados'}</span><span class="em-bb">${n ? '<button type="button" class="btn g" data-em="limpa">Desmarcar todos</button>' : ''}<button type="button" class="btn pr" data-em="revisar" ${n && emC.assunto.trim() && emC.texto.trim() && !emEnv ? '' : 'disabled'}>Revisar e enviar</button></span>`; };
const emExemplo = () => emSelL()[0] || { nome: 'Carlos', plano: 'Prime' };
const emPrevia = () => { const p = emExemplo(); return window.VM_EMAIL.montar(emC, { nome: p.nome, plano: p.plano, sair: 'https://barbeariavm.com.br/sair?t=teste' }); };
function emPoePrevia(){ const f = $('#emPrev'); if(!f) return; const m = emPrevia(); f.srcdoc = m.html; $('#emPrevA').textContent = m.assunto || '(sem assunto)'; }
function viewEmails(){
  const cab = `<div class="hd"><div><p class="eyebrow">Envio por e-mail</p><h1><em>E-mails</em></h1></div></div>${brush}`;
  if(!emCarr) return cab + carregandoHTML('Juntando os clientes');
  if(!emOk) return cab + `<div class="empty">Falta preparar o banco para os e-mails.<br>Rode o arquivo <b>schema-emails.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(!emR) return cab + '<div class="empty">Não consegui carregar os e-mails. Recarregue a página.</div>';
  const B = emBase(), abas = `<div class="filt">${[['escrever', 'Escrever'], ['historico', `Enviados (${emR.campanhas.length})`], ['fora', `Fora da lista (${B.ruins.length + emSai.length})`]].map(([k, t]) => `<button data-emaba="${k}" aria-pressed="${emAba === k}">${t}</button>`).join('')}</div>`;
  const aviso = emLigado ? '' : '<div class="aviso">O serviço de envio ainda não foi ligado. Você já pode escolher os clientes e escrever, mas o app ainda não envia.</div>';
  setTimeout(emPoePrevia, 0);
  return cab + abas + aviso + (emAba === 'historico' ? emHist() : emAba === 'fora' ? emFora() : emEscrever(B));
}
function emEscrever(B){
  return `<h2 class="s">1. Para quem</h2>
  <div class="ds-cats">${EM_G.map(([k, n, f]) => `<button type="button" class="ds-cat" data-emg="${k}" aria-pressed="${emGrupo === k}"><b>${n}</b><small>${emAvulso(B.l.filter(f).length)}</small></button>`).join('')}</div>
  <div class="chart ds-box"><div class="em-top"><input id="emBusca" type="search" placeholder="Buscar por nome ou e-mail" value="${esc(emBusca)}" aria-label="Buscar cliente"><button type="button" class="btn t" data-em="marca">Marcar todos desta lista</button><button type="button" class="btn g" data-em="desmarca">Desmarcar esta lista</button></div>
    ${emR.recentes.length ? `<label class="em-ck"><input type="checkbox" id="emRepete" ${emRepete ? 'checked' : ''}> Ao marcar todos, incluir quem já recebeu e-mail nos últimos 7 dias</label>` : ''}
    ${B.menores ? `<label class="em-ck"><input type="checkbox" id="emMenores" ${emMenores ? 'checked' : ''}> Incluir ${emAvulso(B.menores)} com menos de 18 anos no cadastro</label>` : ''}
    <div id="emLista">${emItens()}</div></div>
  <h2 class="s">2. O que escrever</h2>
  <div class="em-duas"><div class="chart ds-box"><label>Começar de um texto pronto<select id="emModelo"><option value="">Escolha…</option>${EM_MODELOS.map(m => `<option value="${m.k}" ${emMod === m.k ? 'selected' : ''}>${esc(m.n)}</option>`).join('')}</select></label>
    <label>Assunto<input data-emc="assunto" maxlength="120" value="${esc(emC.assunto)}" placeholder="O que aparece na caixa de entrada"></label>
    <label>Título dentro do e-mail<input data-emc="titulo" maxlength="120" value="${esc(emC.titulo)}"></label>
    <label>Texto<textarea data-emc="texto" rows="9" maxlength="5000">${esc(emC.texto)}</textarea></label><p class="count">O app troca {nome} pelo primeiro nome e {plano} pelo plano do cliente.</p>
    <div class="two"><label>Botão (opcional)<input data-emc="botao" maxlength="40" value="${esc(emC.botao)}" placeholder="Ex.: Marcar meu horário"></label><label>Link do botão<input data-emc="link" type="url" maxlength="400" value="${esc(emC.link)}" placeholder="https://"></label></div>
    <div class="ds-acts"><button type="button" class="btn g" data-em="teste">Enviar um teste para mim</button></div></div>
  <div class="chart em-prev"><h3>Como chega para o cliente</h3><p class="em-ass"><small>Assunto</small><b id="emPrevA"></b></p><iframe id="emPrev" title="Prévia do e-mail" sandbox=""></iframe></div></div>
  <div class="em-barra" id="emBarra">${emBarra()}</div>`;
}
function emHist(){
  const n = (c, k) => c.n[k] || 0;
  return `<div class="flow"><div><strong>${emR.usados}</strong><span>enviados hoje</span></div><div><strong>${Math.max(0, emR.limite - emR.usados)}</strong><span>ainda cabem hoje</span></div><div><strong>${emR.limite}</strong><span>limite por dia <button class="lnk" type="button" data-em="ajustes">mudar</button></span></div></div>
  <div class="list">${emR.campanhas.map(c => { const falta = n(c, 'pendente'), dia = new Date(c.criado_em);
    return `<div class="cli"><div class="cli-main" style="cursor:default"><h3>${esc(c.assunto)}</h3><div class="meta"><span>${dia.toLocaleDateString('pt-BR')} às ${dia.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>${c.por_nome ? `<span>por ${esc(c.por_nome)}</span>` : ''}<span><b>${n(c, 'enviado') + n(c, 'enviando')}</b> enviados</span>${falta ? `<span class="t-mid"><b>${falta}</b> na fila</span>` : ''}${n(c, 'conferir') ? `<span class="t-down"><b>${n(c, 'conferir')}</b> para conferir no serviço de envio</span>` : ''}${n(c, 'saiu') ? `<span>${n(c, 'saiu')} saíram da lista antes</span>` : ''}${n(c, 'cancelado') ? `<span>${n(c, 'cancelado')} cancelados</span>` : ''}</div></div>
    <div class="cli-acts"><button type="button" class="btn g" data-emver="${esc(c.id)}">Ver quem recebeu</button>${falta ? `<button type="button" class="btn g" data-emcanc="${esc(c.id)}">Cancelar a fila</button><button type="button" class="btn t" data-emcont="${esc(c.id)}" ${emEnv ? 'disabled' : ''}>Continuar envio</button>` : ''}</div></div>`; }).join('') || '<div class="empty">Nenhum e-mail enviado ainda.</div>'}</div>`;
}
function emFora(){
  const B = emBase();
  return `<div class="chart ds-box"><h3>Tirar alguém da lista</h3><p class="count">Quando o cliente pedir por WhatsApp ou no balcão. Quem sai pelo link do e-mail entra aqui sozinho.</p><div class="em-top"><input id="emTira" type="email" placeholder="e-mail do cliente" aria-label="E-mail do cliente"><button type="button" class="btn t" data-em="tira">Tirar da lista</button></div></div>
  <h2 class="s">Não querem receber (${emSai.length})</h2><div class="list">${emSai.map(x => `<div class="pessoa"><span><b>${esc(x.email)}</b> <small class="count">${x.origem === 'link' ? 'pediu pelo link do e-mail' : 'tirado pelo app'}</small></span>${x.origem === 'app' ? `<button type="button" class="btn g" data-emvolta="${esc(x.email)}">Voltar para a lista</button>` : ''}</div>`).join('') || '<div class="empty">Ninguém saiu da lista.</div>'}</div>
  <h2 class="s">E-mail com problema (${B.ruins.length})</h2><p class="count">Não recebem até o e-mail ser corrigido no cadastro do Cash Barber e a planilha de clientes ser importada de novo.${B.semMail ? ` Outros ${B.semMail} clientes não têm e-mail no cadastro.` : ''}</p>
  <div class="list">${B.ruins.slice(0, 200).map(p => `<div class="pessoa"><span><b>${esc(p.nome || 'Sem nome')}</b> <small class="count">${esc(p.e)}: ${esc(p.pr)}</small></span></div>`).join('') || '<div class="empty">Nenhum e-mail com problema.</div>'}</div>
  <div class="chart ds-box" style="margin-top:16px"><h3>Juntar a planilha "todos os clientes" da Cel Cash</h3><p class="count">Entra só quem ainda não está na base. ${emExt.length ? `${emAvulso(emExt.length)} já juntados.` : ''} O CPF não é guardado.</p><div class="ds-acts"><label class="btn g" style="margin:0">Escolher a planilha<input type="file" id="emArq" accept=".csv,.xlsx,.xls" hidden></label></div></div>`;
}
async function emJunta(arq){
  await carregaSheetJS(); const wb = await abrePlanilha(arq), L = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false }), cabs = Object.keys(L[0] || {});
  const cE = acha(cabs, h => h.includes('mail')), cN = acha(cabs, h => h.includes('nome') || h.includes('cliente')), cT = acha(cabs, h => h.includes('telefone') || h.includes('celular')); if(!cE || !cN) throw new Error('não achei as colunas de nome e e-mail nessa planilha');
  const k = s => normCab(s || '').replace(/\s+/g, ' '), t8 = t => { const d = soDig(t || '').slice(-8); return d.length === 8 ? d : ''; }, todos = [...clientes, ...assin, ...canc];
  const ES = new Set([...todos.map(c => String(c.email || '').trim().toLowerCase()), ...emExt.map(x => x.email)]), NS = new Set(todos.map(c => k(c.nome))), TS = new Set(todos.map(c => t8(c.telefone)).filter(Boolean)), reg = [];
  for(const l of L){ const email = String(l[cE]).trim().toLowerCase(), nome = String(l[cN]).trim().slice(0, 120); if(!email || ES.has(email) || NS.has(k(nome)) || (cT && TS.has(t8(l[cT]))) || emProblema(email)) continue; ES.add(email); reg.push({ email, nome }); }
  if(reg.length){ const r = await sb.from('email_extras').insert(reg); if(r.error) throw r.error; }
  await emCarrega(); render(); toast(reg.length ? `${emAvulso(reg.length)} a mais na base.` : 'Todos dessa planilha já estão na base.');
}
function emRevisar(){
  const L = emSelL(), n = L.length, cabe = Math.max(0, emR.limite - emR.usados), m = emPrevia(); if(!n) return;
  if(emC.botao.trim() && !window.VM_EMAIL.linkOk(emC.link.trim())) return toast('O link do botão precisa começar com https://');
  if(/escreva aqui/i.test(emC.texto)) return toast('Troque o texto de exemplo antes de enviar.');
  const rec = emRec(), rep = L.filter(p => rec.has(p.e)).length, dias = cabe >= n ? 1 : 1 + Math.ceil((n - cabe) / Math.max(1, emR.limite));
  cliAtual = null; atual = null;
  $('#frm').innerHTML = `<h2>Enviar para ${emAvulso(n)}?</h2><p style="margin:0"><small class="count">Assunto</small><br><b>${esc(m.assunto)}</b></p>
  <p style="margin:0">${L.slice(0, 5).map(p => esc(p.nome || p.e)).join(', ')}${n > 5 ? ` e mais ${(n - 5).toLocaleString('pt-BR')}` : ''}.</p>
  ${n > cabe ? `<div class="aviso">Hoje cabem ${cabe}. Os outros ${(n - cabe).toLocaleString('pt-BR')} ficam na fila: abra "Enviados" nos próximos dias e toque em "Continuar envio". No limite atual de ${emR.limite} por dia, leva ${dias} dias.</div>` : ''}${rep ? `<div class="aviso">${emAvulso(rep)} já ${rep === 1 ? 'recebeu' : 'receberam'} e-mail nos últimos 7 dias.</div>` : ''}${emLigado ? '' : '<div class="aviso">O serviço de envio ainda não foi ligado. Ainda não dá para enviar.</div>'}
  <label class="em-ck"><input type="checkbox" id="emLi"> Conferi o texto e a lista. Depois de enviado não dá para desfazer.</label>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Voltar</button><button type="button" class="btn t" id="emVai" disabled>Enviar agora</button></div></div>`;
  $('#dlg').showModal();
}
async function emDispara(btn){
  if(emEnv) return; btn.disabled = true; btn.textContent = 'Preparando…'; emEnv = 'novo';
  try{
    const r0 = await tudo('email_saidas'); if(r0.error) throw r0.error; emSai = r0.data; // confere de novo quem saiu
    const L = emSelL(); if(!L.length) throw new Error('ninguém selecionado');
    const c = await sb.from('email_campanhas').insert({ assunto: emC.assunto.trim(), titulo: emC.titulo.trim(), texto: emC.texto.trim(), botao: emC.botao.trim(), link: emC.botao.trim() ? emC.link.trim() : '', por: eu.id, por_nome: eu.nome || '' }).select().single(); if(c.error) throw c.error;
    for(let i = 0; i < L.length; i += 500){ const r = await sb.from('email_envios').insert(L.slice(i, i + 500).map(p => ({ campanha: c.data.id, email: p.e, nome: p.nome.slice(0, 120), plano: p.plano === 'Outros' || p.plano === 'Planos antigos' ? '' : p.plano || '' }))); if(r.error){ await sb.rpc('email_cancelar', { c: c.data.id }); throw r.error; } }
    emSel = new Set(); emC = { assunto: '', titulo: '', texto: '', botao: '', link: '' }; emMod = ''; emEnv = null; $('#dlg').close(); emAba = 'historico'; await emContinua(c.data.id);
  }catch(x){ emEnv = null; toast('Não enviou: ' + x.message); btn.disabled = false; btn.textContent = 'Enviar agora'; }
}
async function emContinua(id){
  if(emEnv) return; emEnv = id; let tot = 0, msg = ''; render();
  try{ while(true){ const r = await emApi({ acao: 'enviar', campanha: id }); tot += r.enviados; if(r.enviados) toast(`${tot} enviados…`); if(!r.enviados || !r.faltam){ msg = r.faltam ? `${tot} enviados. ${r.faltam} ficaram na fila para amanhã, por causa do limite do dia.` : `Pronto: ${tot} enviados.`; break; } } }
  catch(x){ msg = x.message; }
  emEnv = null; await emCarrega(); if(tab === 'emails') render(); toast(msg);
}
async function emVerQuem(id){
  const st = { enviado: 'enviado', enviando: 'enviando', pendente: 'na fila', conferir: 'conferir', saiu: 'saiu da lista', cancelado: 'cancelado' }, l = []; 
  for(let i = 0; ; i += 1000){ const r = await sb.from('email_envios').select('nome,email,status,enviado_em').eq('campanha', id).order('nome').range(i, i + 999); if(r.error) return toast('Erro: ' + r.error.message); l.push(...r.data); if(r.data.length < 1000) break; }
  const c = emR.campanhas.find(x => x.id === id) || {}; cliAtual = null; atual = null;
  $('#frm').innerHTML = `<h2>${esc(c.assunto || 'E-mail')}</h2><p style="margin:0;white-space:pre-line">${esc(c.texto || '')}</p><div class="list em-list">${l.slice(0, 500).map(p => `<div class="em-p"><span><b>${esc(p.nome || p.email)}</b><small>${esc(p.email)}</small></span><em>${st[p.status] || esc(p.status)}${p.enviado_em ? ' ' + new Date(p.enviado_em).toLocaleDateString('pt-BR') : ''}</em></div>`).join('')}</div>${l.length > 500 ? `<p class="count">Mostrando 500 de ${l.length}.</p>` : ''}<div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Fechar</button></div></div>`;
  $('#dlg').showModal();
}
function emAjustes(){
  cliAtual = null; atual = null;
  $('#frm').innerHTML = `<h2>Ajustes do envio</h2><label>Limite de e-mails por dia<input id="emLim" type="number" min="1" max="5000" value="${emR.limite}"></label><p class="count">No plano grátis do serviço de envio, deixe 90. Só aumente depois de contratar o plano pago, e suba aos poucos.</p>
  <label>E-mail que recebe as respostas dos clientes<input id="emResp" type="email" maxlength="120" value="${esc(cfg.email_resposta || '')}"></label><div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="emAjOk">Salvar</button></div></div>`;
  $('#dlg').showModal();
}
document.addEventListener('input', e => {
  if(e.target.id === 'emBusca'){ emBusca = e.target.value; $('#emLista').innerHTML = emItens(); return; }
  const k = e.target.dataset && e.target.dataset.emc; if(k){ emC[k] = e.target.value; $('#emBarra').innerHTML = emBarra(); clearTimeout(emPoePrevia.t); emPoePrevia.t = setTimeout(emPoePrevia, 250); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if(t.dataset && t.dataset.emp){ if(t.checked) emSel.add(t.dataset.emp); else emSel.delete(t.dataset.emp); $('#emBarra').innerHTML = emBarra(); const s = $('[data-emg=sel] small'); if(s) s.textContent = emAvulso(emSelL().length); emPoePrevia(); }
  else if(t.id === 'emRepete') emRepete = t.checked;
  else if(t.id === 'emMenores'){ emMenores = t.checked; render(); }
  else if(t.id === 'emLi') $('#emVai').disabled = !t.checked || !emLigado;
  else if(t.id === 'emModelo'){ const m = EM_MODELOS.find(x => x.k === t.value); if(m){ emMod = m.k; emC = { assunto: m.assunto, titulo: m.titulo, texto: m.texto, botao: m.botao, link: m.botao ? m.link || linkAg() || 'https://barbeariavm.com.br/links' : '' }; render(); } }
  else if(t.id === 'emArq' && t.files[0]) emJunta(t.files[0]).catch(x => toast('Não deu certo: ' + x.message));
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-em],[data-emg],[data-emaba],[data-emver],[data-emcanc],[data-emcont],[data-emvolta],#emVai,#emAjOk'); if(!b || !admin()) return; const d = b.dataset;
  if(b.id === 'emVai') return emDispara(b);
  if(b.id === 'emAjOk'){ const lim = Math.round(Number($('#emLim').value)), resp = $('#emResp').value.trim(); if(!(lim >= 1 && lim <= 5000)) return toast('O limite vai de 1 a 5.000.'); if(resp && emProblema(resp.toLowerCase())) return toast('Confira o e-mail das respostas.');
    const r = await sb.from('config').upsert([{ chave: 'email_limite_dia', valor: String(lim) }, { chave: 'email_resposta', valor: resp }], { onConflict: 'chave' }); if(r.error) return toast('Não salvou: ' + r.error.message); cfg.email_limite_dia = String(lim); cfg.email_resposta = resp; $('#dlg').close(); await emCarrega(); render(); return toast('Ajustes salvos.'); }
  if(d.emaba){ emAba = d.emaba; return render(); }
  if(d.emg){ emGrupo = d.emg; emBusca = ''; return render(); }
  if(d.emver) return emVerQuem(d.emver);
  if(d.emcont) return emContinua(d.emcont);
  if(d.emcanc){ const r = await sb.rpc('email_cancelar', { c: d.emcanc }); if(r.error) return toast('Não consegui: ' + r.error.message); await emCarrega(); render(); return toast('Fila cancelada. Quem já recebeu continua no histórico.'); }
  if(d.emvolta){ const r = await sb.from('email_saidas').delete().eq('email', d.emvolta); if(r.error) return toast('Não consegui: ' + r.error.message); await emCarrega(); return render(); }
  if(d.em === 'marca' || d.em === 'desmarca'){ const rec = emRec(); let pulou = 0; for(const p of emListaAtual()){ if(d.em === 'desmarca') emSel.delete(p.e); else if(rec.has(p.e) && !emRepete) pulou++; else emSel.add(p.e); } render(); if(pulou) toast(`${emAvulso(pulou)} ficaram de fora: receberam há menos de 7 dias.`); return; }
  if(d.em === 'limpa'){ emSel = new Set(); return render(); }
  if(d.em === 'revisar') return emRevisar();
  if(d.em === 'ajustes') return emAjustes();
  if(d.em === 'tira'){ const v = $('#emTira').value.trim().toLowerCase(); if(!/^\S+@\S+\.\S+$/.test(v)) return toast('Digite o e-mail do cliente.'); if(emSai.some(x => x.email === v)) return toast('Esse e-mail já está fora da lista.'); const r = await sb.from('email_saidas').insert({ email: v, origem: 'app' }); if(r.error) return toast('Não consegui: ' + r.error.message); emSel.delete(v); await emCarrega(); render(); return toast('Tirado da lista.'); }
  if(d.em === 'teste'){ if(!emC.assunto.trim() || !emC.texto.trim()) return toast('Escreva o assunto e o texto antes.'); if(!emLigado) return toast('O serviço de envio ainda não foi ligado.'); b.disabled = true; try{ const r = await emApi({ acao: 'teste', campanha: emC, nome: eu.nome }); toast(window.VM_DEMO ? 'Demonstração: nenhum e-mail foi enviado.' : 'Teste enviado para ' + r.para); }catch(x){ toast('Não enviou: ' + x.message); } b.disabled = false; }
});
/* ================= IMPORTAÇÃO MANUAL DO BOLD PERFORMANCE (11/12: robô desligado; mesmas contas do robô) ================= */
// O que baixar no Cash Barber (checklist com link e situação)
const CB_URL = 'https://painel.cashbarber.com.br';
const BAIXAR = [ // 12/12 (pedido dele): 12 por semana (o Ranking vale 1 vez por mês); o resto o app calcula
  { g: 'semana', k: 'contratos', n: 'Contratos VM Club', u: '/contratos-ativos', c: 'Filtrar > CSV' },
  { g: 'semana', k: 'clientes', n: 'Clientes', u: '/cliente', c: 'Lista de clientes > Exportar todos' },
  { g: 'semana', k: 'rel20', n: 'Faturamento (Rel. 20)', u: '/relatorio/relatorio20', c: 'Financeiro > Faturamento · Mês atual > Exportar CSV' },
  { g: 'semana', k: 'rel03', n: 'Agendamentos (Rel. 03)', u: '/relatorio/relatorio03', c: 'Últimos 30 dias > Exportar CSV. Depois de novo: de hoje até daqui 60 dias' },
  { g: 'semana', k: 'rel02', n: 'Serviços por profissional (Rel. 02)', u: '/relatorio/relatorio02', c: 'Mês atual > Exportar CSV' },
  { g: 'semana', k: 'rel13', n: 'Comissão de produtos (Rel. 13)', u: '/relatorio/relatorio13', c: 'Não tem exportar: clique em Mês atual, selecione a tabela de Resultados inteira, copie (Cmd+C) e cole em "Textos colados" no quadro de cima' },
  { g: 'semana', k: 'rel24', n: 'Ticket médio (Rel. 24)', u: '/relatorio/relatorio24', c: 'Mês atual > Exportar CSV' },
  { g: 'semana', k: 'rel30', n: 'Vendas por origem (Rel. 30)', u: '/relatorio/relatorio30', c: 'Mês atual > Exportar CSV' },
  { g: 'semana', k: 'rel06', n: 'Avaliações (Rel. 06)', u: '/relatorio/relatorio06', c: 'Mês atual > Exportar CSV' },
  { g: 'semana', k: 'pump', n: 'Taxa de retorno (PUMP Rel. 02)', u: '', c: 'No painel: menu PUMP > Taxa de retorno. Avaliação: dia 1 ao último dia do mês PASSADO. Data final de retorno: HOJE. Filtrar > Exportar CSV (o normal, não o detalhado)' },
  { g: 'semana', k: 'ranking', mes: true, n: 'Ranking de comissões', u: '/comissoes?aba=ranking', c: 'Só existe depois de gerar o fechamento do mês (vale 1 vez por mês): sub-aba Total, "Ocultar nomes" desligado. Copie o texto e cole em "Textos colados"' },
  { g: 'semana', k: 'cancmotivo', n: 'Cancelados com motivo (Rel. 21)', u: '/relatorio/relatorio21', c: 'Mês atual > Exportar CSV' },
  { g: 'opc', k: 'recompras', n: 'Recompras', u: '/cliente-recompra', c: 'Exportar CSV' },
  { g: 'opc', k: 'precancel', n: 'Pré-cancelados do Club', u: '/pre-cancelado', c: 'Exportar CSV (sai só 10 por página)' },
  { g: 'opc', k: 'captacao', n: 'Captação · como conheceu (Rel. 11)', u: '/relatorio/relatorio11', c: 'Mês atual > Exportar CSV' }
];
const CB_TIPO_DE = { rel03: 'agendamentos', rel30: 'vendasorigem', precancel: 'precancel', ausentes: 'ausentes', cancmotivo: 'cancmotivo', vendas: 'vendas', aniversariantes: 'aniversariantes', frequencia: 'frequencia', sempref: 'sempref', captacao: 'captacao', recompras: 'recompras' };
const impUlt = () => { try{ return JSON.parse((cfg && cfg.imp_ultimos) || '{}') || {}; }catch(x){ return {}; } };
async function marcaImp(ks, lm, mes){ // lm: data do arquivo (lastModified) de cada relatório, para recusar planilha antiga ou repetida depois
  if(!ks || !ks.length) return; const o = impUlt(), t = new Date().toISOString(); for(const k of ks){ o[k] = t; if(lm && lm[k]){ o[k + '@f'] = lm[k]; if(mes) o[k + '@m'] = mes; else delete o[k + '@m']; } }
  const v = JSON.stringify(o); cfg.imp_ultimos = v; try{ await sb.from('config').upsert({ chave: 'imp_ultimos', valor: v }, { onConflict: 'chave' }); }catch(x){}
}
function ultImp(k){
  let t = impUlt()[k] || '';
  const ct = CB_TIPO_DE[k]; if(ct && cbCarr) for(const x of cb) if(x.tipo === ct && x.importado_em > t) t = x.importado_em;
  if(k === 'contratos' && assin[0] && assin[0].importado_em > t) t = assin[0].importado_em;
  if(k === 'ranking'){ const o = comOficial(); for(const m in o) if(o[m] && o[m].em > t) t = o[m].em; }
  return t;
}
const emDia = it => { const t = ultImp(it.k); return t && (Date.now() - new Date(t)) / 864e5 <= (it.mes ? 35 : 7); };
function blocoBaixar(){
  const G = g => BAIXAR.filter(x => x.g === g), fs = G('semana').filter(it => !emDia(it));
  const linha = (it, i) => { const t = ultImp(it.k), d = t ? Math.floor((Date.now() - new Date(t)) / 864e5) : null, ok = emDia(it);
    const st = it.g === 'opc' ? (t ? `<span class="chip s-off">último ${esc(fmtData(t.slice(0, 10)).slice(0, 5))}</span>` : '') : d === null ? '<span class="chip s-off">falta</span>' : ok ? `<span class="chip s-ok">em dia · ${d === 0 ? 'hoje' : esc(fmtData(t.slice(0, 10)).slice(0, 5))}</span>` : `<span class="chip s-and">atrasado · ${esc(fmtData(t.slice(0, 10)).slice(0, 5))}</span>`;
    return `<div class="bx-i${ok && it.g !== 'opc' ? ' bx-ok' : ''}"><div><b>${it.g === 'opc' ? '' : `<span class="bx-n">${i + 1}</span>`}${esc(it.n)}</b><small>${esc(it.c)}</small></div><div class="bx-a">${st}<a class="btn g" href="${esc(CB_URL + (it.u || '/'))}" target="_blank" rel="noopener">${it.u ? 'Abrir no Cash Barber' : 'Abrir o painel'}</a></div></div>`; };
  const cont = (f, n) => `<span class="bx-cont ${f.length ? '' : 'ok'}">${f.length ? `faltam <b>${f.length}</b> de ${n}` : `em dia (${n} de ${n})`}</span>`;
  return `<div class="chart bx"><div class="bx-top"><h3>Kit de planilhas do Cash Barber</h3><div class="bx-dir">${cont(fs, G('semana').length)}<button type="button" class="btn pr" data-robo="1">Importar todas (robô)</button></div></div>
  <p class="count" style="margin:0 0 8px">Na ordem: toque em <b>Abrir no Cash Barber</b>, escolha o período e clique em <b>Exportar CSV</b>. Depois solte tudo no quadro de cima (ou use <b>Importar da pasta Cash Barber</b>). Aniversariantes, ausentes, frequência, novos clientes e vendas novas do Club o app calcula sozinho.</p>
  <details class="bx-g"${fs.length ? ' open' : ''}><summary><b>Toda semana</b><span>${G('semana').length} relatórios</span></summary>${G('semana').map(linha).join('')}</details>
  <details class="bx-g"><summary><b>Opcional</b><span>só quando quiser</span></summary>${G('opc').map(linha).join('')}</details></div>`;
}
// ---- leitura e reconhecimento dos arquivos ----
let bm = { mes: '', modo: 'mes', dia: '', arqs: {}, rank: '', r13: '', prev: null, erro: '', salvando: false };
const BM_NOME = { rel20: 'Faturamento (Rel. 20)', rel02: 'Serviços (Rel. 02)', rel13: 'Comissão de produtos (Rel. 13)', rel24: 'Ticket médio (Rel. 24)', pote: 'Pote das assinaturas', rel03: 'Agendamentos (Rel. 03)', rel06: 'Avaliações (Rel. 06)', rel30: 'Vendas por origem (Rel. 30)', rel17: 'Novos clientes (Rel. 17)', clientes: 'Clientes', pump: 'Taxa de retorno (PUMP)', hist: 'Histórico de agenda do robô' };
function tipoBM(cabs){
  const t = h => cabs.includes(h), tem = f => cabs.some(f);
  if(tem(h => h.includes('taxa de retorno'))) return 'pump';
  if(tem(h => h.includes('ticket medio assinatura'))) return 'rel24';
  if(tem(h => h.includes('base do pote'))) return 'pote';
  if(t('status do cliente') && t('origem agendamento')) return 'rel03';
  if(tem(h => h.startsWith('quem indicou'))) return 'rel30';
  if(tem(h => h.includes('comanda')) && t('tipo') && tem(h => h.includes('valor'))) return 'rel20';
  if(tem(h => h === 'servico' || h === 'servicos') && tem(h => h.includes('quantidade')) && tem(h => h.includes('comiss'))) return 'rel02';
  if(tem(h => h.includes('categoria')) && tem(h => h.includes('comiss'))) return 'rel13';
  if(tem(h => h.includes('avalia')) && tem(h => h.includes('profissional'))) return 'rel06';
  if((t('id') || t('codigo')) && t('nome')) return 'clientes';
  if(t('nome') && tem(h => h.includes('telefone')) && t('data')) return 'rel17';
  return null;
}
const ehContratos = cabs => cabs.some(h => h.includes('plano')) && cabs.some(h => h.includes('venc') || h.includes('cobranca')) && !cabs.some(h => h.startsWith('quem indicou'));
let bmFila = [];
function bmProxFila(){ const x = bmFila.shift(); if(!x) return; setTimeout(() => (x.t === 'contratos' ? lerContratos(x.f) : lerPlanilha(x.f)).catch(e => { toast(e.message || 'Não consegui ler ' + x.f.name); bmProxFila(); }), 500); }
async function bmArquivos(files){
  await carregaSheetJS(); const nao = [];
  for(const f of files){
    try{
      if(/\.json$/i.test(f.name)){ const j = JSON.parse(await f.text()); const l = Array.isArray(j) ? j : j.visitas || (j.meses ? Object.values(j.meses).flatMap(m => m.linhas || []).filter(v => v && v.d && v.c) : []); if(!l.length || !('d' in l[0])) throw 0; bm.arqs.hist = { nome: f.name, linhas: l }; continue; }
      const wb = await abrePlanilha(f), linhas = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false });
      if(!linhas.length){ nao.push(f.name); continue; }
      const cabs = Object.keys(linhas[0]).map(normCab); let tp = tipoBM(cabs);
      if(!tp){ const tc = tipoCB(cabs); if(tc && tc !== 'agendamentos' && tc !== 'vendasorigem') tp = 'cb:' + tc; else if(ehContratos(cabs)) tp = 'contratos'; }
      if(!tp){ nao.push(f.name); continue; }
      if(bm.arqs[tp] && tp === 'rel03'){ bm.arqs[tp].linhas = bm.arqs[tp].linhas.concat(linhas); bm.arqs[tp].nome += ' + ' + f.name; bm.arqs[tp].lm = Math.max(bm.arqs[tp].lm || 0, f.lastModified || 0); }
      else bm.arqs[tp] = { nome: f.name, linhas, f, lm: f.lastModified || 0 };
    }catch(x){ nao.push(f.name); }
  }
  if(!bm.mesManual){ // mês do Bold pelas datas do Faturamento (ou da agenda até hoje)
    const cont = {}, h = hoje(), A = bm.arqs;
    if(A.rel20){ const c = bmCol(A.rel20.linhas[0], x => x.includes('data')); for(const l of A.rel20.linhas){ const d = dataHoraBR(l[c]).slice(0, 7); if(d) cont[d] = (cont[d] || 0) + 1; } }
    else if(A.rel03) for(const l of A.rel03.linhas){ const d = dataLivre(l[bmCol(l, x => x === 'data e hora')]).dia; if(d && d <= h) cont[d.slice(0, 7)] = (cont[d.slice(0, 7)] || 0) + 1; }
    const m = Object.entries(cont).sort((a, b) => b[1] - a[1])[0]; if(m) bm.mes = m[0];
  }
  // planilha antiga ou repetida: se já gravei uma baixada depois (do mesmo mês, nos relatórios do mês), não uso esta
  const u = impUlt(), velhas = [];
  for(const k of Object.keys(bm.arqs)){ const a = bm.arqs[k], mk = bmMarcaK(k), sf = u[mk + '@f']; if(!sf || !a.lm) continue;
    if(PERF_K.includes(k) && u[mk + '@m'] && u[mk + '@m'] !== bm.mes) continue;
    if(a.lm === sf && PERF_K.includes(k)) continue; // a mesma planilha de novo só refaz a conta do Bold Performance
    if(a.lm <= sf){ velhas.push({ n: a.nome, k, rep: a.lm === sf }); delete bm.arqs[k]; } }
  // período errado: confere as datas dos relatórios que têm data
  const per = [], A2 = bm.arqs, hj = hoje();
  if(A2.rel20){ const c = bmCol(A2.rel20.linhas[0], x => x.includes('data')), ms = new Set(); for(const l of A2.rel20.linhas){ const d = dataHoraBR(l[c]).slice(0, 7); if(d) ms.add(d); }
    if(ms.size > 1) per.push({ n: A2.rel20.nome, k: 'rel20', msg: `tem datas de ${ms.size} meses. Baixe de novo com o período "Mês atual"` });
    else if(ms.size === 1 && !ms.has(anoMes()) && !bm.mesManual) per.push({ n: A2.rel20.nome, k: 'rel20', msg: `é de ${nomeMes([...ms][0], true)}, não do mês atual. Gravei como ${nomeMes([...ms][0], true)}`, info: true }); }
  if(A2.rel03){ let fut = 0, pas = 0; for(const l of A2.rel03.linhas){ const d = dataLivre(l[bmCol(l, x => x === 'data e hora')]).dia; if(!d) continue; if(d > hj) fut++; else pas++; }
    if(!fut) per.push({ n: A2.rel03.nome, k: 'rel03', msg: 'faltou a 2ª parte da agenda: de hoje até daqui 60 dias', info: true });
    if(!pas) per.push({ n: A2.rel03.nome, k: 'rel03', msg: 'faltou a 1ª parte da agenda: os últimos 30 dias', info: true }); }
  for(const x of per) if(!x.info) delete bm.arqs[x.k];
  bm.prev = null; bm.res = ''; bm.resumo = null; bm.nao = nao; bm.velhas = velhas; bm.per = per; bm.erro = ''; render();
  // igual o robô: grava sozinho e mostra o resumo no fim
  if(Object.keys(bm.arqs).length) await bmGravar({ disabled: false, textContent: '' });
  else if(Object.keys(bm.arqs).length || velhas.length || nao.length || per.length) bmResumo([], []);
}
function bmResumo(ok, extra){ // quadro final: entrou, com problema, falta
  const prob = [...(bm.velhas || []).map(v => ({ n: bmNomeK(v.k), msg: v.rep ? 'essa mesma planilha já tinha sido gravada (nada mudou)' : 'é mais antiga que a última gravada (não usei)' })),
    ...(bm.per || []).map(x => ({ n: bmNomeK(x.k), msg: x.msg + (x.info ? '' : ' (não usei este arquivo; baixe de novo e importe)') })),
    ...(bm.nao || []).map(n => ({ n, msg: 'não reconheci este arquivo. É do Kit?' })), ...extra.map(m => ({ n: '', msg: m }))];
  const A = bm.jaArq || bm.arqs || {}, falta = BAIXAR.filter(it => it.g !== 'opc' && !emDia(it) && !(it.k === 'contratos' && A.contratos) && !(it.k === 'clientes' && A.clientes)).map(x => x.n); bm.jaArq = null;
  bm.resumo = { ok, prob, falta }; render(); const b = $('#bmResumo'); if(b) b.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
const bmNomeK = k => k.startsWith('cb:') ? (CB[k.slice(3)] || {}).nome || k : k === 'contratos' ? 'Contratos VM Club' : BM_NOME[k] || k;
const bmMarcaK = k => k.startsWith('cb:') ? (Object.keys(CB_TIPO_DE).find(x => CB_TIPO_DE[x] === k.slice(3)) || k.slice(3)) : k;
const bmIDB = () => new Promise((ok, er) => { const r = indexedDB.open('vm-imp', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => ok(r.result); r.onerror = () => er(r.error); });
async function bmPastaSalva(){ try{ const db = await bmIDB(); return await new Promise(ok => { const t = db.transaction('h').objectStore('h').get('dl'); t.onsuccess = () => ok(t.result || null); t.onerror = () => ok(null); }); }catch(x){ return null; } }
function bmAjudaPasta(){ // o Chrome não deixa abrir a própria Downloads (tem arquivos do sistema): usar uma subpasta
  $('#frm').innerHTML = `<h2>Pasta do <span style="color:var(--teal)">Cash Barber</span></h2>
  <p style="margin:0">O Chrome não deixa o app abrir a pasta Downloads inteira. Por isso a gente usa uma pasta só para as planilhas. É só fazer 1 vez:</p>
  <ol class="bm-passos"><li>Toque em <b>Escolher a pasta</b> aqui embaixo. Na janela que abrir, entre em <b>Downloads</b>, clique em <b>Nova pasta</b> e dê o nome <b>Cash Barber</b>.</li>
  <li>Selecione a pasta <b>Cash Barber</b> e clique em <b>Selecionar</b> (ou <b>Abrir</b>). Se o Chrome perguntar, clique em <b>Ver arquivos</b> / <b>Permitir</b>.</li>
  <li>No Chrome, vá em <b>⋮ > Configurações > Downloads</b> e, em <b>Local</b>, clique em <b>Alterar</b> e escolha essa pasta <b>Cash Barber</b>. Assim tudo que você exportar do Cash Barber já cai lá.</li></ol>
  <p style="margin:0;color:var(--mut);font-size:13px">Depois disso, é só 1 toque em <b>Importar da pasta Cash Barber</b>: o app pega o que você baixou nos últimos 3 dias.</p>
  <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Agora não</button><button type="button" class="btn t" id="bmPastaEsc">Escolher a pasta</button></div></div>`;
  if(!$('#dlg').open) $('#dlg').showModal();
}
async function bmDownloads(escolher){
  if(!window.showDirectoryPicker){ $('#bmEscolher').click(); toast('Neste navegador, escolha os arquivos da pasta onde você baixou (pode marcar vários).'); return; }
  let h = await bmPastaSalva();
  if(!h && !escolher) return bmAjudaPasta();
  try{
    if(escolher){ h = await window.showDirectoryPicker({ id: 'vm-cashbarber', mode: 'read', startIn: 'downloads' }); try{ const db = await bmIDB(); db.transaction('h', 'readwrite').objectStore('h').put(h, 'dl'); }catch(x){} if($('#dlg').open) $('#dlg').close(); bm.pasta = h.name; }
    else if((await h.queryPermission({ mode: 'read' })) !== 'granted' && (await h.requestPermission({ mode: 'read' })) !== 'granted') return bmAjudaPasta();
    const lim = Date.now() - 3 * 864e5, fs = [];
    for await (const e of h.values()){ if(e.kind !== 'file' || !/\.(csv|xlsx?|json)$/i.test(e.name)) continue; const f = await e.getFile(); if(f.lastModified >= lim) fs.push(f); }
    if(!fs.length){ toast(`Pasta "${h.name}" pronta. Ainda não há planilhas baixadas nos últimos 3 dias nela.`); render(); return; }
    toast(`${fs.length} arquivo${fs.length > 1 ? 's' : ''} da pasta "${h.name}". Lendo…`); await bmArquivos(fs);
  }catch(x){ if(x && x.name !== 'AbortError') toast('Não consegui abrir a pasta: ' + (x.message || x)); }
}
// ---- contas (mesmas regras do robô) ----
const bmBarb = p => { const s = String(p ?? '').trim(); if(!s || /^(n\/?a|sem profissional)$/i.test(s)) return ''; const n = normCab(s), w = n.split(/\s+/);
  if(w[0] === 'gabriel' && /lazaro/.test(n)) return 'Gabriel Lázaro'; if(w[0] === 'gabriel' && /prado/.test(n)) return 'Gabriel Prado';
  return { felipe: 'Felipe', matheus: 'Matheus', natan: 'Natan', vinicius: 'Vinícius' }[w[0]] || s; };
const bmCol = (l, f) => Object.keys(l).find(k => f(normCab(k)));
const bmN = v => Math.round(numBR(v) * 100) / 100;
const isoSem = dia => { const d = new Date(dia + 'T12:00'), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w + 3); const a = d.getFullYear(), j = new Date(a, 0, 4); return a + '-W' + String(1 + Math.round(((d - j) / 864e5 - 3 + (j.getDay() + 6) % 7) / 7)).padStart(2, '0'); };
const bmStatus = (st, sc) => /faltou/i.test(sc || '') ? 'F' : /finaliz/i.test(st || '') ? 'OK' : /cancel/i.test(st || '') ? 'C' : 'A';
function bmCodigos(){ // código do cliente pelo telefone (11 últimos dígitos) e pelo nome; repetidos ficam de fora
  const pt = new Map(), pn = new Map(), dupT = new Set(), dupN = new Set();
  const add = (cod, nome, tel) => { const c = String(cod || '').replace(/^id-/, ''); if(!c) return; const t = soDig(tel).slice(-11), n = nomeN(nome || '');
    if(t.length >= 10){ if(pt.has(t) && pt.get(t) !== c) dupT.add(t); else pt.set(t, c); } if(n){ if(pn.has(n) && pn.get(n) !== c) dupN.add(n); else pn.set(n, c); } };
  for(const c of clientes) if(/^id-/.test(c.codigo || '')) add(c.codigo, c.nome, c.telefone);
  const A = bm.arqs.clientes; if(A) for(const l of A.linhas){ const id = l[bmCol(l, h => h === 'id' || h === 'codigo')]; add(id, l[bmCol(l, h => h === 'nome')], l[bmCol(l, h => h.includes('telefone'))]); }
  return (nome, tel) => { const t = soDig(tel).slice(-11); if(t.length >= 10 && pt.has(t) && !dupT.has(t)) return pt.get(t); const n = nomeN(nome || ''); if(n && pn.has(n) && !dupN.has(n)) return pn.get(n); return ''; };
}
function bmLinhasAg(cod){ // Rel.03 -> visitas {b,d,h,s,c}
  const A = bm.arqs.rel03; if(!A) return [];
  return A.linhas.map(l => { const C = {}; for(const [k, v] of Object.entries(l)) C[normCab(k)] = String(v ?? '').trim(); const d = dataLivre(C['data e hora']), b = bmBarb(C.profissional); if(!d.dia || !b) return null;
    const cli = C.cliente || '', tel = (cli.match(/\(?\d{2}\)?\s*9?\d{4}[-\s]?\d{4}/) || [''])[0];
    return { b, d: d.dia, h: (d.dh.split('T')[1] || '').slice(0, 5), s: bmStatus(C.status, C['status do cliente']), c: cod(nomeAg(cli), tel) || (soDig(tel) ? 'tel-' + soDig(tel).slice(-11) : 'nome-' + nomeN(nomeAg(cli))), o: C['origem agendamento'] || '' }; }).filter(Boolean);
}
// dias que a agenda importada cobre: do 1º agendamento até o fim do último mês. O histórico fora disso fica como está
const bmFaixa = vis => { if(!vis.length) return null; const d = vis.map(v => v.d).sort(); return { de: d[0], ate: ultDia(d[d.length - 1].slice(0, 7)), tem: x => x >= d[0] && x <= ultDia(d[d.length - 1].slice(0, 7)) }; };
async function bmHistorico(){ // histórico guardado no app (cb_registros tipo hist_v2)
  let out = [];
  for(let i = 0; ; i += 1000){ const r = await sb.from('cb_registros').select('dia,dados').eq('tipo', 'hist_v2').order('chave').range(i, i + 999); if(r.error) throw r.error; out = out.concat(r.data); if(r.data.length < 1000) break; }
  return out.map(x => ({ ...x.dados, d: x.dia }));
}
function bmLerR13(txt){ // tabela de Resultados do Rel.13 copiada da tela (não tem exportar)
  const CAB = new Set(['id', 'filial', 'profissional', 'produtos', 'categoria', 'quantidade', 'produto', 'valor unidade', 'total', 'total vendido', 'comissao']);
  const T = txt.split(/[\t\r\n]+/).map(x => x.trim()).filter(x => x && !CAB.has(normCab(x)));
  const ehN = x => /^\d+$/.test(x), ehR = x => /^R\$\s*-?[\d.]+(,\d{1,2})?$/.test(x), ehB = x => ['gabriel', 'felipe', 'matheus', 'natan', 'vinicius'].includes(normCab(x).split(/\s+/)[0]) && !ehR(x);
  const out = {}; let cur = '';
  for(let i = 0; i < T.length; i++){
    const t = T[i]; if(ehB(t)){ cur = bmBarb(t); continue; }
    if(!cur || ehN(t) || ehR(t) || !ehN(T[i + 1] || '')) continue;
    let j = i + 1; const q = []; while(j < T.length && ehN(T[j])) q.push(+T[j++]);
    let k = 0; while(j < T.length && k < q.length && !ehR(T[j])){ j++; k++; }
    const m = []; while(j < T.length && ehR(T[j])) m.push(bmN(T[j++]));
    if(m.length < 2) continue;
    if(!/bar/i.test(normCab(t))){ const x = out[cur] || (out[cur] = { fat: 0, qtd: 0, com: 0 }); x.fat += m[m.length - 2]; x.com += m[m.length - 1]; x.qtd += q.reduce((s, v) => s + v, 0); }
    i = j - 1;
  }
  return out;
}
async function bmCalcular(){
  const M = bm.mes || anoMes(), ini = M + '-01', fim = ultDia(M), A = bm.arqs, dentro = d => d && d >= ini && d <= fim, R = {}, avisos = [];
  const row = b => R[b] || (R[b] = { mes: M, barbeiro: b });
  const diaR = {}, rowD = (d, b) => { const k = d + '|' + b; return diaR[k] || (diaR[k] = { dia: d, barbeiro: b }); };
  const modoDia = bm.modo === 'dia' && bm.dia, D = bm.dia;
  // Rel.20
  let assinRS = 0; const dest = [];
  if(A.rel20){ const L = A.rel20.linhas, l0 = L[0], cV = bmCol(l0, h => h.includes('valor')), cP = bmCol(l0, h => h.includes('profissional')), cT = bmCol(l0, h => h === 'tipo'), cD = bmCol(l0, h => h.includes('data')), cI = bmCol(l0, h => h.includes('comanda'));
    const dias = {}, por = {}, maior = {};
    for(const l of L){ const dh = dataHoraBR(l[cD]), d = dh.slice(0, 10); if(!(modoDia ? d === D : dentro(d))) continue; const v = bmN(l[cV]);
      if(/assin/i.test(l[cT])){ assinRS += v; continue; } const b = bmBarb(l[cP]); if(!b) continue;
      (dias[b] = dias[b] || new Set()).add(d); const k = b + '|' + d; por[k] = por[k] || { b, d, v: 0, n: 0 }; por[k].v += v; por[k].n++;
      if(!maior[b] || v > maior[b].v) maior[b] = { v, d, id: String(l[cI] || '').trim() };
      const x = rowD(d, b); x.maior_comanda = Math.max(x.maior_comanda || 0, v); }
    if(!modoDia){ for(const b in dias) row(b).dias_trabalhados = dias[b].size;
      const best = {}; for(const x of Object.values(por)) if(!best[x.b] || x.v > best[x.b].v) best[x.b] = x;
      for(const x of Object.values(best)) dest.push({ tipo: 'melhor_dia', barbeiro: x.b, dia: x.d, valor: Math.round(x.v * 100) / 100, atend: x.n, detalhe: x.n + ' atendimentos no dia' });
      for(const [b, x] of Object.entries(maior)) dest.push({ tipo: 'maior_comanda', barbeiro: b, dia: x.d, valor: x.v, atend: 1, detalhe: x.id ? 'Comanda #' + x.id : '' }); } }
  // Rel.02 (nome só na 1ª linha do bloco)
  const r02 = {};
  if(A.rel02){ const l0 = A.rel02.linhas[0], cP = bmCol(l0, h => h.includes('profissional')), cS = bmCol(l0, h => h === 'servico' || h === 'servicos'), cQ = bmCol(l0, h => h.includes('quantidade')), cT = bmCol(l0, h => h.includes('valor total')), cC = bmCol(l0, h => h.includes('comiss'));
    let cur = ''; for(const l of A.rel02.linhas){ if(String(l[cP] || '').trim()) cur = bmBarb(l[cP]); const s = String(l[cS] || '').trim(); if(!cur || !s) continue;
      const x = r02[cur] || (r02[cur] = { fat: 0, com: 0, ext: 0 }); x.fat += bmN(l[cT]); x.com += bmN(l[cC]); if(!/^(corte|barba|pezinho)\b/i.test(normCab(s))) x.ext += Math.round(numBR(l[cQ])); } }
  // Rel.13 (CSV ou texto colado), sem a categoria do bar
  const r13 = {};
  if(A.rel13){ const l0 = A.rel13.linhas[0], cP = bmCol(l0, h => h.includes('profissional')), cK = bmCol(l0, h => h.includes('categoria')), cQ = bmCol(l0, h => h.includes('quantidade') || h === 'qtd' || h === 'qtde'), cT = bmCol(l0, h => h.includes('total')), cC = bmCol(l0, h => h.includes('comiss'));
    let cur = ''; for(const l of A.rel13.linhas){ if(cP && String(l[cP] || '').trim()) cur = bmBarb(l[cP]); const k = String(l[cK] || ''); if(!cur || !k.trim() || /bar/i.test(k) || /^total/i.test(k)) continue;
      const x = r13[cur] || (r13[cur] = { fat: 0, qtd: 0, com: 0 }); x.fat += bmN(l[cT]); x.qtd += Math.round(numBR(l[cQ])); x.com += bmN(l[cC]); } }
  else if(bm.r13.trim()) Object.assign(r13, bmLerR13(bm.r13));
  if(!A.rel13 && bm.r13.trim() && !Object.keys(r13).length) avisos.push('Não consegui ler o texto do Rel. 13. Copie a tabela inteira de Resultados (do ID até a última comissão) e cole de novo.');
  // Rel.24
  const r24 = {}, r13Ruim = new Set();
  if(A.rel24){ const l0 = A.rel24.linhas[0], cP = Object.keys(l0)[0], cTA = bmCol(l0, h => h.includes('ticket medio assinatura')), cVA = bmCol(l0, h => h.includes('valor em assinatura')), cPr = bmCol(l0, h => h === 'faturamento produto');
    for(const l of A.rel24.linhas){ const b = bmBarb(l[cP]); if(!b || /^total/i.test(String(l[cP]))) continue; r24[b] = { tma: bmN(l[cTA]), va: bmN(l[cVA]), prod: cPr ? bmN(l[cPr]) : null }; } }
  // receita das assinaturas do mês: Rel. 20; sem ele, a base do relatório do pote; sem os dois, o próprio Rel. 24 (o pote é 37% da receita, conferido mês a mês em 2026).
  // Sem isso o pote ia a zero e o faturamento do barbeiro caía pela metade (28/12)
  const POTE_PCT = 0.37;
  if(!assinRS && A.pote){ const l0 = A.pote.linhas[0], cU = bmCol(l0, h => h === 'unidade'), cB = bmCol(l0, h => h.includes('base do pote')); for(const l of A.pote.linhas) if(!/^total/i.test(String(l[cU] || '').trim())) assinRS += bmN(l[cB]); }
  if(!assinRS) assinRS = Math.max(0, ...Object.values(r24).map(x => x.va || 0)) / POTE_PCT;
  // produtos: o texto colado do Rel. 13 só vale se fizer sentido (preço médio) e bater com o Rel. 24; senão fica o Rel. 24
  const perto = (a, b) => Math.abs(a - b) <= Math.max(30, b * 0.2), rs13 = v => 'R$ ' + fmtNum(v, 2);
  for(const b of Object.keys(r13)){ const x = r13[b], t = r24[b], temT = t && t.prod != null;
    if((temT && !perto(x.fat, t.prod)) || (x.qtd > 3 && x.fat / x.qtd < 15)){ avisos.push(`O texto do Rel. 13 não bate para ${b}: deu ${rs13(x.fat)} em produtos${temT ? ` e o Rel. 24 diz ${rs13(t.prod)}. Usei o Rel. 24` : '. Não usei'}. Se colar de novo, copie só a tabela de Resultados.`); delete r13[b]; r13Ruim.add(b); } }

  // Rel.03 + histórico (v2)
  const cod = bmCodigos(), visM = bmLinhasAg(cod);
  let hist = []; try{ hist = await bmHistorico(); }catch(x){ avisos.push('Não consegui ler o histórico de agenda: ' + (x.message || x)); }
  // cliente que entrou sem código (telefone ou nome) e hoje já tem cadastro: usa o código, para não contar como outra pessoa
  hist = hist.map(v => { const m = /^(tel|nome)-(.+)$/.exec(v.c || ''), c = m && (m[1] === 'tel' ? cod('', m[2]) : cod(m[2], '')); return c ? { ...v, c } : v; });
  // o arquivo do robô só preenche os dias que o app ainda não tem: a agenda importada é mais nova que ele
  const diasApp = new Set(hist.map(v => v.d)), histNovas = A.hist ? A.hist.linhas.map(v => ({ b: bmBarb(v.b), d: v.d, h: v.h || '', s: v.s, c: String(v.c || '') })).filter(v => !diasApp.has(v.d)) : [];
  hist = hist.concat(histNovas);
  const hk = v => v.c + '|' + v.b + '|' + v.d + '|' + v.h;
  const fx = bmFaixa(visM), H = new Map();
  for(const v of hist) if(!fx || !fx.tem(v.d)) H.set(hk(v), v); for(const v of visM) H.set(hk(v), v);
  const todas = [...H.values()];
  const ag = {}; for(const v of visM){ if(!(modoDia ? v.d === D : dentro(v.d))) continue; const x = ag[v.b] || (ag[v.b] = { n: 0, ok: 0, f: 0, app: 0 }); x.n++; if(v.s === 'OK') x.ok++; if(v.s === 'F') x.f++; if(/app/i.test(v.o)) x.app++;
    const y = rowD(v.d, v.b); y.agendados = (y.agendados || 0) + 1; y.atendimentos = (y.atendimentos || 0) + (v.s === 'OK' ? 1 : 0); y.faltas = (y.faltas || 0) + (v.s === 'F' ? 1 : 0); }
  // Rel.06
  const r06 = {};
  if(A.rel06){ const l0 = A.rel06.linhas[0], cP = bmCol(l0, h => h.includes('profissional')), cA = bmCol(l0, h => h.includes('avalia'));
    for(const l of A.rel06.linhas){ if(Object.values(l).some(v => /^m[eé]dia/i.test(String(v).trim()))) continue; const b = bmBarb(l[cP]), n = numBR(l[cA]); if(!b || !String(l[cA]).trim()) continue; const x = r06[b] || (r06[b] = { q: 0, s: 0 }); x.q++; x.s += n; } }
  // Rel.30
  const club = {}, clubT = {};
  if(A.rel30){ const l0 = A.rel30.linhas[0], cQ = bmCol(l0, h => h.startsWith('quem indicou')), cC = bmCol(l0, h => h === 'cliente'), cPl = bmCol(l0, h => h === 'plano'), cD = bmCol(l0, h => h.includes('data'));
    for(const l of A.rel30.linhas){ const q = String(l[cQ] || '').trim(), d = dataLivre(l[cD]).dia; if(/^total/i.test(q) || !String(l[cC] || '').trim() || !d) continue; if(!(modoDia ? d === D : dentro(d))) continue;
      const qn = normCab(q), b = ['gabriel', 'felipe', 'matheus', 'natan', 'vinicius'].includes(qn.split(' ')[0]) ? bmBarb(q) : '';
      if(b){ club[b] = (club[b] || 0) + 1; const y = rowD(d, b); y.club_vendas = (y.club_vendas || 0) + 1; }
      const vend = b || (/^recep/.test(qn) ? 'Recepção' : /^app/.test(qn) ? 'App' : /^site/.test(qn) ? 'Site' : /^indica/.test(qn) ? 'Indicação' : /nao identificado|nao sabia/.test(qn) || !qn ? '' : 'Outros');
      const k = vend + '|' + String(l[cPl] || '').trim(); clubT[k] = (clubT[k] || 0) + 1; } }
  // PUMP
  const ret = {};
  if(A.pump){ const l0 = A.pump.linhas[0], cP = bmCol(l0, h => h.includes('profissional')), cAv = bmCol(l0, h => h.includes('avaliacao')), cT = bmCol(l0, h => h.includes('taxa de retorno'));
    for(const l of A.pump.linhas){ const p = String(l[cP] || '').trim(); if(!p || /^geral/i.test(p)) continue; const b = bmBarb(p); if(!b) continue; ret[b] = numBR(l[cAv]) > 0 ? bmN(l[cT]) : null; } }
  // ---- modo DIA: só bold_perf_dia ----
  if(modoDia){
    const out = Object.values(diaR).filter(x => x.dia === D);
    const pega = b => out.find(x => x.barbeiro === b) || (out.push({ dia: D, barbeiro: b }), out[out.length - 1]);
    for(const [b, x] of Object.entries(r02)){ const y = pega(b); y.fat_avulso = Math.round(x.fat * 100) / 100; y.com_servicos = Math.round(x.com * 100) / 100; y.extras = x.ext; }
    for(const [b, x] of Object.entries(r13)){ const y = pega(b); y.fat_produtos = Math.round(x.fat * 100) / 100; y.produtos_qtd = x.qtd; y.com_produtos = Math.round(x.com * 100) / 100; }
    for(const [b, x] of Object.entries(r06)){ const y = pega(b); y.aval_qtd = x.q; y.aval_soma = Math.round(x.s * 100) / 100; }
    return { M, dia: D, mes: [], dias: out, dest: [], avisos };
  }
  // ---- bold_perf_mes ----
  const tem13 = !!A.rel13 || Object.keys(r13).length > 0; // texto do Rel. 13 que não deu para ler não pode zerar os produtos já gravados
  let jaMes = []; if(Object.keys(r24).length){ const g = await sb.from('bold_perf_mes').select('barbeiro,fat_produtos,produtos_qtd').eq('mes', M); jaMes = g.data || []; }
  if((A.rel24 || A.rel02) && !A.rel20) avisos.push('Não veio o Faturamento (Rel. 20). Os números dos barbeiros foram calculados, mas o faturamento da casa e os dias trabalhados continuam com a última planilha importada. Baixe o Faturamento em "Mês atual".');
  const nomes = new Set([...Object.keys(r02), ...Object.keys(ag), ...Object.keys(r24), ...Object.keys(r13)]);
  for(const b of nomes){ const x = row(b), a = r02[b], p = r13[b], t = r24[b], g = ag[b], v = r06[b];
    if(a){ x.fat_avulso = Math.round(a.fat * 100) / 100; x.com_servicos = Math.round(a.com * 100) / 100; x.extras = a.ext; }
    const v24 = t && t.prod != null ? t.prod : null;
    if(!p && v24 != null){ // sem Rel. 13 que sirva: valor do Rel. 24 e comissão pela faixa; a quantidade gravada só fica se era desse mesmo valor
      x.fat_produtos = v24; x.com_produtos = Math.round((ehDonoNome(b) ? v24 * 0.1 : comProd(v24)) * 100) / 100; const g0 = jaMes.find(y => y.barbeiro === b);
      x.produtos_qtd = !v24 ? 0 : g0 && g0.produtos_qtd != null && perto(Number(g0.fat_produtos || 0), v24) && !(g0.produtos_qtd > 3 && v24 / g0.produtos_qtd < 15) ? g0.produtos_qtd : null; }
    else if(tem13 && !r13Ruim.has(b)){ x.fat_produtos = p ? Math.round(p.fat * 100) / 100 : 0; x.produtos_qtd = p ? p.qtd : 0; x.com_produtos = p ? Math.round(p.com * 100) / 100 : 0; }
    if(t){ x.com_pote = t.tma; x.pote = t.va ? Math.round(t.tma / t.va * assinRS * 100) / 100 : 0; }
    if(g){ x.atendimentos = g.ok; x.faltas_pct = g.n ? Math.round(g.f / g.n * 10000) / 100 : null; x.app_pct = g.n ? Math.round(g.app / g.n * 10000) / 100 : null; }
    if(A.rel06){ x.aval_qtd = v ? v.q : 0; x.aval_media = v && v.q ? Math.round(v.s / v.q * 100) / 100 : null; }
    if(A.rel30) x.club_vendas = club[b] || 0;
    if(A.pump && b in ret) x.retorno_pct = ret[b];
  }
  for(const b of Object.keys(R)){ const x = R[b]; if(!(x.fat_avulso || x.atendimentos || x.pote || x.fat_produtos)) delete R[b]; }
  // só o histórico, sem outra planilha: refaz as contas de clientes do mês com a agenda que já está no app
  if(A.hist && !A.rel03) for(const v of todas) if(v.s === 'OK' && dentro(v.d)) row(v.b);
  // v2 (histórico do ano)
  const anoIni = M.slice(0, 4) + '-01-01', okAno = todas.filter(v => v.s === 'OK' && v.d >= anoIni && v.d <= fim);
  if(todas.some(v => dentro(v.d))){
    const prim = new Map(); for(const v of todas.filter(v => v.s === 'OK').sort((a, b) => a.d.localeCompare(b.d))) if(!prim.has(v.c)) prim.set(v.c, v.d);
    for(const b of Object.keys(R)){ const x = R[b], vm = todas.filter(v => v.b === b && dentro(v.d)), ok = vm.filter(v => v.s === 'OK'), cs = new Set(ok.map(v => v.c));
      x.agendados = vm.length; x.cancelados = vm.filter(v => v.s === 'C').length; x.faltas = vm.filter(v => v.s === 'F').length; x.clientes_unicos = cs.size;
      x.novos = [...cs].filter(c => dentro(prim.get(c))).length; x.recorrentes = cs.size - x.novos;
      const dd = {}; for(const v of okAno.filter(v => v.b === b)) (dd[v.c] = dd[v.c] || new Set()).add(v.d);
      x.clientes_1visita = [...cs].filter(c => dd[c] && dd[c].size === 1).length;
      const iv = []; for(const c in dd){ const l = [...dd[c]].sort(); for(let i = 1; i < l.length; i++) iv.push(diasEntre(l[i - 1], l[i])); } iv.sort((a, b) => a - b); x.mediana_dias = iv.length ? iv[Math.floor(iv.length / 2)] : null; }
  }
  // novos e novos_voltaram (Rel.17)
  if(A.rel17){ const l0 = A.rel17.linhas[0], cN = bmCol(l0, h => h === 'nome'), cT = bmCol(l0, h => h.includes('telefone')), cD = bmCol(l0, h => h === 'data');
    const nv = {}, vt = {}, okT = todas.filter(v => v.s === 'OK').sort((a, b) => (a.d + a.h).localeCompare(b.d + b.h)); let sem = 0;
    for(const l of A.rel17.linhas){ const d = dataLivre(l[cD]).dia; if(!dentro(d)) continue; const c = cod(l[cN], l[cT]); if(!c){ sem++; continue; }
      const vs = okT.filter(v => v.c === c && v.d >= d); if(!vs.length) continue; const b = vs[0].b; nv[b] = (nv[b] || 0) + 1; if(vs.slice(1).some(v => v.b === b && v.d > vs[0].d)) vt[b] = (vt[b] || 0) + 1; }
    for(const b of Object.keys(R)){ R[b].novos = nv[b] || 0; R[b].novos_voltaram = vt[b] || 0; }
    if(sem) avisos.push(`${sem} cliente${sem > 1 ? 's' : ''} novo${sem > 1 ? 's' : ''} sem código (importe a planilha de Clientes junto).`); }
  if(!A.rel17 && todas.some(v => dentro(v.d))){ // sem o Rel.17: cliente novo = 1ª visita finalizada no histórico cai no mês
    const okT = todas.filter(v => v.s === 'OK' && v.c && !/^nome-$/.test(v.c)).sort((a, b) => (a.d + a.h).localeCompare(b.d + b.h)), pv = new Map(), nv = {}, vt = {};
    for(const v of okT){ if(!pv.has(v.c)) pv.set(v.c, []); pv.get(v.c).push(v); }
    for(const l of pv.values()){ const f = l[0]; if(!dentro(f.d)) continue; nv[f.b] = (nv[f.b] || 0) + 1; if(l.slice(1).some(v => v.b === f.b && v.d > f.d)) vt[f.b] = (vt[f.b] || 0) + 1; }
    for(const b of Object.keys(R)){ R[b].novos = nv[b] || 0; R[b].novos_voltaram = vt[b] || 0; } }
  // sem agenda de pelo menos 60 dias antes do mês, todo cliente pareceria novo ou de 1 visita só: fica sem número em vez de errado
  if(!todas.some(v => v.s === 'OK' && v.d <= addDias(ini, -60))){ for(const b of Object.keys(R)){ const x = R[b]; x.clientes_1visita = x.recorrentes = x.mediana_dias = null; if(!A.rel17) x.novos = x.novos_voltaram = null; }
    if(todas.some(v => dentro(v.d))) avisos.push('Falta o histórico de agenda dos meses anteriores: "só vieram 1 vez" e "clientes novos" ficam sem número.'); }
  // semana, hora, ausentes
  const sem = {}, hora = {}, aus = {};
  for(const v of todas){ if(dentro(v.d)){ const k = isoSem(v.d) + '|' + v.b, s = sem[k] || (sem[k] = { semana: isoSem(v.d), barbeiro: v.b, agendados: 0, finalizados: 0, faltas: 0, cancelados: 0 }); s.agendados++; if(v.s === 'OK') s.finalizados++; if(v.s === 'F') s.faltas++; if(v.s === 'C') s.cancelados++;
      if(v.s === 'OK' && v.h){ const dw = new Date(v.d + 'T12:00').getDay(), hh = +v.h.slice(0, 2), kh = v.b + '|' + dw + '|' + hh; hora[kh] = hora[kh] || { mes: M, barbeiro: v.b, dia_semana: dw, hora: hh, finalizados: 0 }; hora[kh].finalizados++; } }
    if(v.s === 'OK' && v.c && !/^nome-$/.test(v.c)){ const a = aus[v.c] || (aus[v.c] = { codigo: v.c, ultima_visita: v.d, ultimo_barbeiro: v.b, dias: new Set() }); a.dias.add(v.d); if(v.d >= a.ultima_visita){ a.ultima_visita = v.d; a.ultimo_barbeiro = v.b; } } }
  const clubL = Object.entries(clubT).map(([k, q]) => { const [vendedor, plano] = k.split('|'); return { mes: M, vendedor, plano, qtd: q }; });
  return { M, mes: Object.values(R), dias: Object.values(diaR).filter(x => dentro(x.dia)), dest, sem: Object.values(sem), hora: Object.values(hora), club: A.rel30 ? clubL : null,
    aus: Object.values(aus).map(a => ({ codigo: /^\d+$/.test(a.codigo) ? 'id-' + a.codigo : a.codigo, ultima_visita: a.ultima_visita, ultimo_barbeiro: a.ultimo_barbeiro, visitas: a.dias.size })), visM, histNovas, avisos };
}
function bmRanking(txt, M){ // texto colado do Ranking (sub-aba Total)
  const L = txt.split(/\r?\n/).map(s => s.trim()).filter(Boolean), err = [], out = [];
  if(!L.length) return null;
  const hd = txt.match(/RANKING DE COMISS[ÕO]ES\s*[·•\-–]?\s*([A-Za-zçÇ]+)\s+DE\s+(\d{4})/i), MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  if(!hd) err.push('Não achei o título "RANKING DE COMISSÕES · MÊS DE ANO".'); else { const mi = MESES.indexOf(normCab(hd[1])); if(mi < 0 || `${hd[2]}-${String(mi + 1).padStart(2, '0')}` !== M) err.push(`O Ranking é de ${hd[1]} de ${hd[2]}, e o mês escolhido é ${nomeMes(M, true)}.`); }
  const money = s => { const m = String(s).match(/R\$\s*([\d.]+,\d{2})/); return m ? numBR(m[1]) : null; };
  for(let i = 0; i + 2 < L.length; i++){ const m = L[i + 2].match(/assinatura\s*R\$\s*([\d.]+,\d{2}).*?comanda\s*R\$\s*([\d.]+,\d{2}).*?produtos?\s*R\$\s*([\d.]+,\d{2})/i);
    if(!m || !/^R\$\s*[\d.]+,\d{2}$/.test(L[i + 1])) continue; const nome = L[i].replace(/^\d+\s*[ºo°.]?\s*/, '').trim();
    out.push({ b: bmBarb(nome), total: money(L[i + 1]), x: numBR(m[1]), y: numBR(m[2]), z: numBR(m[3]) }); i += 2; }
  if(!out.length) err.push('Não achei nenhum profissional no texto.');
  for(const o of out) if(Math.abs(o.x + o.y + o.z - o.total) > 0.05) err.push(`${o.b}: assinatura + comanda + produtos não fecha com o total.`);
  const np = txt.match(/para\s+(\d+)\s+profissiona/i); if(np && +np[1] !== out.length) err.push(`O texto diz ${np[1]} profissionais e eu achei ${out.length}.`);
  const tt = txt.match(/TOTAL EM COMISS[ÃA]O[\s\S]{0,40}?R\$\s*([\d.]+,\d{2})/i), soma = out.reduce((t, o) => t + o.total, 0);
  if(tt && Math.abs(numBR(tt[1]) - soma) > 0.10) err.push('A soma dos profissionais não bate com o TOTAL EM COMISSÃO.');
  return { lista: out, err, total: Math.round(soma * 100) / 100 };
}
async function bmPrevia(){
  bm.erro = ''; bm.prev = null; render();
  try{ const p = await bmCalcular(); if(bm.rank.trim() && bm.modo === 'mes') p.rank = bmRanking(bm.rank, p.M); bm.prev = p; }catch(x){ bm.erro = 'Erro nas contas: ' + (x.message || x); }
  render();
}
const PERF_K = ['rel20', 'rel02', 'rel13', 'rel24', 'rel03', 'rel06', 'rel30', 'rel17', 'pump', 'hist', 'pote'];
const podePerf = () => soDono() || admin();
// Num envio só, o Supabase põe null nas colunas que uma linha não tem e outra tem (dá erro ou apaga o que já estava gravado).
// Por isso cada envio leva só linhas com as mesmas colunas: o que a planilha não trouxe fica como está no banco.
function bmGrupos(l){ const m = new Map(); for(const x of l){ const k = Object.keys(x).sort().join('|'); if(!m.has(k)) m.set(k, []); m.get(k).push(x); } return [...m.values()]; }
async function bmGravar(btn){
  const A = bm.arqs, temPerf = podePerf() && (Object.keys(A).some(k => PERF_K.includes(k)) || bm.rank.trim() || bm.r13.trim());
  btn.disabled = true; btn.textContent = 'Gravando…'; const agora = new Date().toISOString(), up = async (t, l, k) => { for(const g of bmGrupos(l)) for(let i = 0; i < g.length; i += 500){ const r = await sb.from(t).upsert(g.slice(i, i + 500).map(x => ({ ...x, atualizado_em: agora })), { onConflict: k }); if(r.error) throw new Error(t + ': ' + r.error.message); } };
  const feito = [];
  try{
    let p = bm.prev;
    if(temPerf && !p){ p = await bmCalcular(); if(bm.rank.trim() && bm.modo === 'mes') p.rank = bmRanking(bm.rank, p.M); bm.prev = p; }
    if(temPerf && p.rank && p.rank.err.length){ render(); throw new Error('arrume o texto do Ranking (ou apague ele) e grave de novo.'); }
    if(temPerf){
      if(p.mes.length) await up('bold_perf_mes', p.mes, 'mes,barbeiro');
      if(p.dest.length){ const r = await sb.from('bold_perf_destaques').upsert(p.dest, { onConflict: 'tipo,barbeiro,dia' }); if(r.error) throw new Error('destaques: ' + r.error.message); }
      if(p.dias.length) await up('bold_perf_dia', p.dias, 'dia,barbeiro');
      if(bm.modo === 'mes'){
        const hv = v => ({ tipo: 'hist_v2', chave: ('hv|' + v.c + '|' + v.b + '|' + v.d + '|' + v.h).slice(0, 300), dia: v.d, dados: { b: v.b, h: v.h, s: v.s, c: v.c }, importado_em: agora });
        const fx = bmFaixa(p.visM);
        if(fx){ const r = await sb.from('cb_registros').delete().eq('tipo', 'hist_v2').gte('dia', fx.de).lte('dia', fx.ate); if(r.error) throw new Error('histórico: ' + r.error.message); }
        const nv = [...p.histNovas.filter(v => !fx || !fx.tem(v.d)), ...p.visM].map(hv);
        const u = new Map(); for(const x of nv) u.set(x.chave, x); const hl = [...u.values()];
        for(let i = 0; i < hl.length; i += 500){ const r = await sb.from('cb_registros').upsert(hl.slice(i, i + 500), { onConflict: 'chave' }); if(r.error) throw new Error('histórico: ' + r.error.message); }
        if(p.sem.length) await up('bold_perf_semana', p.sem, 'semana,barbeiro');
        if(p.hora.length){ await sb.from('bold_perf_hora').delete().eq('mes', p.M); await up('bold_perf_hora', p.hora, 'mes,barbeiro,dia_semana,hora'); }
        if(p.club){ await sb.from('bold_perf_club').delete().eq('mes', p.M); if(p.club.length) await up('bold_perf_club', p.club, 'mes,vendedor,plano'); }
        if(p.aus.length) await up('bold_ausentes', p.aus, 'codigo');
        if(p.rank && p.rank.lista.length){ const l = p.rank.lista.map(o => ({ mes: p.M, barbeiro: o.b, com_pote: o.x, com_servicos: o.y, com_produtos: o.z })); await up('bold_perf_mes', l, 'mes,barbeiro'); await window.vmBoldComOficial(p.M, { total: p.rank.total, n: p.rank.lista.length }); feito.push('ranking'); }
      }
      feito.push(...Object.keys(A).filter(k => PERF_K.includes(k) && k !== 'hist'));
      if(bm.r13.trim() && [...p.mes, ...p.dias].some(x => 'fat_produtos' in x)) feito.push('rel13');
      perfCarr = false; perfPronto = false;
    }
    if(bm.modo === 'mes' || !temPerf){
      // os mesmos arquivos alimentam o resto do app: agenda, vendas por origem, listas do Cash Barber e financeiro
      const cbs = [['rel03', 'agendamentos'], ['rel30', 'vendasorigem'], ...Object.keys(A).filter(k => k.startsWith('cb:')).map(k => [k, k.slice(3)])];
      if(cbs.some(([k]) => A[k]) && cbOk) for(const [k, t] of cbs){ if(!A[k]) continue; const l = linhasCB(t, A[k].linhas);
        if(CB[t] && CB[t].foto){ const d = await sb.from('cb_registros').delete().eq('tipo', t); if(d.error) throw new Error('Cash Barber: ' + d.error.message); }
        for(let i = 0; i < l.length; i += 500){ const r = await sb.from('cb_registros').upsert(l.slice(i, i + 500).map(x => ({ ...x, importado_em: agora })), { onConflict: 'chave' }); if(r.error) throw new Error('Cash Barber: ' + r.error.message); }
        feito.push(bmMarcaK(k)); }
      if(A.rel20 && pode('financeiro') && finOk){ const f = await prepFin(A.rel20.linhas); for(let i = 0; i < f.novas.length; i += 500){ const r = await sb.from('financeiro').upsert(f.novas.slice(i, i + 500), { onConflict: 'chave', ignoreDuplicates: true }); if(r.error) throw new Error('financeiro: ' + r.error.message); } finCarr = false; feito.push('rel20'); }
      cbCarr = false;
    }
    { const lm = {}; for(const k of Object.keys(A)) if(A[k].lm) lm[bmMarcaK(k)] = A[k].lm; const fm = [...new Set(feito)];
      await marcaImp(fm.filter(k => !PERF_K.includes(k)), lm); await marcaImp(fm.filter(k => PERF_K.includes(k)), lm, bm.modo === 'mes' ? (p && p.M) || bm.mes : null); }
    bmFila = []; if(A.contratos && A.contratos.f) bmFila.push({ t: 'contratos', f: A.contratos.f }); if(A.clientes && A.clientes.f) bmFila.push({ t: 'clientes', f: A.clientes.f });
    const falta = BAIXAR.filter(it => it.g !== 'opc' && !emDia(it) && !(it.k === 'contratos' && A.contratos) && !(it.k === 'clientes' && A.clientes));
    const okN = [...new Set(feito)].map(k => (BAIXAR.find(x => x.k === k) || {}).n || bmNomeK(k)).concat(bmFila.map(x => x.t === 'contratos' ? 'Contratos VM Club (confira na janela)' : 'Clientes (confira na janela)')).concat(A.hist ? [bmNomeK('hist')] : []);
    const ext = temPerf && p ? p.avisos.slice() : [], keep = { velhas: bm.velhas, per: bm.per, nao: bm.nao, arqs: {}, jaArq: { contratos: !!A.contratos, clientes: !!A.clientes } };
    bm = { mes: bm.mes, modo: bm.modo, dia: bm.dia, arqs: {}, rank: '', r13: '', prev: null, erro: '', nao: [], mesManual: bm.mesManual,
      xres: `Gravado: ${okN.length} relatório${okN.length === 1 ? '' : 's'}${temPerf && p && p.mes.length ? ` · Bold Performance de ${nomeMes(p.M, true)} atualizado` : ''}.${bmFila.length ? ' Agora confira os ' + bmFila.map(x => x.t).join(' e os ') + ' na janela que vai abrir.' : ''} ${falta.length ? 'Ainda falta: ' + falta.map(x => x.n).join(', ') + '.' : 'Tudo em dia!'}` };
    Object.assign(bm, keep); bmResumo(okN, ext); bm.arqs = {}; bm.velhas = []; bm.per = []; bm.nao = []; toast('Planilhas gravadas.'); render(); bmProxFila();
  }catch(x){ toast('Não gravou: ' + (x.message || x)); btn.disabled = false; btn.textContent = 'Tentar de novo'; bm.erro = 'Não gravou: ' + (x.message || x) + ' Toque em Gravar tudo para tentar de novo.'; render(); }
}
function blocoBM(){
  if(!gestao()) return '';
  if(bm.pasta === undefined){ bm.pasta = ''; bmPastaSalva().then(h => { if(h){ bm.pasta = h.name; if(tab === 'importar') render(); } }); }
  const M = bm.mes || anoMes(), ms = [...new Set([0, -1, -2].map(k => addMes(anoMes(), k)).concat(M))].sort().reverse(), A = bm.arqs, p = bm.prev, pp = podePerf(), ks = Object.keys(A);
  const lst = ks.map(k => `<li class="ok">✓ <b>${esc(bmNomeK(k))}</b> <span>${esc(A[k].nome)} · ${A[k].linhas.length.toLocaleString('pt-BR')} linha${A[k].linhas.length === 1 ? '' : 's'}</span></li>`).join('') + (bm.per || []).filter(x => !x.info).map(x => `<li class="nao">✕ <b>${esc(bmNomeK(x.k))}: período errado</b> <span>${esc(x.n)} · ${esc(x.msg)}</span></li>`).join('') + (bm.velhas || []).map(v => `<li class="nao">✕ <b>${esc(bmNomeK(v.k))}: não usei</b> <span>${esc(v.n)} · ${v.rep ? 'essa mesma planilha já foi gravada' : 'é mais antiga que a última gravada'}, nada muda</span></li>`).join('') + (bm.nao || []).map(n => `<li class="nao">? <b>não reconhecido</b> <span>${esc(n)}</span></li>`).join('');
  const nf = (v, d = 0) => v == null ? '–' : fmtNum(v, d), cols = [['fat_avulso', 'Serviços R$', 0], ['fat_produtos', 'Produtos R$', 0], ['pote', 'Pote R$', 0], ['atendimentos', 'Atend.', 0], ['extras', 'Extras', 0], ['faltas_pct', 'Faltas %', 1], ['aval_media', 'Avaliação', 2], ['club_vendas', 'Club', 0], ['retorno_pct', 'Retorno %', 0], ['novos', 'Novos', 0], ['novos_voltaram', 'Voltaram', 0]];
  const tab = p && p.mes.length ? `<div class="tbl-wrap"><table class="dre bm-t"><thead><tr><th>Barbeiro</th>${cols.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${p.mes.sort((a, b) => (b.fat_avulso || 0) - (a.fat_avulso || 0)).map(r => `<tr><td>${esc(r.barbeiro)}</td>${cols.map(c => `<td>${nf(r[c[0]], c[2])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
  const tabD = p && !p.mes.length && p.dias.length ? `<div class="tbl-wrap"><table class="dre bm-t"><thead><tr><th>Barbeiro</th><th>Serviços R$</th><th>Produtos R$</th><th>Agendados</th><th>Atend.</th><th>Faltas</th><th>Club</th></tr></thead><tbody>${p.dias.map(r => `<tr><td>${esc(r.barbeiro)}</td><td>${nf(r.fat_avulso)}</td><td>${nf(r.fat_produtos)}</td><td>${nf(r.agendados)}</td><td>${nf(r.atendimentos)}</td><td>${nf(r.faltas)}</td><td>${nf(r.club_vendas)}</td></tr>`).join('')}</tbody></table></div>` : '';
  const rk = p && p.rank ? (p.rank.err.length ? `<p class="bm-err">Ranking: ${p.rank.err.map(esc).join(' ')}</p>` : `<p class="bm-ok">Ranking conferido: ${p.rank.lista.length} profissionais, total ${brl(p.rank.total)}. As comissões de ${esc(nomeMes(M, true))} ficam como oficiais.</p>`) : '';
  return `<div class="chart bm" id="bmBox"><h3>Solte aqui tudo o que você baixou</h3><p class="count" style="margin:0 0 10px">Pode jogar todos os arquivos do Cash Barber de uma vez. O app reconhece cada um, grava sozinho, igual o robô fazia, e no fim mostra o que entrou, o que veio errado e o que falta.</p>
  <div class="bm-bts"><button type="button" class="drop" id="bmEscolher">${IC(ICONES.importar)}<b>Escolher os arquivos</b><span>ou arraste para cá · pode marcar vários</span></button>
  <button type="button" class="drop drop2" id="bmDown">${IC('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13l3 3 3-3"/>')}<b>Importar todas (robô)</b><span>lê a pasta Cash Barber, grava tudo sozinho e mostra o resumo</span></button></div>${window.showDirectoryPicker ? `<p class="count bm-pasta">${bm.pasta ? `Pasta: <b>${esc(bm.pasta)}</b> · ` : ''}<button type="button" class="lnk" id="bmPastaAjuda">${bm.pasta ? 'trocar pasta' : 'Como deixar a pasta pronta'}</button></p>` : ''}
  ${bm.resumo ? (z => `<div class="bm-resumo" id="bmResumo"><h4>Resumo da importação</h4>
    <p class="bm-ok"><b>✓ Entrou (${z.ok.length})</b>${z.ok.length ? ': ' + z.ok.map(esc).join(', ') : ': nada novo'}</p>
    ${z.prob.length ? `<div class="bm-err"><b>✕ Com problema (${z.prob.length})</b><ul>${z.prob.map(x => `<li>${x.n ? `<b>${esc(x.n)}</b>: ` : ''}${esc(x.msg)}</li>`).join('')}</ul></div>` : ''}
    <p class="${z.falta.length ? 'bm-falta' : 'bm-ok'}"><b>${z.falta.length ? `Falta baixar (${z.falta.length} de 12)` : '✓ Tudo em dia, nada faltando'}</b>${z.falta.length ? ': ' + z.falta.map(esc).join(', ') + '. Use os links do Kit aqui embaixo.' : ''}</p></div>`)(bm.resumo) : ''}
  ${lst ? `<ul class="bm-l">${lst}</ul>` : ''}
  ${bm.erro ? `<p class="bm-err">${esc(bm.erro)}</p>` : ''}
  ${pp ? `<details class="bm-av"${bm.rank.trim() || bm.r13.trim() || bm.modo === 'dia' ? ' open' : ''}><summary>Textos colados (Rel. 13 e Ranking) e mês do Bold Performance</summary>
  <div class="bm-top"><label>Mês do Bold Performance<select id="bmMes">${ms.map(m => `<option value="${m}" ${m === M ? 'selected' : ''}>${esc(nomeMes(m, true))}</option>`).join('')}</select></label>
  <label>Os arquivos são de<select id="bmModo"><option value="mes" ${bm.modo === 'mes' ? 'selected' : ''}>o mês todo</option><option value="dia" ${bm.modo === 'dia' ? 'selected' : ''}>um dia só</option></select></label>
  ${bm.modo === 'dia' ? `<label>Dia<input type="date" id="bmDia" value="${esc(bm.dia || addDias(hoje(), -1))}"></label>` : ''}</div>
  ${A.rel13 ? '' : `<label>Rel. 13 copiado da tela (se o CSV não vier certo)<textarea id="bmR13" rows="3" placeholder="No Rel. 13, selecione a tabela de Resultados inteira (do ID até a última comissão), copie e cole aqui">${esc(bm.r13)}</textarea></label>`}
  ${bm.modo === 'mes' ? `<label>Ranking de comissões (texto copiado, 1 vez por mês)<textarea id="bmRank" rows="3" placeholder="Cole aqui o texto da aba Ranking > Total">${esc(bm.rank)}</textarea></label>` : ''}</details>` : ''}
  ${pp || ks.length ? `<div class="pf-acts" id="bmActs"${ks.length || bm.rank.trim() || bm.r13.trim() ? '' : ' style="display:none"'}>${pp ? `<button type="button" class="btn t" id="bmPrev">Ver prévia do Bold</button>` : ''}<button type="button" class="btn pr" id="bmGrava">Gravar tudo</button><button type="button" class="btn g" id="bmLimpa">Limpar</button></div>` : ''}
  ${p ? `${p.avisos.map(a => `<p class="bm-err">${esc(a)}</p>`).join('')}${rk}${tab || tabD || '<p class="count">Nada do Bold Performance nesses arquivos.</p>'}` : ''}</div>`;
}
document.addEventListener('change', e => {
  const id = e.target.id;
  if(id === 'bmMes'){ bm.mes = e.target.value; bm.mesManual = true; bm.prev = null; render(); }
  else if(id === 'bmModo'){ bm.modo = e.target.value; if(bm.modo === 'dia' && !bm.dia) bm.dia = addDias(hoje(), -1); bm.prev = null; render(); }
  else if(id === 'bmDia'){ bm.dia = e.target.value; bm.prev = null; render(); }
  else if(id === 'bmArq'){ const f = [...e.target.files]; e.target.value = ''; if(f.length) bmArquivos(f); }
});
document.addEventListener('input', e => { if(e.target.id === 'bmRank') bm.rank = e.target.value; if(e.target.id === 'bmR13') bm.r13 = e.target.value; if(e.target.id === 'bmRank' || e.target.id === 'bmR13'){ bm.prev = null; const a = $('#bmActs'); if(a) a.style.display = Object.keys(bm.arqs).length || bm.rank.trim() || bm.r13.trim() ? '' : 'none'; } });
document.addEventListener('click', e => { // botão "Importar todas (robô)" de qualquer lugar
  const b = e.target.closest('[data-robo]'); if(!b) return; e.preventDefault();
  if(tab !== 'importar'){ const t = document.querySelector('[data-tab="importar"]'); if(t) t.click(); }
  bmDownloads(false);
});
document.addEventListener('click', e => {
  const b = e.target.closest('#bmEscolher,#bmPrev,#bmGrava,#bmLimpa,#bmDown,#bmPastaEsc,#bmPastaAjuda'); if(!b) return;
  if(b.id === 'bmDown'){ bmDownloads(false); return; }
  if(b.id === 'bmPastaEsc'){ bmDownloads(true); return; }
  if(b.id === 'bmPastaAjuda'){ bmAjudaPasta(); return; }
  if(b.id === 'bmEscolher'){ let i = $('#bmArq'); if(!i){ i = document.createElement('input'); i.type = 'file'; i.id = 'bmArq'; i.multiple = true; i.accept = '.csv,.xlsx,.xls,.json,.html,text/csv'; i.hidden = true; document.body.appendChild(i); } i.click(); }
  if(b.id === 'bmPrev') bmPrevia();
  if(b.id === 'bmGrava') bmGravar(b);
  if(b.id === 'bmLimpa'){ bm.arqs = {}; bm.prev = null; bm.erro = ''; bm.nao = []; bm.velhas = []; bm.per = []; bm.res = ''; bm.resumo = null; render(); }
});
document.addEventListener('dragover', e => { if(e.target.closest && e.target.closest('#bmBox')){ e.preventDefault(); e.target.closest('#bmBox').classList.add('bm-drag'); } });
document.addEventListener('dragleave', e => { const x = e.target.closest && e.target.closest('#bmBox'); if(x && !x.contains(e.relatedTarget)) x.classList.remove('bm-drag'); });
document.addEventListener('drop', e => { const x = e.target.closest && e.target.closest('#bmBox'); if(!x) return; e.preventDefault(); e.stopPropagation(); x.classList.remove('bm-drag'); const f = [...(e.dataTransfer.files || [])]; if(f.length) bmArquivos(f); }, true);
/* ================= DICAS DO BOLD (o que o robô pode fazer; o dono escolhe) ================= */
// Lista fácil de editar: id fixo (não mude depois de publicado), título e explicação
const DICAS_BOLD = [
  { id: 'resumo-manha', titulo: 'Resumo da manhã no aviso do Mac', txt: 'Junto com o aviso das 7h: faltas de ontem, quem vai cancelar o plano e os aniversariantes do dia.' },
  { id: 'tarefas-rotina', titulo: 'Tarefas do dia na Rotina da recepção', txt: 'Cria sozinho as tarefas: chamar quem faltou, quem vai cancelar, aniversariantes, recompras e 5 clientes sumidos.' },
  { id: 'alerta-precancel', titulo: 'Alerta de assinante pré-cancelado', txt: 'Avisa na hora quando um assinante do VM Club pedir para cancelar.' },
  { id: 'pdf-semana', titulo: 'Relatório da semana às segundas', txt: 'Toda segunda gera o PDF da semana e salva no seu Mac.' },
  { id: 'backup-mac', titulo: 'Backup semanal no Mac', txt: 'Uma cópia de todos os dados do app salva no seu Mac toda semana.' },
  { id: 'lembrete-reunioes', titulo: 'Lembrete das reuniões', txt: 'Avisa da reunião de quinta (15 min) e da mensal na 1ª quinta do mês.' },
  { id: 'ranking-club', titulo: 'Ranking semanal de vendas do Club', txt: 'Toda semana mostra quais barbeiros mais venderam planos VM Club.' },
  { id: 'faltas-barbeiro', titulo: 'Aviso de faltas por barbeiro', txt: 'Avisa quando as faltas na agenda de um barbeiro passarem de 10%.' },
  { id: 'upgrade-club', titulo: 'Lista de upgrade do VM Club', txt: 'Todo começo de mês avisa quem usou muito o plano e pode ir para um plano maior.' }
];
let bPed = [], bPedOk = true;
async function carregarPedidos(){
  const r = await sb.from('bold_pedidos').select('*').order('criado_em', { ascending: false });
  if(r.error){ bPedOk = !/does not exist|relation|schema cache/i.test(r.error.message); bPed = []; return; } bPedOk = true; bPed = r.data;
}
function dicasBold(){
  if(!bPedOk) return '';
  const ST = { pedido: 'Pedido', andamento: 'Em andamento', pronto: 'Pronto' };
  return `<h2 class="s">Dicas do Bold</h2><p class="count">Coisas que o Bold pode fazer por você. Clique em “Quero” e o pedido fica registrado para ser feito.</p>
  <div class="dicas">${DICAS_BOLD.map(d => { const p = bPed.find(x => x.sugestao_id === d.id);
    const st = p && p.escolha === 'quero' ? `<span class="dica-st st-${p.status}">${ST[p.status] || 'Pedido'}</span>` : p ? '<span class="dica-st st-nao">Você não quis</span>' : '';
    return `<div class="dica"><b>${esc(d.titulo)}</b><p>${esc(d.txt)}</p><div class="dica-acts">${st}${p && p.status === 'pronto' ? '' : `<button type="button" class="btn ${p?.escolha === 'quero' ? 'g' : 'y'}" data-dica="${d.id}" data-esc="quero"${p?.escolha === 'quero' ? ' disabled' : ''}>Quero</button><button type="button" class="btn g" data-dica="${d.id}" data-esc="nao"${p?.escolha === 'nao' ? ' disabled' : ''}>Não quero</button>`}</div></div>`; }).join('')}</div>`;
}
async function escolheDica(id, esc_){
  const d = DICAS_BOLD.find(x => x.id === id); if(!d) return;
  const p = bPed.find(x => x.sugestao_id === id);
  const r = p ? await sb.from('bold_pedidos').update({ escolha: esc_, status: 'pedido', criado_em: new Date().toISOString() }).eq('id', p.id)
              : await sb.from('bold_pedidos').insert({ sugestao_id: id, titulo: d.titulo, escolha: esc_, status: 'pedido' });
  if(r.error) return toast('Erro: ' + r.error.message);
  toast(esc_ === 'quero' ? 'Pedido registrado. O Bold vai aprender isso.' : 'Certo, o Bold não vai fazer isso.');
  await carregarPedidos(); render();
}

/* ================= NOTIFICAÇÃO NO CELULAR ("Planilhas atualizadas") ================= */
const VAPID_PUB = 'BGYHr9QxWWxsbC39kttn7PHtOAJOl-FGe87J0hOiSVxE6M9lVRcxZtH6uoPmHxrP2YkBDOj47mjndY_BO3tAPs4';
const pushSuporta = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const naTelaInicio = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let pushAtivo = false;
if('serviceWorker' in navigator && !window.VM_DEMO) navigator.serviceWorker.register('/sw.js').then(r => r.pushManager && r.pushManager.getSubscription()).then(s => { pushAtivo = !!s; }).catch(() => {});
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
async function ativarPush(){
  if(window.VM_DEMO) return toast('No modo demonstração a notificação não é ativada.');
  if(!pushSuporta()) return toast(ehIOS() && !naTelaInicio() ? 'No iPhone: abra o app pelo ícone da Tela de Início para ativar.' : 'Este navegador não aceita notificações.');
  try{
    const perm = await Notification.requestPermission(); if(perm !== 'granted') return toast('Você não permitiu as notificações. Dá para liberar nos Ajustes do celular.');
    const reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID_PUB) });
    const j = sub.toJSON();
    const r = await sb.from('push_inscricoes').upsert({ endpoint: j.endpoint, dados: j, aparelho: (ehIOS() ? 'iPhone' : /android/i.test(navigator.userAgent) ? 'Android' : 'Computador') });
    if(r.error) return toast('Erro: ' + r.error.message);
    pushAtivo = true; toast('Pronto! Você vai receber “Planilhas atualizadas” neste aparelho.'); render();
  } catch(x){ toast('Não deu para ativar: ' + (x.message || x)); }
}
async function enviarPush(texto){
  if(window.VM_DEMO){ window.__ultimoPush = texto; return { ok: true, demo: true }; }
  try{
    const { data: { session } } = await sb.auth.getSession(); if(!session) return { ok: false };
    const r = await fetch('/api/push', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: VM_CONFIG.key, Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ titulo: 'VM Gestão', texto }) });
    return await r.json();
  } catch(x){ return { ok: false, erro: String(x.message || x) }; }
}
function blocoPush(){
  if(pushAtivo) return '<p class="count push-ok">Notificação ativada neste aparelho: quando o Bold terminar, chega “Planilhas atualizadas”.</p>';
  const dica = ehIOS() && !naTelaInicio() ? '<small>No iPhone, primeiro toque em Compartilhar e “Adicionar à Tela de Início”, e abra o app pelo ícone.</small>' : '';
  return `<div class="chart push-box"><div><b>Receber aviso no celular</b><p>Quando o Bold terminar, chega a notificação “Planilhas atualizadas”.</p>${dica}</div><button type="button" class="btn y" id="ativarPush">Ativar notificações</button></div>`;
}

/* ================= BARBEIROS DA CASA (cadastro a partir dos relatórios) ================= */
let barbs = [], barbsOk = true, barbsCarr = false;
const BARB_OFICIAIS = ['Gabriel Lázaro', 'Gabriel Prado', 'Felipe', 'Matheus', 'Natan'];
async function carregarBarbs(){
  const r = await sb.from('barbeiros').select('*').order('nome');
  if(r.error){ barbsOk = !/does not exist|relation|schema cache/i.test(r.error.message); barbs = []; return; } barbsOk = true; barbs = r.data;
}
// nome oficial do barbeiro: o cadastro em Barbeiros da casa cujo nome começa o nome do relatório ("Natan da Silva Lino" → "Natan")
function canonBarb(n){
  n = consertaAcento(String(n || '').trim()); const k = normCab(n); if(!k) return n;
  let melhor = null; for(const b of barbs){ const c = normCab(b.nome); if((k === c || k.startsWith(c + ' ')) && (!melhor || c.length < normCab(melhor).length)) melhor = b.nome; }
  if(!melhor) for(const o of BARB_OFICIAIS){ const c = normCab(o); if(k === c || k.startsWith(c + ' ')) melhor = o; }
  return melhor || n;
}
function nomesDosRelatorios(){
  const m = {}, soma = (n, k) => { n = canonBarb(n); if(!n || /^(\?|-|n\/?a)$/i.test(n)) return; (m[n] = m[n] || { nome: n, at: 0, ult: '' }); m[n].at += k.n; if(k.dia > m[n].ult) m[n].ult = k.dia; };
  for(const f of fin) if(f.tipo === 'Comanda' || f.n) soma(f.profissional, { n: f.n ?? 1, dia: f.dia || '' });
  for(const x of cbDe('agendamentos')) soma(x.dados.prof, { n: 1, dia: x.dia || '' });
  return Object.values(m).sort((a, b) => b.at - a.at);
}
function blocoBarbs(){
  if(!barbsOk) return `<h2 class="s" style="margin-top:22px">Barbeiros da casa</h2><div class="empty">Para criar o cadastro dos barbeiros, rode o arquivo <b>schema-bold.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor</a>.</div>`;
  const vistos = nomesDosRelatorios(), info = Object.fromEntries(vistos.map(v => [v.nome, v]));
  const novos_ = vistos.filter(v => !barbs.some(b => normCab(b.nome) === normCab(v.nome)));
  const pn = x => normCab(primeiro(x.nome));
  const perfilDe = b => { const f = perfis.find(p => p.id === b.perfil_id); if(f) return f; const ps = perfis.filter(p => pn(p) === pn(b)), bs = barbs.filter(o => o.ativo !== false && pn(o) === pn(b)); return ps.length === 1 && bs.length === 1 ? ps[0] : null; };
  const link = window.VM_DEMO ? location.origin + '/' : DOMINIO + '/app';
  const convite = b => `Olá, ${primeiro(b.nome)}! Aqui é o Vinicius. Crie sua conta no app da VM Barbearia: ${link} (toque em "Criar conta" e use seu nome). Depois eu libero seu acesso.`;
  const card = b => { const p = perfilDe(b), i = info[b.nome];
    return `<div class="pessoa barb ${b.ativo ? '' : 'barb-off'}"><span><b>${esc(b.nome)}</b> ${b.ativo ? (p ? chip(p.aprovado ? 'Com login' : 'Aguardando') : '<span class="chip barb-sem">Sem login ainda</span>') : chip('Inativo')}
      <small>${i ? `${i.at.toLocaleString('pt-BR')} atendimento${i.at === 1 ? '' : 's'} nos relatórios · último em ${esc(fmtData(i.ult))}` : 'não aparece nos relatórios recentes'}${p ? ` · conta: ${esc(p.nome)}` : ''}</small></span>
      <div>${b.ativo && !p ? `<input class="barb-tel" type="tel" inputmode="tel" placeholder="WhatsApp" value="${esc(b.telefone ? fmtTel(b.telefone) : '')}" data-barbtel="${esc(b.nome)}" aria-label="WhatsApp de ${esc(b.nome)}">${b.telefone ? `<a class="btn wa" href="${esc(waTxt(b, convite(b)))}" target="_blank" rel="noopener">Convidar</a>` : ''}` : ''}
      <button type="button" class="btn g" data-barbativo="${esc(b.nome)}">${b.ativo ? 'Não atende mais' : 'Voltou a atender'}</button></div></div>`; };
  return `<h2 class="s" style="margin-top:22px">Barbeiros da casa</h2>
  <p class="count">Criados com os nomes da coluna Profissional dos relatórios. O login de cada um é feito por ele mesmo: coloque o WhatsApp e toque em Convidar. Quando a conta aparecer em “Esperando aprovação”, libere como Barbeiro.</p>
  ${novos_.length ? `<div class="chart barb-novos"><div><b>${novos_.length} nome${novos_.length > 1 ? 's' : ''} nos relatórios ainda sem cadastro</b><p>${novos_.map(v => esc(v.nome)).join(', ')}</p></div><button type="button" class="btn y" id="barbCriar">Criar cadastros</button></div>` : ''}
  <div class="list">${barbs.length ? barbs.slice().sort((a, b) => (b.ativo - a.ativo) || a.nome.localeCompare(b.nome)).map(card).join('') : `<div class="empty">${vistos.length ? 'Toque em “Criar cadastros” para criar os barbeiros.' : 'Importe o Financeiro ou o Relatório 03 do Cash Barber para o app achar os nomes dos barbeiros.'}</div>`}</div>`;
}
async function criarBarbs(){
  const novos_ = nomesDosRelatorios().filter(v => !barbs.some(b => normCab(b.nome) === normCab(v.nome)));
  if(!novos_.length) return;
  const r = await sb.from('barbeiros').insert(novos_.map(v => ({ nome: v.nome.slice(0, 60), ativo: true, telefone: '' })));
  if(r.error) return toast('Erro: ' + r.error.message);
  toast(`${novos_.length} barbeiro${novos_.length > 1 ? 's' : ''} cadastrado${novos_.length > 1 ? 's' : ''}.`); await carregarBarbs(); render();
}
async function mudaBarb(nome, campos){
  const r = await sb.from('barbeiros').update(campos).eq('nome', nome);
  if(r.error) return toast('Erro: ' + r.error.message);
  await carregarBarbs(); render();
}

/* ================= HOJE (tela inicial: o que fazer no dia, por perfil) ================= */
let hojeCarr = false, hojeVerFeitos = false, hojeTudo = false, perguntaZap = null, buscaG = '';
const ontem = () => addDias(hoje(), -1);
async function carregarHoje(){
  const tarefasL = [];
  if(gestao() && !cbCarr){ // leve: só o que a tela Hoje usa (pré-cancelados, aniversariantes e agendamentos do mês)
    const desde = [anoMes() + '-01', ontem()].sort()[0];
    tarefasL.push((async () => { const r = await sb.from('cb_registros').select('tipo,chave,dia,dados,importado_em').or(`tipo.in.(precancel,aniversariantes),and(tipo.eq.agendamentos,dia.gte.${desde})`).range(0, 4999);
      if(!r.error && !cbCarr) cb = r.data; })());
  }
  if(pode('bold') && !boldCarr) tarefasL.push((async () => { const r = await sb.from('bold_execucoes').select('*').order('inicio', { ascending: false }).range(0, 0); if(!r.error && !boldCarr) boldL = r.data; })());
  await Promise.all(tarefasL);
}
const feitoKey = () => 'vm-feito-' + hoje();
function feitosHoje(){ try{ return JSON.parse(localStorage.getItem(feitoKey()) || '{}'); }catch(e){ return {}; } }
function marcaFeito(k, como){ const f = feitosHoje(); f[k] = como || 'feito'; try{ localStorage.setItem(feitoKey(), JSON.stringify(f)); }catch(e){} }
function acoesHoje(){
  const A = [], add = o => A.push(o);
  const telDe = nome => { const n = normCab(nome || ''); const a = assin.find(x => normCab(x.nome) === n); if(a?.telefone) return a.telefone; const c = clientes.find(x => normCab(x.nome || '') === n); return c?.telefone || ''; };
  if(gestao()){
    for(const x of cbDe('precancel').filter(x => /aguard/i.test(x.dados.status || '')).slice(0, 5)){ const tel = telDe(x.dados.nome);
      add({ k: 'pc|' + x.chave, cor: 'down', t: `${primeiro(x.dados.nome)} quer cancelar o VM Club`, s: `${x.dados.nome} · pediu o cancelamento${x.dia ? ' em ' + fmtData(x.dia) : ''}`, nome: x.dados.nome, tel, msg: `Olá, ${primeiro(x.dados.nome)}! Aqui é da VM Barbearia. Vi que você pediu para cancelar o VM Club. Aconteceu alguma coisa? Quero entender e, se der, resolver para você continuar com a gente.`, ver: ['vmclub', 'Ver'] }); }
    if(admin() && npsCarr) for(const x of npsBaixas().slice(0, 3)) add({ k: 'nps|' + x.id, cor: 'down', t: `${primeiro(x.nome)} deu nota ${x.nota} para a VM`, s: `Pesquisa NPS${(x.motivos || []).length ? ' · ' + x.motivos.join(', ') : ''}`, nome: x.nome, tel: tel55(x.telefone), msg: npsFalarMsg(x), ver: ['nps', 'Ver'] });
    const falt = cbDe('agendamentos').filter(x => x.dia === ontem() && /faltou/i.test(x.dados.scli || ''));
    if(falt.length) add({ k: 'faltas|' + ontem(), cor: 'down', t: `${falt.length} cliente${falt.length > 1 ? 's' : ''} faltaram ontem`, s: 'Remarcar: ' + falt.slice(0, 4).map(x => primeiro(nomeAg(x.dados.cliente))).join(', ') + (falt.length > 4 ? '…' : ''), ver: ['cashbarber', 'Ver'] });
    if(compOk && admin()){ const urg = comprasAbertas().filter(c => /urgente/i.test(c.urgencia || '')); for(const c of urg.slice(0, 3)) add({ k: 'cp|' + c.id, cor: 'down', t: c.descricao, s: `${c.tipo} · urgente${c.criado_nome ? ' · ' + c.criado_nome : ''}`, ver: ['comprar', 'Resolver'] }); }
    const atr = assin.filter(a => /atras/i.test(a.status)).length;
    if(atr) add({ k: 'inad|' + atr, cor: 'mid', t: `${atr} assinante${atr > 1 ? 's' : ''} com pagamento atrasado`, s: 'Mensagem de cobrança pronta no VM Club', ver: ['vmclub', 'Ver'], filtro: 'atrasados' });
    if(assin.length){ const U = usosClub()[anoMes()] || {};
      const up = assin.map(a => { const u = U[normCab(a.nome)]; const r = u && regraUp(a.plano, u.n); return r ? { a, n: u.n, r } : null; }).filter(Boolean).sort((x, y) => y.n - x.n);
      for(const x of up.slice(0, 3)) add({ k: 'up|' + anoMes() + '|' + normCab(x.a.nome), cor: 'mid', t: `${primeiro(x.a.nome)}: oferecer upgrade para ${x.r.para}`, s: `${nivelPlano(x.a.plano)} · usou ${x.n} vez${x.n > 1 ? 'es' : ''} este mês`, selo: 'Oferecer upgrade', nome: x.a.nome, tel: x.a.telefone, msg: `Olá, ${primeiro(x.a.nome)}! Aqui é da VM Barbearia. Vimos que você está aproveitando muito o seu plano ${nivelPlano(x.a.plano)}, que bom! Tenho uma condição especial para você passar para o ${x.r.para}, com mais vantagens. Posso te explicar?` });
      if(up.length > 3) add({ k: 'upmais|' + anoMes() + up.length, cor: 'mid', t: `Mais ${up.length - 3} para oferecer upgrade`, s: 'Lista completa no VM Club', ver: ['vmclub', 'Ver todos'], filtro: 'uso' });
    }
    const esp = clientes.filter(c => c.aguardando).length;
    if(esp) add({ k: 'esp|' + esp, cor: 'mid', t: `${esp} cliente${esp > 1 ? 's' : ''} aguardando horário`, s: 'Avise quando abrir uma vaga', ver: ['espera', 'Ver'] });
    if(novosOk){ const sb_ = novos.filter(n => !n.barbeiro).length; if(sb_) add({ k: 'novos|' + sb_, cor: 'mid', t: `${sb_} cliente${sb_ > 1 ? 's' : ''} novo${sb_ > 1 ? 's' : ''} sem barbeiro marcado`, s: 'Marque quem atendeu e mande a mensagem de boas-vindas', ver: ['novos', 'Ver'] }); }
    for(const c of clientes.filter(niverHoje).slice(0, 5)) add({ k: 'niver|' + c.id, cor: 'up', t: `Aniversário de ${primeiro(c.nome)}`, s: c.nome, nome: c.nome, tel: c.telefone, msg: `Feliz aniversário, ${primeiro(c.nome)}! A VM Barbearia deseja um dia incrível. Passa aqui para ficar no estilo para comemorar!` });
    if(rotinaOk && tarefas.length){ const r = resumoDia(hoje()); if(r.total - r.feitas) add({ k: 'rot|' + (r.total - r.feitas), cor: 'up', t: `${r.total - r.feitas} tarefa${r.total - r.feitas > 1 ? 's' : ''} da rotina para fazer`, s: `${r.feitas} de ${r.total} feitas hoje`, ver: ['rotina', 'Abrir'] }); }
  }
  if(admin()){
    const pend = perfis.filter(p => !p.aprovado).length;
    if(pend) add({ k: 'aprov|' + pend, cor: 'mid', t: `${pend} pessoa${pend > 1 ? 's' : ''} esperando liberar acesso`, s: 'Equipe', ver: ['equipe', 'Liberar'] });
    if(cfg && (diasDesdeBackup() === null || diasDesdeBackup() > 7)) add({ k: 'bk|' + hoje().slice(0, 8), cor: 'mid', t: 'Fazer o backup da semana', s: 'Um toque em Administração', ver: ['admin', 'Fazer'] });
    if(compOk){ const n = comprasAbertas().filter(c => !/urgente/i.test(c.urgencia || '')).length; if(n) add({ k: 'cpn|' + n, cor: 'up', t: `${n} pedido${n > 1 ? 's' : ''} de compra ou conserto`, s: 'Sem urgência', ver: ['comprar', 'Ver'] }); }
  }
  if(pode('bold') && boldL[0]){ const b = boldL[0], ok = b.status === 'ok', velho = (Date.now() - new Date(b.inicio)) > 864e5 * 1.2;
    add({ k: 'bold|' + b.id, cor: velho || b.status === 'erro' ? 'down' : ok ? 'up' : 'mid', t: velho ? 'O Bold não rodou desde ' + fmtData(iso(new Date(b.inicio))) : ok ? 'Bold: planilhas atualizadas às ' + new Date(b.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'Bold: planilhas atualizadas com erro', s: b.resumo || '', ver: ['bold', 'Ver'] }); }
  if(!gestao()){ // barbeiro: o que é dele
    const prox = items.filter(i => i.secao === 'reunioes' && i.status === 'Agendada').sort((a, b) => (a.data || '').localeCompare(b.data || ''))[0];
    if(prox) add({ k: 'reu|' + prox.id, cor: 'up', t: 'Próxima reunião: ' + prox.titulo, s: prox.data ? fmtData(prox.data) : '', ver: ['reunioes', 'Ver'] });
    if(pode('comprar') && compOk){ const m = comprasAbertas().filter(c => c.criado_por === eu.id).length; if(m) add({ k: 'mcp|' + m, cor: 'mid', t: `${m} pedido${m > 1 ? 's' : ''} seu${m > 1 ? 's' : ''} em aberto`, s: 'Comprar e consertar', ver: ['comprar', 'Ver'] }); }
  }
  const ord = { down: 0, mid: 1, up: 2 }; return A.sort((a, b) => ord[a.cor] - ord[b.cor]);
}
function viewHoje(){
  const saud = new Date().getHours() < 12 ? 'Bom dia' : new Date().getHours() < 18 ? 'Boa tarde' : 'Boa noite';
  const A = acoesHoje(), F = feitosHoje(), abertas = A.filter(a => !F[a.k]), feitas = A.filter(a => F[a.k]);
  const kpis = [];
  if(gestao()){
    const falt = cbDe('agendamentos').filter(x => x.dia === ontem() && /faltou/i.test(x.dados.scli || '')).length, pc = cbDe('precancel').filter(x => /aguard/i.test(x.dados.status || '')).length, agH = cbDe('agendamentos').filter(x => x.dia === hoje() && !/cancel/i.test(x.dados.status || '')).length;
    kpis.push(['down', falt, 'faltaram ontem', 'cashbarber'], ['mid', pc, 'querem cancelar o Club', 'vmclub'], ['up', agH || '–', 'agendados hoje', 'agenda']);
    if(rotinaOk && tarefas.length){ const r = resumoDia(hoje()); kpis.push(['', `${r.feitas}/${r.total}`, 'tarefas da rotina', 'rotina']); }
  }
  const btnZap = a => a.tel ? `<a class="btn wa" href="${esc(waTxt({ telefone: a.tel }, a.msg))}" target="_blank" rel="noopener" data-hojezap="${esc(a.k)}" data-hojenome="${esc(primeiro(a.nome))}" ${lg('Hoje', a.t.slice(0, 40), a.nome, a.tel)}>WhatsApp</a>` : '';
  const card = (a, feita) => `<div class="hj hj-${a.cor}${feita ? ' hj-ok' : ''}"><i class="hj-dot"></i><div class="hj-t"${a.nome ? ` data-ficha="${esc(a.nome)}" data-fichatel="${esc(a.tel || '')}" style="cursor:pointer"` : ''}><b>${esc(a.t)}</b><span>${a.selo ? `<em class="selo-up">${esc(a.selo)}</em> ` : ''}${esc(a.s || '')}</span></div><div class="hj-acts">${feita ? `<small>${F[a.k] === 'amanha' ? 'Lembrar amanhã' : 'Feito'}</small><button type="button" class="btn g" data-hojedesfaz="${esc(a.k)}">Desfazer</button>` : `${btnZap(a)}${a.ver ? `<button type="button" class="btn ${a.tel ? 'g' : 'pr'}" data-tab="${a.ver[0]}"${a.filtro ? ` data-dfclub="${a.filtro}"` : ''}>${esc(a.ver[1])}</button>` : ''}${a.tel || !a.ver ? `<button type="button" class="btn g" data-hojefeito="${esc(a.k)}">Feito</button>` : ''}`}</div></div>`;
  const atalhos = [['clientes', 'Clientes'], ['espera', 'Na espera'], ['comprar', 'Pedir compra'], ['ideias', 'Nova ideia'], ['importar', 'Importar'], ['painel', 'Painel']].filter(([k]) => pode(k));
  return `<div class="bg-busca"><input id="buscaG" type="search" placeholder="Buscar cliente, assinante ou anotação" value="${esc(buscaG)}" autocomplete="off" aria-label="Busca"><div id="buscaRes">${resultadosBusca()}</div></div>
  <div class="hd hj-hd"><div><p class="eyebrow">${esc(diaLongo(hoje()))}</p><h1>${saud}, <em>${esc(primeiro(eu?.nome || ''))}</em></h1></div></div>
  <p class="lead">${!hojeCarr ? 'Carregando o seu dia…' : abertas.length ? `Você tem <b>${abertas.length}</b> coisa${abertas.length > 1 ? 's' : ''} para hoje.${abertas.some(a => a.cor === 'down') ? ' Comece pelas vermelhas.' : ''}` : 'Tudo em dia por aqui. Bom trabalho!'}</p>
  ${kpis.length ? `<div class="hj-kpis">${kpis.map(([c, v, t, k]) => `<button type="button" class="hj-k ${c ? 'hj-k-' + c : ''}" data-tab="${k}"><strong>${v}</strong><span>${t}</span></button>`).join('')}</div>` : ''}
  <div class="hj-duas"><div><h2 class="s">Fazer hoje</h2><div class="hj-l">${(hojeTudo ? abertas : abertas.slice(0, 7)).map(a => card(a)).join('') || '<div class="empty">Nada pendente. 👏</div>'}</div>
  ${abertas.length > 7 ? `<button type="button" class="btn g hj-mais" id="hojeTudo">${hojeTudo ? 'Mostrar menos' : `Ver mais ${abertas.length - 7}`}</button>` : ''}
  ${feitas.length ? `<button type="button" class="lnk hj-mostra" id="hojeVer">${hojeVerFeitos ? 'Esconder' : 'Mostrar'} ${feitas.length} feita${feitas.length > 1 ? 's' : ''} hoje</button>${hojeVerFeitos ? `<div class="hj-l">${feitas.map(a => card(a, true)).join('')}</div>` : ''}` : ''}</div>
  <div>${pode('metas') && metasOk && metaDe(anoMes()) ? `<h2 class="s">Metas do mês</h2>${barrasMetas(anoMes(), true)}` : ''}
  <h2 class="s">Atalhos</h2><div class="hj-at">${atalhos.map(([k, n]) => `<button type="button" data-tab="${k}">${IC(ICONES[k] || '')}<span>${n}</span></button>`).join('')}</div></div></div>`;
}
function resultadosBusca(){
  const q = normCab(buscaG.trim()), qd = soDig(buscaG); if(q.length < 2) return '';
  const tem = (n, t) => normCab(n || '').includes(q) || (qd.length >= 4 && soDig(t).includes(qd));
  const grupos = [];
  if(pode('clientes')){ const l = clientes.filter(c => tem(c.nome, c.telefone)).slice(0, 6); if(l.length) grupos.push(['Clientes', l.map(c => [`${c.nome}`, [c.ultima_visita ? 'última visita ' + fmtData(c.ultima_visita) : '', c.aguardando ? 'aguardando horário' : ''].filter(Boolean).join(' · '), `data-ficha="${esc(c.nome)}" data-fichatel="${esc(c.telefone || '')}"`])]); }
  if(pode('vmclub')){ const l = assin.filter(a => tem(a.nome, a.telefone)).slice(0, 5); if(l.length) grupos.push(['VM Club', l.map(a => [a.nome, `${a.plano}${/atras/i.test(a.status) ? ' · atrasado' : ''}`, `data-ficha="${esc(a.nome)}" data-fichatel="${esc(a.telefone || '')}"`])]); }
  const it = items.filter(i => pode(i.secao) && normCab(i.titulo || '').includes(q)).slice(0, 5); if(it.length) grupos.push(['Anotações', it.map(i => [i.titulo, SEC[i.secao]?.nome || '', `data-tab="${i.secao}"`])]);
  if(!grupos.length) return '<div class="bg-res"><div class="bg-v">Nada encontrado.</div></div>';
  return `<div class="bg-res">${grupos.map(([g, l]) => `<div class="bg-g">${esc(g)}</div>${l.map(([n, s, at]) => `<button type="button" class="bg-i" ${at}><b>${esc(n)}</b>${s ? `<small>${esc(s)}</small>` : ''}</button>`).join('')}`).join('')}</div>`;
}
function perguntaFeito(){
  if(!perguntaZap) return; const { k, nome } = perguntaZap; perguntaZap = null;
  $('#frm').innerHTML = `<h2>Mandou a mensagem${nome ? ' para <span style="color:var(--teal)">' + esc(nome) + '</span>' : ''}?</h2><p style="margin:0;color:var(--mut);font-size:14px">Marque como ficou e o app tira da lista de hoje.</p>
  <div class="hj-perg"><button type="button" class="btn wa" data-hojeresp="feito" data-k="${esc(k)}">Sim, falei</button><button type="button" class="btn g" data-hojeresp="amanha" data-k="${esc(k)}">Não respondeu, lembrar amanhã</button><button type="button" class="btn g" data-hojeresp="nao" data-k="${esc(k)}">Ainda não mandei</button></div>`;
  $('#dlg').showModal();
}
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible' && perguntaZap) setTimeout(perguntaFeito, 400); });
document.addEventListener('click', e => { const a = e.target.closest('a[data-hojezap]'); if(a) perguntaZap = { k: a.dataset.hojezap, nome: a.dataset.hojenome }; });
document.addEventListener('input', e => { if(e.target.id === 'buscaG'){ buscaG = e.target.value; $('#buscaRes').innerHTML = resultadosBusca(); } });
// sub-abas: páginas que ficaram juntas num item só do menu
const GRUPOS_SUB = [
  ['clientes', 'espera', 'novos'],
  ['formularios', 'pesquisa', 'nps', 'entrevista'],
  ['boasvindas', 'indicacoes'],
  ['painel', 'gestaodono', 'metas'],
  ['ideias', 'estrategias', 'mensagens', 'pendencias', 'reunioes', 'melhorias'],
  ['importar', 'bold', 'admin']
];
const NOME_SUB = { agenda: 'Agenda', feedback: 'Feedback', clientes: 'Clientes', espera: 'Aguardando horário', novos: 'Clientes novos', pesquisa: 'Pesquisa do cliente novo', nps: 'Pesquisa NPS', formularios: 'Todos os formulários', disparos: 'Mensagens', emails: 'E-mails', boasvindas: 'Boas-vindas', ausentes: 'Clientes ausentes', possiveis: 'Possíveis assinantes', site: 'Site e links', todoslinks: 'Todos os links', comissoes: 'Comissões', get caixa(){ return soDono() ? 'Fluxo de caixa' : 'Entradas e saídas'; }, contas: 'Contas a pagar', vmclub: 'Gestão de assinantes', indicacoes: 'Indicações', painel: 'Dashboard', gestaodono: 'Gestão do dono', metas: 'Metas do mês', importar: 'Importar planilhas', bold: 'Robô Bold', entrevista: 'Pré Entrevista', performance: 'Bold Performance', meudesempenho: 'Meu desempenho', admin: 'Backup e administração' };
function subAbas(){
  const g = GRUPOS_SUB.find(l => l.includes(tab)); if(!g) return '';
  const l = g.filter(k => pode(k)); if(l.length < 2) return '';
  const cont = k => k === 'espera' ? clientes.filter(c => c.aguardando).length : k === 'novos' && novosOk && gestao() ? novos.filter(n => !n.barbeiro).length : SEC[k] ? items.filter(x => x.secao === k && aberto(x)).length : 0;
  return `<div class="subabas">${l.map(k => { const n = cont(k); return `<button type="button" data-tab="${k}" aria-pressed="${tab === k}">${esc(NOME_SUB[k] || SEC[k]?.nome || k)}${n ? ` <b>${n}</b>` : ''}</button>`; }).join('')}</div>`;
}
function barraCel(){
  const l = [['hoje', 'Hoje']];
  if(pode('clientes')) l.push(['clientes', 'Clientes']);
  if(pode('rotina')) l.push(['rotina', 'Rotina']); else if(pode('comprar')) l.push(['comprar', 'Compras']);
  if(admin()) l.push(['painel', 'Números']); else if(pode('vmclub')) l.push(['vmclub', 'Assinantes']); else l.push(['ideias', 'Anotações']);
  const grupoDe = k => (GRUPOS_SUB.find(g => g.includes(k)) || [k])[0];
  return l.map(([k, n]) => `<button type="button" data-tab="${k}" ${grupoDe(tab) === grupoDe(k) || tab === k ? 'aria-current="page"' : ''}>${IC(ICONES[k] || ICONES.painel || '')}<span>${n}</span></button>`).join('') + `<button type="button" id="barraMais">${IC('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>')}<span>Mais</span></button>`;
}

/* ================= AGENDA (lê os agendamentos que o robô Bold baixa do Cash Barber; sem R$) ================= */
// Cash Barber não tem API: a agenda mostra o que o Bold importou (Relatório 03). Duração não vem no relatório: cada horário ocupa 30 min.
let agDia = hoje(), agModo = 'dia', agBarb = '', agFiltro = 'todos', agCanc = false, agLin = {}, agCarr = {}, agPronto = {}, agErro = '', agApp = {}, agAppOk = true, agEd = null, agForca = false;
const AG_SEM = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const agSeg = d => { const w = new Date(d + 'T12:00').getDay(); return addDias(d, -(w === 0 ? 6 : w - 1)); };
const agHora = x => String(x.dados.dh || '').slice(11, 16) || '00:00';
const agMin = h => (+h.slice(0, 2)) * 60 + (+h.slice(3, 5) || 0);
const agHH = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const agProf = p => { const n = canonBarb(p); return /^vin[ií]cius\b/i.test(n) ? 'Vinicius' : n; };
// situação de cada horário: cor e texto (o que a recepção precisa saber de bate-olho)
function agSit(x){
  const st = x.dados.status || '', sc = x.dados.scli || '';
  if(/faltou/i.test(sc)) return { k: 'ft', t: 'Faltou' };
  if(/cancel/i.test(st) || /cancel/i.test(sc)) return { k: 'cn', t: 'Cancelado' };
  if(/finaliz/i.test(st)) return { k: 'fi', t: 'Atendido' };
  if(/confirm/i.test(sc)) return { k: 'ok', t: 'Confirmado' };
  if(/enviado/i.test(sc)) return { k: 'env', t: 'Mensagem enviada' };
  return { k: 'ag', t: 'Não confirmado' };
}
const agClub = x => /^s/i.test(x.dados.clube || '');
async function carregarAgenda(seg){
  if(agCarr[seg] && Date.now() - agCarr[seg] < 5 * 60000) return; agCarr[seg] = Date.now();
  const r = await sb.from('cb_registros').select('chave,dia,dados,importado_em').eq('tipo', 'agendamentos').gte('dia', seg).lte('dia', addDias(seg, 6)).range(0, 2999);
  if(r.error){ agPronto[seg] = true; agErro = r.error.message; return; }
  agErro = ''; for(const k of Object.keys(agLin)) if(agLin[k].dia >= seg && agLin[k].dia <= addDias(seg, 6)) delete agLin[k];
  for(const x of r.data) agLin[x.chave] = x;
  const fim = addDias(seg, 6), q = await sb.from('agenda_app').select('*').gte('dia', seg).lte('dia', fim).range(0, 1999);
  if(q.error) agAppOk = !/does not exist|relation|schema cache/i.test(q.error.message);
  else { agAppOk = true; for(const k of Object.keys(agApp)) if(agApp[k].dia >= seg && agApp[k].dia <= fim) delete agApp[k]; for(const x of q.data) agApp[x.id] = x; }
  agPronto[seg] = true;
}
// horário marcado no app vira um registro no mesmo formato do Cash Barber (aparece em roxo)
const AG_ST_APP = { Agendado: ['Agendado', 'Aguardando'], Confirmado: ['Agendado', 'Confirmado'], Atendido: ['Finalizado', 'Confirmado'], Faltou: ['Cancelado', 'Faltou'], Cancelado: ['Cancelado', 'Cancelado'] };
function agDoApp(r){ const [st, sc] = AG_ST_APP[r.status] || AG_ST_APP.Agendado, k = normCab(r.cliente), tel = normTel(r.telefone);
  const club = assin.some(a => (tel && a.telefone === tel) || normCab(a.nome) === k);
  return { chave: 'app|' + r.id, dia: r.dia, importado_em: '', app: r, dados: { prof: r.barbeiro, cliente: r.cliente, origem: 'VM app', clube: club ? 'Sim' : 'Não', status: st, scli: sc, dh: r.dia + ' ' + r.hora } }; }
const agEntre = (de, ate) => [...Object.values(agLin).filter(x => x.dia >= de && x.dia <= ate), ...Object.values(agApp).filter(r => r.dia >= de && r.dia <= ate).map(agDoApp)];
const agDoDia = d => agEntre(d, d);
function agCols(lista){
  const S = new Set(lista.map(x => agProf(x.dados.prof)).filter(Boolean));
  for(const b of barbs) if(b.ativo !== false && b.perf_aparece !== false) S.add(b.nome);
  if(!barbs.length) BARB_OFICIAIS.forEach(n => S.add(n));
  return [...S].filter(n => n !== 'Vinicius' || lista.some(x => agProf(x.dados.prof) === 'Vinicius')).sort((a, b) => (a === 'Vinicius') - (b === 'Vinicius') || a.localeCompare(b, 'pt-BR'));
}
function agPassa(x){
  const s = agSit(x).k;
  if(agFiltro === 'club') return agClub(x) && s !== 'cn';
  if(agFiltro === 'avulso') return !agClub(x) && s !== 'cn';
  if(agFiltro === 'naoconf') return s === 'ag' || s === 'env';
  if(agFiltro === 'fi') return s === 'fi';
  if(agFiltro === 'ft') return s === 'ft';
  if(agFiltro === 'cn') return s === 'cn';
  return s !== 'cn' || agCanc;
}
function agZap(x){
  const nome = nomeAg(x.dados.cliente), tel = x.app ? normTel(x.app.telefone) : telPorNome(nome); if(!tel) return '';
  const quando = x.dia === hoje() ? 'hoje' : x.dia === addDias(hoje(), 1) ? 'amanhã' : AG_SEM[new Date(x.dia + 'T12:00').getDay()].toLowerCase() + ' (' + fmtData(x.dia).slice(0, 5) + ')';
  const txt = `Olá, ${primeiro(nome)}! Aqui é da VM BARBEARIA. Passando para confirmar seu horário ${quando} às ${agHora(x)} com ${agProf(x.dados.prof)}. Podemos confirmar?`;
  return `<a class="btn ag-zap" href="${esc(waTxt({ telefone: tel }, txt))}" target="_blank" rel="noopener" ${lg('Agenda', 'Confirmar horário', nome, tel)} title="Confirmar pelo WhatsApp">Confirmar</a>`;
}
function agCard(x){
  const s = agSit(x), nome = nomeAg(x.dados.cliente) || 'Cliente', tel = x.app ? normTel(x.app.telefone) : telPorNome(nome), fut = x.dia > hoje() || (x.dia === hoje() && agMin(agHora(x)) >= new Date().getHours() * 60 + new Date().getMinutes() - 30);
  return `<div class="ag-c ag-${s.k}${x.app ? ' ag-vm' : ''}" ${x.app ? `data-agapp="${esc(x.app.id)}"` : `data-ficha="${esc(nome)}" data-fichatel="${esc(tel)}"`} role="button" tabindex="0" title="${esc(nome)} · ${esc(s.t)}${x.app ? ' · marcado no app' : ''}">
    <div class="ag-c1"><b>${esc(agHora(x))}</b>${agClub(x) ? '<span class="ag-club">Club</span>' : ''}</div>
    <div class="ag-nm">${esc(nome)}</div>${x.app && x.app.servico ? `<div class="ag-sv">${esc(x.app.servico)}</div>` : ''}
    <div class="ag-c2"><span>${esc(s.t)}${x.app ? ' · marcado no app VM' : /recep/i.test(x.dados.origem || '') ? ' · recepção' : /app/i.test(x.dados.origem || '') ? ' · app' : ''}</span>${fut && (s.k === 'ag' || s.k === 'env') ? agZap(x) : ''}</div></div>`;
}
function agNav(){
  const d = new Date(agDia + 'T12:00'), seg = agSeg(agDia);
  const tit = agModo === 'dia' ? `${['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'][d.getDay()]}, <em>${d.getDate()} ${(m => m.charAt(0).toUpperCase() + m.slice(1))(nomeMes(agDia.slice(0, 7)))}.</em> ${d.getFullYear()}`
    : `Semana de <em>${fmtData(seg).slice(0, 5)}</em> a ${fmtData(addDias(seg, 6)).slice(0, 5)}`;
  return `<div class="ag-nav"><h2>${tit}</h2><div class="ag-navb">
    <button type="button" class="btn g" data-agpasso="-1" aria-label="Anterior">‹</button>
    <button type="button" class="btn g" data-agpasso="0">Hoje</button>
    <button type="button" class="btn g" data-agpasso="1" aria-label="Próximo">›</button>
    <button type="button" class="btn ag-novo" data-agnovo="">+ Agendar</button>
    <input type="date" id="agData" value="${esc(agDia)}" aria-label="Escolher dia">
    <div class="filt ag-modo"><button type="button" data-agmodo="dia" aria-pressed="${agModo === 'dia'}">Dia</button><button type="button" data-agmodo="semana" aria-pressed="${agModo === 'semana'}">Semana</button></div></div></div>`;
}
function viewAgenda(){
  const cab = `<div class="hd"><div><p class="eyebrow">Horários do Cash Barber</p><h1>Agenda</h1></div></div>${brush}`;
  if(!gestao()) return cab + '<div class="empty">A agenda é da recepção e do dono.</div>';
  if(!cbOk) return cab + `<div class="empty">Falta preparar o banco dos relatórios do Cash Barber (schema-cashbarber.sql).</div>`;
  const seg = agSeg(agDia);
  if(!agPronto[seg]) return cab + agNav() + '<div class="empty">Carregando a agenda…</div>';
  if(agErro) return cab + agNav() + `<div class="empty">Não deu para carregar: ${esc(agErro)}</div>`;
  const semana = agEntre(seg, addDias(seg, 6));
  const ult = semana.reduce((m, x) => x.importado_em > m ? x.importado_em : m, '');
  const rodape = `<p class="count ag-rod">${ult ? `Atualizado em ${new Date(ult).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} pelo robô Bold.` : ''} Quem marca, remarca ou cancela continua sendo o Cash Barber; aqui aparece depois da próxima atualização${admin() ? ' (ou use "Atualizar planilhas agora" no Dashboard)' : ''}. Toque num cliente para ver a ficha${agAppOk ? ' e num espaço vazio para agendar (fica só no app, em roxo; não vai para o Cash Barber)' : ''}.</p>`;
  return cab + agNav() + (agModo === 'semana' ? agSemana(semana, seg) : agDiaView(agDoDia(agDia))) + rodape;
}
function agDiaView(lista){
  const ativos = lista.filter(x => agSit(x).k !== 'cn'), n = k => lista.filter(x => agSit(x).k === k).length;
  const K = [['todos', ativos.length, 'agendamentos', ''], ['club', ativos.filter(agClub).length, 'com VM Club', 'up'], ['avulso', ativos.filter(x => !agClub(x)).length, 'sem Club', ''],
    ['naoconf', n('ag') + n('env'), 'não confirmados', 'mid'], ['fi', n('fi'), 'atendidos', 'up'], ['ft', n('ft'), 'faltaram', 'down'], ['cn', n('cn'), 'cancelados', '']];
  const kp = `<div class="hj-kpis ag-kpis">${K.map(([k, v, t, c]) => `<button type="button" class="hj-k ${c ? 'hj-k-' + c : ''}" data-agfil="${k}" aria-pressed="${agFiltro === k}"><strong>${v}</strong><span>${t}</span></button>`).join('')}</div>`;
  let cols = agCols(lista); const barbsF = `<div class="filt ag-bf"><button type="button" data-agb="" aria-pressed="${!agBarb}">Todos</button>${cols.map(c => `<button type="button" data-agb="${esc(c)}" aria-pressed="${agBarb === c}">${esc(c)}</button>`).join('')}</div>`;
  if(agBarb) cols = cols.filter(c => c === agBarb);
  const vis = lista.filter(agPassa);
  if(!lista.length) return kp + barbsF + `<div class="empty">Nenhum agendamento importado para este dia.${agDia > hoje() ? '<br>Se já tem cliente marcado, o robô ainda não trouxe os próximos dias do Cash Barber.' : ''}</div>`;
  const mins = vis.map(x => agMin(agHora(x))), ini = Math.min(9 * 60, ...mins.map(m => m - m % 30)), fim = Math.max(20 * 60, ...mins.map(m => m - m % 30 + 30));
  const slots = []; for(let m = ini; m < fim; m += 30) slots.push(m);
  const agora = agDia === hoje() ? new Date().getHours() * 60 + new Date().getMinutes() : -1;
  const porC = {}; for(const c of cols){ const l = lista.filter(x => agProf(x.dados.prof) === c); porC[c] = { l, at: l.filter(x => agSit(x).k !== 'cn'), vis: l.filter(agPassa) }; }
  const vg = c => vagasDe(c);
  const head = cols.map(c => { const a = porC[c].at, mm = a.map(x => agMin(agHora(x))), oc = vg(c) ? Math.round(a.length / vg(c) * 100) : null;
    return `<div class="ag-h"><b>${esc(c)}</b><small>${a.length} agend.${oc !== null ? ` · ${oc}% ocupado` : ''}</small>${mm.length ? `<small>${agHH(Math.min(...mm))} às ${agHH(Math.max(...mm) + 30)}</small>` : '<small>sem horários</small>'}${oc !== null ? `<i class="ag-oc"><i style="width:${Math.min(100, oc)}%" class="${oc >= 85 ? 'up' : oc >= 50 ? 'mid' : 'down'}"></i></i>` : ''}</div>`; }).join('');
  const linhas = slots.map(m => {
    const cel = cols.map(c => { const a = porC[c].at.map(x => agMin(agHora(x))), q = porC[c].vis.filter(x => { const t = agMin(agHora(x)); return t >= m && t < m + 30; });
      const livre = !q.length && a.length && m > Math.min(...a) && m < Math.max(...a) && !porC[c].at.some(x => { const t = agMin(agHora(x)); return t < m && t + 30 > m; });
      return `<div class="ag-cel${livre && agFiltro === 'todos' ? ' ag-livre' : ''}" data-agnovo="${esc(c)}|${agHH(m)}" title="Toque para agendar ${esc(c)} às ${agHH(m)}">${q.sort((a, b) => agHora(a).localeCompare(agHora(b))).map(agCard).join('')}${livre && agFiltro === 'todos' ? '<span>livre</span>' : ''}</div>`; }).join('');
    return `<div class="ag-t${agora >= m && agora < m + 30 ? ' ag-agora' : ''}">${agHH(m)}</div>${cel}`; }).join('');
  const leg = `<p class="ag-leg"><span class="ag-ok">Confirmado</span><span class="ag-env">Mensagem enviada</span><span class="ag-ag">Não confirmado</span><span class="ag-fi">Atendido</span><span class="ag-ft">Faltou</span><span class="ag-vm">Marcado no app</span>${agFiltro === 'todos' ? `<label><input type="checkbox" id="agCanc" ${agCanc ? 'checked' : ''}> mostrar cancelados</label>` : ''}</p>`;
  return kp + barbsF + leg + `<div class="ag-wrap"><div class="ag-grid" style="grid-template-columns:58px repeat(${cols.length},minmax(150px,1fr))"><div class="ag-h ag-h0"></div>${head}${linhas}</div></div>`;
}
function agSemana(semana, seg){
  const dias = []; for(let i = 0; i < 7; i++){ const d = addDias(seg, i); if(i < 6 || semana.some(x => x.dia === d)) dias.push(d); }
  const at = semana.filter(x => agSit(x).k !== 'cn'), cols = agCols(semana);
  const cel = (l, d) => { const n = l.length, nc = l.filter(x => ['ag', 'env'].includes(agSit(x).k)).length, ft = l.filter(x => agSit(x).k === 'ft').length;
    return `<button type="button" class="ag-sc${d === hoje() ? ' ag-hoje' : ''}" data-agir="${d}"><b>${n || '–'}</b>${nc && d >= hoje() ? `<small class="t-mid">${nc} não conf.</small>` : ''}${ft ? `<small class="t-down">${ft} falta${ft > 1 ? 's' : ''}</small>` : ''}</button>`; };
  const linhas = cols.map(c => `<div class="ag-sb">${esc(c)}</div>${dias.map(d => cel(at.filter(x => x.dia === d && agProf(x.dados.prof) === c), d)).join('')}<div class="ag-st">${at.filter(x => agProf(x.dados.prof) === c).length}</div>`).join('');
  const tot = `<div class="ag-sb"><b>Total</b></div>${dias.map(d => `<div class="ag-st">${at.filter(x => x.dia === d).length}</div>`).join('')}<div class="ag-st"><b>${at.length}</b></div>`;
  const cab = `<div class="ag-sh"></div>${dias.map(d => `<button type="button" class="ag-sh${d === hoje() ? ' ag-hoje' : ''}" data-agir="${d}">${AG_SEM[new Date(d + 'T12:00').getDay()]} <b>${fmtData(d).slice(0, 5)}</b></button>`).join('')}<div class="ag-sh">Semana</div>`;
  const nc = at.filter(x => x.dia >= hoje() && ['ag', 'env'].includes(agSit(x).k)).length;
  return `<div class="hj-kpis ag-kpis"><div class="hj-k"><strong>${at.length}</strong><span>agendamentos na semana</span></div><div class="hj-k hj-k-up"><strong>${at.filter(agClub).length}</strong><span>com VM Club</span></div><div class="hj-k hj-k-mid"><strong>${nc}</strong><span>ainda não confirmados</span></div><div class="hj-k hj-k-down"><strong>${at.filter(x => agSit(x).k === 'ft').length}</strong><span>faltaram</span></div></div>
  ${semana.length ? `<div class="ag-wrap"><div class="ag-sem" style="grid-template-columns:130px repeat(${dias.length},minmax(84px,1fr)) 80px">${cab}${linhas}${tot}</div></div><p class="count">Toque num dia para abrir a agenda detalhada.</p>` : '<div class="empty">Nenhum agendamento importado nesta semana.</div>'}`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-agpasso],[data-agmodo],[data-agfil],[data-agb],[data-agir]'); if(!t) return;
  if(t.dataset.agpasso !== undefined){ const p = +t.dataset.agpasso; agDia = !p ? hoje() : addDias(agDia, p * (agModo === 'semana' ? 7 : 1)); if(agModo === 'dia' && p && new Date(agDia + 'T12:00').getDay() === 0 && !agDoDia(agDia).length) agDia = addDias(agDia, p); }
  if(t.dataset.agmodo) agModo = t.dataset.agmodo;
  if(t.dataset.agfil) agFiltro = agFiltro === t.dataset.agfil ? 'todos' : t.dataset.agfil;
  if(t.dataset.agb !== undefined) agBarb = t.dataset.agb;
  if(t.dataset.agir){ agDia = t.dataset.agir; agModo = 'dia'; }
  render();
});
document.addEventListener('change', e => { if(e.target.id === 'agData' && e.target.value){ agDia = e.target.value; render(); } if(e.target.id === 'agCanc'){ agCanc = e.target.checked; render(); } });
document.addEventListener('keydown', e => { if(e.key === 'Enter' && e.target.classList && e.target.classList.contains('ag-c')) e.target.click(); });

// ---- Agendar pelo app (tabela agenda_app; não vai para o Cash Barber) ----
function agConflito(o){ return agEntre(o.dia, o.dia).filter(x => agSit(x).k !== 'cn' && agProf(x.dados.prof) === o.barbeiro && agHora(x) === o.hora && !(x.app && agEd && x.app.id === agEd.id)); }
function agAbrir(prof, hora, id){
  atual = null; cliAtual = null; agForca = false;
  if(!agAppOk){ $('#frm').innerHTML = `<h2>Agendar pelo app</h2><p>Falta preparar o banco: rode o arquivo <b>schema-agenda-app.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a> (copiar tudo, colar e clicar em Run). Depois recarregue o app.</p><div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Fechar</button></div></div>`; $('#dlg').showModal(); return; }
  const r = id ? agApp[id] : null; agEd = r || null;
  const cols = agCols(agDoDia(agDia)), b = r ? r.barbeiro : prof || agBarb || cols[0] || '';
  let h = r ? r.hora : hora; if(!h){ const n = new Date(), m = agDia === hoje() ? n.getHours() * 60 + n.getMinutes() + 30 - (n.getMinutes() % 30) : 9 * 60; h = agHH(Math.min(Math.max(m, 9 * 60), 20 * 60)); }
  const horas = []; for(let m = 7 * 60; m <= 22 * 60; m += 10) horas.push(agHH(m)); if(!horas.includes(h)) horas.push(h); horas.sort();
  const serv = SERVICOS.filter(x => x.tipo !== 'rotina').map(x => x.nome);
  $('#frm').innerHTML = `<h2>${r ? 'Horário marcado no app' : 'Agendar'} · <span style="color:var(--teal)">${esc(fmtData(r ? r.dia : agDia))}</span></h2>
  <p class="count" style="margin:0">Fica só no nosso app (aparece em roxo na agenda). Não vai para o Cash Barber.</p>
  <label>Cliente<input id="agCli" maxlength="80" autocomplete="off" value="${esc(r ? r.cliente : '')}" placeholder="Digite o nome para buscar"></label><div id="agSug" class="ag-sug"></div>
  <div class="two"><label>WhatsApp<input id="agTel" inputmode="tel" maxlength="20" value="${esc(r ? fmtTel(r.telefone) : '')}" placeholder="(16) 99999-9999"></label>
  <label>Barbeiro<select id="agBar">${[...new Set([...cols, b].filter(Boolean))].map(c => `<option ${c === b ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label></div>
  <div class="two"><label>Dia<input id="agDiaF" type="date" value="${esc(r ? r.dia : agDia)}"></label><label>Horário<select id="agHor">${horas.map(x => `<option ${x === h ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
  <label>Serviço<input id="agServ" maxlength="60" list="agServL" value="${esc(r ? r.servico : '')}" placeholder="Ex.: Corte e barba"></label><datalist id="agServL">${serv.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
  ${r ? `<label>Situação<select id="agSt">${Object.keys(AG_ST_APP).map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select></label>` : ''}
  <label>Observação<input id="agObs" maxlength="200" value="${esc(r ? r.obs : '')}"></label>
  <p id="agAviso" class="ag-aviso" hidden></p>
  ${r && r.criado_nome ? `<p style="margin:0;font-size:12.5px;color:var(--mut)">Marcado por ${esc(r.criado_nome)}</p>` : ''}
  <div class="acts"><div>${r ? '<button type="button" class="btn d" id="agDel">Apagar</button>' : ''}</div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="agSalvar">${r ? 'Salvar' : 'Agendar'}</button></div></div>`;
  $('#dlg').showModal(); agAvisa(); if(!r) setTimeout(() => $('#agCli').focus(), 50);
}
function agLe(){ return { dia: $('#agDiaF').value, hora: $('#agHor').value, barbeiro: $('#agBar').value, cliente: $('#agCli').value.trim(), telefone: normTel($('#agTel').value) || soDig($('#agTel').value), servico: $('#agServ').value.trim(), obs: $('#agObs').value.trim(), ...($('#agSt') ? { status: $('#agSt').value } : {}) }; }
function agAvisa(){ const el = $('#agAviso'); if(!el) return; const o = agLe(), c = o.dia && o.hora ? agConflito(o) : []; agForca = false;
  el.hidden = !c.length; el.innerHTML = c.length ? `Atenção: ${esc(o.barbeiro)} já tem ${c.map(x => esc(nomeAg(x.dados.cliente)) + (x.app ? ' (app)' : ' (Cash Barber)')).join(', ')} às ${esc(o.hora)}.` : '';
  const b = $('#agSalvar'); if(b) b.textContent = agEd ? 'Salvar' : 'Agendar'; }
async function agSalvar(){
  const o = agLe(), b = $('#agSalvar');
  if(!o.cliente) return toast('Escreva o nome do cliente.'); if(!o.dia || !o.hora || !o.barbeiro) return toast('Escolha dia, horário e barbeiro.');
  if(agConflito(o).length && !agForca){ agForca = true; b.textContent = 'Marcar mesmo assim'; $('#agAviso').hidden = false; return; }
  b.disabled = true;
  const r = agEd ? await sb.from('agenda_app').update(o).eq('id', agEd.id).select() : await sb.from('agenda_app').insert({ ...o, status: 'Agendado', criado_por: eu.id, criado_nome: eu.nome || '' }).select();
  b.disabled = false; if(r.error) return toast('Erro: ' + r.error.message);
  const n = (r.data && r.data[0]) || { ...agEd, ...o }; agApp[n.id] = n; $('#dlg').close(); toast(agEd ? 'Salvo' : 'Agendado no app'); agEd = null; agDia = n.dia; render();
}
async function agApagar(){ const b = $('#agDel'); if(b.dataset.ok !== '1'){ b.dataset.ok = '1'; b.textContent = 'Toque de novo para apagar'; return; }
  const r = await sb.from('agenda_app').delete().eq('id', agEd.id); if(r.error) return toast('Erro: ' + r.error.message); delete agApp[agEd.id]; agEd = null; $('#dlg').close(); toast('Apagado'); render(); }
function agSugestoes(){ const q = normCab($('#agCli').value), el = $('#agSug'); if(!el) return; if(q.length < 2){ el.innerHTML = ''; return; }
  const vistos = new Set(), l = [];
  for(const c of [...assin, ...clientes]){ if(!c.nome || !normCab(c.nome).includes(q)) continue; const k = normCab(c.nome) + '|' + (c.telefone || ''); if(vistos.has(k)) continue; vistos.add(k); l.push(c); if(l.length >= 6) break; }
  el.innerHTML = l.map(c => `<button type="button" data-agsug="${esc(c.nome)}" data-agsugtel="${esc(c.telefone || '')}"><b>${esc(c.nome)}</b>${c.telefone ? `<small>${esc(fmtTel(c.telefone))}</small>` : ''}${c.plano ? '<small>VM Club</small>' : ''}</button>`).join(''); }
document.addEventListener('click', e => {
  const s = e.target.closest('[data-agsug]'); if(s){ $('#agCli').value = s.dataset.agsug; if(s.dataset.agsugtel) $('#agTel').value = fmtTel(s.dataset.agsugtel); $('#agSug').innerHTML = ''; return; }
  if(e.target.closest('#agSalvar')) return agSalvar(); if(e.target.closest('#agDel')) return agApagar();
  const ap = e.target.closest('[data-agapp]'); if(ap && !e.target.closest('a')) return agAbrir('', '', ap.dataset.agapp);
  const nv = e.target.closest('[data-agnovo]'); if(nv && !e.target.closest('.ag-c,a')){ const [p, h] = nv.dataset.agnovo.split('|'); agAbrir(p || '', h || ''); }
});
document.addEventListener('input', e => { if(e.target.id === 'agCli') agSugestoes(); });
document.addEventListener('change', e => { if(['agDiaF', 'agHor', 'agBar'].includes(e.target.id)) agAvisa(); });

/* ================= FICHA COMPLETA DO CLIENTE (tudo de uma pessoa num lugar só, sem R$) ================= */
let fichaAtual = null;
async function abrirFicha(nome, tel){
  fichaAtual = { nome, tel: normTel(tel) || '' };
  $('#frm').innerHTML = `<h2>${esc(nome || 'Cliente')}</h2><p class="count">Carregando a ficha…</p>`; if(!$('#dlg').open) $('#dlg').showModal();
  if(gestao() && !cbCarr){ cbCarr = true; await carregarCB(); }
  if(gestao() && contOk && !contatosRec.length) await carregarContatos();
  if(gestao() && !evCarr && pode('vmclub')) await carregarEv();
  if(fichaAtual && fichaAtual.nome === nome) $('#frm').innerHTML = fichaHTML(nome, fichaAtual.tel);
}
function fichaHTML(nome, tel){
  const n = normCab(nome || ''), mesmo = (nm, t) => (tel && t && normTel(t) === tel) || (nm && normCab(nm) === n);
  const c = clientes.find(x => mesmo(x.nome, x.telefone));
  const a = assin.find(x => mesmo(x.nome, x.telefone));
  tel = tel || c?.telefone || a?.telefone || '';
  const ag = cbDe('agendamentos').filter(x => normCab(nomeAg(x.dados.cliente)) === n);
  const fin_ = ag.filter(x => /finaliz/i.test(x.dados.status || '')), falt = ag.filter(x => /faltou/i.test(x.dados.scli || '')), canc_ = ag.filter(x => /cancel/i.test(x.dados.status || '') && !/faltou/i.test(x.dados.scli || ''));
  const porMes = {}; for(const x of fin_) porMes[x.dia.slice(0, 7)] = (porMes[x.dia.slice(0, 7)] || 0) + 1;
  const prof = {}; for(const x of fin_) prof[x.dados.prof] = (prof[x.dados.prof] || 0) + 1;
  const profTop = Object.entries(prof).sort((x, y) => y[1] - x[1])[0];
  const ultAg = ag.slice().sort((x, y) => (y.dados.dh || '').localeCompare(x.dados.dh || ''))[0];
  const pc = cbDe('precancel').find(x => normCab(x.dados.nome || '') === n);
  const cm = cbDe('cancmotivo').filter(x => mesmo(x.dados.nome, x.dados.tel)).sort((x, y) => (y.dia || '').localeCompare(x.dia || ''))[0];
  const cc = canc.find(x => mesmo(x.nome, x.telefone));
  const rec = cbDe('recompras').filter(x => mesmo(x.dados.nome, x.dados.tel));
  const ind = indic.filter(i => mesmo(i.assinante_nome, i.assinante_tel)), indPor = indic.find(i => mesmo(i.convidado_nome, i.convidado_tel));
  const cont = contatosRec.filter(x => mesmo(x.alvo_nome, x.alvo_tel)).slice(0, 8);
  const meses = []; for(let k = 5; k >= 0; k--) meses.push(addMes(anoMes(), -k));
  const maxM = Math.max(1, ...meses.map(m => porMes[m] || 0));
  const statusClub = a ? (pc && /aguard/i.test(pc.dados.status || '') ? ['down', 'Quer cancelar'] : /atras/i.test(a.status) ? ['mid', 'Pagamento atrasado'] : ['up', 'Em dia']) : cc ? ['down', 'Cancelou'] : null;
  const usoMes = a ? (porMes[anoMes()] || 0) : 0, up = a ? regraUp(a.plano, usoMes) : null;
  const pessoal = [c?.nascimento, c?.corte, c?.preferencia, c?.aguardando, c?.obs].some(Boolean) || rec.length;
  const linha = (k, v) => v ? `<div class="fc-pi"><span>${k}</span><span>${v}</span></div>` : '';
  const zap = tel ? `<a class="btn wa" href="${esc(waTxt({ telefone: tel }, `Olá, ${primeiro(nome)}! Aqui é da VM Barbearia.`))}" target="_blank" rel="noopener" ${lg('Ficha', 'Conversa', nome, tel)}>WhatsApp</a>` : '';
  return `<div class="fc-top"><div><h2>${esc(nome)}</h2><p class="count">${tel ? esc(fmtTel(tel)) : 'sem telefone'}${c?.cadastro ? ' · cliente desde ' + esc(fmtData(c.cadastro)) : ''}</p></div>${zap}</div>
  ${statusClub || up ? `<div class="fc-selos">${statusClub ? `<span class="fc-s fc-${statusClub[0]}">VM Club: ${esc(statusClub[1])}</span>` : ''}${up ? `<span class="selo-up">Oferecer upgrade para ${esc(up.para)}</span>` : ''}${c && niverHoje(c) ? '<span class="fc-s fc-up">Aniversário hoje</span>' : ''}</div>` : ''}
  <div class="fc-grid">
    <div class="fc-b"><h3>Visitas</h3><div class="fc-meses">${meses.map(m => `<div><i style="height:${Math.round((porMes[m] || 0) / maxM * 100)}%"></i><b>${porMes[m] || 0}</b><span>${esc(nomeMes(m))}</span></div>`).join('')}</div>
      <div class="fc-p">${linha('Última visita', esc(fmtData(c?.ultima_visita || ultAg?.dia || '')))}${linha('Barbeiro que mais atende', profTop ? esc(profTop[0]) + ` (${profTop[1]}x)` : (c?.barbeiro ? esc(c.barbeiro) : ''))}${linha('Faltas', falt.length ? `<b class="t-down">${falt.length}</b>` : '0')}${linha('Cancelou agendamento', canc_.length || '0')}</div>
      ${!ag.length ? '<p class="count">Sem agendamentos nos relatórios dos últimos meses.</p>' : ''}</div>
    <div class="fc-b"><h3>VM Club</h3><div class="fc-p">${a ? linha('Plano', esc(a.plano)) + linha('Vencimento', esc(fmtData(a.vencimento))) + linha('Usou este mês', usoMes + (/start/i.test(a.plano) ? ' de 4' : '')) : linha('Plano', cc ? esc(cc.plano) + ' (cancelado)' : 'Não é assinante')}
      ${cm ? linha('Motivo do cancelamento', esc(cm.dados.motivo)) : cc?.obs ? linha('Anotação', esc(cc.obs)) : ''}${ind.length ? linha('Indicou', ind.map(i => esc(primeiro(i.convidado_nome)) + (/fechou/i.test(i.status) ? ' ✓' : '')).join(', ')) : ''}${indPor ? linha('Veio indicado por', esc(indPor.assinante_nome)) : ''}</div></div>
    ${pessoal ? `<div class="fc-b"><h3>Pessoal</h3><div class="fc-p">${linha('Aniversário', c?.nascimento ? esc(fmtData(c.nascimento).slice(0, 5)) : '')}${linha('Corte preferido', esc(c?.corte || ''))}${linha('Horário preferido', esc(c?.preferencia || ''))}${linha('Recompra', rec.map(r => esc(r.dados.item)).join(', '))}${linha('Aguardando horário', c?.aguardando ? 'Sim' : '')}</div>
      ${c?.obs ? `<p class="fc-obs">${esc(c.obs)}</p>` : ''}</div>` : ''}
    ${gaFicha(nome, tel)}
    <div class="fc-b"><h3>Últimos contatos</h3>${cont.length ? `<div class="fc-p">${cont.map(x => linha(esc(fmtData(x.dia)) + ' · ' + esc(x.por_nome || ''), esc(x.tipo || x.origem || ''))).join('')}</div>` : '<p class="count">Nenhuma mensagem registrada nos últimos 45 dias.</p>'}</div>
  </div>
  <div class="acts"><div>${c ? `<button type="button" class="btn g" data-fichaedita="${esc(c.id)}">Editar cadastro</button>` : ''}</div><div><button type="button" class="btn g" id="cancel">Fechar</button></div></div>`;
}
document.addEventListener('click', e => { const el = e.target.closest('[data-ficha]'); if(!el || e.target.closest('a.btn,button.btn')) return; e.preventDefault(); abrirFicha(el.dataset.ficha, el.dataset.fichatel || ''); });

/* ================= FATURAMENTO NO PAINEL DO DONO (R$ só para quem vê o Financeiro) ================= */
function blocoFatDono(){
  if(!pode('financeiro')) return '';
  if(!finCarr || !finOk) return '';
  if(!fin.length) return `<div class="chart fat-dono"><h3>Faturamento</h3><p class="vazio">Importe o relatório financeiro para ver o faturamento aqui. <button type="button" class="lnk" data-tab="importar">Importar</button></p></div>`;
  const m = anoMes(), ma = addMes(m, -1), dia = +hoje().slice(8, 10), diasMes = +ultDia(m).slice(8, 10);
  const S = finStats(fin.filter(f => f.dia >= m + '-01' && f.dia <= hoje()));
  const P = finStats(fin.filter(f => f.dia >= ma + '-01' && f.dia <= ma + '-' + String(Math.min(dia, +ultDia(ma).slice(8, 10))).padStart(2, '0')));
  const PT = finStats(fin.filter(f => f.dia.slice(0, 7) === ma));
  const ultImp = fin.reduce((x, f) => f.dia > x ? f.dia : x, '');
  const proj = projCasa(m).proj; // mesma conta em todo o app
  const dl = (a, b) => { if(!b) return ''; const d = Math.round((a - b) / b * 100); return d ? `<span class="${d > 0 ? 't-up' : 't-down'}">${seta(d > 0)} ${d > 0 ? '+' : ''}${d}%</span> vs mesmo dia de ${esc(nomeMes(ma))}` : `igual a ${esc(nomeMes(ma))}`; };
  const k = (v, t, s) => `<div class="kpi"><strong>${v}</strong><span>${t}</span>${s ? `<small>${s}</small>` : ''}</div>`;
  return `<h2 class="s">Faturamento <button class="lnk" type="button" data-tab="financeiro">ver Financeiro</button></h2>
  <div class="kpis fat-dono">${k(brl(S.total, 0), `faturamento de ${esc(nomeMes(m, 1))}`, dl(S.total, P.total))}${k(brl(proj, 0), 'projeção do mês', `${esc(nomeMes(ma))} fechou em ${brl(PT.total, 0)}`)}${k(brl(S.comR, 0), 'comandas', `${S.pagas} avulsos · ${dl(S.comR, P.comR)}`)}${k(brl(S.assR, 0), 'assinaturas VM Club', dl(S.assR, P.assR))}${k(brl(S.ticket, 2), 'ticket médio do avulso', `${esc(nomeMes(ma))}: ${brl(PT.ticket, 2)}`)}</div>
  ${ultImp && ultImp < addDias(hoje(), -2) ? `<p class="count">Dados até ${esc(fmtData(ultImp))}. Importe o relatório financeiro para atualizar.</p>` : ''}`;
}

/* ================= ATUALIZAR PLANILHAS AGORA (Painel do dono → Bold no Mac) ================= */
const LIMITE_MANUAL_DIA = 2;
let bCmd = null, bCmdHoje = 0, bCmdOk = true, bCmdCarr = false, bCmdTimer = null, bCmdUlt = null, bCmdVisto = {};
// horário em que o Bold (Mac) atende os pedidos; fora disso o pedido fica na fila
// pedido dele 07/12: botão funciona a qualquer hora e sem limite; robô olha os pedidos a cada 1 minuto (rodadas automáticas 07h, 13h e 18h)
const boldNoHorario = () => true;
const hhmm = d => new Date(d).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dataHora = d => { const x = new Date(d), dd = diasEntre(iso(x), hoje()); return (dd === 0 ? 'hoje' : dd === 1 ? 'ontem' : x.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })) + ' às ' + hhmm(x); };
const cmdAtivo = c => c && (c.status === 'pendente' || c.status === 'rodando');
async function carregarCmd(){
  const r = await sb.from('bold_comandos').select('*').order('pedido_em', { ascending: false }).range(0, 9);
  if(r.error){ bCmdOk = !/does not exist|relation|schema cache/i.test(r.error.message); bCmd = null; return; }
  bCmdOk = true; const ant = bCmd; r.data = r.data.filter(x => !ehPedCom(x) && !(comPed && x.id === comPed.id)); bCmd = r.data[0] || null;
  bCmdUlt = r.data.find(x => (x.status === 'ok' || x.status === 'parcial') && x.fim) || bCmdUlt;
  if(bCmd && bCmd.status === 'rodando'){ const v = bCmdVisto[bCmd.id]; if(!v || v.p !== bCmd.progresso || v.e !== bCmd.etapa) bCmdVisto[bCmd.id] = { p: bCmd.progresso, e: bCmd.etapa, t: Date.now() }; }
  const ini = new Date(hoje() + 'T00:00').getTime(); bCmdHoje = r.data.filter(x => new Date(x.pedido_em).getTime() >= ini && x.status !== 'cancelado').length;
  if(ant && cmdAtivo(ant) && bCmd && bCmd.id === ant.id && !cmdAtivo(bCmd)) toast(bCmd.status === 'ok' ? 'Planilhas atualizadas!' : bCmd.status === 'erro' ? 'Planilhas não atualizadas. Veja no Robô Bold.' : 'Planilhas atualizadas com erro. Veja no Robô Bold.');
  vigiaCmd();
}
function vigiaCmd(){
  clearTimeout(bCmdTimer);
  if(cmdAtivo(bCmd) && document.visibilityState === 'visible' && (tab === 'painel' || tab === 'bold' || tab === 'importar')) bCmdTimer = setTimeout(async () => { await carregarCmd(); if(tab === 'painel' || tab === 'bold' || tab === 'importar'){ const el = $('#cmdBox'); if(el) el.outerHTML = blocoAtualizar(); else render(); } }, 4000);
}
document.addEventListener('visibilitychange', () => { if(document.visibilityState === 'visible' && bCmdCarr && cmdAtivo(bCmd)) vigiaCmd(); });
const ROBO_PAUSADO = true; // 11/12: Cash Barber bloqueou o uso do robô; nada no app pede para o Bold acessar o Cash Barber
const avisoRoboPausado = () => `<div class="chart cmd" id="cmdBox"><div class="cmd-top"><div><b>Robô do app</b><p>Baixe as planilhas do Kit e toque aqui: o app lê a pasta Cash Barber, grava tudo e mostra o que entrou, o que veio errado e o que falta.</p></div><button type="button" class="btn pr" data-robo="1">Importar todas (robô)</button></div></div>`;
function blocoAtualizar(){
  if(ROBO_PAUSADO) return admin() ? avisoRoboPausado() : '';
  if(!admin() || !bCmdCarr) return '';
  if(!bCmdOk) return `<div class="chart cmd" id="cmdBox"><div class="cmd-top"><div><b>Atualizar planilhas agora</b><p>Falta preparar o banco: rode o arquivo <b>schema-bold-atualizar.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor</a>.</p></div></div></div>`;
  const c = bCmd, ativo = cmdAtivo(c), resta = Math.max(0, LIMITE_MANUAL_DIA - bCmdHoje);
  const foraH = false, parado = ativo && c.status === 'pendente' && Date.now() - new Date(c.pedido_em) > 3 * 60000;
  const vis = c && bCmdVisto[c.id], travou = ativo && c.status === 'rodando' && ((vis && Date.now() - vis.t > 10 * 60000) || (c.iniciado_em && Date.now() - new Date(c.iniciado_em) > 45 * 60000));
  const pct = ativo ? (c.status === 'pendente' ? 0 : c.progresso) : c && !cmdAtivo(c) && new Date(c.fim || c.pedido_em).getTime() > Date.now() - 3 * 36e5 ? 100 : null;
  const cor = c && !ativo ? (c.status === 'ok' ? 'up' : c.status === 'erro' ? 'down' : 'mid') : 'up';
  const txt = !c ? '' : ativo ? (c.status === 'pendente' ? (parado ? 'O robô não respondeu: o Mac pode estar desligado, dormindo ou sem internet. Abra a tela do Mac e deixe ele acordado.' : 'Pedido enviado. O robô começa em até 1 minuto.') : travou ? `O robô travou em "${c.etapa || 'atualizando'}": pode ser login expirado; abra a janela do robô no Mac.` : (c.etapa || 'Atualizando…'))
    : pct === 100 ? (c.status === 'ok' ? 'Planilhas atualizadas às ' + new Date(c.fim || c.pedido_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : c.status === 'erro' ? 'Deu erro: ' + (c.etapa || 'veja no Robô Bold') : 'Atualizadas com erro em alguma planilha. ' + (c.etapa || '')) : '';
  return `<div class="chart cmd" id="cmdBox"><div class="cmd-top"><div><b>Atualizar planilhas agora</b><p>O Bold abre o Cash Barber no seu Mac, baixa tudo e avisa no celular quando terminar. Funciona a qualquer hora. O robô também atualiza sozinho às 7h, 13h e 18h.</p></div>
    ${ativo ? '<button type="button" class="btn g" id="cmdCancela">Cancelar pedido</button>' : '<button type="button" class="btn y" id="cmdPedir">Atualizar agora</button>'}</div>
    ${pct !== null ? `<div class="cmd-bar"><i class="cmd-${cor}${ativo ? ' cmd-anda' : ''}" style="width:${Math.max(pct, ativo ? 3 : 0)}%"></i></div><div class="cmd-info${parado || travou ? ' cmd-alerta' : ''}"><span>${esc(txt)}</span><b>${pct}%</b></div>` : ''}
    <p class="cmd-ult">${bCmdUlt ? `Última atualização concluída: <b>${esc(dataHora(bCmdUlt.fim))}</b>${bCmdUlt.status === 'parcial' ? ' (com erro em alguma planilha)' : ''}.` : 'Ainda não há atualização concluída pelo botão.'}</p></div>`;
}
async function pedirAtualizacao(){
  if(ROBO_PAUSADO) return toast('Robô pausado. Importe as planilhas manualmente em Importar planilhas.');
  const r = await sb.from('bold_comandos').insert({ status: 'pendente', progresso: 0, etapa: '', pedido_em: new Date().toISOString() });
  if(r.error) return toast('Erro: ' + r.error.message);
  toast('Pedido enviado para o robô.'); await carregarCmd(); render();
}
// ---- para o Bold (no Mac, dentro da página do app logada) ----
// 1) const p = await window.vmBoldPedido()  → {id} do pedido pendente mais antigo, ou null
// 2) await window.vmBoldProgresso(p.id, 40, 'Baixando Agendamentos (3 de 11)')  → marca "rodando" e o %
// 3) no fim: await window.vmBoldRegistrar({...rodada, pedido: p.id}) → fecha o pedido (100%) e manda a notificação
window.vmBoldPedido = async () => {
  try{ const r = await sb.from('bold_comandos').select('id,pedido_em,status,etapa').eq('status', 'pendente').order('pedido_em', { ascending: true }).range(0, 0);
    if(r.error) return null; const c = r.data[0]; if(!c) return null;
    if(Date.now() - new Date(c.pedido_em) > 6 * 36e5){ await sb.from('bold_comandos').update({ status: 'cancelado', etapa: 'Pedido expirou' }).eq('id', c.id); return null; }
    const mc = /^comissoes:(\d{4}-\d{2})/.exec(c.etapa || '');
    return { id: c.id, pedido_em: c.pedido_em, tipo: mc ? 'comissoes' : 'completa', mes: mc ? mc[1] : null }; } catch(x){ return null; }
};
window.vmBoldProgresso = async (id, pct, etapa) => {
  try{ const o = { status: 'rodando', progresso: Math.max(0, Math.min(99, Math.round(Number(pct) || 0))), etapa: String(etapa || '').slice(0, 140) };
    if(o.progresso <= 1) o.iniciado_em = new Date().toISOString();
    const r = await sb.from('bold_comandos').update(o).eq('id', id); return r.error ? { ok: false, erro: r.error.message } : { ok: true }; } catch(x){ return { ok: false, erro: String(x.message || x) }; }
};
/* ================= COMISSÕES: número oficial do fechamento do Cash Barber (aba Gerar comissões > Ranking) ================= */
// O botão "Atualizar comissões" cria um pedido em bold_comandos com etapa 'comissoes:AAAA-MM'. O Bold (no Mac) pega pelo vmBoldPedido(),
// confere se o fechamento do mês já foi gerado no Cash Barber, grava com_pote/com_servicos/com_produtos em bold_perf_mes
// e chama window.vmBoldComOficial(mes, { total, n }) para marcar o mês como oficial. Se não houver fechamento, fecha o pedido com o aviso.
let comMes = '', comPed = null;
const LIMITE_COM_DIA = 4;
const ehPedCom = c => /^comissoes:/.test((c && c.etapa) || '');
const comOficial = () => { try{ return JSON.parse((cfg && cfg.com_oficial) || '{}') || {}; }catch(x){ return {}; } };
// fim do pedido de comissões: ok true/false e um texto curto (ex.: 'Fechamento de novembro ainda não foi gerado no Cash Barber')
window.vmBoldComFim = async (id, ok, resumo, mes) => { try{ await sb.from('bold_comandos').update({ status: ok ? 'ok' : 'erro', progresso: 100, etapa: ('comissoes:' + (mes || '') + ' · ' + String(resumo || '')).slice(0, 140), fim: new Date().toISOString() }).eq('id', id); return { ok: true }; }catch(x){ return { ok: false, erro: String(x.message || x) }; } };
window.vmBoldComOficial = async (mes, info) => {
  try{ if(!/^\d{4}-\d{2}$/.test(mes || '')) return { ok: false, erro: 'mes inválido' };
    const r0 = await sb.from('config').select('valor').eq('chave', 'com_oficial'); let o = {}; try{ o = JSON.parse((r0.data && r0.data[0] && r0.data[0].valor) || '{}') || {}; }catch(x){}
    o[mes] = { em: new Date().toISOString(), total: Number((info && info.total) || 0), n: Number((info && info.n) || 0) };
    const v = JSON.stringify(o), r = await sb.from('config').upsert({ chave: 'com_oficial', valor: v }, { onConflict: 'chave' }); if(!r.error) cfg.com_oficial = v;
    return r.error ? { ok: false, erro: r.error.message } : { ok: true }; } catch(x){ return { ok: false, erro: String(x.message || x) }; }
};
async function carregarPedCom(){
  const r2 = await sb.from('bold_comandos').select('*').order('pedido_em', { ascending: false }).range(0, 19);
  comPed = (r2.data || []).filter(x => ehPedCom(x) || (comPed && x.id === comPed.id))[0] || null;
  if(comPed && cmdAtivo(comPed)) setTimeout(() => { if(tab === 'comissoes') carregarPedCom().then(render); }, 8000);
}
async function pedirComissoes(mes){
  if(ROBO_PAUSADO) return toast('Robô pausado. Importe as planilhas manualmente em Importar planilhas.');
  const ini = new Date(hoje() + 'T00:00').getTime(), r0 = await sb.from('bold_comandos').select('pedido_em,etapa,status').gte('pedido_em', new Date(ini).toISOString()).range(0, 49);
  const r = await sb.from('bold_comandos').insert({ status: 'pendente', progresso: 0, etapa: 'comissoes:' + mes, pedido_em: new Date().toISOString() }).select();
  if(r.error) return toast('Erro: ' + r.error.message);
  comPed = r.data[0]; toast('Pedido enviado para o Bold.'); setTimeout(() => carregarPedCom().then(render), 8000); render();
}
// ---- outros da folha (recepção etc.), pedido 07/12: vêm de Contas a pagar, categoria "funcionário · salário" ou "funcionário · bônus";
// a descrição é o nome da pessoa. Folha do mês M = contas de funcionário que vencem no mês seguinte (como as comissões). Fora do Bold Performance.
const ehCatFunc = c => /^funcion/i.test((c && c.categoria) || '');
function fixosMes(mes){
  const prox = addMes(mes, 1), g = {};
  for(const c of contas.filter(c => ehCatFunc(c) && (c.vencimento || '').slice(0, 7) === prox)){ const k = c.descricao.trim(), x = g[k] || (g[k] = { nome: k, funcao: '', salario: 0, bonus: 0, dia: 28 });
    const v = Number(c.valor_pago ?? c.valor ?? 0); if(/b[oô]nus/i.test(c.categoria)) x.bonus += v; else x.salario += v; x.dia = Math.min(x.dia, +c.vencimento.slice(8, 10)); if(c.obs && !x.funcao) x.funcao = c.obs.slice(0, 40); }
  return Object.values(g).map(x => ({ ...x, total: x.salario + x.bonus })).filter(x => x.total > 0).sort((a, b) => a.nome.localeCompare(b.nome));
}
function viewComissoes(){
  const nmM = m => nomeMes(m, 1).replace(/ de \d{4}$/, ''), cab = `<div class="hd"><div><p class="eyebrow">Fechamento do Cash Barber · só você vê</p><h1><em>Comissões</em></h1></div></div>${brush}`;
  if(!perfCarr || !perfPronto) return cab + carregandoHTML('Carregando as comissões');
  const meses = [...new Set([anoMes(), ...perf.map(r => r.mes)])].sort().reverse().slice(0, 6);
  if(!comMes || !meses.includes(comMes)) comMes = new Date().getDate() <= 15 ? addMes(anoMes(), -1) : anoMes();
  const of = comOficial()[comMes], linhas = perf.filter(r => r.mes === comMes).map(r => { const C = partesCom(r, infoBarb(r.barbeiro, comMes).pct, r.barbeiro); return { n: r.barbeiro, ...C }; }).filter(x => x.total > 0).sort((a, b) => b.total - a.total);
  const T = k => linhas.reduce((t, x) => t + x[k], 0), ped = comPed && ehPedCom(comPed) ? comPed : null, pedMes = ped ? ((ped.etapa || '').match(/comissoes:(\d{4}-\d{2})/) || [])[1] : '';
  const pedTxt = !ped ? '' : cmdAtivo(ped) ? `<p class="cm-ped run">${ped.status === 'rodando' ? `O Bold está lendo o fechamento${ped.progresso ? ` (${ped.progresso}%)` : ''}…` : 'Pedido enviado. O robô começa em até 1 minuto, com o seu Mac ligado.'}</p>`
    : diasEntre((ped.pedido_em || '').slice(0, 10), hoje()) <= 1 ? `<p class="cm-ped ${ped.status === 'ok' ? 'ok' : 'er'}">Último pedido (${esc(nmM(pedMes || comMes))}): ${esc((ped.etapa || '').replace(/^comissoes:\d{4}-\d{2}\s*·?\s*/, '') || (ped.status === 'ok' ? 'comissões atualizadas' : 'não deu certo'))}</p>` : '';
  return cab + `<div class="pf-acts pf-topo">${ROBO_PAUSADO ? '' : `<button type="button" class="btn t" data-compede="${comMes}" ${ped && cmdAtivo(ped) ? 'disabled' : ''}>Atualizar comissões de ${esc(nmM(comMes))}</button>`}<button type="button" class="btn pr" data-pfpag="*">PDF de pagamento</button><button type="button" class="btn g" data-pffolha="1">Folha de pagamento do mês</button></div>${ROBO_PAUSADO ? avisoRoboPausado() : ''}
  ${pedTxt}
  <div class="filt">${meses.map(m => `<button data-commes="${m}" aria-pressed="${m === comMes}">${esc(nmM(m))}${comOficial()[m] ? ' ✓' : ''}</button>`).join('')}</div>
  <div class="cm-fonte ${of ? 'ok' : 'pre'}">${of ? `<b>Oficial do Cash Barber.</b> Números lidos do fechamento (Gerar comissões > Ranking) em ${esc(new Date(of.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}. É o valor a pagar.`
    : `<b>Prévia.</b> Conta feita pelos relatórios do dia a dia, pode diferir alguns reais do Cash Barber. Quando você gerar o fechamento de ${esc(nmM(comMes))} no Cash Barber, toque em <b>Atualizar comissões</b>.`}</div>
  <div class="chart"><h3>Comissões de ${esc(nomeMes(comMes, 1))}</h3>${linhas.length ? `<div class="cm-tab"><table><thead><tr><th>Profissional</th><th>Assinatura</th><th>Comanda</th><th>Produtos</th><th>Total</th></tr></thead><tbody>
    ${linhas.map(x => `<tr><td>${esc(nomeTela(x.n))}</td><td>${brl(x.pote, 2)}</td><td>${brl(x.av, 2)}</td><td>${brl(x.prod, 2)}</td><td><b>${brl(x.total, 2)}</b></td></tr>`).join('')}</tbody>
    <tfoot><tr><td>Total</td><td>${brl(T('pote'), 2)}</td><td>${brl(T('av'), 2)}</td><td>${brl(T('prod'), 2)}</td><td><b>${brl(T('total'), 2)}</b></td></tr></tfoot></table></div>` : '<p class="vazio">Sem números deste mês ainda.</p>'}</div>
  ${soDono() ? (() => { const fx = fixosMes(comMes); return `<div class="chart"><h3>Outros da folha (recepção e outros)</h3>${fx.length ? `<div class="cm-tab"><table><thead><tr><th>Nome</th><th>Salário</th><th>Bônus</th><th>Total</th></tr></thead><tbody>${fx.map(f => `<tr><td>${esc(f.nome)}</td><td>${brl(f.salario, 2)}</td><td>${f.bonus ? brl(f.bonus, 2) : '–'}</td><td><b>${brl(f.total, 2)}</b></td></tr>`).join('')}</tbody></table></div>` : ''}<p class="pf-sub">Cadastre em <button type="button" class="lnk" data-tab="contas">Contas a pagar</button> com a categoria <b>funcionário · salário</b> ou <b>funcionário · bônus</b> e o nome da pessoa na descrição. Entra na folha de ${esc(nmM(comMes))} o que vence em ${esc(nmM(addMes(comMes, 1)))}.</p></div>`; })() : ''}
  <p class="count">Como funciona: 1) no Cash Barber, gere o fechamento do mês (Gestão > Gerar comissões). 2) Aqui, toque em <b>Atualizar comissões</b>. O Bold confere se o fechamento existe, lê os valores de cada barbeiro e o app passa a usar esses números no PDF de pagamento e na folha. Se você lançar ajustes no Cash Barber depois, é só atualizar de novo.</p>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-commes],[data-compede]'); if(!b || !admin()) return;
  if(b.dataset.commes){ comMes = b.dataset.commes; render(); return; }
  if(b.dataset.compede){ b.disabled = true; pedirComissoes(b.dataset.compede); } });
async function fechaPedido(id, st, resumo){
  try{ await sb.from('bold_comandos').update({ status: st, progresso: 100, etapa: String(resumo || '').slice(0, 140), fim: new Date().toISOString() }).eq('id', id); }catch(x){}
}

/* ================= BOLD PERFORMANCE (níveis, comissão e Nota Bold dos barbeiros) ================= */
// Regras (fácil de mudar)
const NIVEIS = [
  { k: 'base', nome: 'Base', min: 0, pct: 35, c: '' },
  { k: 'n1', nome: 'Nível 1', min: 8000, pct: 37, c: 'mid' },
  { k: 'n2', nome: 'Nível 2', min: 12000, pct: 38, c: 'mid' },
  { k: 'n3', nome: 'Nível 3', min: 15000, pct: 40, c: 'up' },
  { k: 'lider', nome: 'Líder', min: 17000, pct: 45, c: 'up', extra: 'taxa de retorno acima de 75% e nota das avaliações 4,9' }
];
const NIVEIS_PADRAO = NIVEIS.map(x => ({ k: x.k, min: x.min, pct: x.pct }));
// níveis editados pelo dono ficam em config.perf_niveis e valem para todos
function aplicaNiveis(txt){
  let o = null; try{ o = JSON.parse(txt || 'null'); }catch(x){}
  const l = Array.isArray(o) ? o : NIVEIS_PADRAO;
  for(const nv of NIVEIS){ const x = l.find(y => y && y.k === nv.k) || NIVEIS_PADRAO.find(y => y.k === nv.k); nv.min = nv.k === 'base' ? 0 : Math.max(0, Number(x.min) || 0); nv.pct = Number(x.pct) || nv.pct; }
}
async function salvaNiveis(padrao){
  const l = padrao ? NIVEIS_PADRAO.map(x => ({ ...x })) : NIVEIS.map(nv => ({ k: nv.k, min: nv.k === 'base' ? 0 : Math.round(Number(($(`[data-nvmin="${nv.k}"]`) || {}).value)), pct: Number(($(`[data-nvpct="${nv.k}"]`) || {}).value) }));
  for(let i = 0; i < l.length; i++){
    if(!(l[i].pct >= 20 && l[i].pct <= 60)) return toast(`${NIVEIS[i].nome}: a comissão precisa ser entre 20% e 60%.`);
    if(i && !(l[i].min > l[i - 1].min)) return toast(`${NIVEIS[i].nome}: o faturamento precisa ser maior que o de ${NIVEIS[i - 1].nome}.`);
  }
  const v = JSON.stringify(l), r = await sb.from('config').upsert({ chave: 'perf_niveis', valor: v }, { onConflict: 'chave' });
  if(r.error) return toast('Erro: ' + r.error.message);
  cfg.perf_niveis = v; aplicaNiveis(v); toast(padrao ? 'Níveis voltaram ao padrão.' : 'Níveis salvos. Já vale para todos os barbeiros.'); render();
}
const DIAS_TRAB_MES = 26;
// vendas do VM Club fora da avaliação dos barbeiros (pedido 28/12): ele vai criar uma dinâmica e aí volta. Para religar, trocar por true
const CLUB_BARB = false, ACAO_CLUB = /^Oferecer o VM Club/, semClub = l => CLUB_BARB ? l : l.filter(a => !ACAO_CLUB.test(a.t || a));
const INDIC = [
  { k: 'retorno', nome: 'Taxa de retorno', meta: 70, peso: 25, suf: '%' },
  { k: 'extras', nome: 'Serviços extras a cada 100 atendimentos', meta: 30, peso: 20 },
  { k: 'prod', nome: 'Produtos a cada 100 atendimentos', meta: 5, peso: 15, dec: 1 },
  { k: 'club', nome: 'Vendas do VM Club', meta: 3, peso: 15, ritmo: true },
  // faltas e cancelamentos de clientes saíram do barbeiro (pedido 07/12): são da barbearia, ver casaMesa()
  { k: 'aval', nome: 'Nota média das avaliações', meta: 4.9, peso: 10, dec: 1 },
  { k: 'atend', nome: 'Atendimentos finalizados', meta: 250, peso: 5, ritmo: true }
].filter(x => CLUB_BARB || x.k !== 'club');
const PRECOS_EXTRAS = [['sobrancelha', 20], ['hidratação', 35], ['limpeza facial', 48], ['pigmentação da barba', 30]];
const PRODUTO_DICA = ['pomada All Ways', 75];
let perfPronto = false, perf = [], perfDest = [], perfDia = [], perfOk = true, perfCarr = false, perfSub = 'geral', perfMes = '', perfBarb = '', perfVerComo = '', recordeCasa = null;
let perfPer = '', perfDe = '', perfAte = '', perfShow = -1;
let perfSem = [], perfHora = [], perfClub = [], perfAus = [], ausDe = 45, ausAte = 60, ausBarb = '';
async function carregarPerf(){
  perfPronto = false; try{ await carregarPerf_(); } finally { perfPronto = true; }
}
async function carregarPerf_(){
  const [a, b, c] = await Promise.all([sb.from('bold_perf_mes').select('*').order('mes').range(0, 1999), sb.from('bold_perf_destaques').select('*').order('dia', { ascending: false }).range(0, 999), sb.from('bold_perf_dia').select('*').gte('dia', addDias(hoje(), -400)).order('dia').range(0, 4999)]);
  perfDia = c.error ? [] : c.data;
  const [d2, e2, f2, g2] = await Promise.all([sb.from('bold_perf_semana').select('*').gte('semana', String(+anoMes().slice(0, 4) - 1)).range(0, 4999), sb.from('bold_perf_hora').select('*').gte('mes', addMes(anoMes(), -12)).range(0, 19999), sb.from('bold_perf_club').select('*').gte('mes', addMes(anoMes(), -24)).range(0, 4999), gestao() ? tudo('bold_ausentes', 'codigo,ultima_visita,ultimo_barbeiro,visitas') : { data: [] }]);
  perfSem = d2.error ? [] : d2.data; perfHora = e2.error ? [] : e2.data; perfClub = f2.error ? [] : f2.data; perfAus = g2.error ? [] : (g2.data || []);
  for(const l of [perfSem, perfHora]) for(const r of l) r.barbeiro = canonBarb(r.barbeiro);
  for(const r of perfClub) if(r.vendedor) r.vendedor = canonBarb(r.vendedor);
  for(const r of perfAus) r.ultimo_barbeiro = canonBarb(r.ultimo_barbeiro);
  if(a.error){ perfOk = !/does not exist|relation|schema cache/i.test(a.error.message); perf = []; } else { perfOk = true; perf = a.data; }
  perfDest = b.error ? [] : b.data;
  // barbeiro só recebe as linhas dele (RLS); para comparar com a equipe, o banco devolve as taxas dos colegas sem nome e sem R$ (perf_equipe, 07/12)
  if(!admin() && perfOk){ try{ const q = await sb.rpc('perf_equipe'); if(!q.error && q.data) perf = perf.concat(q.data.map(x => ({ ...x, _eq: true }))); }catch(x){} }
  if(!servCarr) await carregarServicos();
  try{ const r = await sb.from('config').select('*').eq('chave', 'perf_niveis'); const v = !r.error && r.data && r.data[0] ? r.data[0].valor : null; if(v) cfg.perf_niveis = v; aplicaNiveis(v); }catch(x){}
  try{ const r = await sb.rpc('recorde_casa'); recordeCasa = r.error ? null : r.data; }catch(x){ recordeCasa = null; }
  if(!barbsCarr){ barbsCarr = true; await carregarBarbs(); }
  if(gestao() && !cbCarr){ cbCarr = true; await carregarCB(); }
  const un = {}; for(const r of perf){ r.barbeiro = canonBarb(r.barbeiro); const k = r.mes + '|' + r.barbeiro; if(!un[k] || (r.atualizado_em || '') > (un[k].atualizado_em || '')) un[k] = r; } perf = Object.values(un);
  const uz = {}; for(const r of perfDia){ r.barbeiro = canonBarb(r.barbeiro); const k = r.dia + '|' + r.barbeiro; if(!uz[k] || (r.atualizado_em || '') > (uz[k].atualizado_em || '')) uz[k] = r; } perfDia = Object.values(uz);
  const vale = n => ehDonoNome(n) || ehBarbValido(n); perf = perf.filter(r => vale(r.barbeiro)); perfDia = perfDia.filter(r => vale(r.barbeiro)); perfSem = perfSem.filter(r => vale(r.barbeiro)); perfHora = perfHora.filter(r => vale(r.barbeiro)); perfDest = perfDest.filter(d => vale(d.barbeiro));
  const ud = {}; for(const d of perfDest){ d.barbeiro = canonBarb(d.barbeiro); const k = d.tipo + '|' + d.barbeiro + '|' + d.dia; if(!ud[k] || d.valor > ud[k].valor) ud[k] = d; } perfDest = Object.values(ud);
}
const fmtNum = (v, dec) => v === null || v === undefined || isNaN(v) ? '–' : Number(v).toLocaleString('pt-BR', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 });
// dia de trabalho: segunda a sábado, sem os feriados em que a barbearia fecha (mesma regra da meta diária do Financeiro)
const diaTrab = d => new Date(d + 'T12:00').getDay() !== 0 && !FERIADOS.includes(d.slice(5));
const fatDe = r => r ? Number(r.fat_avulso || 0) + Number(r.fat_produtos || 0) + Number(r.pote || 0) : 0;
function diasPassados(mes){
  const fim = mes === anoMes() ? hoje() : ultDia(mes); let n = 0;
  for(let d = mes + '-01'; d <= fim; d = addDias(d, 1)) if(diaTrab(d)) n++;
  return Math.min(DIAS_TRAB_MES, n);
}
const fracMes = mes => mes === anoMes() ? Math.max(1, diasPassados(mes)) / DIAS_TRAB_MES : 1;
const diasUteis = (ini, fim) => { let n = 0; for(let d = ini; d <= fim; d = addDias(d, 1)) if(diaTrab(d)) n++; return n; };
// soma os dias de um barbeiro num período (tabela bold_perf_dia); retorno e assinaturas são do mês
function somaDias(nome, ini, fim){
  const l = perfDia.filter(x => x.barbeiro === nome && x.dia >= ini && x.dia <= fim); if(!l.length) return null;
  const S = k => l.reduce((t, x) => t + Number(x[k] || 0), 0), N = k => l.some(x => x[k] !== null && x[k] !== undefined) ? S(k) : null;
  const ag = S('agendados'), aq = S('aval_qtd');
  return { mes: fim.slice(0, 7), barbeiro: nome, fat_avulso: S('fat_avulso'), fat_produtos: S('fat_produtos'), pote: 0, atendimentos: S('atendimentos'), extras: N('extras'), produtos_qtd: N('produtos_qtd'),
    faltas_pct: ag ? S('faltas') / ag * 100 : null, retorno_pct: null, aval_qtd: aq, aval_media: aq ? S('aval_soma') / aq : null, club_vendas: S('club_vendas'),
    com_servicos: N('com_servicos'), com_produtos: N('com_produtos'), dias: l, _dias: true };
}
// números do mês: a linha mensal ou, se ainda não tiver, a soma dos dias
function rowMes(nome, mes){
  const r = perf.find(x => x.barbeiro === nome && x.mes === mes) || somaDias(nome, mes + '-01', ultDia(mes)); if(!r) return r;
  const cl = perfClub.filter(x => x.mes === mes); if(!cl.length) return r; // VM Club: só conta venda com o barbeiro marcado como vendedor
  return { ...r, club_vendas: cl.filter(x => x.vendedor === nome).reduce((t, x) => t + x.qtd, 0) };
}
const mesesComDados = () => [...new Set([...perf.map(r => r.mes), ...perfDia.map(r => r.dia.slice(0, 7))])].sort().reverse();
const segunda = d => { const w = new Date(d + 'T12:00').getDay(); return addDias(d, -((w + 6) % 7)); };
function periodoPerf(){
  const h = hoje(), seg = segunda(h);
  if(!perfPer) perfPer = (mesesComDados().includes(anoMes()) || perfDia.some(x => x.dia.slice(0, 7) === anoMes())) ? 'mes' : 'm:' + (mesesComDados()[0] || anoMes()); // abre no mês atual (pedido 07/12)
  const P = { semana: [seg, h, 'Esta semana'], semanaAnt: [addDias(seg, -7), addDias(seg, -1), 'Semana passada'], custom: [perfDe || seg, perfAte || h, 'Período escolhido'] }[perfPer];
  if(P){ const [ini, fim] = P[0] <= P[1] ? [P[0], P[1]] : [P[1], P[0]], len = diasEntre(ini, fim) + 1; return { k: perfPer, ini, fim, rot: P[2], txt: `${fmtData(ini).slice(0, 5)} a ${fmtData(fim).slice(0, 5)}`, mes: fim.slice(0, 7), mensal: false, antIni: addDias(ini, -len), antFim: addDias(ini, -1) }; }
  const mes = perfPer === 'mes' ? anoMes() : perfPer === 'mesAnt' ? addMes(anoMes(), -1) : perfPer.slice(2);
  return { k: perfPer, ini: mes + '-01', fim: mes === anoMes() ? h : ultDia(mes), rot: nomeMes(mes, true), txt: mes === anoMes() ? 'parcial' : 'mês fechado', mes, mensal: true, antIni: addMes(mes, -1) + '-01', antFim: ultDia(addMes(mes, -1)) };
}
// tela de carregando de alta performance (pedido dele 05/12): foguete subindo com chama e linhas de velocidade
const carregandoHTML = (txt = 'Carregando os números') => `<div class="foguete" role="status" aria-live="polite"><div class="fg-ceu"><i></i><i></i><i></i><i></i><i></i></div>
  <svg class="fg-svg" viewBox="0 0 64 120" aria-hidden="true"><g class="fg-corpo"><path d="M32 4C44 16 48 34 48 54v30H16V54C16 34 20 16 32 4z" fill="#0A0A0A"/><circle cx="32" cy="44" r="7" fill="#fff"/><circle cx="32" cy="44" r="4" fill="#0A0A0A"/>
  <path d="M16 66 4 84v10l12-6zM48 66l12 18v10l-12-6z" fill="#0A0A0A"/><path d="M26 84h12v6H26z" fill="#737373"/></g>
  <g class="fg-fogo"><path d="M24 90c0 10 4 18 8 26 4-8 8-16 8-26z" fill="#E5484D"/><path d="M28 90c0 7 2 12 4 17 2-5 4-10 4-17z" fill="#FFDE59"/></g></svg>
  <p>${esc(txt)}<span class="fg-pt"><b>.</b><b>.</b><b>.</b></span></p></div>`;
// faturamento do dono (pedido dele 05/12): entra em todo faturamento GERAL, mas nunca em ranking, nota ou média
const fatDonoMes = mes => perf.filter(r => ehDonoNome(r.barbeiro) && r.mes === mes).reduce((t, r) => t + fatDe(r), 0);
const fatDonoDias = (ini, fim) => perfDia.filter(d => ehDonoNome(d.barbeiro) && d.dia >= ini && d.dia <= fim).reduce((t, d) => t + Number(d.fat_avulso || 0) + Number(d.fat_produtos || 0), 0);
const fatDonoP = P => P.mensal ? fatDonoMes(P.mes) || fatDonoDias(P.ini, P.fim) : fatDonoDias(P.ini, P.fim);
const fatDonoAnt = P => P.mensal ? fatDonoMes(addMes(P.mes, -1)) || fatDonoDias(P.antIni, P.antFim) : fatDonoDias(P.antIni, P.antFim);
// taxa de retorno: no mês em andamento o Pump ainda está baixo (só conta quem já voltou), então vale o último mês FECHADO (pedido 07/12)
function retFech(r){ if(!r) return null; const m = r.mes, b = r.barbeiro; if(m === anoMes() && b){ const pr = rowMes(b, addMes(m, -1)); if(pr && pr.retorno_pct != null) return Number(pr.retorno_pct); } return r.retorno_pct ?? null; }
const retMesTxt = r => r && r.mes === anoMes() && r.barbeiro && (rowMes(r.barbeiro, addMes(r.mes, -1)) || {}).retorno_pct != null ? ` (clientes de ${nomeMes(addMes(r.mes, -2))}, contados até o fim de ${nomeMes(addMes(r.mes, -1))})` : '';
function valorInd(r, k){
  if(!r) return null; const at = Number(r.atendimentos || 0);
  return k === 'retorno' ? retFech(r) : k === 'extras' ? (at && r.extras !== null && r.extras !== undefined ? r.extras / at * 100 : null) : k === 'prod' ? (at && r.produtos_qtd !== null && r.produtos_qtd !== undefined ? r.produtos_qtd / at * 100 : null)
    : k === 'club' ? r.club_vendas : k === 'faltas' ? (r.faltas_pct ?? null) : k === 'aval' ? (Number(r.aval_qtd) && r.aval_media ? Math.round(r.aval_media * 10) / 10 : null) : k === 'atend' ? at : null;
}
function avaliaInd(x, r){
  const v = valorInd(r, x.k), meta = x.ritmo ? x.meta * (r._frac ?? fracMes(r.mes)) : x.meta;
  if(v === null) return { v, meta, pts: 0, c: '', ratio: 0 };
  let ratio, c;
  if(x.inv){ ratio = v <= x.meta ? 1 : v >= 6 ? 0 : (6 - v) / (6 - x.meta); c = v <= x.meta ? 'up' : v <= 5 ? 'mid' : 'down'; }
  // avaliações: vale a nota média, não a quantidade (pedido 28/12): 4,9 ou mais ótimo, 4,7 bom, 4,5 regular, abaixo ruim; sem avaliação no mês, não conta
  else if(x.k === 'aval'){ ratio = v >= 4.9 ? 1 : v >= 4.7 ? .75 + (v - 4.7) / .2 * .14 : v >= 4.5 ? .6 + (v - 4.5) / .2 * .14 : Math.max(0, v / 4.5 * .59); c = v >= 4.7 ? 'up' : v >= 4.5 ? 'mid' : 'down'; }
  else { ratio = Math.min(1, v / meta); c = x.k === 'retorno' ? faixaRet(v)[1] : ratio >= 1 ? 'up' : ratio >= 0.8 ? 'mid' : 'down'; }
  return { v, meta, pts: ratio * x.peso, c, ratio };
}
// de 0 a 10; indicador sem dado importado não conta como zero: a nota usa só os que têm número (pedido dele 05/12, "nota suja")
const notaBold = r => { if(!r) return 0; let pts = 0, pesos = 0; for(const x of INDIC){ const a = avaliaInd(x, r); if(a.v === null) continue; pts += a.pts; pesos += x.peso; } return pesos ? Math.round(pts / pesos * 100) / 10 : 0; };
const fmtNota = n => fmtNum(n, 1);
const corNota = n => n >= 8 ? 'up' : n >= 6 ? 'mid' : 'down';
function nivelBruto(r){
  const f = fatDe(r); let n = NIVEIS[0];
  for(const x of NIVEIS){ if(f < x.min) continue; if(x.k === 'lider' && !((r.retorno_pct || 0) > 75 && (r.aval_media || 0) >= 4.9)) continue; n = x; }
  return n;
}
function historicoNivel(nome){ // regra (pedido dele 07/12): o nível de cada mês é o do faturamento que ele bateu no mês anterior
  const meses = perf.filter(r => r.barbeiro === nome && r.mes < anoMes()).sort((a, b) => a.mes.localeCompare(b.mes));
  const out = {}, bateu = {};
  for(const r of meses) bateu[r.mes] = nivelBruto(r);
  for(const r of meses){ const ant = bateu[addMes(r.mes, -1)]; out[r.mes] = ant || bateu[r.mes]; }
  const ult = meses.length ? meses[meses.length - 1] : null;
  const atual = ult ? bateu[ult.mes] : NIVEIS[0];
  return { porMes: out, atual, bateu };
}
// comissão em 3 partes: serviços avulsos, assinaturas (pote) e produtos. Usa o valor do Cash Barber quando existe; senão estima pelo nível.
// produtos (tabela do Cash Barber, mandada por ele em 26/12): a faixa sai do total vendido no mês e vale para tudo o que vendeu; abaixo de R$ 401 paga 10%
const PROD_FAIXAS = [[601, 20], [401, 15], [0, 10]];
const pctProd = total => PROD_FAIXAS.find(([min]) => Number(total || 0) >= min)?.[1] ?? 10;
const comProd = total => Number(total || 0) * pctProd(total) / 100;
function partesCom(r, pct){
  if(!r) return { av: 0, pote: 0, prod: 0, total: 0, real: false, est: [] };
  const tem = k => r[k] !== null && r[k] !== undefined, est = [];
  const av = tem('com_servicos') ? Number(r.com_servicos) : (est.push('avulso'), Number(r.fat_avulso || 0) * pct / 100);
  const pote = tem('com_pote') ? Number(r.com_pote) : (est.push('assinaturas'), Number(r.pote || 0) * pct / 100);
  const prod = tem('com_produtos') ? Number(r.com_produtos) : (est.push('produtos'), comProd(r.fat_produtos));
  return { av, pote, prod, total: av + pote + prod, real: !est.length, est };
}
const nomeTela = n => { const p = primeiro(n), dup = barbsPerf().filter(x => primeiro(x) === p).length > 1; return dup ? n : p; };
// meta do mês combinada com o barbeiro (pedido dele 05/12): metas.alvo = 'barb:<nome>', dados { fat, com, obs }; sem ela vale o próximo nível
const metaBarb = (nome, mes) => { const m = (metas || []).find(x => x.mes === mes && x.alvo === 'barb:' + nome); return m && m.dados && Number(m.dados.fat) > 0 ? m.dados : null; };
const metaFatDe = I => I.metaB ? Number(I.metaB.fat) : I.prox ? I.prox.min : I.nivel.min, nomeMetaDe = I => I.metaB ? 'meta combinada' : (I.prox || I.nivel).nome;
function infoBarb(nome, mes){
  const b = barbs.find(x => x.nome === nome) || { nome, comissao_min: 35 };
  const r = rowMes(nome, mes) || null;
  const h = historicoNivel(nome), nivel = mes < anoMes() ? (h.porMes[mes] || h.atual) : h.atual, iN = NIVEIS.indexOf(nivel);
  const prox = NIVEIS[iN + 1] || null, pct = Math.max(nivel.pct, Number(b.comissao_min || 0));
  const fat = fatDe(r), dp = diasPassados(mes), resta = Math.max(1, DIAS_TRAB_MES - dp), proj = mes === anoMes() ? fat / Math.max(1, dp) * DIAS_TRAB_MES : fat;
  const C = partesCom(r, pct, nome), comReal = C.real, comissao = C.total;
  const comProx = prox && r && prox.pct > pct ? (Number(r.fat_avulso || 0) + Number(r.pote || 0)) * prox.pct / 100 + C.prod : null;
  const ritmoNivel = nivelBruto({ ...(r || {}), fat_avulso: proj, fat_produtos: 0, pote: 0 });
  const ant = h.porMes[addMes(anoMes(), -1)];
  return { b, r, nivel, prox, pct, fat, dp, resta, proj, comissao, comReal, comProx, C, nota: notaBold(r), ritmoNivel, h, mudou: ant && ant !== h.atual, metaB: metaBarb(nome, mes) };
}
// números de um período qualquer (semana, datas escolhidas); o nível continua sendo o do mês
function infoP(nome, P){
  const M = infoBarb(nome, P.mes); if(P.mensal) return { ...M, P, metaFat: M.metaB ? Number(M.metaB.fat) : M.prox ? M.prox.min : M.nivel.min, fatAnt: fatDe(rowMes(nome, addMes(P.mes, -1))) };
  const r = somaDias(nome, P.ini, P.fim), dp = Math.max(1, diasUteis(P.ini, P.fim < hoje() ? P.fim : hoje()));
  if(r){ r._frac = dp / DIAS_TRAB_MES; r.retorno_pct = M.r ? M.r.retorno_pct : null; r._retMensal = true; }
  const C = partesCom(r, M.pct, nome), comReal = C.real, comissao = C.total;
  const alvo = M.metaB ? Number(M.metaB.fat) : M.prox ? M.prox.min : M.nivel.min || NIVEIS[1].min;
  return { ...M, M, P, r, fat: fatDe(r), dp, resta: 0, proj: fatDe(r), comissao, comReal, comProx: null, C, nota: notaBold(r), metaFat: alvo / DIAS_TRAB_MES * diasUteis(P.ini, P.fim), fatAnt: fatDe(somaDias(nome, P.antIni, P.antFim)) };
}

// ---- Clientes de cada barbeiro (dos agendamentos do Cash Barber; nomes de clientes nunca aparecem aqui) ----
let _agsCache = null, _agsN = -1;
function agsFin(){
  const l = cbDe('agendamentos'); if(_agsCache && _agsN === l.length) return _agsCache;
  const out = l.filter(x => /finaliz/i.test(x.dados.status || '') && x.dia && x.dados.cliente).map(x => ({ cli: normCab(nomeAg(x.dados.cliente)), prof: canonBarb(x.dados.prof), dia: x.dia, club: /^s/i.test(String(x.dados.clube || '')) })).sort((a, b) => a.dia.localeCompare(b.dia));
  _agsN = l.length; return _agsCache = out;
}
// voltou em até 40 dias: clientes atendidos pelo barbeiro (atendimentos de 40 a 130 dias atrás do fim do período)
function retorno40(nome, fim){
  const A = agsFin(); if(!A.length) return null;
  const ate = addDias(fim < hoje() ? fim : hoje(), -40), de = addDias(ate, -90), porCli = {};
  for(const a of A) (porCli[a.cli] = porCli[a.cli] || []).push(a);
  let base = 0, volta = 0, mesmo = 0;
  for(const [, vs] of Object.entries(porCli)){
    const mine = vs.filter(v => v.prof === nome && v.dia >= de && v.dia <= ate); if(!mine.length) continue;
    const v = mine[mine.length - 1], prox = vs.find(o => o.dia > v.dia && o.dia <= addDias(v.dia, 40));
    base++; if(prox){ volta++; if(prox.prof === nome) mesmo++; }
  }
  return base ? { base, volta, mesmo, pct: volta / base * 100, pctMesmo: mesmo / base * 100, de, ate } : null;
}
// avulso que virou assinante: primeira visita pelo VM Club no período, depois de visita avulsa; conta para o barbeiro da última visita avulsa
function viraramClub(ini, fim){
  const A = agsFin(), porCli = {}, out = {}; if(!A.length) return null;
  for(const a of A) (porCli[a.cli] = porCli[a.cli] || []).push(a);
  for(const vs of Object.values(porCli)){
    const i = vs.findIndex(v => v.club); if(i < 1) continue;
    const c = vs[i]; if(c.dia < ini || c.dia > fim) continue;
    const av = vs.slice(0, i).reverse().find(v => !v.club); if(av) out[av.prof] = (out[av.prof] || 0) + 1;
  }
  return out;
}
// ocupação: atendimentos ÷ vagas (vagas por dia de cada barbeiro, o dono define)
const vagasDe = nome => { try{ return Number(JSON.parse(cfg.perf_vagas || '{}')[nome]) || 0; }catch(x){ return 0; } };
function ocupacao(I){
  const vg = vagasDe(I.n || I.b?.nome); if(!vg || !I.r) return null;
  const dias = I.P && !I.P.mensal ? diasUteis(I.P.ini, I.P.fim < hoje() ? I.P.fim : hoje()) : diasPassados(I.r.mes), cap = vg * Math.max(1, dias);
  const ag = I.r._dias ? I.r.dias.reduce((t, x) => t + Number(x.agendados || 0), 0) : 0;
  return { vg, cap, at: I.r.atendimentos, pct: I.r.atendimentos / cap * 100, ag };
}
async function salvaVagas(nome, v){
  let o = {}; try{ o = JSON.parse(cfg.perf_vagas || '{}'); }catch(x){}
  if(v > 0) o[nome] = v; else delete o[nome];
  const r = await sb.from('config').upsert({ chave: 'perf_vagas', valor: JSON.stringify(o) }, { onConflict: 'chave' });
  if(r.error) return toast('Erro: ' + r.error.message); cfg.perf_vagas = JSON.stringify(o); toast('Vagas salvas.'); render();
}
// queda: ritmo do período × média dos 3 meses fechados anteriores do próprio barbeiro (por dia de trabalho)
function quedaDe(I){
  if(!I.r) return null; const P = I.P, mes = P ? P.mes : I.r.mes;
  const tres = [1, 2, 3].map(k => rowMes(I.n, addMes(mes, -k))).filter(Boolean), mxA = Math.max(0, ...tres.map(r => Number(r.atendimentos || 0)));
  const ant = tres.filter(r => Number(r.atendimentos || 0) >= mxA / 2); if(ant.length < 2) return null; // mês em que ele trabalhou só uma parte (entrou no fim do mês) não entra na média
  const mediaDia = ant.reduce((t, r) => t + fatDe(r), 0) / ant.length / DIAS_TRAB_MES, atDia = ant.reduce((t, r) => t + Number(r.atendimentos || 0), 0) / ant.length / DIAS_TRAB_MES;
  const dias = P && !P.mensal ? Math.max(1, diasUteis(P.ini, P.fim < hoje() ? P.fim : hoje())) : (mes === anoMes() ? Math.max(1, diasPassados(mes)) : DIAS_TRAB_MES);
  const fatSem = P && !P.mensal ? fatDe(I.r) : fatDe(I.r) - (mes === anoMes() ? Number(I.r.pote || 0) : 0), mediaSem = (P && !P.mensal) || mes === anoMes() ? mediaDia - ant.reduce((t, r) => t + Number(r.pote || 0), 0) / ant.length / DIAS_TRAB_MES : mediaDia;
  if(mes === anoMes() && dias < 4 && P && P.mensal) return null; // começo do mês: pouco dado
  const fd = fatSem / dias, ad = Number(I.r.atendimentos || 0) / dias;
  return { pf: mediaSem ? (fd / mediaSem - 1) * 100 : 0, pa: atDia ? (ad / atDia - 1) * 100 : 0, fd, mediaSem };
}

// ---- Relógios (velocímetro com ponteiro animado), nota de 0 a 10 ----
// modelo painel de carro, 240 graus, com ponteiro inteiro (escolhido por ele 28/12)
const G_STOPS = [[0, [229, 83, 75]], [0.35, [240, 138, 60]], [0.6, [235, 201, 74]], [0.8, [139, 195, 74]], [1, [17, 167, 101]]];
function corPos(t){ t = Math.max(0, Math.min(1, t)); let k = 1; while(k < G_STOPS.length - 1 && t > G_STOPS[k][0]) k++; const [t0, c0] = G_STOPS[k - 1], [t1, c1] = G_STOPS[k], f = (t - t0) / (t1 - t0 || 1); return 'rgb(' + c0.map((v, i) => Math.round(v + (c1[i] - v) * f)).join(',') + ')'; }
// cada faixa: [nome, cor do texto, cor da barra]
const faixaNota = n => n < 6 ? ['RUIM', '#CF3B33', '#E5534B'] : n < 7.5 ? ['MÉDIO', '#B26A00', '#F0B429'] : n < 9 ? ['BOM', '#4F8A25', '#7DB83F'] : ['ÓTIMO', '#0E8A53', '#11A765'];
// relógio de META (pedido 07/12): ÓTIMO só batendo a meta; 95-99% BOM; 80-94% REGULAR; abaixo de 80% RUIM. Nota e cor concordam com "batemos a meta?"
const faixaMeta = n => n >= 10 ? ['ÓTIMO', '#0E8A53', '#11A765'] : n >= 9.5 ? ['BOM', '#4F8A25', '#7DB83F'] : n >= 8 ? ['REGULAR', '#B26A00', '#F0B429'] : ['RUIM', '#CF3B33', '#E5534B'];
const notaVis = n => n >= 10 ? 10 : Math.min(9.9, n); // 9,97 não vira "10,0" sem ser ÓTIMO
const RL_GRAU = v => -120 + v * 24, rlPt = (r, v) => { const a = (RL_GRAU(v) - 90) * Math.PI / 180; return (60 + r * Math.cos(a)).toFixed(2) + ' ' + (60 + r * Math.sin(a)).toFixed(2); };
const rlArco = (r, a, b) => `M${rlPt(r, a)}A${r} ${r} 0 ${b - a > 7.5 ? 1 : 0} 1 ${rlPt(r, b)}`;
const RL_TRILHO = rlArco(50, 0, 10), RL_PONT = 'M59.2 22.5 Q60 21.3 60.8 22.5 L63 61 L57 61Z', rlPonta = (v, c) => { const [x, y] = rlPt(50, v).split(' '); return `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`; };
const RL_CORES = rlPonta(0, corPos(0)) + rlPonta(10, corPos(1)) + Array.from({ length: 80 }, (_, k) => `<path d="${rlArco(50, k / 8, Math.min(10, (k + 1.3) / 8))}" stroke="${corPos((k + .5) / 80)}"/>`).join('');
const RL_RISCOS = Array.from({ length: 11 }, (_, k) => `<path d="M${rlPt(43.5, k)}L${rlPt(k % 5 ? 41.6 : 39.8, k)}"/>`).join('');
let rlId = 0;
function relogio(v, rot, tam, sub, meta){
  const n = Math.max(0, Math.min(10, Number(v) || 0)), id = 'rl' + (++rlId), [fx, fc, fb] = Array.isArray(meta) ? meta : meta ? faixaMeta(Number(v) || 0) : faixaNota(n), pont = c => `<path class="${c}" d="${RL_PONT}" transform="rotate(${RL_GRAU(n).toFixed(1)} 60 60)"${c === 'pf-ag' ? '' : ' opacity="0"'}/>`;
  return `<div class="pf-g${tam ? ' pf-g-' + tam : ''}" data-rl="${n}" data-rlk="${esc(rot)}|${tam || ''}|${n.toFixed(2)}" role="img" aria-label="${esc(rot)}: ${fmtNota(notaVis(n))} de 10, ${fx.toLowerCase()}"><svg viewBox="0 2 120 104" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-5" y="-5" width="130" height="130"><path class="pf-rl-m" d="${RL_TRILHO}" pathLength="100" stroke-dasharray="${n * 10} 300"/></mask></defs>`
    + `<path class="pf-rl-t" d="${RL_TRILHO}"/><path class="pf-rl-p" d="${RL_TRILHO}" stroke="${fb}" opacity="0"/><g mask="url(#${id})" fill="none" stroke-width="9">${RL_CORES}</g><g class="pf-rl-r">${RL_RISCOS}</g><text x="16.7" y="97" class="pf-gn">0</text><text x="103.3" y="97" class="pf-gn">10</text>`
    + `${pont('pf-r2')}${pont('pf-r1')}${pont('pf-ag')}<circle cx="60" cy="60" r="6.4"/><circle cx="60" cy="60" r="2.6" fill="${fb}"/><text x="60" y="97" class="pf-g-v" fill="${fc}">${fmtNota(notaVis(n))}</text></svg>`
    + `<em class="pf-g-f" style="color:${fc}">${fx}</em><span>${esc(rot)}</span>${sub ? `<small class="pf-g-s">${sub}</small>` : ''}</div>`;
}
// ---- Movimento dos relógios e das barras: um alvo arranca e freia suave, e o ponteiro segue com peso e mola (curva calculada uma vez) ----
// o HTML já sai no valor final; se o movimento não rodar (ou a pessoa pediu menos movimento), a tela fica certa do mesmo jeito
const RL_T = 2300, RL_CURVA = (() => { const L = [0], h = 1 / 240; let x = 0, v = 0; for(let i = 1; i <= RL_T / 1000 / h; i++){ const u = Math.min(1, i * h / 1.15), alvo = u * u * u * (u * (u * 6 - 15) + 10); v += (150 * (alvo - x) - 15 * v) * h; x += v * h; L.push(x); } return L; })();
const RL_PICO = (() => { let m = 0; return RL_CURVA.map(x => m = Math.max(m, Math.min(1, x))); })();
const rlEm = (L, ms) => { if(ms <= 0) return 0; if(ms >= RL_T) return 1; const k = ms * .24, i = Math.floor(k), b = L[i + 1] ?? 1; return L[i] + (b - L[i]) * (k - i); };
const rlRuns = new Map(), rlQuando = new Map();
function rlQuadro(el, ms){
  const p = rlEm(RL_PICO, ms), q = c => el.querySelector(c);
  if(el.dataset.bm !== undefined){ q('.pf-bm-f').style.transform = `scaleX(${p})`; q('.pf-bm-n').textContent = Math.round(Number(el.dataset.bm) * p) + '%'; return; }
  const n = Number(el.dataset.rl), v = n * rlEm(RL_CURVA, ms), a = n * rlEm(RL_CURVA, ms - 28), b = n * rlEm(RL_CURVA, ms - 56), vel = ms >= RL_T ? 0 : Math.min(1, Math.abs(v - b) / 1.1), gira = (c, k) => { const e = q(c); e.setAttribute('transform', `rotate(${RL_GRAU(k)} 60 60)`); return e; };
  gira('.pf-ag', v); gira('.pf-r1', a).setAttribute('opacity', .28 * vel); gira('.pf-r2', b).setAttribute('opacity', .13 * vel); // rastro só quando está rápido
  q('.pf-rl-m').setAttribute('stroke-dasharray', `${Math.min(100, v * 10)} 300`); q('.pf-g-v').textContent = fmtNota(notaVis(n * p)); q('.pf-g-f').style.opacity = Math.max(0, Math.min(1, (ms - 900) / 400));
  const u = (ms - 1150) / 900, pu = q('.pf-rl-p'); pu.setAttribute('opacity', n >= 10 && u > 0 && u < 1 ? .4 * (1 - u) ** 2 : 0); pu.setAttribute('stroke-width', 8 + 11 * Math.max(0, Math.min(1, 1 - (1 - u) ** 3))); // bateu: pulso de luz
}
const RL_SEL = '.pf-g[data-rl],[data-bm]', rlCalmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function rlToca(el, atraso){
  cancelAnimationFrame(rlRuns.get(el)); const k = el.dataset.rlk, t0 = performance.now() + (atraso || 0); if(k) rlQuando.set(k, t0);
  rlSegue(el, t0);
}
function rlSegue(el, t0){ const f = t => { if(!el.isConnected) return rlRuns.delete(el); rlQuadro(el, t - t0); if(t - t0 < RL_T) rlRuns.set(el, requestAnimationFrame(f)); else rlRuns.delete(el); }; rlRuns.set(el, requestAnimationFrame(f)); }
const rlAtraso = el => { const c = el.closest('.pf-tres > *'); return c ? [140, 0, 260][[...c.parentNode.children].indexOf(c)] || 0 : 0; };
if(window.IntersectionObserver && window.MutationObserver){
  const vis = new IntersectionObserver(l => { for(const e of l) if(e.isIntersecting){ vis.unobserve(e.target); const col = e.target.matches(RL_SEL) ? [e.target] : e.target.querySelectorAll(RL_SEL); col.forEach(x => rlToca(x, rlAtraso(x))); } });
  new MutationObserver(ms => { if(rlCalmo()) return; const novos = new Set();
    for(const m of ms) for(const x of m.addedNodes) if(x.nodeType === 1 && x.isConnected){ if(x.matches(RL_SEL)) novos.add(x); x.querySelectorAll(RL_SEL).forEach(e => novos.add(e)); }
    // a tela redesenhou no meio do movimento: continua de onde estava
    for(const el of novos){ const t0 = rlQuando.get(el.dataset.rlk), t = performance.now() - t0; if(t0 !== undefined && t < RL_T){ rlQuadro(el, t); rlSegue(el, t0); } else { rlQuadro(el, 0); vis.observe(el.closest('.pf-tres > *') || el); } }
  }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('click', e => { const c = e.target.closest('.pf-tres > *'); if(c && !rlCalmo()) c.querySelectorAll(RL_SEL).forEach(x => rlToca(x, 0)); });
}
// barra "quanto da meta já foi": g = { v, m, fe (fração esperada até hoje) }; o risco marca o esperado para hoje
const pctMeta = (v, m) => v >= m ? Math.floor(v / m * 100 + 1e-9) : Math.min(99, Math.round(v / m * 100));
function barraMeta(v, m, fe, fm, un, chave){
  if(v === null || v === undefined || !m) return '<div class="pf-bm"><p class="pf-bm-l">sem dados</p></div>';
  v = Number(v); const pc = pctMeta(v, m), e = fe && fe < 1 ? fe : 0, [, fc, fb] = faixaMeta(v / m / (fe || 1) * 10);
  return `<div class="pf-bm" data-bm="${pc}" data-rlk="bm|${esc(chave || '')}|${pc}"><div class="pf-bm-c"><b class="pf-bm-n" style="color:${fc}">${pc}%</b><span>${e ? `esperado hoje: ${Math.round(e * 100)}%` : 'da meta'}</span></div><div class="pf-bm-b"><i style="width:${Math.min(100, v / m * 100).toFixed(2)}%"><s class="pf-bm-f" style="background:${fb}"></s></i>${e ? `<u style="left:${(e * 100).toFixed(2)}%"></u>` : ''}</div><p class="pf-bm-l"><span><b>${fm(v)}</b> de ${fm(un ? Math.round(m) : m)}${un ? ' ' + un : ''}</span><span>${v >= m ? 'meta batida' : 'faltam ' + fm(un ? Math.max(1, Math.round(m) - v) : m - v)}</span></p></div>`;
}
// meta geral em cima dos relógios (pedido 28/12): quanto já foi e se ele vai bater no ritmo de hoje (mesma conta da projeção do mês)
// casa: a projeção vem pronta (assinaturas entram mais no começo do mês), então o esperado de hoje é o que levaria a projeção até a meta
function metaGeralHTML(rot, v, m, fe, resta, fechado, pjCasa){
  if(!m) return ''; if(pjCasa && fe < 1) fe = v ? Math.min(.999, v / pjCasa) : fe; const R = x => brl(x, 0), e = fe && fe < 1, nota = v / m / (fe || 1), bateu = v >= m, vai = nota >= 1, quase = !vai && nota >= .95, [, fc, fb] = faixaMeta(nota * 10), pj = pctMeta(v / (fe || 1), m);
  const st = bateu ? 'Meta batida' : e ? (vai ? 'Vai bater' : quase ? 'Quase lá, falta pouco' : 'Não vai bater nesse ritmo') : fechado ? 'Não bateu' : 'Ainda não bateu';
  const tx = e ? `No ritmo de hoje fecha em <b>${pj}%</b> da meta (${R(v / fe)})${!vai && resta ? (pjCasa ? `. Para bater: <b>${R((m - pjCasa) / resta)} a mais</b> por dia` : `. Para bater: <b>${R((m - v) / resta)}</b> por dia`) : ''}` : bateu ? `Passou ${R(v - m)} da meta` : `Faltou ${R(m - v)}`;
  return `<div class="pf-mg"><div class="pf-mg-t"><h3>${esc(rot)}</h3><strong style="background:${bateu || vai ? '#0E8A53' : quase ? '#B26A00' : fc}">${st}</strong><p>${tx}</p></div>${barraMeta(v, m, fe, R, '', rot)}</div>`;
}
// meta geral do barbeiro (pedido 28/12): faturamento da cadeira contra a meta combinada com ele (sem meta combinada, a do próximo nível)
// com = visão do barbeiro, painel da reunião e PDF: a mesma conta só em %, porque o faturamento em R$ não aparece para ele
function metaGeralBarb(I, T){
  const g = T.meta; if(!g.m) return null; const fe = g.fe || 1, r = g.v / g.m / fe, pc = g.v / g.m * 100, bateu = g.v >= g.m, aberto = fe < 1, comb = !!I.metaB;
  return { pc, esp: aberto ? fe * 100 : null, pj: pc / fe, bateu, aberto, comb, ref: comb ? 'meta combinada' : 'meta do próximo nível', st: bateu ? 'Meta batida' : r >= 1 ? 'Vai bater' : r >= .95 ? 'Quase lá, falta pouco' : aberto ? 'Não vai bater nesse ritmo' : 'Não bateu', fx: faixaMeta(r * 10) };
}
function metaGeralBarbHTML(rot, I, T, com, fechado){
  const G = metaGeralBarb(I, T); if(!G) return ''; const nota = `<p class="pf-mg-n">Faturamento da cadeira contra a ${G.ref}.</p>`;
  if(!com) return metaGeralHTML(rot, T.meta.v, T.meta.m, T.meta.fe, I.resta, fechado).replace(/<\/div>$/, nota + '</div>');
  const [, fc, fb] = G.fx, n = pctMeta(G.pc, 100);
  return `<div class="pf-mg"><div class="pf-mg-t"><h3>${esc(rot)}</h3><strong style="background:${G.bateu || G.pj >= 100 ? '#0E8A53' : G.pj >= 95 ? '#B26A00' : fc}">${G.st}</strong><p>${G.aberto && !G.bateu ? `No ritmo de hoje fecha em <b>${pctMeta(G.pj, 100)}%</b> da meta` : ''}</p></div>
    <div class="pf-bm" data-bm="${n}" data-rlk="bm|geral|${n}"><div class="pf-bm-c"><b class="pf-bm-n" style="color:${fc}">${n}%</b><span>${G.esp ? `esperado hoje: ${Math.round(G.esp)}%` : 'da meta'}</span></div><div class="pf-bm-b"><i style="width:${Math.min(100, G.pc).toFixed(2)}%"><s class="pf-bm-f" style="background:${fb}"></s></i>${G.esp ? `<u style="left:${G.esp.toFixed(2)}%"></u>` : ''}</div></div>${nota}</div>`;
}
const AREA_NOME = { retorno: 'Taxa de retorno', extras: 'Extras', prod: 'Produtos', club: 'VM Club', faltas: 'Faltas', aval: 'Avaliações', atend: 'Atendimentos' };
const notaArea = (x, r) => Math.round(avaliaInd(x, r).ratio * 100) / 10;
const AREAS_G = ['extras', 'prod', 'retorno'].map(k => INDIC.find(x => x.k === k));
// 3 relógios do barbeiro: Extras · Meta do mês · Produtos (pedido 03/12). Nota = % da meta ÷ 10.
// ---- Serviços e preços (pedido dele 05/12): o dono cadastra; fica em config.servicos e vale para todos ----
// tipo: 'principal' (corte, barba…), 'extra' (vendido pelo barbeiro) ou 'rotina' (extra que o cliente já pede sozinho, ex. sobrancelha)
const SERV_PADRAO = [['Sobrancelha', 20, 'rotina'], ['Pezinho', 20, 'principal'], ['Hidratação', 35, 'extra'], ['Limpeza facial', 48, 'extra'], ['Pigmentação da barba', 30, 'extra']].map(([nome, preco, tipo]) => ({ nome, preco, tipo }));
let SERVICOS = SERV_PADRAO.map(x => ({ ...x })), servCarr = false;
// preço usado para estimar extras enquanto o relatório por serviço não chega: o da rotina (o mais comum), senão a média dos extras
const calcPrecoExtra = () => { const ex = SERVICOS.filter(x => x.tipo !== 'principal' && x.preco > 0), ro = ex.filter(x => x.tipo === 'rotina'); const l = ro.length ? ro : ex; return l.length ? l.reduce((t, x) => t + x.preco, 0) / l.length : 20; };
let PRECO_EXTRA = calcPrecoExtra();
// extras para o barbeiro oferecer (pedido 07/12): os de venda mais caros do cardápio (maior comissão); pezinho não é extra
const EXTRA_PRIO = /hidrata|limpeza facial|selagem/i, EXTRA_FORA = /pezinho|luzes/i;
const sugExtras = () => { const l = SERVICOS.filter(x => x.tipo === 'extra' && !EXTRA_FORA.test(x.nome)).sort((a, b) => (EXTRA_PRIO.test(b.nome) - EXTRA_PRIO.test(a.nome)) || (b.preco - a.preco)).slice(0, 3).map(x => x.nome.toLowerCase()); return l.length ? (l.length > 1 ? l.slice(0, -1).join(', ') + ' ou ' + l[l.length - 1] : l[0]) : 'hidratação, limpeza facial ou selagem'; };
function aplicaServicos(txt){ try{ const l = JSON.parse(txt || 'null'); if(Array.isArray(l) && l.length) SERVICOS = l.filter(x => x && x.nome).map(x => ({ nome: String(x.nome).slice(0, 60), preco: Number(x.preco) || 0, tipo: /pezinho/i.test(x.nome) ? 'principal' : ['principal', 'extra', 'rotina'].includes(x.tipo) ? x.tipo : 'extra' })); }catch(x){} PRECO_EXTRA = calcPrecoExtra(); }
async function carregarServicos(){ servCarr = true; try{ const r = await sb.from('config').select('*').eq('chave', 'servicos'); if(!r.error && r.data && r.data[0]) aplicaServicos(r.data[0].valor); }catch(x){} }
const TIPO_SERV = { principal: 'Serviço principal', extra: 'Extra de venda', rotina: 'Extra de rotina' };
function viewServicos(){
  const linha = (x, i) => `<div class="sv-l" data-svi="${i}"><input class="sv-n" maxlength="60" value="${esc(x.nome)}" placeholder="Nome do serviço" aria-label="Nome"><label class="sv-p${x.preco ? '' : ' sv-sem'}">R$<input type="number" min="0" step="0.01" inputmode="decimal" value="${x.preco || ''}" aria-label="Preço"></label><select aria-label="Tipo">${Object.entries(TIPO_SERV).map(([k, t]) => `<option value="${k}" ${x.tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select><button type="button" class="btn g sv-x" data-svdel="${i}" aria-label="Tirar">×</button></div>`;
  const grupos = ['principal', 'extra', 'rotina'].map(k => [k, SERVICOS.filter(x => x.tipo === k).length]);
  return `<div class="hd"><h1>Serviços e <em>preços</em></h1></div>
  <div class="pf-acts pf-topo"><label class="btn g sv-imp">Importar lista do Cash Barber<input type="file" id="svArq" accept=".csv,.xlsx,.xls,text/csv" hidden></label><button type="button" class="btn g" data-svadd="1">+ Adicionar serviço</button><button type="button" class="btn pr" data-svsalva="1">Salvar preços</button></div>
  <p class="count">Todos os serviços da casa com o preço de tabela. O Bold Performance usa estes preços para calcular os extras de cada barbeiro.</p>
  <div class="sv-info"><p><b>Serviço principal:</b> corte, barba, corte e barba… não conta como extra.</p><p><b>Extra de venda:</b> o barbeiro precisa oferecer (hidratação, limpeza facial, selagem…). Pezinho não é extra. É o que mostra quem sabe vender.</p><p><b>Extra de rotina:</b> o cliente já pede sozinho (ex.: sobrancelha). Conta, mas não é mérito de venda.</p>
  <p class="sv-est">Enquanto o robô não traz o relatório por serviço, cada extra é estimado a <b>${brl(PRECO_EXTRA, 2)}</b> (${SERVICOS.some(x => x.tipo === 'rotina' && x.preco) ? 'preço do extra de rotina, o mais comum' : 'média dos extras'}).</p></div>
  ${SERVICOS.some(x => !x.preco) ? `<p class="sv-falta">${SERVICOS.filter(x => !x.preco).length} serviço(s) sem preço: digite o valor de tabela e salve.</p>` : ''}<div class="sv-lista">${SERVICOS.map(linha).join('')}</div>
  <p class="count">${grupos.map(([k, n]) => `${n} ${n === 1 ? TIPO_SERV[k].toLowerCase() : { principal: 'serviços principais', extra: 'extras de venda', rotina: 'extras de rotina' }[k]}`).join(' · ')}</p>`;
}
// importar a lista de serviços exportada do Cash Barber (colunas ID, Nome, Status…; ainda sem preço): mantém preços já digitados
const tipoServAuto = n => { const k = normCab(n); return /^sobrancelha$/.test(k) ? 'rotina' : /^(corte|barba|pezinho)\b|visagista/.test(k) ? 'principal' : 'extra'; };
const chaveServ = n => normCab(n).replace(/\(.*?\)/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(da|de|do|e)\b/g, ' ').replace(/\s+/g, ' ').trim();
async function importaServicosCB(arq){
  try{ await carregaSheetJS(); const wb = await abrePlanilha(arq), ls = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '', raw: false });
    const cab = Object.keys(ls[0] || {}), cN = acha(cab, h => h === 'nome' || h.includes('servico')), cS = acha(cab, h => h === 'status'), cV = acha(cab, h => /valor|preco/.test(h));
    if(!cN) return toast('Não achei a coluna Nome nesse arquivo.');
    const atual = lerServicosTela().filter(x => x.nome), porK = new Map(atual.map(x => [chaveServ(x.nome), x])), livres = new Set(atual); let novos = 0;
    for(const l of ls){ const nome = consertaAcento(String(l[cN] || '').trim()); if(!nome || ehDonoNome(nome) || (cS && String(l[cS]).trim() === '0')) continue;
      const k = chaveServ(nome), v = cV ? Number(String(l[cV]).replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')) || 0 : 0;
      const p2 = t => t.split(' ').slice(0, 2).join(' '), ja = [...livres].find(x => chaveServ(x.nome) === k) || [...livres].find(x => p2(chaveServ(x.nome)) === p2(k));
      if(porK.get(k) && !livres.has(porK.get(k))) continue;
      if(ja){ livres.delete(ja); ja.nome = nome; if(v) ja.preco = v; porK.set(k, ja); continue; }
      const x = { nome, preco: v, tipo: tipoServAuto(nome) }; atual.push(x); porK.set(k, x); novos++; }
    SERVICOS = atual.sort((a, b) => ({ principal: 0, rotina: 1, extra: 2 }[a.tipo] - { principal: 0, rotina: 1, extra: 2 }[b.tipo]) || a.nome.localeCompare(b.nome)); render();
    toast(`${novos} serviço${novos === 1 ? '' : 's'} novo${novos === 1 ? '' : 's'} da lista do Cash Barber. Confira os tipos, coloque os preços e toque em Salvar.`);
  }catch(x){ toast('Não consegui ler o arquivo: ' + x.message); }
}
document.addEventListener('change', e => { if(e.target.id === 'svArq' && e.target.files[0]){ importaServicosCB(e.target.files[0]); e.target.value = ''; } });
const lerServicosTela = () => [...document.querySelectorAll('.sv-l')].map(l => ({ nome: l.querySelector('.sv-n').value.trim(), preco: Number(l.querySelector('input[type=number]').value) || 0, tipo: l.querySelector('select').value }));
async function salvaServicos(){
  const l = lerServicosTela().filter(x => x.nome); if(!l.length) return toast('Coloque pelo menos um serviço.');
  const v = JSON.stringify(l), r = await sb.from('config').upsert({ chave: 'servicos', valor: v }, { onConflict: 'chave' });
  if(r.error) return toast('Não salvou: ' + r.error.message);
  aplicaServicos(v); toast('Preços salvos. Já vale no Bold Performance.'); render();
}
document.addEventListener('click', e => { const t = e.target.closest('[data-svadd],[data-svdel],[data-svsalva]'); if(!t || !podeServ()) return;
  if(t.dataset.svsalva) return salvaServicos();
  SERVICOS = lerServicosTela(); if(t.dataset.svadd) SERVICOS.push({ nome: '', preco: 0, tipo: 'principal' }); else SERVICOS.splice(+t.dataset.svdel, 1); render();
  if(t.dataset.svadd){ const ns = document.querySelectorAll('.sv-n'); ns[ns.length - 1]?.focus(); } });
// plano da meta do barbeiro (pedido 07/12): o que a meta dele pede no mês em atendimentos, extras, produtos e comissão, com o ticket e o mix reais dele
function planoMeta(I, mes){
  if(!I || !I.b) return null; const nome = I.b.nome, MC = metaCom(I, mes), f = MC.alvoN.min || NIVEIS[1].min;
  const ok = x => x && Number(x.atendimentos) > 0 && fatDe(x) > 0, rb = perf.filter(r => r.barbeiro === nome && r.mes < mes && ok(r)).sort((a, b) => fatDe(b) - fatDe(a))[0];
  const rB = [rowMes(nome, addMes(mes, -1)), rowMes(nome, mes), rb].find(ok) || null; if(!rB) return null;
  const ft = fatDe(rB), shP = ft ? Number(rB.fat_produtos || 0) / ft : 0.04, ticket = (Number(rB.fat_avulso || 0) + Number(rB.pote || 0)) / Number(rB.atendimentos), precoP = rB.produtos_qtd ? Number(rB.fat_produtos || 0) / rB.produtos_qtd : PRODUTO_DICA[1];
  const at = ticket ? f * (1 - shP) / ticket : null, txEx = rB.extras != null ? Number(rB.extras) / Number(rB.atendimentos) : 0;
  const ex = MC.ex != null ? MC.ex : at == null ? null : at * Math.max(0.30, txEx), pq = MC.pr != null ? MC.pr : Math.max(f * shP / (precoP || 1), at ? at * 0.05 : 0);
  return { f, at, ex, pq, com: MC.meta, MC, rB, ticket, combinada: !!(I.metaB || metaBarb(nome, mes)) };
}
// se ele bater a meta: em que nível fica e quanto falta para o próximo nível do plano de carreira (pedido 07/12)
function proxDaMeta(I, PM){
  if(!PM) return null; const r = I.r || PM.rB, nv = nivelBruto({ fat_avulso: PM.f, fat_produtos: 0, pote: 0, retorno_pct: r.retorno_pct ?? PM.rB.retorno_pct, aval_media: r.aval_media ?? PM.rB.aval_media });
  const pctDe = n => Math.max(n.pct, Number(I.b.comissao_min || 0)), pctN = pctDe(nv), i = NIVEIS.indexOf(nv), prox = NIVEIS[i + 1] || null;
  const o = { nv, pctN, sobe: pctN > I.pct, comN: PM.f * pctN / 100, prox: null };
  if(prox){ const gap = Math.max(0, prox.min - PM.f), pP = pctDe(prox); o.prox = { n: prox, pct: pP, gap, atDia: PM.ticket ? gap / PM.ticket / DIAS_TRAB_MES : null, com: prox.min * pP / 100 }; }
  return o;
}
function tresNums(I){
  const r = I.r || {}, at = Number(r.atendimentos || 0), alvo = I.metaFat || (I.prox ? I.prox.min : I.nivel.min) || NIVEIS[1].min;
  const temFx = r.fat_extras !== null && r.fat_extras !== undefined, exQ = r.extras ?? null;
  const exR = temFx ? Number(r.fat_extras) : exQ === null ? null : exQ * PRECO_EXTRA, exMeta = at * 0.30 * (temFx && exQ ? Number(r.fat_extras) / exQ : PRECO_EXTRA);
  const pR = Number(r.fat_produtos || 0), pq = r.produtos_qtd, pMeta = at * 0.05 * (pq ? pR / pq : PRODUTO_DICA[1]);
  const mesI = (I.P && I.P.mes) || r.mes || anoMes(), fr = (!I.P || I.P.mensal) && mesI === anoMes() ? Math.min(1, Math.max(1, diasPassados(mesI)) / DIAS_TRAB_MES) : 1, pm = alvo ? I.fat / alvo * 100 : 0;
  // extras e produtos contra a META DELE (quantidade), no ritmo até hoje; sem histórico, cai na taxa padrão (30% extras, 5% produtos)
  const PM = planoMeta(I, mesI), mens = !I.P || I.P.mensal, tot = mens ? DIAS_TRAB_MES : Math.max(1, diasUteis(I.P.ini, I.P.fim)), mult = tot / DIAS_TRAB_MES;
  const frQ = mens ? fr : Math.min(1, Math.max(1, diasUteis(I.P.ini, I.P.fim < hoje() ? I.P.fim : hoje())) / tot);
  const q = (v, m) => { if(v === null || v === undefined || !m) return null; const mt = m * mult, p = Number(v) / mt * 100; return { q: Number(v), mq: mt, pct: p, esp: frQ < 1 ? frQ * 100 : null, nota: p / frQ }; };
  const qe = PM && q(exQ, PM.ex), qp = PM && q(pq, PM.pq);
  const puE = exQ ? (exR || 0) / exQ : PRECO_EXTRA, puP = pq ? pR / pq : (PM && PM.rB.produtos_qtd ? Number(PM.rB.fat_produtos || 0) / PM.rB.produtos_qtd : PRODUTO_DICA[1]);
  const semQ = (v, mHoje) => { const ok = v !== null && mHoje; return { v, m: mHoje / frQ, fe: frQ, pct: ok ? v / (mHoje / frQ) * 100 : null, nota: ok ? v / mHoje * 100 : null, nq: ok ? v / mHoje * 100 : null }; };
  const rv = (v, m) => { const pc = v === null || !m ? null : v / m * 100; return { pct: pc, nota: pc === null ? null : pc / frQ }; };
  // uma linha igual para os 3 relógios (pedido 07/12): "feito de meta · esperado hoje X"; m = meta em R$, fe = fração esperada até hoje
  return { meta: { v: I.fat, pct: pm, alvo, esp: fr < 1 ? fr * 100 : null, nota: pm / fr, m: alvo, fe: fr },
    ex: qe ? { v: exR, est: !temFx, ...qe, nq: qe.nota, m: qe.mq * puE, fe: frQ, ...rv(exR, qe.mq * puE) } : { est: !temFx, ...semQ(exR, exMeta) },
    pr: qp ? { v: pR, ...qp, nq: qp.nota, m: qp.mq * puP, fe: frQ, ...rv(pR, qp.mq * puP) } : semQ(pR, pMeta), PM };
}
const notaPct = p => p === null ? 0 : Math.max(0, Math.min(10, p / 10));
const pctTxt = p => p === null ? 'sem dados' : Math.round(p) + '% da meta';
// relógio de meta do mês: compara com o esperado até hoje (pedido dele 07/12), não com o mês inteiro
const espDe = mes => mes === anoMes() ? Math.min(1, Math.max(1, diasPassados(mes)) / DIAS_TRAB_MES) : 1;
const espTxt = (p, e) => e && e < 100 ? `${Math.round(p)}% da meta · esperado até hoje ${Math.round(e)}% ${seta(p >= e)}` : pctTxt(p);
function tresHTML(I, rotMeta, com){
  const T = tresNums(I), nt = g => notaPct(g.nota ?? g.pct), R = v => brl(v, 0), N = v => fmtNum(v, Math.abs(v) < 10 && v % 1 ? 1 : 0);
  if(com){ const mC = I.r && I.r.mes || anoMes(), MC = metaCom(I, mC), pc = I.comissao / (MC.meta || 1) * 100, fC = espDe(mC);
    const q = (g, t) => g.mq ? barraMeta(g.q, g.mq, g.fe, N, t, t) : t === 'produtos' && I.r && I.r.produtos_qtd == null && g.v > 0 && g.m ? barraMeta(g.v, g.m, g.fe, R, '', t) : `<div class="pf-bm"><p class="pf-bm-l">${fmtNum((I.r || {})[t === 'extras' ? 'extras' : 'produtos_qtd'] ?? 0)} ${t}</p></div>`;
    return metaGeralBarbHTML('Meta geral', I, T, true) + tresGrade([relogio(notaPct(T.ex.nq ?? T.ex.pct), 'Extras', 'p', '', true), q(T.ex, 'extras')], relogio(pc / fC / 10, rotMeta, 'g', '', true) + barraMeta(I.comissao, MC.meta, fC, R, '', 'com'), [relogio(notaPct(T.pr.nq ?? T.pr.pct), 'Produtos', 'p', '', true), q(T.pr, 'produtos')]); }
  const mens = !I.P || I.P.mensal, b = (g, k) => barraMeta(g.v, g.m, g.fe, R, '', k);
  return metaGeralBarbHTML(mens ? 'Meta geral do mês' : 'Meta geral do período', I, T, false, mens && ((I.P && I.P.mes) || (I.r && I.r.mes) || anoMes()) < anoMes()) + tresGrade([relogio(nt(T.ex), 'Extras', 'p', '', true), b(T.ex, 'ex')], relogio(T.meta.nota / 10, rotMeta || 'Meta do mês', 'g', '', true) + b(T.meta, 'mes'), [relogio(nt(T.pr), 'Produtos', 'p', '', true), b(T.pr, 'pr')]);
}
const tresGrade = (ex, meta, pr) => `<div class="pf-tres"><div>${ex.join('')}</div><div class="pf-tres-m">${meta}</div><div>${pr.join('')}</div></div>`;
// todos os outros indicadores, com nota 0 a 10, do pior para o melhor (para a reunião)
function todosInd(I, nome, P){
  const r = I.r || {}, L = [], n1 = (v, d) => fmtNum(v, d ?? 0);
  const ind = k => { const x = INDIC.find(z => z.k === k), a = avaliaInd(x, r); return { x, a }; };
  { const { a } = ind('retorno'); if(a.v !== null) L.push({ k: 'retorno', t: 'Taxa de retorno', nota: a.v >= 80 ? 10 : a.v >= 70 ? 7.5 + (a.v - 70) / 10 * 2.4 : a.v >= 60 ? 6 + (a.v - 60) / 10 * 1.4 : Math.max(0, a.v / 60 * 5.9), atual: n1(a.v, 1) + '% · ' + faixaRet(a.v)[0], meta: '70% (excelente 80%)', falta: a.v >= 70 ? 'meta batida' : `faltam ${n1(70 - a.v, 1)} pontos`, pm: a.v / RET_META * 100, fixo: true }); }
  { const pv = null; if(pv) L.push({ k: 'pv', t: 'Retorno de clientes novos', nota: pv.v >= PV_META ? 10 : Math.min(5.9, pv.v / PV_META * 6), atual: `${n1(pv.v)}%${pv.PV ? ` (${pv.PV.volta} de ${pv.PV.n})` : ''}`, meta: PV_META + '%', falta: pv.v >= PV_META ? 'meta batida' : pv.PV ? `faltam ${Math.ceil(PV_META / 100 * pv.PV.n - pv.PV.volta)} clientes novos voltando` : `faltam ${n1(PV_META - pv.v)} pontos` }); }
  { const { x, a } = ind('aval'), q = Number(r.aval_qtd || 0); if(a.v !== null) L.push({ k: 'aval', t: 'Avaliações', nota: a.ratio * 10, atual: `nota média ${n1(a.v, 1)} · ${n1(q)} ${q === 1 ? 'avaliação' : 'avaliações'}`, meta: n1(x.meta, 1), falta: a.v >= x.meta ? 'meta batida' : `falta ${n1(x.meta - a.v, 1)}`, pm: a.v / x.meta * 100, fixo: true }); }
  for(const [k, t] of [['club', 'VM Club (vendas com vendedor)'], ['atend', 'Atendimentos']]){ if(k === 'club' && !CLUB_BARB) continue; const { x, a } = ind(k); if(a.v === null) continue; // texto sempre contra a meta do mês inteiro (pedido 28/12: "4,4 até agora" confundia); a nota continua no ritmo de hoje
    const mt = r._frac ? a.meta : x.meta, fl = Math.ceil(mt - a.v), un = { club: ['venda', 'vendas'], atend: ['atendimento', 'atendimentos'] }[k];
    L.push({ k, t, nota: a.ratio * 10, atual: `${n1(a.v)} ${un[a.v === 1 ? 0 : 1]}`, meta: `${n1(Math.ceil(mt))} ${r._frac ? 'no período' : 'no mês'}`, falta: fl <= 0 ? 'meta batida' : `falta${fl > 1 ? 'm' : ''} ${fl}`, pm: r._frac ? null : a.v / x.meta * 100 }); }
  L.push({ k: 'nota', t: 'Nota Bold geral', nota: I.nota, atual: fmtNota(I.nota), meta: '8,0', falta: I.nota >= 8 ? 'meta batida' : `faltam ${fmtNota(8 - I.nota)}` });
  for(const x of L) x.nota = Math.round(x.nota * 10) / 10;
  return L.sort((a, b) => a.nota - b.nota);
}
function todosHTML(I, nome, P){
  const L = todosInd(I, nome, P);
  return `<div class="pf-todos">${L.map(x => { const [fx, fc] = faixaNota(x.nota); return `<div class="pf-td"><div class="pf-td-l"><b>${esc(x.t)}</b><span>${esc(x.atual)} · meta ${esc(x.meta)} · <em>${esc(x.falta)}</em></span><i><s style="width:${x.nota * 10}%;background:${corPos(x.nota / 10)}"></s></i></div><div class="pf-td-n" style="color:${fc}"><b>${fmtNota(x.nota)}</b><small>${fx}</small></div></div>`; }).join('')}</div><p class="pf-nota-leg">Do pior para o melhor. Nota de 0 a 10: abaixo de 6 ruim, 6 a 7,4 médio, 7,5 a 8,9 bom, 9 ou mais ótimo.</p>`;
}
const relogiosArea = r => `<div class="pf-gs">${AREAS_G.map(x => relogio(notaArea(x, r), AREA_NOME[x.k], 'p')).join('')}</div>`;
// ---- Indicadores v2 ----
const mesesDoPeriodo = P => { const l = []; for(let m = P.ini.slice(0, 7); m <= P.fim.slice(0, 7); m = addMes(m, 1)) l.push(m); return l; };
// faltas e cancelamentos separados
function faltasCanc(nome, P){
  const ls = P.mensal ? [perf.find(r => r.barbeiro === nome && r.mes === P.mes)].filter(r => r && r.agendados) : [];
  if(ls.length){ const r = ls[0]; return { ag: r.agendados, f: r.faltas || 0, c: r.cancelados || 0 }; }
  const l = cbDe('agendamentos').filter(x => x.dia >= P.ini && x.dia <= P.fim && canonBarb(x.dados.prof) === nome); if(!l.length) return null;
  const f = l.filter(x => /faltou/i.test(x.dados.scli || '')).length, c = l.filter(x => /cancel/i.test(x.dados.status || '') && !/faltou/i.test(x.dados.scli || '')).length; return { ag: l.length, f, c };
}
// semana ISO
const semanaISO = d => { const t = new Date(d + 'T12:00'); t.setDate(t.getDate() + 3 - (t.getDay() + 6) % 7); const w1 = new Date(t.getFullYear(), 0, 4, 12); return t.getFullYear() + '-W' + String(1 + Math.round(((t - w1) / 864e5 - 3 + (w1.getDay() + 6) % 7) / 7)).padStart(2, '0'); };
function semanas(nome, fim, n){
  const out = []; let d = segunda(fim < hoje() ? fim : hoje());
  for(let i = 0; i < n; i++){
    const w = semanaISO(d), de = d, ate = addDias(d, 6), row = perfSem.find(r => r.barbeiro === nome && r.semana === w);
    let o = row ? { fin: row.finalizados, falt: row.faltas, canc: row.cancelados, ext: row.extras, prod: row.produtos_qtd } : null;
    if(!o){ const sd = somaDias(nome, de, ate); if(sd) o = { fin: sd.atendimentos, falt: sd.dias.reduce((t, x) => t + Number(x.faltas || 0), 0), canc: null, ext: sd.extras, prod: sd.produtos_qtd }; }
    if(!o){ const l = cbDe('agendamentos').filter(x => x.dia >= de && x.dia <= ate && canonBarb(x.dados.prof) === nome); if(l.length) o = { fin: l.filter(x => /finaliz/i.test(x.dados.status || '')).length, falt: l.filter(x => /faltou/i.test(x.dados.scli || '')).length, canc: l.filter(x => /cancel/i.test(x.dados.status || '') && !/faltou/i.test(x.dados.scli || '')).length, ext: null, prod: null }; }
    out.unshift({ w, de, ...(o || { fin: null }) }); d = addDias(d, -7);
  }
  return out;
}
function semanasHTML(nome, fim){
  const l = semanas(nome, fim, 8); if(!l.some(x => x.fin !== null)) return '<p class="vazio">Sem números por semana ainda.</p>';
  return barras(l.map(x => ({ rotulo: fmtData(x.de).slice(0, 5), v: x.fin || 0, t: x.fin === null ? '' : String(x.fin), c: '', dica: `Semana de ${fmtData(x.de)}: ${x.fin ?? '–'} finalizados · ${x.falt ?? '–'} faltas${x.canc !== null && x.canc !== undefined ? ' · ' + x.canc + ' cancelados' : ''}${x.ext !== null && x.ext !== undefined ? ' · ' + x.ext + ' extras' : ''}` })), 'Finalizados por semana') + `<p class="pf-nota-leg">Finalizados por semana (8 semanas). Toque na barra para ver faltas e extras.</p>`;
}
// mapa de calor dia × hora
function mapaCalor(nome, P){
  const M = {}, add = (dw, h, n) => { const k = dw + '|' + h; M[k] = (M[k] || 0) + n; };
  const meses = mesesDoPeriodo(P), lh = perfHora.filter(r => r.barbeiro === nome && meses.includes(r.mes));
  if(lh.length) for(const r of lh) add(r.dia_semana, r.hora, r.finalizados);
  else for(const x of cbDe('agendamentos')) if(x.dia >= P.ini && x.dia <= P.fim && /finaliz/i.test(x.dados.status || '') && canonBarb(x.dados.prof) === nome){ const h = +(String(x.dados.dh || '').slice(11, 13)); if(!isNaN(h)) add(new Date(x.dia + 'T12:00').getDay(), h, 1); }
  const vals = Object.values(M); if(!vals.length) return null;
  const hs = Object.keys(M).map(k => +k.split('|')[1]), h0 = Math.min(8, ...hs), h1 = Math.max(20, ...hs), max = Math.max(...vals), dias = [1, 2, 3, 4, 5, 6, 0], DN = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const cel = (dw, h) => { const v = M[dw + '|' + h] || 0, a = v / max; return `<i title="${DN[dw]} ${h}h: ${v} atendimentos" style="background:${v ? `rgba(17,167,101,${(0.12 + a * 0.88).toFixed(2)})` : '#F4F4F5'}">${v || ''}</i>`; };
  let html = `<div class="pf-heat" style="--n:${h1 - h0 + 1}"><span></span>${Array.from({ length: h1 - h0 + 1 }, (_, i) => `<small>${h0 + i}</small>`).join('')}`;
  for(const dw of dias) html += `<span>${DN[dw]}</span>` + Array.from({ length: h1 - h0 + 1 }, (_, i) => cel(dw, h0 + i)).join('');
  return { html: html + '</div>', M, h0, h1, max };
}
// VM Club com vendedor marcado (tabela bold_perf_club); sem ela, usa o número do mês
function clubVendedor(P){
  const meses = mesesDoPeriodo(P), l = perfClub.filter(r => meses.includes(r.mes)); if(!l.length) return null;
  const por = {}; let tot = 0, sem = 0; for(const r of l){ tot += r.qtd; if(!r.vendedor) sem += r.qtd; por[r.vendedor || 'Sem vendedor'] = (por[r.vendedor || 'Sem vendedor'] || 0) + r.qtd; }
  return { por, tot, sem, pctSem: tot ? sem / tot * 100 : 0 };
}
// ausentes de X a Y dias (último barbeiro do cliente)
// quem já tem horário marcado de hoje em diante (agenda do Cash Barber) não entra em ausentes (pedido 07/12)
// quem tem horário de hoje em diante (pedido 08/12: "Felipe Afonso" marcado hoje ainda aparecia). Nome comparado sem acento, número, # e espaço duplo;
// também casa quando um nome é o começo do outro (ex.: "Felipe Afonso" x "Felipe Afonso da Silva"), com pelo menos 2 palavras.
function comHorarioFuturo(){ const h = hoje(), S = new Set(); for(const x of cbDe('agendamentos')){ if(x.dia >= h && !/cancel|finaliz/i.test(x.dados.status || '') && !/faltou|cancel/i.test(x.dados.scli || '')) S.add(nomeN(nomeAg(x.dados.cliente))); } S.delete('');
  const L = [...S]; S.tem = n => { const k = nomeN(n || ''); if(!k) return false; if(S.has(k)) return true; if(k.split(' ').length < 2) return false;
    return L.some(a => a.split(' ').length >= 2 && (a.startsWith(k + ' ') || k.startsWith(a + ' '))); }; return S; }
function listaAusentes(){
  const fut = comHorarioFuturo(); listaAusentes.fora = 0;
  const porCod = Object.fromEntries(perfAus.map(a => [a.codigo, a])), A = agsFin(), ultBarb = {};
  for(const a of A) ultBarb[a.cli] = a.prof;
  const out = [];
  for(const c of clientes){
    const a = porCod[c.codigo], uv = a ? a.ultima_visita : c.ultima_visita; if(!uv) continue;
    const dias = diasAte(uv); if(dias < ausDe || dias > ausAte) continue;
    if(fut.tem(c.nome)){ listaAusentes.fora++; continue; }
    const barb = (a && a.ultimo_barbeiro) || ultBarb[normCab(c.nome)] || (c.barbeiro ? canonBarb(c.barbeiro) : '');
    if(ausBarb && barb !== ausBarb) continue; if(ehDonoNome(barb) && ausBarb) continue;
    out.push({ c, dias, barb, uv });
  }
  return out.sort((x, y) => x.dias - y.dias);
}
const varTxt = (a, b) => b ? `${a >= b ? '↑' : '↓'} ${Math.abs(Math.round((a / b - 1) * 100))}%` : '–';
function barraPeriodo(I){
  const p = I.metaFat ? Math.min(100, I.fat / I.metaFat * 100) : 0, pr = I.metaFat ? Math.round(I.fat / I.metaFat * 100) : 0;
  return `<div class="pf-barra"><i class="${pr >= 100 ? '' : pr >= 80 ? 'mid' : 'down'}" style="width:${p.toFixed(1)}%"></i></div><p class="pf-sub"><b>${pr}%</b> da meta do período (${brl(I.metaFat, 0)}, ritmo do ${esc((I.prox || I.nivel).nome)})${I.fatAnt ? ` · ${varTxt(I.fat, I.fatAnt)} sobre o período anterior` : ''}</p>`;
}
const ehDonoNome = n => /vin[ií]cius/i.test(n || ''); // o dono nunca entra no Bold Performance (pedido dele, 02/12)
// só barbeiros de verdade entram no Bold (pedido dele 05/12): os 5 oficiais + quem o dono cadastrar em Barbeiros da casa; nunca linhas de total, recepção ou 'não identificado'
const ehLixoBarb = n => { const k = normCab(n || ''); return !k || /total|identificad|recep|sem (profissional|vendedor|barbeiro)|avalia|^(\?|-|n\/?a)$/.test(k); };
function ehBarbValido(n){ if(/^Equipe \d+$/.test(n || '')) return true; if(ehLixoBarb(n)) return false; const k = normCab(n); if(BARB_OFICIAIS.some(o => normCab(o) === k)) return true; const b = barbs.find(x => normCab(x.nome) === k); return !!b && b.ativo !== false; }
function barbsPerf(){
  const nomes = [...new Set([...perf.map(r => r.barbeiro), ...perfDia.map(r => r.barbeiro)])];
  return nomes.filter(n => { if(ehDonoNome(n) || !ehBarbValido(n)) return false; const b = barbs.find(x => x.nome === n); return b ? b.perf_aparece !== false && b.ativo !== false : true; });
}
function dicasPerf(I){
  const r = I.r; if(!r) return [];
  const out = [], av = Object.fromEntries(INDIC.map(x => [x.k, avaliaInd(x, r)]));
  if(av.retorno.c !== 'up' && av.retorno.v !== null) out.push(['down', `Clientes não estão voltando (${fmtNum(av.retorno.v, 1)}%)`, 'Atendimento caprichado para o cliente querer voltar. No 20º dia sem vir, mandar mensagem no WhatsApp.']);
  if(av.extras.c !== 'up' && av.extras.v !== null){ const falta = Math.max(1, Math.ceil(r.atendimentos / Math.max(1, I.dp) * 0.3 - r.extras / Math.max(1, I.dp))); out.push(['mid', `Poucos serviços extras (${fmtNum(av.extras.v)} a cada 100)`, `Oferecer ${sugExtras()} a ${falta} cliente${falta > 1 ? 's' : ''} por dia. Quanto mais caro o extra, mais comissão.`]); }
  if(av.prod.c !== 'up' && av.prod.v !== null) out.push(['mid', `Vende poucos produtos (${fmtNum(av.prod.v, 1)} a cada 100)`, `Finalizar o cabelo com a ${PRODUTO_DICA[0]} (R$ ${PRODUTO_DICA[1]}) e dizer como usar em casa. 1 produto por dia já bate a meta.`]);
  if(av.club && av.club.c !== 'up') out.push(['mid', `Vendas do VM Club abaixo da meta (${r.club_vendas})`, 'Oferecer o Prime para quem vem toda semana ou a cada 15 dias. A recepção pode lembrar na hora do pagamento.']);
  const forte = INDIC.map(x => [x, av[x.k]]).filter(([, a]) => a.v !== null).sort((a, b) => b[1].ratio - a[1].ratio)[0];
  if(forte && forte[1].c === 'up') out.push(['up', `Ponto forte: ${forte[0].nome.toLowerCase()}`, 'Continue assim e ensine a técnica na reunião de equipe.']);
  return out.slice(0, 4);
}
const chipNivel = (n, pct) => `<span class="pf-nivel pf-${n.k}">${esc(n.nome)}${pct ? ' · ' + pct + '%' : ''}</span>`;
function barraNivel(I){
  if(!I.prox) return `<p class="pf-sub">Nível máximo. ${I.nivel.k === 'lider' ? 'Parabéns!' : ''}</p>`;
  const de = I.nivel.min, ate = I.prox.min, p = Math.max(0, Math.min(100, (I.fat - 0) / ate * 100)), falta = Math.max(0, ate - I.fat);
  return `<div class="pf-barra"><i style="width:${p.toFixed(1)}%"></i></div><p class="pf-sub">${falta ? `Faltam <b>${brl(falta, 0)}</b> para o ${esc(I.prox.nome)}${I.r && I.r.mes === anoMes() ? ` · <b>${brl(falta / I.resta, 0)} por dia</b> nos ${I.resta} dias que faltam` : ''}` : `Bateu o faturamento do ${esc(I.prox.nome)}${I.prox.extra ? ' (o Líder também pede ' + esc(I.prox.extra) + ')' : ''}. Se fechar o mês assim, ele fica no ${esc(I.prox.nome)} no mês que vem.`}</p>`;
}
function indicadoresHTML(r){
  return `<div class="pf-ind">${INDIC.map(x => { const a = avaliaInd(x, r), w = a.v === null ? 0 : x.inv ? Math.min(100, a.v / 6 * 100) : Math.min(100, a.v / (a.meta * 1.25) * 100), mk = x.inv ? x.meta / 6 * 100 : 80;
    return `<div class="pf-i"><span>${esc(x.nome)}</span><div class="pf-ib"><i class="${a.c}" style="width:${w.toFixed(1)}%"></i><s style="left:${mk}%"></s></div><b>${a.v === null ? '–' : fmtNum(a.v, x.dec) + (x.suf || '')} <small>/ ${x.inv ? 'até ' : ''}${r && r._frac && x.ritmo ? fmtNum(a.meta, a.meta < 10 ? 1 : 0) + ' no período' : fmtNum(x.meta, x.meta % 1 ? 1 : 0) + (x.suf || '') + (x.ritmo ? ' no mês' : '')}</small></b></div>`; }).join('')}
    <p class="pf-nota-leg">Traço preto = meta${r && r._frac ? ' do período (vendas e atendimentos proporcionais aos dias)' : r && r.mes === anoMes() ? ' até hoje (vendas e atendimentos contam pelo ritmo do mês)' : ''}.${r && r._retMensal ? ' A taxa de retorno é do mês.' : ''}</p></div>`;
}
const dtDest = (d, ano) => d.detalhe === 'sem data' ? 'em ' + esc(nomeMes(d.dia.slice(0, 7))) : esc(ano ? fmtData(d.dia) : fmtData(d.dia).slice(0, 5));
function destaquesDe(nome, mes){
  const l = perfDest.filter(d => d.barbeiro === nome), doMes = l.filter(d => d.dia.slice(0, 7) === mes), ano = l.filter(d => d.dia.slice(0, 4) === mes.slice(0, 4));
  const max = (arr, t) => arr.filter(d => d.tipo === t).sort((a, b) => b.valor - a.valor)[0];
  return { diaMes: max(doMes, 'melhor_dia'), diaAno: max(ano, 'melhor_dia'), comMes: max(doMes, 'maior_comanda'), comAno: max(ano, 'maior_comanda') };
}
/* ---- Aba Barbearia: metas da casa, ritmo, barbeiros x próximo nível, o que vende e como alavancar (só dono/admin) ---- */
const METAS_CASA = [
  { k: 'fat', nome: 'Faturamento da barbearia', rs: true, dica: 'tudo: serviços, produtos, assinaturas, bar e o dono' },
  { k: 'assinantes', nome: 'Novos assinantes VM Club' },
  { k: 'clientes', nome: 'Clientes novos' },
  { k: 'produtos', nome: 'Produtos vendidos (unidades)' },
  { k: 'extras', nome: 'Serviços extras (hidratação, limpeza, selagem…)' }
];
// UMA conta de faturamento e projeção para o app todo (pedido 07/12: "todos os números têm que bater")
// casa = tudo do Relatório Faturamento do Cash Barber (serviços, assinaturas, produtos, bar e o dono), por dias de trabalho (seg a sáb) até o último dia importado;
// assinaturas caem ao longo do mês, então se espera no mínimo o total de assinaturas do mês passado
function projCasa(mes){
  const l = fin.filter(f => (f.dia || '').slice(0, 7) === mes), real = l.reduce((t, f) => t + f.valor, 0), assinDe = m => fin.filter(f => (f.dia || '').slice(0, 7) === m && f.tipo === 'Assinatura').reduce((t, f) => t + f.valor, 0);
  if(mes !== anoMes()) return { real, proj: real, dp: DIAS_TRAB_MES, resta: 0, ritmoDia: real / DIAS_TRAB_MES, ate: ultDia(mes), agora: false };
  const ate = l.reduce((m, f) => f.dia > m ? f.dia : m, '') || hoje(), dp = Math.max(1, Math.min(DIAS_TRAB_MES, diasUteis(mes + '-01', ate)));
  const assin = assinDe(mes), assinAnt = assinDe(addMes(mes, -1)), assinPj = Math.max(assin, assinAnt || assin / dp * DIAS_TRAB_MES), outros = real - assin;
  return { real, proj: assinPj + outros / dp * DIAS_TRAB_MES, dp, resta: Math.max(0, DIAS_TRAB_MES - dp), ritmoDia: outros / dp, assinPj, assin, ate, agora: true };
}
const projFatCasa = (D, mes) => fin.some(f => (f.dia || '').slice(0, 7) === mes) ? projCasa(mes).proj : D.proj(D.real.fat);

// linha de uma área: nome e situação, barra com o esperado de hoje e onde fecha no ritmo. a = { rot, v, m, fe, un, ref } ou { rot, txt } sem dado/meta
function areaLinha(a){
  if(!a.m || a.v === null || a.v === undefined) return `<div class="ar ar-sem"><div class="ar-n"><b>${esc(a.rot)}</b></div><p class="ar-t">${esc(a.txt || 'sem dados')}</p></div>`;
  const N = v => fmtNum(Math.round(v)), e = a.fe < 1, [fx, fc, fb] = a.faixa || faixaMeta(areaRitmo(a) * 10), pc = pctMeta(a.v, a.m), fecha = a.v / a.fe;
  const det = a.det || `<span><b>${N(a.v)}</b> de ${N(a.m)} ${esc(a.un)}${a.ref ? ` <em>(${esc(a.ref)})</em>` : ''}</span><span>${a.v >= a.m ? 'meta batida' : e ? `no ritmo fecha em ${N(fecha)} · faltam ${N(Math.max(1, Math.round(a.m) - a.v))}` : `faltaram ${N(Math.max(1, Math.round(a.m) - a.v))}`}</span>`;
  const mk = a.marca ?? (e ? a.fe * 100 : null);
  return `<div class="ar" data-bm="${a.pc ?? pc}" data-rlk="ar|${esc(a.rot)}|${a.pc ?? pc}"><div class="ar-n"><b>${esc(a.rot)}</b><em style="color:${fc}">${fx}</em></div><strong class="pf-bm-n" style="color:${fc}">${a.pc ?? pc}%</strong><div class="ar-b"><div class="pf-bm-b"><i style="width:${Math.min(100, a.pc ?? a.v / a.m * 100).toFixed(2)}%"><s class="pf-bm-f" style="background:${fb}"></s></i>${mk === null ? '' : `<u style="left:${mk.toFixed(2)}%"></u>`}</div><p class="pf-bm-l">${det}</p></div></div>`;
}
const areaRitmo = a => a.m && a.v !== null && a.v !== undefined ? a.v / (a.m * a.fe) : 99; // sem dado vai para o fim
// painel da casa toda na Visão geral (pedido 28/12): meta geral em cima e só barras de porcentagem, da área mais atrasada para a mais adiantada
// meta: a da aba Barbearia; sem ela, extras e produtos usam a soma das metas dos barbeiros, e assinaturas e clientes novos usam o mês passado (escrito na tela)
function casaPainelHTML(mes){
  const D = dadosCasa(mes), M = metaDe(mes, 'casa') || {}, pj = projFatCasa(D, mes), mt = Number(M.fat || 0), PC = projCasa(mes), fe = espDe(mes), ant = nomeMes(addMes(mes, -1)), DA = dadosCasa(addMes(mes, -1)).real;
  const T = D.Ms.map(I => tresNums(I)), soma = f => T.reduce((t, x) => t + (f(x) || 0), 0), tem = k => D.Ms.some(I => I.r[k] !== null && I.r[k] !== undefined), med = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : null;
  const ret = med(D.Ms.map(I => retFech(I.r)).filter(v => v !== null && v !== undefined).map(Number)), comAv = D.Ms.filter(I => Number(I.r.aval_qtd) && I.r.aval_media), avQ = comAv.reduce((t, I) => t + Number(I.r.aval_qtd), 0), avM = avQ ? Math.round(comAv.reduce((t, I) => t + I.r.aval_media * I.r.aval_qtd, 0) / avQ * 10) / 10 : null, avX = INDIC.find(x => x.k === 'aval'), somaB = 'soma dos barbeiros';
  const ar = (rot, un, v, meta, reserva, ref) => { const m = Number(meta || 0) || Math.round(reserva || 0); return { rot, un, v, m, fe, ref: Number(meta || 0) ? '' : ref, txt: v === null ? 'sem dados importados' : `${fmtNum(v)} até agora, sem meta definida` }; };
  const L = [ar('Extras', 'extras', tem('extras') ? D.real.extras : null, M.extras, soma(x => x.ex.mq), somaB), ar('Produtos', 'produtos', tem('produtos_qtd') ? D.real.produtos : null, M.produtos, soma(x => x.pr.mq), somaB),
    ar('Novas assinaturas', 'assinaturas', D.real.assinantes, M.assinantes, DA.assinantes, 'igualar ' + ant), ar('Clientes novos', 'clientes', D.real.clientes, M.clientes, DA.clientes, 'igualar ' + ant),
    ar('Atendimentos', 'atendimentos', D.at || null, 0, soma(x => x.PM && x.PM.at), somaB), 
    avM === null ? { rot: 'Avaliações', txt: 'nenhuma avaliação no mês' } : { rot: 'Avaliações', v: avM, m: avX.meta, fe: 1, faixa: (f => f[0] === 'MÉDIO' ? ['REGULAR', ...f.slice(1)] : f)(faixaNota(avaliaInd(avX, { aval_qtd: avQ, aval_media: avM }).ratio * 10)), det: `<span><b>nota média ${fmtNum(avM, 1)}</b> em ${fmtNum(avQ)} ${avQ === 1 ? 'avaliação' : 'avaliações'} · meta ${fmtNum(avX.meta, 1)}</span><span>${avM >= avX.meta ? 'meta batida' : `falta ${fmtNum(avX.meta - avM, 1)}`}</span>` },
    ret === null ? { rot: 'Taxa de retorno', txt: 'sem dados importados' } : { rot: 'Taxa de retorno', v: ret, m: RET_META, fe: 1, pc: Math.round(ret), marca: RET_META, faixa: faixaMeta(ret >= 80 ? 10 : ret >= RET_META ? 9.5 : ret >= 60 ? 8 : 0), det: `<span>clientes que voltam · meta ${RET_META}%</span><span>${ret >= RET_META ? 'meta batida' : `faltam ${fmtNum(RET_META - ret, 1)} pontos`}</span>` }].sort((a, b) => areaRitmo(a) - areaRitmo(b));
  const geral = mt ? metaGeralHTML('Meta geral da barbearia', D.real.fat, mt, fe, Math.max(1, PC.resta || D.resta), !D.agora, D.agora ? pj : 0) : `<div class="pf-mg"><div class="pf-mg-t"><h3>Meta geral da barbearia</h3><p>${D.agora ? 'No ritmo, o mês fecha em' : 'O mês fechou em'} <b>${brl(pj, 0)}</b>. Defina a meta para saber se vai bater.</p></div></div>`;
  return `<div class="chart cp">${geral}<div class="ar-cab"><h3>Áreas da barbearia</h3><p>Da mais atrasada para a mais adiantada.${D.agora ? ' O risco preto é onde deveria estar hoje.' : ''}</p></div>${L.map(areaLinha).join('')}
    <div class="cp-bt"><button type="button" class="btn g" data-pfsub="barbearia">Ver o plano da barbearia</button>${admin() ? `<button type="button" class="btn g" data-csmeta="1">${METAS_CASA.some(x => M[x.k]) ? 'Editar metas da barbearia' : 'Definir metas da barbearia'}</button>` : ''}</div></div>`;
}
function dadosCasa(mes){
  const nomes = barbsPerf(), Ms = nomes.map(n => ({ n, ...infoBarb(n, mes) })).filter(I => I.r);
  const S = k => Ms.reduce((t, I) => t + Number(I.r[k] || 0), 0), dp = Math.max(1, diasPassados(mes)), agora = mes === anoMes(), resta = agora ? Math.max(0, DIAS_TRAB_MES - dp) : 0;
  const finMes = fin.filter(f => (f.dia || '').slice(0, 7) === mes), barbFat = Ms.reduce((t, I) => t + I.fat, 0);
  const fatCasa = finMes.length ? finMes.reduce((t, f) => t + f.valor, 0) : barbFat;
  const cl = perfClub.filter(x => x.mes === mes), assin = Math.max(cl.reduce((t, x) => t + Number(x.qtd || 0), 0), cbDe('vendas').filter(v => (v.dia || '').slice(0, 7) === mes).length, hist.filter(h => (h.dia || '').slice(0, 7) === mes).reduce((t, h) => t + (h.entraram || 0), 0));
  const real = { fat: fatCasa, assinantes: assin, clientes: (l => l.filter(n => veioNovo(n)).length || l.length)(novosDoMes(mes)), produtos: S('produtos_qtd'), extras: S('extras') };
  const at = S('atendimentos'), avulso = S('fat_avulso'), prodR = S('fat_produtos'), pote = S('pote');
  return { mes, Ms, dp, resta, agora, real, at, avulso, prodR, pote, barbFat, outros: Math.max(0, fatCasa - barbFat), temFin: !!finMes.length,
    ticket: at ? avulso / at : 0, precoProd: S('produtos_qtd') ? prodR / S('produtos_qtd') : PRODUTO_DICA[1], proj: v => agora ? v / dp * DIAS_TRAB_MES : v };
}
const porDiaTxt = (x, falta, resta) => { const d = falta / Math.max(1, resta); return x.rs ? brl(d, 0) + ' por dia' : d >= 1 ? fmtNum(Math.ceil(d)) + ' por dia' : fmtNum(Math.ceil(d * 6)) + ' por semana'; };
// ---- Plano de ação do dono (pedido 07/12): a "performance da barbearia", com regras simples sobre os números (sem IA) ----
function planoDono(mes){
  const D = dadosCasa(mes), meta = Number((metaDe(mes, 'casa') || {}).fat || 0), pj = projFatCasa(D, mes), fr = espDe(mes), A = [];
  const Bs = D.Ms.map(I => { const mF = metaFatDe(I), esp = mF * fr, pc = esp ? I.fat / esp * 100 : 0; return { I, n: I.n, mF, pc }; });
  const abaixo = Bs.filter(b => b.pc < 90).sort((a, b) => a.pc - b.pc), acima = Bs.filter(b => b.pc >= 100);
  if(meta){ const pr = Math.round(pj / meta * 100), resta = Math.max(1, projCasa(mes).resta || D.resta);
    A.push(pj >= meta ? ['meta', 'up', 'Meta', `No ritmo batemos a meta (${pr}%). Para crescer, combine metas um pouco maiores com quem está acima do ritmo e mantenha as campanhas.`]
      : ['meta', pr >= 80 ? 'mid' : 'down', 'Meta', `No ritmo fechamos em ${brl(pj, 0)} (${pr}% da meta). Faltam ${brl(meta - pj, 0)}, ou ${brl((meta - pj) / resta, 0)} a mais por dia. Os itens abaixo mostram de onde tirar.`]); }
  if(abaixo.length >= Math.max(2, Math.ceil(Bs.length / 2))) A.push(['geral', 'down', 'Reunião geral', `${abaixo.length} de ${Bs.length} barbeiros estão abaixo do ritmo da meta. Faça a reunião geral de quinta (15 min): mostre a projeção, a meta de cada um e combine 1 ação da semana para todos.`]);
  for(const b of abaixo){ const F = fortesFracos(b.n, mes), fr2 = F && F.fraco; A.push(['ind', b.pc < 75 ? 'down' : 'mid', 'Reunião individual', `${nomeTela(b.n)} está em ${Math.round(b.pc)}% do esperado até hoje para a meta dele.${fr2 ? ` Ponto fraco: ${fr2.nome.toLowerCase()}. ${fr2.acao}` : ''}`, b.n]); }
  const r = D.Ms.map(I => I.r), at = D.at || 0, ex = r.reduce((t, x) => t + Number(x.extras || 0), 0), pq = r.reduce((t, x) => t + Number(x.produtos_qtd || 0), 0);
  const tEx = at && r.some(x => x.extras != null) ? ex / at * 100 : null, tPr = at && r.some(x => x.produtos_qtd != null) ? pq / at * 100 : null;
  if(tEx !== null && tEx < 30) A.push(['trein', tEx < 20 ? 'down' : 'mid', 'Treinamento de vendas', `A casa faz ${fmtNum(tEx, 0)} extras a cada 100 atendimentos (meta 30). Treine na reunião a oferta de ${sugExtras()}, com a frase pronta, e acompanhe por 2 semanas.`]);
  if(tPr !== null && tPr < 5) A.push(['camp', tPr < 3 ? 'down' : 'mid', 'Campanha de produtos', `A casa vende ${fmtNum(tPr, 1)} produtos a cada 100 atendimentos (meta 5). Faça uma campanha da semana: produto em destaque na recepção, pomada no fim de todo corte e um prêmio para quem vender mais.`]);
  const rets = r.map(x => retFech(x)).filter(v => v != null), ret = rets.length ? rets.reduce((t, v) => t + Number(v), 0) / rets.length : null;
  if(ret !== null && ret < 70) A.push(['atend', ret < 60 ? 'down' : 'mid', 'Treinamento de atendimento', `A taxa de retorno média está em ${fmtNum(ret, 0)}% (meta 70%). Treine o padrão de atendimento e a mensagem do 20º dia. Veja quem está abaixo de 70% em Fortes e fracos.`]);
  { const pr = Bs.map(b => ({ n: b.n, p: retFech(b.I.r) !== null ? { v: retFech(b.I.r) } : null })).filter(x => x.p && x.p.v < RET_META).sort((a, b) => a.p.v - b.p.v);
    if(pr.length) A.push(['pv', pr.some(x => x.p.v < 60) ? 'down' : 'mid', 'Taxa de retorno', `${pr.map(x => `${nomeTela(x.n)} ${Math.round(x.p.v)}%`).join(', ')}: abaixo da meta de ${RET_META}% de clientes voltando (${pr.some(x => x.p.v < 60) ? 'abaixo de 60% é RUIM' : 'REGULAR'}). Converse com ${pr.length > 1 ? 'cada um' : primeiro(pr[0].n)} sobre consulta, acabamento e o convite para voltar.`, pr.length === 1 ? pr[0].n : undefined]); }
  const C = casaMesa(mes); if(C.lista[0]) A.push(['mesa', 'mid', 'Dinheiro na mesa', `O maior valor parado é "${C.lista[0].t.toLowerCase()}" (${brl(C.lista[0].rs, 0)} por mês). ${C.lista[0].acao}`]);
  if(acima.length) A.push(['elogio', 'up', 'Reconhecimento', `${acima.map(b => nomeTela(b.n)).join(', ')} ${acima.length > 1 ? 'estão' : 'está'} acima do ritmo. Elogie em público na reunião e peça para ${acima.length > 1 ? 'eles mostrarem' : 'ele mostrar'} como faz.`]);
  // meta do próximo mês: sempre um pouco acima do maior entre a projeção e o recorde
  const fMes = {}; for(const f of fin){ const m2 = (f.dia || '').slice(0, 7); if(m2 && m2 < anoMes()) fMes[m2] = (fMes[m2] || 0) + f.valor; }
  const rec = Math.max(0, ...Object.values(fMes)), base = Math.max(pj, rec), prox = Math.round(base * 1.05 / 500) * 500;
  if(base) A.push(['prox', '', 'Meta do próximo mês', `Sugestão para ${nomeMes(addMes(mes, 1), 1)}: ${brl(prox, 0)} (5% acima ${pj >= rec ? 'da projeção deste mês' : `do recorde, ${brl(rec, 0)}`}). Subir um pouco todo mês, sem exagerar.`]);
  return { A, Bs, abaixo, acima, meta, pj };
}
function planoDonoHTML(mes){
  const P = planoDono(mes); if(!P.A.length) return '';
  return `<div class="chart pd"><h3>O que fazer agora · plano da barbearia</h3><p class="pf-sub">Gerado pelos números do mês: meta, ritmo de cada barbeiro, vendas, taxa de retorno e dinheiro na mesa.</p>
    <div class="pd-l">${P.A.map(([k, c, tag, txt, nome]) => `<div class="pd-i pd-${c || 'n'}"><span class="pd-tag">${esc(tag)}</span><p>${esc(txt)}</p>${nome ? `<button type="button" class="btn g" data-pfver="${esc(nome)}">Ver ${esc(primeiro(nome))}</button>` : ''}</div>`).join('')}</div>
    ${P.Bs.length ? `<div class="pd-bs"><b>Barbeiros x ritmo da meta</b>${P.Bs.slice().sort((a, b) => a.pc - b.pc).map(b => `<p><span>${esc(nomeTela(b.n))}</span><i class="pf-barra"><i class="${b.pc >= 100 ? '' : b.pc >= 90 ? 'mid' : 'down'}" style="width:${Math.min(100, b.pc).toFixed(0)}%"></i></i><em>${Math.round(b.pc)}%</em></p>`).join('')}<small>100% = onde ele deveria estar hoje para bater a meta dele.</small></div>` : ''}</div>`;
}
// ---- Dinheiro na mesa da BARBEARIA (pedido 07/12): o que a casa perde por mês, em R$ estimado, com a ação de cada item (só dono/admin) ----
function casaMesa(mes){
  const D = dadosCasa(mes), tk = D.ticket || (D.at ? (D.avulso + D.pote) / D.at : 0) || 50, agora = mes === anoMes(), dp = Math.max(1, diasPassados(mes)), fator = agora ? DIAS_TRAB_MES / dp : 1, it = [], falt = [];
  const rows = perf.filter(r => r.mes === mes && !ehDonoNome(r.barbeiro));
  const ag = cbDe('agendamentos').filter(x => (x.dia || '').slice(0, 7) === mes);
  // 1) faltas e cancelamentos de clientes
  let nF = rows.reduce((t, r) => t + Number(r.faltas || 0), 0), nC = rows.reduce((t, r) => t + Number(r.cancelados || 0), 0);
  if(!nF && !nC && ag.length){ nF = ag.filter(x => /faltou/i.test(x.dados.scli || '')).length; nC = ag.filter(x => /cancel/i.test(x.dados.status || '') && !/faltou/i.test(x.dados.scli || '')).length; }
  if(!nF && !nC){ const viaPct = rows.reduce((t, r) => t + (r.faltas_pct ? r.faltas_pct / 100 * Number(r.atendimentos || 0) : 0), 0); nF = Math.round(viaPct); }
  if(nF || nC){ if(nF) it.push({ k: 'faltas', t: 'Clientes que faltaram', q: `${Math.round(nF * fator)} faltas no mês`, rs: nF * fator * tk, acao: 'Confirmar todos os horários no WhatsApp na véspera e mandar lembrete 2 horas antes. Quem falta 2 vezes só agenda com sinal.', tab: 'disparos' });
    if(nC) it.push({ k: 'canc', t: 'Horários cancelados sem reposição', q: `${Math.round(nC * fator)} cancelamentos no mês`, rs: nC * fator * tk * 0.5, acao: 'Usar a lista de espera para encaixar na hora: a recepção chama quem está aguardando assim que alguém cancela. Conta metade, porque parte já é reposta.', tab: 'espera' }); }
  else falt.push('faltas e cancelamentos');
  // 2) horários vagos (vagas por dia que o dono definiu)
  { let vag = 0, tem = false; for(const r of rows){ const vg = vagasDe(r.barbeiro); if(!vg) continue; tem = true; const d = Number(r.dias_trabalhados) || dp; vag += Math.max(0, vg * d - Number(r.atendimentos || 0)); }
    if(tem && vag > 0) it.push({ k: 'vagos', t: 'Horários vagos na agenda', q: `${Math.round(vag * fator)} horários livres no mês`, rs: vag * fator * tk * 0.3, acao: 'Divulgar os horários livres do dia no status do WhatsApp e no Instagram de manhã e chamar os ausentes para os dias fracos. Conta 30% (o que dá para preencher).', tab: 'disparos' });
    else if(!tem) falt.push('horários vagos (defina as vagas por dia de cada barbeiro na aba Por barbeiro)'); }
  // 3) clientes sumidos (35 a 90 dias sem vir)
  { const n = clientes.filter(c => { if(!c.ultima_visita) return false; const d = diasAte(c.ultima_visita); return d >= 35 && d <= 90; }).length;
    if(n) it.push({ k: 'sumidos', t: 'Clientes sumidos (35 a 90 dias sem vir)', q: `${n} clientes`, rs: n * tk * 0.25, acao: 'Mensagem pessoal do barbeiro dele com um horário já sugerido. Conta 1 em cada 4 voltando.', tab: 'disparos' }); else falt.push('clientes sumidos'); }
  // 4) clientes novos que não voltaram
  { const ant = addMes(mes, -1), nv = novosDoMes(ant), nao = nv.filter(n => { const c = clientes.find(x => x.codigo === n.codigo); return c && c.ultima_visita && n.primeiro_atendimento && c.ultima_visita.slice(0, 10) <= n.primeiro_atendimento.slice(0, 10) && diasAte(c.ultima_visita) >= 30; }).length;
    if(nao) it.push({ k: 'novos', t: `Clientes novos de ${nomeMes(ant)} que não voltaram`, q: `${nao} de ${nv.length}`, rs: nao * tk * 0.4, acao: 'Mensagem de agradecimento com convite para o 2º corte e oferta do VM Club Start. Conta 40% voltando.', tab: 'novos' }); }
  // 5) assinantes inadimplentes
  { const at = assin.filter(a => /atras/i.test(a.status)), v = at.reduce((t, a) => t + Number(a.valor || 0), 0);
    if(at.length) it.push({ k: 'inad', t: 'Assinantes inadimplentes', q: `${at.length} contrato${at.length > 1 ? 's' : ''}`, rs: v, acao: 'Cobrar hoje pelo WhatsApp com o link de pagamento. Sem pagar, não agenda.', tab: 'vmclub', x: 'data-dfclub="atrasados"' }); }
  // 6) assinantes que cancelaram e ainda não foram chamados
  { const cs = canceladosAbertos().filter(c => c.status === 'A contatar'), v = cs.reduce((t, c) => t + Number(c.valor || 0), 0);
    if(cs.length) it.push({ k: 'cancClub', t: 'Assinantes que cancelaram (para chamar de volta)', q: `${cs.length} cancelado${cs.length > 1 ? 's' : ''}`, rs: v * 0.3, acao: 'Ligar ou mandar mensagem perguntando o motivo e oferecer 1 mês com desconto para voltar. Conta 30% voltando (por mês).', tab: 'vmclub', x: 'data-dfclub="cancelados"' }); }
  // 7) upgrade de plano (quem usa muito o plano mais barato)
  { const U = usosClub(), m = U[mes] || U[addMes(mes, -1)] || {}, med = f => { const l = assin.filter(a => familia(a.plano) === f); return l.length ? l.reduce((t, a) => t + Number(a.valor || 0), 0) / l.length : 0; };
    let n = 0, v = 0; for(const a of assin){ const u = m[normCab(a.nome)]; const r = u && regraUp(a.plano, u.n); if(!r) continue; n++; const alvo = /black/i.test(r.para) ? med('Black') : med('Prime'); v += Math.max(0, alvo - Number(a.valor || 0)); }
    if(n) it.push({ k: 'upgrade', t: 'Assinantes para subir de plano', q: `${n} assinante${n > 1 ? 's' : ''} usando muito`, rs: v * 0.5, acao: 'Oferecer o upgrade na cadeira: "você já usa como Prime, pagando menos por serviço". Conta metade aceitando.', tab: 'vmclub', x: 'data-dfclub="uso"' }); }
  // 8) produtos e extras abaixo do potencial (soma da equipe)
  { let ex = 0, pr = 0; for(const n of barbsPerf()){ const Z = mesaDe(n, mes); if(!Z) continue; for(const x of Z.L){ if(x.stretch || !(x.rs > 1)) continue; if(x.k === 'extras') ex += x.rs * Z.fator; if(x.k === 'prod') pr += x.rs * Z.fator; } }
    if(ex) it.push({ k: 'extras', t: 'Serviços extras abaixo do potencial', q: 'soma da equipe', rs: ex, acao: `Treinar a oferta de ${sugExtras()} na reunião de quinta. Meta: 30 extras a cada 100 atendimentos.`, tab: 'performance' });
    if(pr) it.push({ k: 'prod', t: 'Produtos abaixo do potencial', q: 'soma da equipe', rs: pr, acao: 'Todo corte termina com a pomada e o pote na mão do cliente. Produto exposto na recepção, com preço.', tab: 'performance' }); }
  const lista = it.filter(x => x.rs >= 1).sort((a, b) => b.rs - a.rs);
  return { lista, tot: lista.reduce((t, x) => t + x.rs, 0), falt, tk, agora };
}
function casaMesaHTML(mes){
  if(!cbCarr && gestao()){ cbCarr = true; carregarCB().then(render); }
  const C = casaMesa(mes), mx = Math.max(1, ...C.lista.map(x => x.rs));
  return `<div class="chart cm"><h3>Dinheiro na mesa da barbearia · ${esc(nomeMes(mes, 1))}</h3>
    <p class="pf-big"><b class="t-down">${brl(C.tot, 0)}</b> por mês que a casa pode estar deixando de ganhar</p>
    <p class="pf-sub">Estimativa com o ticket médio de ${brl(C.tk, 0)} por atendimento${C.agora ? ' e o ritmo do mês até hoje' : ''}. Só o que depende da barbearia (recepção, agenda, VM Club e equipe como um todo), do maior para o menor.</p>
    <div class="cm-l">${C.lista.map((x, i) => `<div class="cm-i"><div class="cm-t"><b>${i + 1}. ${esc(x.t)}</b><span class="t-down">${brl(x.rs, 0)}</span></div><div class="pf-barra"><i class="down" style="width:${(x.rs / mx * 100).toFixed(1)}%"></i></div><small>${esc(x.q)}</small><p class="cs-acao">${esc(x.acao)}</p><button type="button" class="btn g" data-tab="${x.tab}" ${x.x || ''}>Resolver</button></div>`).join('') || '<p class="vazio">Nada na mesa com os dados de agora.</p>'}</div>
    ${C.falt.length ? `<p class="count">Sem dados ainda: ${esc(C.falt.join(', '))}.</p>` : ''}</div>`;
}
function viewCasa(P){
  const mes = P.mes, D = dadosCasa(mes), meta = metaDe(mes, 'casa') || {}, temMeta = METAS_CASA.some(x => meta[x.k]);
  const nB = D.Ms.length, fmtV = (x, v) => x.rs ? brl(v, 0) : fmtNum(Math.round(v));
  const somaProx = D.Ms.reduce((t, I) => t + metaFatDe(I), 0);
  const cab = `${P.mensal ? '' : `<p class="count">A aba Barbearia é sempre do mês inteiro: ${esc(nomeMes(mes, 1))}.</p>`}
    <div class="pf-acts" style="margin:0 0 12px"><button type="button" class="btn pr" data-csmeta="1">${temMeta ? 'Editar metas da barbearia' : 'Definir metas da barbearia'}</button>${D.agora ? `<span class="pf-sub">Dia ${D.dp} de ${DIAS_TRAB_MES} de trabalho · faltam ${D.resta} dias</span>` : ''}</div>`;
  // 1) metas da casa
  const linhas = METAS_CASA.map(x => {
    const m = Number(meta[x.k] || 0), r = D.real[x.k] || 0, pj = x.k === 'fat' ? projFatCasa(D, mes) : D.proj(r);
    if(!m) return `<div class="cs-mt cs-sem"><div class="cs-mt-t"><b>${esc(x.nome)}</b><span>${fmtV(x, r)}</span></div><small>sem meta${D.agora ? ` · no ritmo atual fecha o mês em ${fmtV(x, pj)}` : ''}</small></div>`;
    const pr = Math.round(r / m * 100), esp = D.agora ? D.dp / DIAS_TRAB_MES : 1, c = r >= m || r >= m * esp ? 'up' : r >= m * esp * 0.85 ? 'mid' : 'down', falta = Math.max(0, m - r);
    const txt = r >= m ? 'meta batida!' : D.agora ? `faltam ${fmtV(x, falta)} · ${porDiaTxt(x, falta, D.resta)} · no ritmo atual fecha em ${fmtV(x, pj)} (${Math.round(pj / m * 100)}%)` : `faltaram ${fmtV(x, falta)}`;
    return `<div class="cs-mt"><div class="cs-mt-t"><b>${esc(x.nome)}</b><span>${seta(c === 'up')} ${fmtV(x, r)} <small>/ ${fmtV(x, m)} · ${pr}%</small></span></div>
      <div class="mt-bar"><i class="${c}" style="width:${Math.min(100, pr)}%"></i>${D.agora ? `<s style="left:${(esp * 100).toFixed(1)}%" title="Onde deveria estar hoje"></s>` : ''}</div><small class="t-${c}">${esc(txt)}</small></div>`;
  }).join('');
  let corpo = `<h2 class="s">Metas da barbearia · ${esc(nomeMes(mes, 1))}</h2><div class="chart cs-metas">${linhas}
    ${temMeta ? '' : '<p class="pf-sub">Defina as metas do mês para ver quanto falta e o ritmo por dia. Sem meta, o app mostra só onde o mês vai fechar no ritmo atual.</p>'}
    <p class="pf-sub">${D.temFin ? 'Faturamento igual ao Cash Barber (Relatório Faturamento).' : 'Faturamento só dos barbeiros (importe o Financeiro para ver a casa toda).'} O tracinho mostra onde deveria estar hoje.</p></div>`;
  // 1b) melhor mês como referência
  const nomesR = barbsPerf(), porM = {};
  for(const r of perf){ const dn = ehDonoNome(r.barbeiro); if((!nomesR.includes(r.barbeiro) && !dn) || r.mes >= anoMes()) continue; const x = porM[r.mes] || (porM[r.mes] = { mes: r.mes, fat: 0, at: 0, ex: 0, pr: 0, n: 0, ret: [], club: 0 }); x.fat += fatDe(r); x.at += Number(r.atendimentos || 0); if(dn) continue; if(r.extras !== null && r.extras !== undefined){ x.ex += Number(r.extras); x.temEx = 1; } if(r.produtos_qtd !== null && r.produtos_qtd !== undefined){ x.pr += Number(r.produtos_qtd); x.temPr = 1; } x.n++; if(r.retorno_pct !== null && r.retorno_pct !== undefined) x.ret.push(Number(r.retorno_pct)); }
  for(const x of Object.values(porM)) x.club = dadosCasa(x.mes).real.assinantes || null; // sem dado importado = '–', não zero
  let best = Object.values(porM).sort((a, b) => b.fat - a.fat)[0];
  // melhor mês e ritmo na MESMA conta da projeção da casa (tudo do Relatório Faturamento), quando o financeiro existe (07/12)
  const fMes = {}; for(const f of fin){ const m2 = (f.dia || '').slice(0, 7); if(m2 && m2 < anoMes()) fMes[m2] = (fMes[m2] || 0) + f.valor; }
  const bc = Object.entries(fMes).sort((a, b) => b[1] - a[1])[0], casaB = !!(bc && D.temFin);
  if(casaB) best = porM[bc[0]] || { mes: bc[0], fat: bc[1], at: 0, n: 0, ret: [] };
  if(best && best.mes !== mes){
    const fDm = fatDonoMes(mes) || fatDonoDias(mes + '-01', ultDia(mes)), fB = casaB ? bc[1] : best.fat, pjB = casaB ? projFatCasa(D, mes) : D.proj(D.barbFat + fDm), pB = Math.round(pjB / fB * 100), retB = best.ret.length ? best.ret.reduce((t, v) => t + v, 0) / best.ret.length : null;
    const cmp = (rot, vB, vA, f) => `<p><span>${rot}</span><b>${vB === null || vB === undefined ? '–' : f(vB)}</b><em>${vA === null || vA === undefined ? '–' : f(vA)}</em></p>`;
    const atA = D.proj(D.at), retA = D.Ms.filter(I => retFech(I.r) != null), retAm = retA.length ? retA.reduce((t, I) => t + Number(retFech(I.r)), 0) / retA.length : null;
    corpo += `<h2 class="s">Melhor mês ${casaB ? 'da barbearia' : 'dos barbeiros'}: ${esc(nomeMes(best.mes, 1))}</h2><div class="chart"><p class="pf-big"><b>${brl(fB, 0)}</b> · ${D.agora ? `este mês no ritmo: ${brl(pjB, 0)} (${seta(pB >= 100)} <b class="t-${pB >= 100 ? 'up' : pB >= 90 ? 'mid' : 'down'}">${pB}%</b>)` : `${esc(nomeMes(mes))}: ${brl(casaB ? D.real.fat : D.barbFat + fDm, 0)} (${Math.round((casaB ? D.real.fat : D.barbFat + fDm) / fB * 100)}%)`}</p>
      <div class="cs-rk cs-cmp"><p><span></span><b>${esc(nomeMes(best.mes))}</b><em>${D.agora ? 'ritmo de agora' : esc(nomeMes(mes))}</em></p>${cmp('Barbeiros', best.n, nB, fmtNum)}${cmp('Atendimentos', best.at, Math.round(atA), fmtNum)}${cmp('Ticket por atendimento', best.at ? best.fat / best.at : 0, D.at ? (D.barbFat + fDm) / D.at : null, v => brl(v, 0))}${cmp('Extras a cada 100', best.at && best.temEx ? best.ex / best.at * 100 : null, D.at ? D.real.extras / D.at * 100 : null, v => fmtNum(v, 0))}${cmp('Produtos a cada 100', best.at && best.temPr ? best.pr / best.at * 100 : null, D.at ? D.real.produtos / D.at * 100 : null, v => fmtNum(v, 1))}${retB !== null ? cmp('Taxa de retorno média', retB, D.agora ? null : retAm, v => fmtNum(v, 0) + '%') : ''}${best.club || D.real.assinantes ? cmp('Vendas do VM Club', best.club, Math.round(D.proj(D.real.assinantes)), fmtNum) : ''}</div>
      <p class="pf-sub">Use o melhor mês como piso da meta: repetir esses números já leva ao recorde. ${casaB ? 'Valor de cima: faturamento da barbearia (tudo), na mesma conta da projeção. A tabela é dos barbeiros.' : 'Faturamento dos barbeiros com você, meses fechados.'} “–” = esse dado não foi importado naquele mês${D.agora ? '; a taxa de retorno só dá para comparar com o mês fechado' : ''}.</p></div>`;
  }
  // 2) como chegar lá
  const mf = Number(meta.fat || 0);
  if(D.agora && nB){
    const gap = mf ? Math.max(0, mf - projFatCasa(D, mes)) : 0, dias = Math.max(1, D.resta);
    const alav = [['1 produto a mais por barbeiro por dia', nB * dias * D.precoProd, `preço médio ${brl(D.precoProd, 0)}`], ['2 extras a mais por barbeiro por dia', nB * dias * 2 * PRECO_EXTRA, `${sugExtras()}… média ${brl(PRECO_EXTRA, 0)}`], ['1 atendimento a mais por barbeiro por dia', nB * dias * D.ticket, `ticket médio ${brl(D.ticket, 0)}`]];
    corpo += `<h2 class="s">Como chegar lá</h2><div class="chart">
      ${mf ? (gap ? `<p class="pf-big"><b>${brl(gap, 0)}</b> abaixo da meta no ritmo atual</p><p class="pf-sub">Para fechar essa diferença nos ${dias} dias que faltam, cada alavanca rende até o fim do mês:</p>` : `<p class="pf-big"><b>No ritmo da meta</b></p><p class="pf-sub">Mantendo o ritmo, o mês fecha em ${brl(projFatCasa(D, mes), 0)}. Para passar da meta:</p>`) : `<p class="pf-sub">Quanto cada alavanca rende até o fim do mês (${dias} dias, ${nB} barbeiros):</p>`}
      <div class="cs-alav">${alav.map(([t, v, s]) => `<div><b>+ ${brl(v, 0)}</b><span>${esc(t)}</span><small>${esc(s)}</small>${gap ? `<i class="pf-barra"><i style="width:${Math.min(100, v / gap * 100).toFixed(0)}%"></i></i>` : ''}</div>`).join('')}</div>
      <p class="pf-sub">Se todos os barbeiros baterem o próximo nível: <b>${brl(somaProx, 0)}</b> só dos barbeiros${D.outros ? ` + cerca de ${brl(D.proj(D.outros), 0)} do resto da casa (parte da casa nas assinaturas, bar e o dono)` : ''}${mf ? ` = ${Math.round((somaProx + D.proj(D.outros)) / mf * 100)}% da meta` : ''}.</p></div>`;
  }
  // 3) barbeiros x próximo nível
  const bl = D.Ms.map(I => { const alvo = metaFatDe(I), esp = alvo * (D.agora ? D.dp / DIAS_TRAB_MES : 1), pr = esp ? Math.round(I.fat / esp * 100) : 100;
    const fracos = ['extras', 'prod', 'retorno'].map(k => INDIC.find(x => x.k === k)).filter(x => { const v = valorInd(I.r, x.k); return v !== null && v < x.meta; }).map(x => x.k === 'prod' ? 'produtos' : x.k);
    const rb = perf.filter(r => r.barbeiro === I.n && r.mes < anoMes()).sort((a, b) => fatDe(b) - fatDe(a))[0];
    return { I, alvo, pr, fracos, falta: Math.max(0, alvo - I.fat), rb }; }).sort((a, b) => a.pr - b.pr);
  corpo += `<h2 class="s">Barbeiros x meta (próximo nível)</h2><div class="chart cs-bb">${bl.map(({ I, alvo, pr, fracos, falta, rb }) => { const c = pr >= 100 ? 'up' : pr >= 85 ? 'mid' : 'down';
    return `<button type="button" class="cs-b" data-pfver="${esc(I.n)}"><span class="cs-b-n"><b>${esc(I.n)}</b>${chipNivel(I.nivel)}<small>meta: ${esc(nomeMetaDe(I))} ${brl(alvo, 0)}${rb ? ` · recorde dele: ${brl(fatDe(rb), 0)} (${esc(nomeMes(rb.mes))})` : ''}</small></span>
      <span class="cs-b-m"><span class="pf-barra"><i class="${c === 'up' ? '' : c}" style="width:${Math.min(100, pr)}%"></i></span><small class="t-${c}">${seta(pr >= 100)} ${pr >= 100 ? 'no ritmo' : 'abaixo do ritmo'} · ${pr}%${falta && D.agora ? ` · faltam ${brl(falta, 0)} (${brl(falta / Math.max(1, D.resta), 0)}/dia)` : ''}</small>
      ${fracos.length ? `<small>Melhorar: ${fracos.map(esc).join(', ')}</small>` : '<small>Atitudes na meta</small>'}</span></button>`; }).join('')}</div>`;
  // 4) o que mais vende
  const finM = fin.filter(f => (f.dia || '').slice(0, 7) === mes), asR = finM.filter(f => /assin/i.test(f.tipo || '')).reduce((t, f) => t + f.valor, 0);
  const mix = D.temFin && asR ? [['Serviços avulsos dos barbeiros', D.avulso], ['Assinaturas VM Club', asR], ['Produtos', D.prodR], ['Bar, o dono e outros', Math.max(0, D.real.fat - D.avulso - D.prodR - asR)]] : [['Serviços avulsos', D.avulso], ['Assinaturas VM Club (parte dos barbeiros)', D.pote], ['Produtos', D.prodR], ...(D.outros ? [['Bar e o dono', D.outros]] : [])].filter(x => x[1] > 0), totMix = mix.reduce((t, x) => t + x[1], 0) || 1;
  const rk = (k, rot, fmt) => { const l = D.Ms.map(I => [I.n, Number(I.r[k] || 0), I.r.atendimentos ? Number(I.r[k] || 0) / I.r.atendimentos * 100 : 0]).sort((a, b) => b[1] - a[1]); return l.length ? `<div class="cs-rk"><small>${rot}</small>${l.map(([n, v, p], i) => `<p class="${i === 0 ? 't-up' : i === l.length - 1 ? 't-down' : ''}"><span>${esc(n)}</span><b>${fmt(v)}</b><em>${fmtNum(p, 1)} a cada 100</em></p>`).join('')}</div>` : ''; };
  const cl = perfClub.filter(x => x.mes === mes), porPlano = {}; for(const x of cl) porPlano[x.plano || 'Outro'] = (porPlano[x.plano || 'Outro'] || 0) + Number(x.qtd || 0);
  corpo += `<h2 class="s">O que mais vende</h2><div class="chart">${hbarras(mix.sort((a, b) => b[1] - a[1]).map(([r, v]) => ({ rotulo: r, v, t: `${brl(v, 0)} · ${Math.round(v / totMix * 100)}%` })))}</div>
    <div class="cs-rks">${rk('produtos_qtd', 'Produtos vendidos por barbeiro', v => fmtNum(v))}${rk('extras', 'Serviços extras por barbeiro', v => fmtNum(v))}
    ${Object.keys(porPlano).length ? `<div class="cs-rk"><small>VM Club vendido por plano</small>${Object.entries(porPlano).sort((a, b) => b[1] - a[1]).map(([p, q], i, l) => `<p class="${i === 0 ? 't-up' : i === l.length - 1 && l.length > 1 ? 't-down' : ''}"><span>${esc(p)}</span><b>${q}</b></p>`).join('')}</div>` : ''}</div>
    <p class="count">Ranking por nome de serviço e de produto (qual pomada, qual serviço sai mais): o robô Bold ainda não baixa esses relatórios do Cash Barber. Dá para ensinar.</p>`;
  // 5) como alavancar
  const val = k => { const a = D.at; return k === 'prod' ? (a ? D.real.produtos / a * 100 : null) : k === 'extras' ? (a ? D.real.extras / a * 100 : null) : null; };
  const ret = D.Ms.filter(I => retFech(I.r) !== null), retM = ret.length ? ret.reduce((t, I) => t + Number(retFech(I.r)), 0) / ret.length : null;
  const aus = perfAus.filter(x => { const d = diasEntre(x.ultima_visita, hoje()); return d >= 35 && d <= 60; }).length;
  const ac = [], pv = val('prod'), ev = val('extras');
  if(pv !== null && pv < 5) ac.push(['down', `Produtos: ${fmtNum(pv, 1)} a cada 100 atendimentos (meta 5)`, `Todo barbeiro mostra 1 produto no fim do corte e passa no cliente. Cada produto a mais por barbeiro por dia rende ${brl(nB * Math.max(1, D.resta) * D.precoProd, 0)} até o fim do mês. Deixe os produtos à vista na bancada.`]);
  if(ev !== null && ev < 30) ac.push(['down', `Extras: ${fmtNum(ev, 0)} a cada 100 atendimentos (meta 30)`, `Oferecer ${sugExtras()} em todo corte, com a frase pronta: "Sua pele/cabelo está pedindo uma hidratação, quer que eu já faça?" Ensaie na reunião de quinta.`]);
  if(meta.assinantes && D.real.assinantes < meta.assinantes * (D.agora ? D.dp / DIAS_TRAB_MES : 1)) ac.push(['mid', `VM Club: ${D.real.assinantes} de ${meta.assinantes} novos assinantes`, 'Ligue o tráfego pago para os planos, como em setembro e outubro (os meses recorde). Ofereça o Club a todo avulso que veio 2 vezes no mês: com 2 cortes ele já paga o Start. Marque o barbeiro como vendedor em toda venda.']);
  if(retM !== null && retM < 70) ac.push(['mid', `Taxa de retorno média ${fmtNum(retM, 0)}% (meta 70%)`, `Capriche no atendimento e lembre o cliente no 20º dia pelo WhatsApp.${aus ? ` Há ${aus} clientes de 35 a 60 dias sem vir: mande WhatsApp pela aba Ausentes.` : ''}`]);
  if(meta.clientes && D.real.clientes < meta.clientes * (D.agora ? D.dp / DIAS_TRAB_MES : 1)) ac.push(['mid', `Clientes novos: ${D.real.clientes} de ${meta.clientes}`, 'Ative as indicações dos assinantes (Prime 1 por mês, Black 2 por mês) e poste o antes e depois dos cortes do dia.']);
  const pior = bl.filter(x => x.pr < 85);
  if(pior.length) ac.push(['mid', `${pior.map(x => x.I.n).join(', ')} abaixo do ritmo do próximo nível`, `Conversa individual de 15 minutos: mostre a tela dele, o quanto falta por dia e ${pior[0].fracos.length ? 'foque em ' + pior[0].fracos.join(' e ') : 'como encher a agenda'}.`]);
  if(D.agora && !(meta.assinantes && D.real.assinantes < meta.assinantes * D.dp / DIAS_TRAB_MES)) ac.push(['up', 'Repita o que deu recorde', 'Em setembro e outubro teve tráfego pago para os planos do VM Club: as assinaturas e as comandas avulsas subiram juntas. Manter a campanha ligada é o caminho para repetir os R$ 59 mil de outubro.']);
  if(!ac.length) ac.push(['up', 'Tudo no ritmo', 'Mantenha a reunião semanal de 15 minutos e comemore quem subiu de nível.']);
  corpo += `<h2 class="s">Como alavancar</h2><div class="cs-ac">${ac.map(([c, t, s]) => `<div class="pf-dica pf-d-${c}"><b>${esc(t)}</b><span>${esc(s)}</span></div>`).join('')}</div>`;
  return cab + planoDonoHTML(mes) + casaMesaHTML(mes) + corpo;
}
// definir a meta do mês junto com o barbeiro (na reunião): o app sugere, o dono e o barbeiro decidem
function abrirMetaBarb(nome){
  const P = periodoPerf(), mes = P.mes, I = infoBarb(nome, mes), ant = addMes(mes, -1), fAnt = fatDe(rowMes(nome, ant));
  const rb = perf.filter(r => r.barbeiro === nome && r.mes < mes).sort((a, b) => fatDe(b) - fatDe(a))[0], prox = I.prox || I.nivel;
  const r100 = v => Math.round(v / 100) * 100, sug = [];
  if(fAnt && prox.min > fAnt) sug.push(['Metade do caminho até o ' + prox.nome, r100(fAnt + (prox.min - fAnt) / 2), 'o mais realista para subir aos poucos']);
  if(fAnt) sug.push(['Mês passado + 10%', r100(fAnt * 1.1), `${nomeMes(ant)}: ${brl(fAnt, 0)}`]);
  if(rb) sug.push(['Repetir o melhor mês dele', r100(fatDe(rb)), nomeMes(rb.mes, 1)]);
  sug.push([prox.nome + ' (próximo nível)', prox.min, 'a meta padrão do plano de carreira']);
  if(mes === anoMes() && I.fat) sug.push(['Ritmo de agora', r100(I.proj), 'onde ele fecha se continuar assim']);
  const mbAt = I.metaB, v0 = mbAt ? Number(mbAt.fat) : sug[0][1];
  cliAtual = null; atual = null;
  $('#frm').innerHTML = `<h2>Meta de ${esc(primeiro(nome))} · ${esc(nomeMes(mes, 1))}</h2>
  <p style="margin:0;color:var(--L-mut,#737373);font-size:13px">Defina junto com ele na reunião, seguindo as etapas. Ele vê a meta em comissão (${I.pct}%) no Meu desempenho.</p>
  <h3 class="mb-et"><i>1</i>Onde ele está</h3>
  <div class="mb-onde">${[[`${I.nivel.nome} · ${I.pct}%`, 'nível de hoje'], fAnt ? [brl(fAnt, 0), 'mês passado (' + nomeMes(ant) + ')'] : null, rb ? [brl(fatDe(rb), 0), 'melhor mês (' + nomeMes(rb.mes) + ')'] : null, mes === anoMes() && I.fat ? [brl(r100(I.proj), 0), 'ritmo de agora (onde fecha)'] : null, [brl(prox.min, 0), 'para o ' + prox.nome]].filter(Boolean).map(([v, t]) => `<div><b>${v}</b><small>${esc(t)}</small></div>`).join('')}</div>
  <h3 class="mb-et"><i>2</i>Escolha a meta</h3>
  <div class="mb-sug">${sug.filter(x => !/^Ritmo de agora/.test(x[0])).map(([t, v, d]) => `<button type="button" class="mb-s" data-mbv="${v}"><b>${brl(v, 0)}</b><span>${esc(t)}</span><small>${esc(d)} · comissão ${brl(v * I.pct / 100, 0)}</small></button>`).join('')}</div>
  <div class="mb-pas"><span>Ajustar:</span>${[-10,-5,5,10,15].map(x => `<button type="button" class="btn g" data-mbp="${x}">${x > 0 ? '+' : '−'}${Math.abs(x)}%</button>`).join('')}</div>
  <div class="two"><label>Meta de faturamento do mês (R$)<input id="mbFat" type="number" min="0" step="100" inputmode="numeric" value="${v0}"></label><label>Em comissão pra ele<input id="mbCom" type="number" min="0" step="10" inputmode="numeric" value="${Math.round(v0 * I.pct / 100)}"></label></div>
  <div class="mb-av" id="mbAv"></div>
  <h3 class="mb-et"><i>3</i>O que ele precisa fazer por dia</h3>
  <div class="mb-pd" id="mbPd"></div>
  ${(() => { const okQ = r => r && r.extras != null && r.produtos_qtd != null, rbQ = perf.filter(r => r.barbeiro === nome && r.mes < mes && okQ(r)), melhor = rbQ.slice().sort((a, b) => fatDe(b) - fatDe(a))[0],
      topE = rbQ.slice().sort((a, b) => b.extras - a.extras)[0], topP = rbQ.slice().sort((a, b) => b.produtos_qtd - a.produtos_qtd)[0], ul = okQ(rowMes(nome, ant)) ? rowMes(nome, ant) : null;
    const ln = (t, r) => r ? `<tr><td>${esc(t)}</td><td>${esc(nomeMes(r.mes))}</td><td><button type="button" class="mb-q" data-mbq="${r.extras}|${r.produtos_qtd}">${fmtNum(r.extras)}</button></td><td>${fmtNum(r.produtos_qtd)}</td><td>${fmtNum(r.atendimentos)}</td></tr>` : '';
    const pm = {}; for(const r of perf){ if(r.mes >= anoMes() || ehDonoNome(r.barbeiro) || !okQ(r)) continue; const x = pm[r.mes] || (pm[r.mes] = { mes: r.mes, fat: 0, at: 0, extras: 0, produtos_qtd: 0, n: 0 }); x.fat += fatDe(r); x.at += Number(r.atendimentos || 0); x.extras += Number(r.extras); x.produtos_qtd += Number(r.produtos_qtd); x.n++; }
    const bm = Object.values(pm).sort((a, b) => b.fat - a.fat)[0], baseAt = ul ? Number(ul.atendimentos || 0) : melhor ? Number(melhor.atendimentos || 0) : 0;
    const med = bm && { mes: bm.mes, extras: Math.round(bm.extras / bm.n), produtos_qtd: Math.round(bm.produtos_qtd / bm.n), atendimentos: Math.round(bm.at / bm.n) };
    const rit = bm && bm.at && baseAt ? { mes: bm.mes, extras: Math.round(bm.extras / bm.at * baseAt), produtos_qtd: Math.round(bm.produtos_qtd / bm.at * baseAt), atendimentos: baseAt } : null;
    return `<details class="mb-ref"><summary><b>Ver referência para extras e produtos</b></summary>${med || melhor ? `<table><tr><th></th><th>mês</th><th>extras</th><th>produtos</th><th>atend.</th></tr>${med ? ln('Média por barbeiro no melhor mês da barbearia', med).replace('<tr>', '<tr class="mb-ref1">') : ''}${rit ? ln('Ritmo desse mês com os atendimentos dele', rit) : ''}${melhor ? ln('Melhor mês dele', melhor) : ''}${melhor && topE && topE.extras > melhor.extras ? ln('Recorde de extras', topE) : ''}${melhor && topP && topP.produtos_qtd > melhor.produtos_qtd && topP.mes !== topE.mes ? ln('Recorde de produtos', topP) : ''}${ul && (!melhor || ul.mes !== melhor.mes) ? ln('Mês passado', ul) : ''}</table><small>Toque num número de extras para copiar a linha para a meta.</small>` : '<small>Ainda não há meses com extras e produtos importados.</small>'}</details>`; })()}
  <div class="two"><label>Serviços extras no mês<input id="mbEx" type="number" min="0" step="1" inputmode="numeric" value="${mbAt && mbAt.ex != null ? mbAt.ex : ''}" placeholder="Ex.: 120"></label><label>Produtos no mês<input id="mbPr" type="number" min="0" step="1" inputmode="numeric" value="${mbAt && mbAt.pr != null ? mbAt.pr : ''}" placeholder="Ex.: 30"></label></div>
  <p class="mb-dia" id="mbDia"></p>
  <h3 class="mb-et"><i>4</i>Quanto ele ganha e o plano de carreira</h3>
  <div class="mb-gan" id="mbGan"></div>
  <h3 class="mb-et"><i>5</i>O que vocês combinaram</h3>
  <label>Anotação (opcional)<textarea id="mbObs" rows="2" maxlength="300" placeholder="Ex.: 2 extras por dia e 1 produto; confirmar a agenda na véspera">${esc(mbAt && mbAt.obs || '')}</textarea></label>
  <div class="acts">${mbAt ? '<button type="button" class="btn g" id="mbTira">Voltar para o próximo nível</button>' : '<div></div>'}<div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="mbOk">Salvar a meta</button></div></div>`;
  $('#dlg').showModal();
  const fat = $('#mbFat'), com = $('#mbCom');
  const base = fAnt || (rb && fatDe(rb)) || 0, nmB = fAnt ? 'o mês passado (' + nomeMes(ant) + ')' : 'o melhor mês dele';
  const aval = () => { const f = Number(fat.value || 0), el = $('#mbAv'); if(!base || !f){ el.innerHTML = ''; return; }
    const d = (f / base - 1) * 100, rec = rb ? fatDe(rb) : 0, nmR = rb ? nomeMes(rb.mes) : '';
    // meta até o recorde dele nunca é exagerada (pedido 07/12): ele já fez; exagero só acima do recorde + 10%
    const t = d <= 0 ? ['su', 'Igual ou abaixo de ' + nmB + ': fácil, serve para quem está voltando.'] : d <= 10 ? ['su', 'Palpável: dá para crescer isso num mês com extras e produtos.'] : rec && f <= rec ? ['su', `Até o recorde dele (${brl(rec, 0)} em ${nmR}): desafiador, mas ele já fez.`] : rec && f <= rec * 1.1 ? ['', `Um pouco acima do recorde dele (${brl(rec, 0)} em ${nmR}): desafio, mas possível com extras e produtos.`] : d <= 20 ? ['', 'Desafio: possível, mas ele precisa de agenda mais cheia e vender mais.'] : ['sd', `Exagerado para um mês só${rec ? `: passa mais de 10% do recorde dele (${brl(rec, 0)})` : ''}. O risco é ele desanimar. Melhor subir aos poucos.`];
    el.className = 'mb-av ' + t[0]; el.innerHTML = `<b>${d >= 0 ? '+' : ''}${d.toFixed(0)}%</b> sobre ${esc(nmB)} (${brl(base, 0)}) · comissão ${brl(f * I.pct / 100, 0)}<br>${t[1]}`; };
  fat.oninput = () => { com.value = Math.round(Number(fat.value || 0) * I.pct / 100); aval(); };
  com.oninput = () => { fat.value = Math.round(Number(com.value || 0) / I.pct * 100); aval(); };
  document.querySelectorAll('[data-mbp]').forEach(b => b.onclick = () => { const f = Number(fat.value || 0) || base; fat.value = Math.round(f * (1 + Number(b.dataset.mbp) / 100) / 50) * 50; fat.oninput(); });
  aval();
  // por dia: o que a meta pede (faturamento, atendimentos, produtos) e quanto vira de comissão; usa ticket e mix reais dele (pedido 07/12)
  const rB = [rowMes(nome, ant), rb].find(x => x && Number(x.atendimentos) > 0 && fatDe(x) > 0) || null;
  const porDiaMeta = () => { const f = Number(fat.value || 0), el = $('#mbPd'), eg = $('#mbGan'); if(!f){ el.innerHTML = ''; eg.innerHTML = ''; return; }
    const D = DIAS_TRAB_MES, ft = rB ? fatDe(rB) : 0, shP = ft ? Number(rB.fat_produtos || 0) / ft : 0.04, ticket = rB ? (Number(rB.fat_avulso || 0) + Number(rB.pote || 0)) / Number(rB.atendimentos) : 0, precoP = rB && rB.produtos_qtd ? Number(rB.fat_produtos || 0) / rB.produtos_qtd : PRODUTO_DICA[1];
    const fP = f * shP, at = ticket ? (f - fP) / ticket : null, pq = precoP ? fP / precoP : null, com = f * I.pct / 100, nv = nivelBruto({ fat_avulso: f, fat_produtos: 0, pote: 0, retorno_pct: rB ? rB.retorno_pct : null, aval_media: rB ? rB.aval_media : null });
    const pctN = Math.max(nv.pct, Number(I.b.comissao_min || 0)), sobe = pctN > I.pct, comN = f * pctN / 100;
    const atA = rB ? Number(rB.atendimentos) / D : null, pqA = rB && rB.produtos_qtd != null ? rB.produtos_qtd / D : null, fA = ft / D;
    const cel = (t, v, a, fmt) => `<div class="mb-pdc"><small>${t}</small><b>${fmt(v)}</b>${a != null && v != null ? `<em class="${fmt(v) !== fmt(a) && v > a ? 't-up' : 't-mid'}">${fmt(v) !== fmt(a) && v > a ? '▲ +' + fmt(v - a) : 'igual'} vs ${esc(nomeMes(rB.mes))}</em>` : ''}</div>`;
    const nI = NIVEIS.indexOf(nv), pN = NIVEIS[nI + 1] || null, pP = pN ? Math.max(pN.pct, Number(I.b.comissao_min || 0)) : 0, gap = pN ? Math.max(0, pN.min - f) : 0;
    el.innerHTML = `<p class="mb-pdt">Em cada um dos ${D} dias de trabalho:</p><div class="mb-pdg">${cel('Faturamento', f / D, rB ? fA : null, v => brl(v, 0))}${cel('Atendimentos', at == null ? null : at / D, atA, v => v == null ? '–' : fmtNum(v, 1))}${cel('Produtos vendidos', pq == null ? null : pq / D, pqA, v => v == null ? '–' : fmtNum(v, 1))}${cel('Comissão pra ele', com / D, rB ? partesCom(rB, I.pct, nome).total / D : null, v => brl(v, 0))}</div>
      ${rB ? `<small class="mb-pds">Conta feita com o ticket (${brl(ticket, 0)}) e o mix de ${esc(nomeMes(rB.mes, 1))} dele. Extras e produtos do mês você define logo abaixo (opcional).</small>` : ''}`;
    eg.innerHTML = `<p>No mês ele ganha <b>${brl(com, 0)}</b> de comissão (${I.pct}%).</p>
      <p>Batendo essa meta, ele fica no <b>${esc(nv.nome)} (${pctN}%)</b>.${sobe ? ` <span class="t-up">▲ No mês seguinte ele já fica nesse nível e a mesma meta passa a render ${brl(comN, 0)} (+${brl(comN - com, 0)} por mês).</span>` : ''}</p>
      ${pN ? `<p>Para o <b>${esc(pN.nome)} (${pP}%)</b> faltariam mais <b>${brl(gap, 0)}</b> de faturamento${ticket ? ` (≈ ${fmtNum(gap / ticket / D, 1)} atendimentos por dia a mais)` : ''}. Lá a comissão dele seria de <b class="t-up">${brl(pN.min * pP / 100, 0)}</b> por mês.</p>` : '<p class="t-up">Essa meta já é do nível mais alto do plano de carreira.</p>'}`; };
  const fOld = fat.oninput; fat.oninput = () => { fOld(); porDiaMeta(); }; const cOld = com.oninput; com.oninput = () => { cOld(); porDiaMeta(); }; porDiaMeta();
  const porDia = () => { const e = Number($('#mbEx').value || 0), p = Number($('#mbPr').value || 0); $('#mbDia').textContent = e || p ? `Por dia (${DIAS_TRAB_MES} dias de trabalho): ${e ? fmtNum(e / DIAS_TRAB_MES, 1) + ' extras' : ''}${e && p ? ' e ' : ''}${p ? fmtNum(p / DIAS_TRAB_MES, 1) + ' produtos' : ''}.` : ''; };
  $('#mbEx').oninput = porDia; $('#mbPr').oninput = porDia; porDia();
  document.querySelectorAll('[data-mbq]').forEach(b => b.onclick = () => { const [e, p] = b.dataset.mbq.split('|'); $('#mbEx').value = e; $('#mbPr').value = p; porDia(); });
  document.querySelectorAll('[data-mbv]').forEach(b => b.onclick = () => { fat.value = b.dataset.mbv; fat.oninput(); });
  $('#mbOk').onclick = async e => { const f = Number(fat.value || 0); if(!(f > 0)) return toast('Coloque o valor da meta.');
    e.target.disabled = true; const dados = { fat: f, com: Math.round(f * I.pct / 100), pct: I.pct, obs: $('#mbObs').value.trim().slice(0, 300), ex: $('#mbEx').value === '' ? null : Math.max(0, Math.round(Number($('#mbEx').value))), pr: $('#mbPr').value === '' ? null : Math.max(0, Math.round(Number($('#mbPr').value))), por: (eu && eu.nome) || '' };
    const r = await sb.from('metas').upsert({ mes, alvo: 'barb:' + nome, dados, atualizado_em: new Date().toISOString() }, { onConflict: 'mes,alvo' }).select();
    if(r.error){ toast('Não consegui salvar: ' + r.error.message); e.target.disabled = false; return; }
    await carregarMetas(); $('#dlg').close(); toast(`Meta de ${primeiro(nome)} salva. Ele já vê no app.`); render(); };
  if($('#mbTira')) $('#mbTira').onclick = async () => { const r = await sb.from('metas').delete().eq('mes', mes).eq('alvo', 'barb:' + nome); if(r.error) return toast('Não consegui: ' + r.error.message); await carregarMetas(); $('#dlg').close(); toast('Voltou para a meta do próximo nível.'); render(); };
}
document.addEventListener('click', e => { const b = e.target.closest('[data-pfmetab]'); if(b && admin()) abrirMetaBarb(b.dataset.pfmetab); });
function abrirMetasCasa(){
  const mes = perfMes || anoMes(), d = metaDe(mes, 'casa') || {}, D = dadosCasa(mes), ant = addMes(mes, -1), Da = dadosCasa(ant);
  const somaProx = D.Ms.reduce((t, I) => t + metaFatDe(I), 0), sug = { fat: Math.round((somaProx + Da.outros) / 1000) * 1000 };
  // sugestão = maior valor dos 3 meses anteriores + 10% (se um mês veio sem dado, usa os outros)
  const D3 = [Da, dadosCasa(addMes(mes, -2)), dadosCasa(addMes(mes, -3))];
  for(const k of ['assinantes', 'clientes', 'produtos', 'extras']){ const v = Math.max(...D3.map(x => x.real[k] || 0)) || Math.round(D.proj(D.real[k] || 0)); if(v) sug[k] = Math.ceil(v * 1.1); }
  cliAtual = null; atual = null;
  $('#frm').innerHTML = `<h2>Metas da barbearia · <span style="color:var(--teal)">${esc(nomeMes(mes, 1))}</span></h2>
  <p style="margin:0;color:var(--mut)">Deixe em branco o que não quiser acompanhar. Sugestão em cinza: faturamento = todos os barbeiros no próximo nível + dono e bar; o resto = mês passado + 10%.</p>
  <div class="two">${METAS_CASA.map(x => `<label>${esc(x.nome)}${x.rs ? ' (R$)' : ''}<input type="number" inputmode="numeric" min="0" step="1" data-csm="${x.k}" value="${esc(String(d[x.k] ?? ''))}" placeholder="${sug[x.k] ? 'sugestão ' + sug[x.k] : ''}"></label>`).join('')}</div>
  <div class="acts"><button type="button" class="btn g" id="csSug">Usar as sugestões</button><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="csMetaOk">Salvar metas</button></div></div>`;
  $('#dlg').showModal();
  $('#csSug').onclick = () => document.querySelectorAll('[data-csm]').forEach(i => { if(sug[i.dataset.csm]) i.value = sug[i.dataset.csm]; });
  $('#csMetaOk').onclick = async e => {
    const dados = {}; document.querySelectorAll('[data-csm]').forEach(i => { if(i.value !== '') dados[i.dataset.csm] = Number(i.value); });
    e.target.disabled = true;
    const r = await sb.from('metas').upsert({ mes, alvo: 'casa', dados, atualizado_em: new Date().toISOString() }, { onConflict: 'mes,alvo' }).select();
    if(r.error){ toast('Não consegui salvar: ' + r.error.message); e.target.disabled = false; return; }
    await carregarMetas(); $('#dlg').close(); toast('Metas da barbearia salvas'); render();
  };
}
function viewPerf(){
  const cab = `<div class="hd"><div><p class="eyebrow">Níveis, comissão e Nota Bold da equipe · só você vê</p><h1>Bold <em>Performance</em></h1></div></div>${brush}`;
  if(!perfCarr || !perfPronto) return cab + carregandoHTML();
  if(!perfOk) return cab + `<div class="empty">Falta preparar o banco: rode o arquivo <b>schema-bold-performance.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor</a>.</div>`;
  if(perfVerComo) return `<div class="pf-prev"><span>Prévia: assim o <b>${esc(primeiro(perfVerComo))}</b> vê no celular dele</span><button type="button" class="btn g" id="pfSaiPrev">Voltar</button></div><div class="pf-fone">${viewMeu(perfVerComo, perfMes)}</div>`;
  if(!perf.length && !perfDia.length) return cab + '<div class="empty">Ainda não há números dos barbeiros. O robô Bold vai importar os relatórios do mês do Cash Barber.</div>';
  const meses = mesesComDados(), P = periodoPerf(); perfMes = P.mes;
  const anos = [...new Set([...meses.map(m => m.slice(0, 4)), anoMes().slice(0, 4)])].sort().reverse();
  const opMes = anos.flatMap(a => Array.from({ length: 12 }, (_, i) => a + '-' + String(12 - i).padStart(2, '0')).filter(m => m < anoMes())).map(m => `<option value="m:${m}" ${'m:' + m === perfPer ? 'selected' : ''}>${esc(nomeMes(m, true))}${meses.includes(m) ? '' : ' · sem números'}</option>`).join('');
  const opPer = [['semana', 'Esta semana'], ['semanaAnt', 'Semana passada'], ['mes', 'Este mês (parcial)'], ['custom', 'Escolher as datas…']].map(([k, n]) => `<option value="${k}" ${perfPer === k ? 'selected' : ''}>${n}</option>`).join('');
  const nomes = barbsPerf(); if(!nomes.includes(perfBarb)) perfBarb = nomes[0] || '';
  const SUB = [['geral', 'Visão geral'], ...(admin() ? [['barbearia', 'Barbearia']] : []), ['ranking', 'Ranking'], ['barbeiro', 'Por barbeiro'], ['carreira', 'Plano de carreira'], ['equipe', 'Quem aparece e % mínimo']];
  const topo = `<div class="pf-abas" role="tablist">${SUB.map(([k, n]) => `<button type="button" role="tab" data-pfsub="${k}" aria-pressed="${perfSub === k}">${n}</button>`).join('')}</div>
    ${perfSub !== 'carreira' && perfSub !== 'equipe' && perfSub !== 'ausentes' ? `<div class="pf-perbar"><label class="pf-mes">Período <select id="pfMesSel">${opPer}<optgroup label="Meses">${opMes}</optgroup></select></label>
      ${perfPer === 'custom' ? `<label class="pf-mes">de <input type="date" id="pfDe" value="${esc(P.ini)}"></label><label class="pf-mes">até <input type="date" id="pfAte" value="${esc(P.fim)}"></label>` : `<span class="pf-sub">${esc(P.txt)}</span>`}
      <span class="pf-perbtn"><button type="button" class="btn pr" id="pfShow">${IC('<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4"/>')}Apresentar</button><button type="button" class="btn g" id="pfPdfSem">PDF da reunião</button></span></div>` : ''}`;
  const Is = nomes.map(n => ({ n, ...infoP(n, P) })).filter(I => I.r);
  let corpo = '';
  if(!Is.length && perfSub !== 'carreira' && perfSub !== 'equipe' && perfSub !== 'ausentes') return cab + topo + `<div class="empty">Ainda não há números ${P.mensal ? 'de ' + esc(nomeMes(P.mes, true)) : 'por dia neste período'}.${P.mensal ? (P.mes === anoMes() ? ' O robô Bold importa os relatórios todo dia.' : '') : ' Os números por dia aparecem assim que o robô Bold começar a mandar.'}${meses[0] && 'm:' + meses[0] !== perfPer ? ` <button type="button" class="btn g" data-pfmes="m:${meses[0]}">Ver ${esc(nomeMes(meses[0], true))}</button>` : ''}</div>`;
  if(perfSub === 'geral'){
    const fD = fatDonoP(P), tot = Is.reduce((s, I) => s + I.fat, 0) + fD, proj = Is.reduce((s, I) => s + I.proj, 0) + (P.mensal && P.mes === anoMes() ? fD / Math.max(1, diasPassados(P.mes)) * DIAS_TRAB_MES : fD), notaM = Is.length ? Math.round(Is.reduce((s, I) => s + I.nota, 0) / Is.length * 10) / 10 : 0;
    const dest = perfDest.filter(d => d.dia >= P.ini && d.dia <= P.fim && nomes.includes(d.barbeiro)), dd = perfDia.filter(d => d.dia >= P.ini && d.dia <= P.fim && nomes.includes(d.barbeiro));
    for(const d of dd){ dest.push({ tipo: 'melhor_dia', barbeiro: d.barbeiro, dia: d.dia, valor: Number(d.fat_avulso || 0) + Number(d.fat_produtos || 0), atend: d.atendimentos, detalhe: '' }); if(d.maior_comanda) dest.push({ tipo: 'maior_comanda', barbeiro: d.barbeiro, dia: d.dia, valor: Number(d.maior_comanda), detalhe: '' }); }
    const mDia = dest.filter(d => d.tipo === 'melhor_dia').sort((a, b) => b.valor - a.valor)[0], mCom = dest.filter(d => d.tipo === 'maior_comanda').sort((a, b) => b.valor - a.valor)[0];
    const comandas = perfDest.filter(d => d.tipo === 'maior_comanda').sort((a, b) => b.valor - a.valor), rec = comandas.find(d => nomes.includes(d.barbeiro));
    const ant = addMes(perfMes, -1), totAnt = Is.reduce((s, I) => s + (I.fatAnt || 0), 0) + fatDonoAnt(P), agoraM = P.mensal && P.mes === anoMes(), viraClub = viraramClub(P.ini, P.fim);
    const base = agoraM ? proj : tot, varP = totAnt ? Math.round((base / totAnt - 1) * 100) : null, nomeAnt = P.mensal ? nomeMes(ant, true) : 'o período anterior';
    const porNivel = NIVEIS.map(nv => [nv, Is.filter(I => I.nivel === nv).length]).filter(x => x[1]);
    const alertas = [];
    for(const I of Is){
      if(P.mensal && I.r.mes === anoMes() && (I.prox || I.metaB)){ const mF = metaFatDe(I), nm = I.metaB ? 'da meta combinada' : 'do ' + I.prox.nome, ok = I.proj >= mF; alertas.push([ok ? 'up' : 'mid', `${I.n}: ${ok ? 'no ritmo ' + nm : 'abaixo do ritmo ' + nm}`, `Projeção ${brl(I.proj, 0)} · precisa de ${brl(mF, 0)}`]); }
      if(!P.mensal && I.metaFat){ const pr = Math.round(I.fat / I.metaFat * 100); if(pr < 80) alertas.push(['mid', `${I.n}: ${pr}% da meta do período`, `Fez ${brl(I.fat, 0)} de ${brl(I.metaFat, 0)}`]); }
      if(retFech(I.r) !== null && retFech(I.r) < 60) alertas.push(['down', `${I.n}: retorno baixo (${fmtNum(retFech(I.r), 1)}%${I.r._retMensal ? ', mensal' : ''})`, 'Segura a subida de nível.']);
      const q = quedaDe(I); if(q && q.pf <= -15) alertas.push(['down', `${I.n}: caiu ${Math.abs(Math.round(q.pf))}% em relação à média dele`, `${brl(q.fd, 0)} por dia agora · média dos 3 meses antes: ${brl(q.mediaSem, 0)} por dia${q.pa <= -15 ? ` · atendimentos ${Math.round(q.pa)}%` : ''}`]); else if(q && q.pf >= 15) alertas.push(['up', `${I.n}: ${Math.round(q.pf)}% acima da média dele`, `${brl(q.fd, 0)} por dia · média: ${brl(q.mediaSem, 0)}`]);
      if(I.mudou) alertas.push(['mid', `${I.n} mudou para ${I.h.atual.nome}`, `Atualize a comissão no Cash Barber para ${Math.max(I.h.atual.pct, Number(I.b.comissao_min || 0))}%.`]);
    }
    const ord = { down: 0, mid: 1, up: 2 }; alertas.sort((a, b) => ord[a[0]] - ord[b[0]]);
    const cv = clubVendedor(P); if(cv && cv.sem) alertas.push([cv.pctSem > 30 ? 'down' : 'mid', `VM Club: ${cv.sem} de ${cv.tot} vendas sem vendedor (${Math.round(cv.pctSem)}%)`, 'Peça à recepção para marcar o barbeiro em toda venda do Club. Sem vendedor, a venda não conta para ninguém.']);
    const qual = `<p class="pf-sub pf-qual"><b>Nota de qualidade da equipe: ${fmtNota(notaM)}</b> (${faixaNota(notaM)[0].toLowerCase()}). Ela mede como os barbeiros trabalham (taxa de retorno, extras, produtos, VM Club, avaliações e atendimentos), não o dinheiro.</p>`;
    const pcM = I => { const e = metaFatDe(I) * espDe(P.mes); return e ? I.fat / e * 100 : 0; };
    corpo = (P.mensal ? `${casaPainelHTML(P.mes)}<div class="chart cp-bs"><div class="ar-cab"><h3>Barbeiros</h3><p>Quanto cada um já fez da meta dele. Toque para abrir.</p></div>${Is.slice().sort((a, b) => pcM(a) - pcM(b)).map(I => { const m = metaFatDe(I), f = espDe(P.mes); return `<button type="button" class="pf-gb ar-bt" data-pfver="${esc(I.n)}">${areaLinha({ rot: nomeTela(I.n), v: I.fat, m, fe: f, txt: 'sem meta definida', det: `<span><b>${brl(I.fat, 0)}</b> de ${brl(m, 0)}</span><span>${I.fat >= m ? 'meta batida' : f < 1 ? `no ritmo fecha em ${pctMeta(I.fat / f, m)}% da meta` : `faltaram ${brl(m - I.fat, 0)}`}</span>` })}</button>`; }).join('')}${qual}</div>${fatGeralHTML(P, tot)}`
      : `${fatGeralHTML(P, tot)}<div class="pf-casa"><div class="pf-casa-g">${relogio(notaM, 'Nota de qualidade da equipe', 'g')}${qual}</div><div class="pf-gs">${Is.slice().sort((a, b) => b.nota - a.nota).map(I => `<button type="button" class="pf-gb" data-pfver="${esc(I.n)}">${relogio(I.nota, I.n, 'p')}</button>`).join('')}</div></div>`) + `
    <div class="kpis">${[[brl(tot, 0), 'faturamento dos barbeiros (com você)', agoraM || !P.mensal ? `${Is[0] ? Is[0].dp : 0} ${agoraM ? 'de ' + DIAS_TRAB_MES + ' ' : ''}dias de trabalho` : ''], (agoraM ? (fin.some(f => (f.dia || '').slice(0, 7) === P.mes) ? [brl(projCasa(P.mes).proj, 0), 'projeção da barbearia (tudo)', 'mesma conta em todo o app'] : [brl(proj, 0), 'projeção dos barbeiros', varP === null ? '' : `${varP >= 0 ? '↑' : '↓'} ${Math.abs(varP)}% sobre ${nomeMes(ant)}`]) : [varP === null ? '–' : `${varP >= 0 ? '↑' : '↓'} ${Math.abs(varP)}%`, `sobre ${nomeAnt}`, totAnt ? `antes: ${brl(totAnt, 0)}` : '']), [fmtNota(notaM), 'nota de qualidade da equipe', 'de 0 a 10, não é dinheiro'], [Is.reduce((s, I) => s + I.comissao, 0) ? brl(Is.reduce((s, I) => s + I.comissao, 0), 0) : '–', P.mensal ? 'comissões do mês' : 'comissões do período', Is.some(I => !I.comReal) ? 'estimada' : '']].map(([v, t, s]) => `<div class="kpi"><strong>${v}</strong><span>${t}</span>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>
    ${porNivel.length ? `<p class="pf-niveis"><span>Barbeiros por nível:</span> ${porNivel.map(([nv, q]) => `${chipNivel(nv)} <b>${q}</b>`).join(' ')}</p>` : ''}
    <h2 class="s">Metas e clientes por barbeiro</h2><div class="pf-res">${Is.slice().sort((a, b) => a.n.localeCompare(b.n)).map(I => { const rt = retorno40(I.n, P.fim), oc = ocupacao(I), vc = (viraClub || {})[I.n] || 0, mf = P.mensal ? metaFatDe(I) : I.metaFat, pr = mf ? Math.round(I.fat / mf * 100) : 0;
      return `<button type="button" class="pf-rr" data-pfver="${esc(I.n)}"><span class="pf-rr-n"><b>${esc(I.n)}</b>${chipNivel(I.nivel)}</span>
        <span class="pf-rr-m"><span class="pf-barra"><i class="${pr >= 100 ? '' : pr >= 80 ? 'mid' : 'down'}" style="width:${Math.min(100, pr)}%"></i></span><small>${seta(P.mensal && I.r.mes === anoMes() ? I.proj >= mf : pr >= 100)} ${pr}% ${P.mensal && I.prox && !I.metaB ? 'do ' + esc(I.prox.nome) : I.metaB ? 'da meta combinada' : 'da meta'}${P.mensal && I.prox && I.r.mes === anoMes() && I.fat < I.prox.min ? ` · faltam ${brl(I.prox.min - I.fat, 0)} (${brl((I.prox.min - I.fat) / I.resta, 0)}/dia)` : P.mensal && I.prox && I.fat < I.prox.min ? ` · faltaram ${brl(I.prox.min - I.fat, 0)}` : ''}</small></span>
        <span class="pf-rr-k"><b>${rt ? Math.round(rt.pct) + '%' : '–'}</b><small>voltaram em 40 dias</small></span>
        <span class="pf-rr-k"><b>${viraClub ? vc : '–'}</b><small>viraram VM Club</small></span>
        <span class="pf-rr-k"><b>${oc ? Math.round(oc.pct) + '%' : '–'}</b><small>${oc ? 'agenda ocupada' : 'ocupação: defina as vagas'}</small></span></button>`; }).join('')}</div>
    <p class="count">Voltaram em 40 dias: clientes atendidos entre 40 e 130 dias antes do fim do período que voltaram em até 40 dias (com qualquer barbeiro). VM Club: avulso que fez a 1ª visita como assinante no período, contado para o barbeiro da última visita avulsa. Ocupação: atendimentos ÷ vagas por dia (você define em "Quem aparece e % mínimo").</p>
    <div class="pf-duas"><div><h2 class="s">Destaques</h2><div class="pf-dest">
      ${mDia ? `<div><small>Melhor dia ${P.mensal ? 'do mês' : 'do período'}</small><b>${brl(mDia.valor, 0)}</b><span>${esc(mDia.barbeiro)} · ${dtDest(mDia)}${mDia.atend ? ' · ' + mDia.atend + ' atendimentos' : ''}</span></div>` : ''}
      ${mCom ? `<div><small>Maior comanda ${P.mensal ? 'do mês' : 'do período'}</small><b>${brl(mCom.valor, 0)}</b><span>${esc(mCom.barbeiro)} · ${dtDest(mCom)}</span></div>` : ''}
      ${rec ? `<div class="pf-rec"><small>🏆 Recorde entre os barbeiros</small><b>${brl(rec.valor, 0)}</b><span>${esc(rec.barbeiro)} · ${dtDest(rec, 1)}</span></div>` : ''}
      ${!mDia && !mCom && !rec ? '<p class="vazio">Sem destaques neste período.</p>' : ''}</div></div>
    <div><h2 class="s">Alertas</h2>${alertas.length ? alertas.map(([c, t, s]) => `<div class="hj hj-${c}"><i class="hj-dot"></i><div class="hj-t"><b>${esc(t)}</b><span>${esc(s)}</span></div></div>`).join('') : '<p class="vazio">Nenhum alerta.</p>'}</div></div>`;
  }
  if(perfSub === 'ranking'){
    corpo = `<div class="pf-rank">${Is.sort((a, b) => b.nota - a.nota).map((I, i) => `<button type="button" class="pf-rk" data-pfver="${esc(I.n)}"><span class="pf-pos">${i + 1}º</span><span class="pf-rk-n"><b>${esc(I.n)}</b>${chipNivel(I.nivel, I.pct)}<small>${brl(I.fat, 0)}${P.mensal && I.r.mes === anoMes() ? ' · projeção ' + brl(I.proj, 0) : ''}</small>${P.mensal ? barraNivel(I) : barraPeriodo(I)}</span>${relogio(I.nota, 'Nota', 'r')}</button>`).join('')}</div>
    <p class="count">Nota Bold de 0 a 10. Pesos: taxa de retorno 25, serviços extras 20, produtos 15, ${CLUB_BARB ? 'VM Club 15, ' : ''}avaliações 10, atendimentos 5. Toque num barbeiro para ver tudo dele.</p>`;
  }
  if(perfSub === 'barbeiro'){
    const I = infoP(perfBarb, P), d = destaquesDe(perfBarb, perfMes), dc = dicasPerf(I);
    const hist = mesesComDados().slice().reverse().map(m => rowMes(perfBarb, m)).filter(Boolean).slice(-12);
    const serie = !P.mensal && I.r ? I.r.dias.map(x => { const v = Number(x.fat_avulso || 0) + Number(x.fat_produtos || 0); return { rotulo: fmtData(x.dia).slice(0, 5), v: Math.round(v), t: v >= 1000 ? (v / 1000).toFixed(1).replace('.', ',') + 'k' : String(Math.round(v)), c: 'lv-' + I.nivel.k, dica: `${fmtData(x.dia)}: ${brl(v, 0)} · ${x.atendimentos || 0} atendimentos` }; })
      : hist.map(r => { const n = r.mes < anoMes() ? (I.h.porMes[r.mes] || nivelBruto(r)) : nivelBruto({ ...r, fat_avulso: infoBarb(perfBarb, r.mes).proj, fat_produtos: 0, pote: 0 }); return { rotulo: nomeMes(r.mes), v: Math.round(fatDe(r)), t: (fatDe(r) / 1000).toFixed(1).replace('.', ',') + 'k', c: 'lv-' + n.k, dica: `${nomeMes(r.mes, 1)}: ${brl(fatDe(r), 0)} · ${n.nome} · nota ${fmtNota(notaBold(r))}` }; });
    corpo = `<div class="pf-chips">${nomes.map(n => `<button type="button" data-pfbarb="${esc(n)}" aria-pressed="${n === perfBarb}">${esc(n)}</button>`).join('')}</div>
    ${!I.r ? '<div class="empty">Sem números deste barbeiro no período.</div>' : `
    <div class="pf-cab"><div><h2>${esc(perfBarb)}</h2>${chipNivel(I.nivel, I.pct)} <span class="pf-sub">${I.r.atendimentos} atendimentos${I.b.desde ? ' · na casa desde ' + esc(fmtData(I.b.desde)) : ''}</span></div></div>
    <div class="pf-acts pf-topo">${admin() ? `<button type="button" class="btn pr" data-pfreu="${esc(perfBarb)}">Abrir painel da reunião</button><button type="button" class="btn g" data-pfmetab="${esc(perfBarb)}">${I.metaB ? 'Mudar a meta combinada' : 'Definir a meta com ele'}</button>` : ''}<button type="button" class="btn g" data-pfpdf="${esc(perfBarb)}">Roteiro da reunião</button><button type="button" class="btn g" data-pfres="${esc(perfBarb)}">Resumo para ${esc(primeiro(perfBarb))}</button>${admin() ? `<button type="button" class="btn g" data-pfpag="${esc(perfBarb)}">PDF de pagamento</button><button type="button" class="btn g" data-pfcons="${esc(perfBarb)}">Consumo (desconto)</button>` : ''}${I.b.telefone ? `<a class="btn wa" target="_blank" rel="noopener" href="${esc(waTxt({ telefone: I.b.telefone }, `Fala, ${primeiro(perfBarb)}! Seu resumo (${P.mensal ? nomeMes(perfMes, 1) : P.txt}): ${brl(I.fat, 0)} de faturamento, ${I.nivel.nome} (${I.pct}%), Nota Bold ${fmtNota(I.nota)}. ${I.prox ? `Faltam ${brl(Math.max(0, I.prox.min - I.fat), 0)} para o ${I.prox.nome}.` : ''} Veja tudo no app, em Meu desempenho.`))}">Enviar no WhatsApp</a>` : ''}<button type="button" class="btn g" data-pfprev="${esc(perfBarb)}">Ver como ele vê</button></div>
    <div class="chart">${tresHTML(I, P.mensal ? 'Meta do mês' : 'Meta do período')}${(() => { const X = P.mensal ? proxDaMeta(I, planoMeta(I, P.mes)) : null; if(!X) return ''; return `<p class="pf-sub pm-niv">Se ele bater a meta (${brl(planoMeta(I, P.mes).f, 0)}), fica no <b>${esc(X.nv.nome)} (${X.pctN}%)</b>${X.sobe ? ' <span class="t-up">▲ sobe de nível</span>' : ''}. ${X.prox ? `Para o <b>${esc(X.prox.n.nome)} (${X.prox.pct}%)</b> faltariam mais <b>${brl(X.prox.gap, 0)}</b> de faturamento${X.prox.atDia ? ` (≈ ${fmtNum(X.prox.atDia, 1)} atendimentos por dia a mais)` : ''}; a comissão dele iria para ${brl(X.prox.com, 0)} por mês.` : 'Já é o nível mais alto.'}</p>`; })()}</div>
    ${fortesHTML(perfBarb, P.mes, false)}
    <div class="kpis">${[[brl(I.fat, 0), P.mensal ? 'faturamento' : 'faturamento no período', `avulso ${brl(I.r.fat_avulso, 0)} · produtos ${brl(I.r.fat_produtos, 0)}${P.mensal ? ' · assinaturas ' + brl(I.r.pote, 0) : ''}`], [brl(I.comissao, 0), `comissão (${I.pct}%)`, (I.comReal ? 'do Cash Barber' : 'estimada') + (I.comProx ? ` · no ${I.prox.nome} seria ${brl(I.comProx, 0)}` : '')], P.mensal ? [I.r.mes === anoMes() ? brl(I.proj, 0) : I.nivel.nome, I.r.mes === anoMes() ? 'projeção do mês' : 'nível no mês', I.r.mes === anoMes() ? 'ritmo do ' + I.ritmoNivel.nome : ''] : [varTxt(I.fat, I.fatAnt), 'sobre o período anterior', I.fatAnt ? 'antes: ' + brl(I.fatAnt, 0) : '']].map(([v, t, s]) => `<div class="kpi"><strong>${v}</strong><span>${t}</span>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>
    <div class="chart">${P.mensal ? barraNivel(I) : barraPeriodo(I) + `<h3 style="margin-top:6px">No mês: ${brl(I.M.fat, 0)}</h3>` + barraNivel(I.M)}</div>
    ${mesaHTML(perfBarb, P.mes, false)}
    <div class="pf-duas"><div><div class="chart"><h3>Todos os indicadores (0 a 10)</h3>${todosHTML(I, perfBarb, P)}</div>
      <div class="chart"><h3>${P.mensal ? 'Evolução por mês (cor = nível)' : 'Faturamento por dia'}</h3>${barras(serie, P.mensal ? 'Faturamento por mês' : 'Faturamento por dia')}</div></div>
    <div><div class="chart"><h3>Dicas do Bold para o ${esc(primeiro(perfBarb))}</h3>${dc.map(([c, t, s]) => `<div class="pf-dica pf-d-${c}"><b>${esc(t)}</b><span>${esc(s)}</span></div>`).join('') || '<p class="vazio">Tudo dentro da meta.</p>'}</div>
      <div class="chart"><h3>Clientes e agenda</h3><div class="fc-p">${(() => { const rt = retorno40(perfBarb, P.fim), oc = ocupacao({ ...I, n: perfBarb }), vc = viraramClub(P.ini, P.fim), q = quedaDe({ ...I, n: perfBarb });
        return [['Voltaram em até 40 dias', rt ? `${Math.round(rt.pct)}% (${rt.volta} de ${rt.base})` : 'sem agendamentos importados'], ['Voltaram com ele', rt ? `${Math.round(rt.pctMesmo)}%` : '–'], [`Taxa de retorno${I.r.mes === anoMes() ? ` parcial (clientes de ${nomeMes(addMes(I.r.mes, -1))}, até agora)` : ' do mês (Cash Barber)'}`, I.r.retorno_pct !== null && I.r.retorno_pct !== undefined ? fmtNum(I.r.retorno_pct, 1) + '%' : '–'], ['Avulsos que viraram VM Club', vc ? String(vc[perfBarb] || 0) : '–'], ['Agenda ocupada', oc ? `${Math.round(oc.pct)}% (${oc.at} de ${oc.cap} vagas)` : 'defina as vagas por dia'], ['Ritmo × média dele', q ? `${q.pf >= 0 ? '↑' : '↓'} ${Math.abs(Math.round(q.pf))}%` : '–'], ...(() => { const fc = faltasCanc(perfBarb, P); return [['Faltas', fc ? `${fmtNum(fc.f / fc.ag * 100, 1)}% (${fc.f})` : '–'], ['Cancelamentos', fc ? `${fmtNum(fc.c / fc.ag * 100, 1)}% (${fc.c})` : '–']]; })()].map(([k, v]) => `<div class="fc-pi"><span>${k}</span><span>${esc(v)}</span></div>`).join(''); })()}</div></div>
      <div class="chart"><h3>Semana a semana</h3>${semanasHTML(perfBarb, P.fim)}</div>
      <div class="chart"><h3>Agenda: dia × hora</h3>${(mapaCalor(perfBarb, P) || { html: '<p class="vazio">Sem horários importados neste período.</p>' }).html}<p class="pf-nota-leg">Quanto mais verde, mais atendimentos. Os claros são buracos na agenda.</p></div>
      <div class="chart"><h3>Recordes</h3><div class="fc-p">${[['Melhor dia do mês', d.diaMes], ['Melhor dia do ano', d.diaAno], ['Maior comanda do mês', d.comMes], ['Maior comanda do ano', d.comAno]].map(([k, x]) => `<div class="fc-pi"><span>${k}</span><span>${x ? brl(x.valor, 0) + ' · ' + dtDest(x) : '–'}</span></div>`).join('')}</div></div>
</div></div>`}`;
  }
  if(perfSub === 'barbearia' && admin()){ if(!finCarr && pode('financeiro')){ finCarr = true; carregarFin().then(render); } corpo = viewCasa(P); }
  if(perfSub === 'carreira'){
    const atual = nomes.map(n => ({ n, ...infoBarb(n, anoMes()) }));
    corpo = `<div class="pf-carr">${NIVEIS.slice().reverse().map(nv => `<div class="pf-cn"><div class="pf-cn-t">${chipNivel(nv)}<b>${nv.min ? 'a partir de ' + brl(nv.min, 0) : 'até ' + brl(NIVEIS[1].min - 1, 0)}</b><span>${nv.pct}% de comissão${nv.extra ? ' · ' + esc(nv.extra) : ''}</span></div><div class="pf-cn-p">${atual.filter(I => I.nivel === nv).map(I => `<span>${esc(I.n)}</span>`).join('') || '<small>ninguém ainda</small>'}</div></div>`).join('')}</div>
    <div class="chart"><h3>Regras</h3><ul class="pf-reg"><li>Faturamento do mês = serviços avulsos + produtos + parte das assinaturas do VM Club.</li><li>O nível do mês é o do <b>faturamento que ele bateu no mês anterior</b>. Bateu o Nível 2 este mês, fica no Nível 2 no mês que vem. Se não bater de novo, no outro mês volta para o nível que bateu.</li><li>O Líder também pede taxa de retorno acima de 75% e avaliação 4,9.</li><li>A comissão é a maior entre a do nível e o % mínimo do barbeiro.</li><li>Produtos têm comissão própria, pelo total vendido no mês: 10%, 15% a partir de R$ 401 e 20% a partir de R$ 601.</li><li>Quando o nível muda, o app avisa para atualizar a % no Cash Barber.</li></ul></div>
    ${soDono() ? `<div class="chart pf-nved"><h3>Mudar os níveis</h3><p class="pf-sub">Mude o faturamento mínimo e a % de comissão de cada nível. Ao salvar, vale na hora para todos os barbeiros (inclusive na tela deles e nos PDFs de pagamento).</p>
      <div class="pf-nvl">${NIVEIS.map(nv => `<div class="pf-nvr">${chipNivel(nv)}<label>A partir de R$ <input type="number" min="0" step="500" inputmode="numeric" data-nvmin="${nv.k}" value="${nv.min}" ${nv.k === 'base' ? 'disabled' : ''}></label><label>Comissão <input type="number" min="20" max="60" step="1" inputmode="numeric" data-nvpct="${nv.k}" value="${nv.pct}"> %</label></div>`).join('')}</div>
      <div class="pf-acts"><button type="button" class="btn pr" data-nvsalva="1">Salvar níveis</button><button type="button" class="btn g" data-nvpadrao="1">Voltar ao padrão</button></div>
      <p class="count">O % mínimo de cada barbeiro (em Equipe) continua valendo: ele recebe o maior dos dois. Lembre de mudar a % também no Cash Barber.</p></div>` : ''}`;
  }
  if(perfSub === 'equipe'){
    const dono = eu.papel === 'dono', l = [...new Set([...barbs.map(b => b.nome), ...perf.map(r => r.barbeiro)].map(canonBarb))].filter(n => !ehDonoNome(n) && ehBarbValido(n)).sort();
    corpo = `${admin() ? `<div class="pf-acts" style="margin:0 0 12px"><button type="button" class="btn pr" data-pfpag="*">PDF de pagamento</button><button type="button" class="btn g" data-pffolha="1">Folha de pagamento do mês</button></div>` : ''}<p class="count">Escolha quem aparece no Bold Performance, o % mínimo de comissão (só você muda) e quantas vagas cada um tem por dia na agenda (para a ocupação). A conta do barbeiro é ligada em Equipe > Barbeiros da casa.</p>
    <div class="list">${l.map(n => { const b = barbs.find(x => x.nome === n); const ap = b ? b.perf_aparece !== false : !/vin[ií]cius/i.test(n);
      return `<div class="pessoa"><span><b>${esc(n)}</b> ${b ? '' : '<small class="count">sem cadastro em Barbeiros da casa</small>'}</span><div class="pf-eq">${b ? `<label class="chk"><input type="checkbox" data-pfaparece="${esc(n)}" ${ap ? 'checked' : ''}> Aparece</label><label>% mínimo <input type="number" min="30" max="60" step="1" value="${esc(String(b.comissao_min ?? 35))}" data-pfmin="${esc(n)}" ${dono ? '' : 'disabled'}></label><label>Vagas/dia <input type="number" min="0" max="40" step="1" value="${vagasDe(n) || ''}" placeholder="–" data-pfvagas="${esc(n)}"></label><label>Conta <select data-pfconta="${esc(n)}"><option value="">sem conta</option>${perfis.filter(p => p.aprovado && p.papel === 'equipe').map(p => `<option value="${esc(p.id)}" ${b.perfil_id === p.id ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select></label>` : ''}</div></div>`; }).join('')}</div>`;
  }
  return cab + topo + corpo;
}
// ---- Pagamento de comissões (pedido 03/12): avulso + produtos no dia 10, assinaturas no dia 25 do mês seguinte ----
const nomesPag = mes => [...new Set(perf.filter(r => r.mes === mes && (ehDonoNome(r.barbeiro) || ehBarbValido(r.barbeiro))).map(r => r.barbeiro))].sort((a, b) => ehDonoNome(a) - ehDonoNome(b) || a.localeCompare(b));
const mesesPag = () => [...new Set(perf.map(r => r.mes))].sort().reverse();
// consumo do barbeiro (produtos e bebidas que ele pega): descontado no pagamento do dia 10 (pedido 07/12). Guardado em metas alvo 'barb:<nome>|consumo' (só o dono lê)
const consAlvo = nome => 'barb:' + nome + '|consumo';
const consDe = (nome, mes) => { const m = (metas || []).find(x => x.mes === mes && x.alvo === consAlvo(nome)); return m && m.dados && Array.isArray(m.dados.itens) ? m.dados.itens : []; };
const consTot = (nome, mes) => Math.round(consDe(nome, mes).reduce((t, x) => t + (Number(x.v) || 0), 0) * 100) / 100;
function pagDe(nome, mes){
  const I = infoBarb(nome, mes), r = rowMes(nome, mes); if(!r) return null;
  const C = partesCom(r, I.pct, nome), cons = consTot(nome, mes);
  return { nome, mes, nivel: I.nivel, pct: I.pct, r, C, cons, d10bruto: C.av + C.prod, d10: C.av + C.prod - cons, d25: C.pote, total: C.total, liq: C.total - cons };
}
function dlgConsumo(nome, mes){
  if(!admin()) return; mes = mes || anoMes();
  const ms = [anoMes(), addMes(anoMes(), -1), addMes(anoMes(), -2)]; if(!ms.includes(mes)) ms.push(mes);
  const desenha = () => { const v = consTot(nome, mes);
    $('#frm').innerHTML = `<h2>Consumo de ${esc(primeiro(nome))}</h2><p class="count">Total de produtos e bebidas que ele pegou no mês. Sai como desconto no pagamento do dia 10, junto com a comissão do mês escolhido.</p>
      <label>Mês da comissão<select id="csMes">${ms.map(m => `<option value="${m}" ${m === mes ? 'selected' : ''}>${esc(nomeMes(m, 1))} · desconta em 10/${addMes(m, 1).slice(5, 7)}</option>`).join('')}</select></label>
      <label>Valor total do consumo (R$)<input type="number" min="0" step="0.01" inputmode="decimal" id="csVal" value="${v || ''}" placeholder="0,00"></label>
      <div class="acts"><button type="button" class="btn pr" id="csOk">Salvar</button><button type="button" class="btn g" id="pfPdfX">Fechar</button></div>`;
    $('#csMes').onchange = () => { mes = $('#csMes').value; desenha(); };
    $('#csOk').onclick = async () => { const val = Math.round((Number($('#csVal').value) || 0) * 100) / 100, q = sb.from('metas');
      const r = val > 0 ? await q.upsert({ mes, alvo: consAlvo(nome), dados: { itens: [{ d: '', item: 'consumo', v: val }] }, atualizado_em: new Date().toISOString() }, { onConflict: 'mes,alvo' }).select() : await q['del' + 'ete']().eq('mes', mes).eq('alvo', consAlvo(nome));
      if(r.error) return toast('Não consegui salvar: ' + r.error.message);
      await carregarMetas(); $('#dlg').close(); toast(val > 0 ? `Consumo salvo: ${brl(val, 2)} a descontar no dia 10.` : 'Consumo zerado.'); render(); }; };
  desenha(); $('#dlg').showModal();
}
const diaPag = (mes, d) => { const m = addMes(mes, 1); return `${String(d).padStart(2, '0')}/${m.slice(5, 7)}/${m.slice(0, 4)}`; };
async function garantePerf(){ if(!perfCarr){ perfCarr = true; await carregarPerf(); } }
function dlgPag(folha, nomePre){
  if(!admin()) return toast('Só o dono gera o pagamento.');
  garantePerf().then(() => {
    const ms = mesesPag(); if(!ms.length) return toast('Ainda não há comissões importadas pelo robô Bold.');
    const pre = ms.includes(addMes(anoMes(), -1)) ? addMes(anoMes(), -1) : ms[0];
    $('#frm').innerHTML = `<h2>${folha ? 'Folha de pagamento' : 'PDF de pagamento'}</h2><p class="count">Comissões do dia 1 ao último dia do mês. Avulso e produtos pagam no dia 10; assinaturas no dia 25 do mês seguinte.</p>
      <label>Mês<select id="pagMes">${ms.map(m => `<option value="${m}" ${m === pre ? 'selected' : ''}>${esc(nomeMes(m, 1))}</option>`).join('')}</select></label>
      ${folha ? '' : `<label>Barbeiro<select id="pagNome"></select></label>`}
      <div class="acts"><button type="button" class="btn g" id="pfPdfX">Fechar</button><button type="button" class="btn pr" id="pagGo" data-folha="${folha ? 1 : ''}">Gerar PDF</button></div>`;
    const enche = () => { const s = $('#pagNome'); if(!s) return; const ns = nomesPag($('#pagMes').value); s.innerHTML = ns.map(n => `<option ${n === nomePre ? 'selected' : ''}>${esc(n)}</option>`).join(''); };
    enche(); $('#pagMes').onchange = enche; $('#dlg').showModal();
  });
}
// layout pedido por ele (modelo "Relatório de comissões", 03/12)
const SEMANA_PT = ['DOMINGO', 'SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO'];
const FRASES_PAG = [['Resultados extraordinários nascem de atitudes comuns feitas com excelência.', 'Parabéns pelo resultado, vamos juntos!'], ['Constância vence talento quando o talento não é constante.', 'Mês forte. Bora manter o ritmo!']];
const FRASES_PAG_QUEDA = ['Todo mês é uma chance nova de fazer melhor que o anterior.', 'Vamos juntos virar o jogo no próximo mês!'];
async function pdfPagamento(mes, nome){
  await garantePerf(); if(nome && gestao() && !cbCarr){ cbCarr = true; await carregarCB(); }
  const lista = (nome ? [nome] : nomesPag(mes)).map(n => pagDe(n, mes)).filter(Boolean);
  if(!nome && soDono() && !contasCarr){ contasCarr = true; await carregarContas(); }
  const FX = nome ? [] : fixosMes(mes);
  if(!lista.length && !FX.length) return toast('Sem comissões neste mês.');
  toast('Gerando o PDF…');
  const A = await pdfAssets(), { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 20, VD = [46, 110, 30], VC = [238, 245, 233], T1 = [31, 77, 20], T2 = [121, 173, 90], T3 = [197, 223, 180], CZ = [120, 120, 120], R = v => brl(v, 2);
  const mesNome = nomeMes(mes, 1).replace(/ de \d+$/, ''), mesUp = mesNome.toUpperCase(), ano = mes.slice(0, 4), antM = addMes(mes, -1);
  const ct = (t, y, o = {}) => { const cs = o.cs || 0; doc.setFont('X', o.b ? 'bold' : 'normal'); doc.setFontSize(o.f || 10); doc.setTextColor(...(o.c || [20, 20, 20])); const w = doc.getTextWidth(t) + cs * (t.length - 1); doc.text(t, (o.x ?? W / 2) - (o.left ? 0 : w / 2), y, { charSpace: cs }); };
  const tx = (t, x, y, o = {}) => { doc.setFont('X', o.b ? 'bold' : 'normal'); doc.setFontSize(o.f || 10); doc.setTextColor(...(o.c || [20, 20, 20])); doc.text(t, x, y, { align: o.r ? 'right' : 'left', charSpace: o.cs || 0 }); };
  const dia = d => { const m = addMes(mes, 1), dt = new Date(`${m}-${String(d).padStart(2, '0')}T12:00`); return `${String(d).padStart(2, '0')}/${m.slice(5, 7)} · ${SEMANA_PT[dt.getDay()]}`; };
  const soma = k => lista.reduce((t, x) => t + (k === 'av' ? x.C.av : k === 'prod' ? x.C.prod : k === 'pote' ? x.C.pote : x.total), 0);
  const somaCons = lista.reduce((t, x) => t + (x.cons || 0), 0);
  const totFX = FX.reduce((t, f) => t + f.total, 0), tot = soma('t') + totFX - somaCons, ant = (nome ? [nome] : nomesPag(antM)).map(n => pagDe(n, antM)).filter(Boolean).reduce((t, x) => t + x.liq, 0) + (nome ? 0 : fixosMes(antM).reduce((t, f) => t + f.total, 0));
  // topo
  doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.setFillColor(...VD); doc.rect(0, 0, W, 2.2, 'F');
  doc.addImage(A.logoP, 'PNG', W / 2 - 16, 12, 32, 32 * 258 / 533, 'logoVMp', 'FAST');
  ct(nome ? 'RELATÓRIO DE COMISSÕES' : 'FOLHA DE PAGAMENTO', 41, { b: true, f: 19, cs: 0.6, c: [17, 17, 17] });
  ct(`${(nome || 'VM BARBEARIA').toUpperCase()}  ·  ${mesUp} ${ano}`, 48, { f: 10, cs: 0.55, c: [90, 90, 90] });
  // card total
  let y = 56; doc.setFillColor(...VC); doc.roundedRect(M, y, W - 2 * M, 34, 4, 4, 'F');
  ct(`${nome ? (somaCons ? 'TOTAL A RECEBER' : 'TOTAL DE COMISSÕES') : 'TOTAL A PAGAR'} · ${mesUp}`, y + 9, { b: true, f: 8, cs: 0.5, c: VD });
  ct(R(tot), y + 22, { b: true, f: 28, c: VD });
  if(ant){ const v = (tot / ant - 1) * 100, up = v >= 0, t = `${fmtNum(Math.abs(v), 1)}% em relação a ${nomeMes(antM, 1).replace(/ de \d+$/, '')} (${R(ant)})`; doc.setFont('X', 'normal'); doc.setFontSize(8.5); const w = doc.getTextWidth(t) + 4, x0 = W / 2 - w / 2;
    doc.setFillColor(...(up ? VD : [201, 54, 59])); doc.triangle(x0, y + 29.3, x0 + 2.6, y + 29.3, x0 + 1.3, y + 27, 'F'); if(!up) { doc.setFillColor(...VC); doc.rect(x0 - .2, y + 26.8, 3, 2.7, 'F'); doc.setFillColor(201, 54, 59); doc.triangle(x0, y + 27, x0 + 2.6, y + 27, x0 + 1.3, y + 29.3, 'F'); }
    tx(t, x0 + 4, y + 29.3, { f: 8.5, c: up ? VD : [201, 54, 59] }); }
  // cronograma
  y += 46; tx('CRONOGRAMA DE PAGAMENTO', M, y, { b: true, f: 8, cs: 0.5, c: [90, 90, 90] }); y += 4;
  const cw = (W - 2 * M - 8) / 2, cards = [[dia(10), soma('av') + soma('prod'), [['Avulso / extras', soma('av')], ['Produtos', soma('prod')], ...(somaCons ? [['Desconto de consumo', -somaCons], ['Valor com desconto', soma('av') + soma('prod') - somaCons, 1]] : [])]], [dia(25), soma('pote'), [['Assinatura', soma('pote')]]]];
  const chg = somaCons ? 59 : 46;
  cards.forEach(([d, v, ls], k) => { const x = M + k * (cw + 8); doc.setDrawColor(225, 225, 225); doc.setLineWidth(0.3); doc.roundedRect(x, y, cw, chg, 3.5, 3.5, 'S');
    tx(d, x + 7, y + 9, { b: true, f: 8, cs: 0.5, c: VD }); tx(R(v), x + 7, y + 19, { b: true, f: 17, c: [17, 17, 17] }); doc.setDrawColor(225, 225, 225); doc.line(x + 7, y + 24.5, x + cw - 7, y + 24.5);
    ls.forEach(([t, val, fim], i) => { const yy = y + 31.5 + i * 6.5 + (fim ? 1.5 : 0); if(fim){ doc.setDrawColor(225, 225, 225); doc.line(x + 7, yy - 4.2, x + cw - 7, yy - 4.2); }
      tx(t, x + 7, yy, { f: 9, b: !!fim, c: fim ? VD : val < 0 ? [201, 54, 59] : CZ }); tx(val < 0 ? '− ' + R(-val) : R(val), x + cw - 7, yy, { f: 9, b: !!fim, r: true, c: fim ? VD : val < 0 ? [201, 54, 59] : [30, 30, 30] }); }); });
  y += chg + 12;
  if(somaCons){ const bruto = soma('t'), linhaR = (t, v, o = {}) => { tx(t, M, y, { f: 9.5, b: o.b, c: o.c || [50, 50, 50] }); tx(v, W - M, y, { f: 9.5, b: o.b, r: true, c: o.c || [30, 30, 30] }); y += 6; };
    tx(nome ? 'SEU PAGAMENTO' : 'COMISSÕES DOS BARBEIROS', M, y, { b: true, f: 8, cs: 0.5, c: [90, 90, 90] }); y += 6.5;
    linhaR('Total sem desconto', R(bruto)); linhaR('Desconto de consumo (dia 10)', '− ' + R(somaCons), { c: [201, 54, 59] });
    doc.setDrawColor(225, 225, 225); doc.setLineWidth(0.3); doc.line(M, y - 3.5, W - M, y - 3.5); y += 1; linhaR('Total com desconto', R(bruto - somaCons), { b: true, c: VD }); y += 6; }
 if(FX.length){ tx(`+ Outros da folha (salários e bônus): ${R(totFX)} · dias na tabela abaixo`, M, y - 5, { f: 8.5, c: CZ }); y += 3; }
  // quebra de página sem cortar linha (pedido 07/12: folha bagunçada)
  const quebra = need => { if(y + need <= 276) return false; doc.setDrawColor(230, 230, 230); doc.setLineWidth(0.3); doc.line(M, 282, W - M, 282); tx('VM Barbearia', M, 288, { b: true, f: 8, c: [80, 80, 80] });
    doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.setFillColor(...VD); doc.rect(0, 0, W, 2.2, 'F'); y = 20; return true; };
  // tabela (folha)
  if(!nome){
    tx('POR BARBEIRO', M, y, { b: true, f: 8, cs: 0.5, c: [90, 90, 90] }); y += 7; const cx = somaCons ? [M, M + 56, M + 78, M + 100, M + 124, M + 147, W - M] : [M, M + 70, M + 100, M + 135, W - M];
    (somaCons ? [['Barbeiro', 0], ['Avulso', 1], ['Produtos', 2], ['Assinatura', 3], ['Sem desconto', 4], ['Consumo', 5], ['Com desconto', 6]] : [['Barbeiro', 0], ['Avulso / extras', 1], ['Produtos', 2], ['Assinatura', 3], ['Total', 4]]).forEach(([t, i]) => tx(t, cx[i], y, { f: somaCons ? 7.5 : 8.5, c: CZ, r: i > 0 })); y += 2.5; doc.setDrawColor(225, 225, 225); doc.line(M, y, W - M, y); y += 6;
    for(const x of lista){ quebra(13); tx(x.nome + (x.C.est.length ? ' *' : ''), cx[0], y, { b: true, f: 9.5 }); tx(`${x.nivel.nome} · ${x.pct}%`, cx[0], y + 4, { f: 7.5, c: CZ });
      tx(R(x.C.av), cx[1], y, { f: 9.5, r: true }); tx(R(x.C.prod), cx[2], y, { f: 9.5, r: true }); tx(R(x.C.pote), cx[3], y, { f: 9.5, r: true }); if(somaCons){ const fz = 8.5; tx(R(x.total), cx[4], y, { f: fz, r: true }); tx(x.cons ? '− ' + R(x.cons) : '–', cx[5], y, { f: fz, r: true, c: x.cons ? [201, 54, 59] : CZ }); tx(R(x.liq), cx[6], y, { b: true, f: fz, r: true }); } else tx(R(x.total), cx[4], y, { b: true, f: 9.5, r: true }); y += 7; doc.line(M, y, W - M, y); y += 6; }
    y += 4;
    if(FX.length){ quebra(30); tx('OUTROS DA FOLHA', M, y, { b: true, f: 8, cs: 0.5, c: [90, 90, 90] }); y += 7; const cf = [M, M + 85, M + 115, M + 140, W - M];
      [['Nome', 0], ['Salário', 1], ['Bônus', 2], ['Paga no dia', 3], ['Total', 4]].forEach(([t, i]) => tx(t, cf[i], y, { f: 8.5, c: CZ, r: i > 0 })); y += 2.5; doc.setDrawColor(225, 225, 225); doc.line(M, y, W - M, y); y += 6;
      for(const f of FX){ quebra(13); const nm = doc.splitTextToSize(f.nome, cf[1] - cf[0] - 26)[0]; tx(nm, cf[0], y, { b: true, f: 9.5 }); if(f.funcao) tx(doc.splitTextToSize(f.funcao, 60)[0], cf[0], y + 4, { f: 7.5, c: CZ }); tx(R(f.salario), cf[1], y, { f: 9.5, r: true }); tx(f.bonus ? R(f.bonus) : '–', cf[2], y, { f: 9.5, r: true }); tx(String(f.dia).padStart(2, '0') + '/' + addMes(mes, 1).slice(5, 7), cf[3], y, { f: 9.5, r: true }); tx(R(f.total), cf[4], y, { b: true, f: 9.5, r: true }); y += 7; doc.line(M, y, W - M, y); y += 6; }
      y += 4; }
  }
  // composição (só comissões)
  if(y > 238){ doc.setDrawColor(230, 230, 230); doc.setLineWidth(0.3); doc.line(M, 282, W - M, 282); tx('VM Barbearia', M, 288, { b: true, f: 8, c: [80, 80, 80] }); doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.setFillColor(...VD); doc.rect(0, 0, W, 2.2, 'F'); y = 20; }
  { const tot = soma('t');
  tx(FX.length ? 'COMPOSIÇÃO DAS COMISSÕES' : 'COMPOSIÇÃO DO MÊS', M, y, { b: true, f: 8, cs: 0.5, c: [90, 90, 90] }); y += 5;
  const partes = [['Assinatura', soma('pote'), T1], ['Avulso / extras', soma('av'), T2], ['Produtos', soma('prod'), T3]], bw = W - 2 * M;
  doc.setFillColor(240, 240, 240); doc.roundedRect(M, y, bw, 4.5, 2.25, 2.25, 'F'); let x = M;
  partes.forEach(([, v, c], i) => { const w = tot ? bw * v / tot : 0; if(w <= 0) return; doc.setFillColor(...c); if(i === 0) doc.roundedRect(x, y, w, 4.5, 2.25, 2.25, 'F'); else if(x + w >= M + bw - .5) doc.roundedRect(x, y, w, 4.5, 2.25, 2.25, 'F'); doc.rect(i === 0 ? x + 2.25 : x, y, i === 0 ? Math.max(0, w - 2.25) : (x + w >= M + bw - .5 ? Math.max(0, w - 2.25) : w), 4.5, 'F'); x += w; });
  y += 11; x = M; partes.forEach(([t, v, c]) => { doc.setFillColor(...c); doc.circle(x + 1.3, y - 1.1, 1.3, 'F'); tx(t, x + 4, y, { f: 8.5, c: CZ }); const w = doc.getTextWidth(t); tx(`${tot ? Math.round(v / tot * 100) : 0}%`, x + 6 + w, y, { b: true, f: 8.5 }); x += w + 22; });
  }
  const est = lista.some(x => x.C.est.length); if(est){ y += 8; doc.setFont('X', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...CZ); doc.text(doc.splitTextToSize(`* Parte estimada pela % do nível, porque o Cash Barber ainda não enviou esse valor. Confira antes de pagar.`, W - 2 * M), M, y); }
  // frase
  if(nome){ y = Math.max(y + 22, 205); const [q, p] = ant && tot < ant ? FRASES_PAG_QUEDA : FRASES_PAG[+mes.slice(5, 7) % FRASES_PAG.length];
    doc.setDrawColor(...VD); doc.setLineWidth(0.4); doc.line(W / 2 - 8, y, W / 2 + 8, y); ct(`“${q}”`, y + 10, { f: 10, c: [60, 60, 60] }); ct(p, y + 17, { b: true, f: 10, c: VD }); }
  // rodapé
  doc.setDrawColor(230, 230, 230); doc.setLineWidth(0.3); doc.line(M, 282, W - M, 282); tx('VM Barbearia', M, 288, { b: true, f: 8, c: [80, 80, 80] }); tx(`Emitido em ${fmtData(hoje())}`, W - M, 288, { f: 8, c: CZ, r: true });
  // ---- página 2 (só no PDF de um barbeiro): desempenho do mês, sem faturamento, foco na comissão ----
  if(nome){ const SEM3 = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], P0 = lista[0], I = infoBarb(nome, mes), r = P0.r, MC = metaCom(I, mes), at = Number(r.atendimentos || 0);
    doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.setFillColor(...VD); doc.rect(0, 0, W, 2.2, 'F');
    ct('SEU DESEMPENHO', 16, { b: true, f: 15, cs: 0.6, c: [17, 17, 17] }); ct(`${nome.toUpperCase()}  ·  ${mesUp} ${ano}`, 22.5, { f: 9, cs: 0.5, c: [90, 90, 90] });
    const sec = (t, yy) => tx(t, M, yy, { b: true, f: 8, cs: 0.5, c: [90, 90, 90] });
    // meta
    let y = 32; doc.setFillColor(...VC); doc.roundedRect(M, y, W - 2 * M, 22, 3, 3, 'F'); const pm = MC.meta ? P0.total / MC.meta * 100 : 0, okM = pm >= 100;
    const AM = [212, 160, 23], corM = pm < 50 ? [201, 54, 59] : pm >= 100 ? VD : AM.map((c, k) => Math.round(c + (VD[k] - c) * (pm - 50) / 50));
    tx(`META DE COMISSÃO (${MC.alvoN.nome.toUpperCase()})`, M + 6, y + 7, { b: true, f: 7.5, cs: 0.4, c: VD }); tx(`${R(P0.total)} de ${R(MC.meta)}`, M + 6, y + 15.5, { b: true, f: 13 });
    tx(`${fmtNum(pm, 0)}%`, W - M - 6, y + 14, { b: true, f: 18, r: true, c: corM }); tx(okM ? 'meta batida' : `faltaram ${R(Math.max(0, MC.meta - P0.total))}`, W - M - 6, y + 19, { f: 7.5, r: true, c: CZ });
    const bw = W - 2 * M - 70; doc.setFillColor(225, 232, 220); doc.roundedRect(M + 6, y + 18, bw, 1.8, .9, .9, 'F'); doc.setFillColor(...corM); doc.roundedRect(M + 6, y + 18, bw * Math.min(1, pm / 100), 1.8, .9, .9, 'F');
    // barras genéricas
    const barras = (l, x0, y0, w, h, cor, rot, fmtV, dest) => { const mx = Math.max(1, ...l.map(v => v.v)), bwd = w / l.length;
      doc.setDrawColor(230, 230, 230); doc.setLineWidth(0.2); doc.line(x0, y0 + h, x0 + w, y0 + h);
      l.forEach((v, i) => { const bh = h * v.v / mx, bx = x0 + i * bwd + bwd * 0.15; doc.setFillColor(...(dest && dest(v) ? dest(v) : cor)); if(bh > 0) doc.rect(bx, y0 + h - bh, bwd * 0.7, bh, 'F');
        if(rot && (l.length <= 12 || i % 2 === 0)) { doc.setFont('X', 'normal'); doc.setFontSize(l.length > 12 ? 5.5 : 7); doc.setTextColor(...CZ); doc.text(rot(v), bx + bwd * 0.35, y0 + h + 3.6, { align: 'center' }); }
        if(fmtV && l.length <= 12){ doc.setFont('X', 'bold'); doc.setFontSize(6.5); doc.setTextColor(60, 60, 60); doc.text(fmtV(v), bx + bwd * 0.35, y0 + h - bh - 1.2, { align: 'center' }); } }); };
    // dia a dia
    y = 64; const DB0 = diasBarb(nome, { ini: mes + '-01', fim: ultDia(mes) }, I.pct), DB0ok = DB0 && DB0.ini >= mes + '-01' && DB0.fim <= ultDia(mes);
    let DB = DB0ok ? DB0 : null, AG = null;
    if(!DB){ const ag = cbDe('agendamentos').filter(x => x.dia && x.dia.slice(0, 7) === mes && /finaliz/i.test(x.dados.status || '') && canonBarb(x.dados.prof || '') === nome);
      if(ag.length >= 10){ const pd = {}, ph = {}; for(const x of ag){ pd[x.dia] = (pd[x.dia] || 0) + 1; const h = +String(x.dados.dh || '').slice(11, 13); if(h >= 7 && h <= 22) ph[h] = (ph[h] || 0) + 1; }
        const L = Object.keys(pd).sort().map(d => ({ dia: d, v: pd[d], dw: new Date(d + 'T12:00').getDay() })), ord = L.slice().sort((a, b) => b.v - a.v);
        AG = { L, top: ord.slice(0, 3), pior: ord.slice(-3).reverse(), media: ag.length / L.length, sem: [1, 2, 3, 4, 5, 6].map(w => { const z = L.filter(d => d.dw === w); return { w, med: z.length ? z.reduce((t, d) => t + d.v, 0) / z.length : null }; }), ph }; } }
    const hsW = perfHora.filter(h => h.barbeiro === nome && h.mes === mes), semDia = !DB && !AG && !hsW.length, dY = semDia ? -52 : 0; // sem números por dia no mês: tira o gráfico e sobe o resto (sem buraco)
    y = 68; if(!semDia) sec(DB ? 'EM QUE DIAS VOCÊ RENDE MAIS (COMISSÃO MÉDIA POR DIA)' : 'EM QUE DIAS E HORÁRIOS SUA AGENDA ENCHE MAIS', y);
    if(!DB && !AG && hsW.length){ const pw = {}; for(const h of hsW) pw[h.dia_semana] = (pw[h.dia_semana] || 0) + Number(h.finalizados || 0); const L = [1, 2, 3, 4, 5, 6].map(w => ({ w, v: pw[w] || 0 })), mx = Math.max(...L.map(x => x.v)); tx('Atendimentos no mês por dia da semana', M, y + 4, { f: 7.5, c: CZ }); barras(L, M, y + 6, (W - 2 * M) * 0.55, 26, T2, x => SEM3[x.w], x => x.v ? fmtNum(x.v) : '', x => x.v === mx ? VD : null); }
    if(!DB && AG){ const L = AG.sem.map(s => ({ ...s, v: s.med || 0 })), mx = Math.max(...L.map(s => s.v)); tx('Atendimentos médios por dia da semana', M, y + 4, { f: 7.5, c: CZ }); barras(L, M, y + 6, (W - 2 * M) * 0.55, 26, T2, s => SEM3[s.w], s => s.med ? fmtNum(s.med, 1) : '', s => s.v === mx ? VD : null); }
    if(DB){ const L = DB.sem.map(s => ({ ...s, v: s.med || 0 })), mx = Math.max(...L.map(s => s.v)); barras(L, M, y + 4, (W - 2 * M) * 0.55, 28, T2, s => SEM3[s.w], s => s.med ? R(s.med).replace(',00', '').replace(/,\d\d$/, '') : '', s => s.v === mx ? VD : null); }
    const hs = perfHora.filter(h => h.barbeiro === nome && h.mes === mes); if(hs.length || (AG && Object.keys(AG.ph).length)){ const ph = {}; if(hs.length) for(const h of hs) ph[h.hora] = (ph[h.hora] || 0) + Number(h.finalizados || 0); else Object.assign(ph, AG.ph); const L = Object.keys(ph).map(Number).sort((a, b) => a - b).map(h => ({ h, v: ph[h] })), mx = Math.max(...L.map(x => x.v)), x0 = M + (W - 2 * M) * 0.6;
      tx('Atendimentos por horário', x0, y + 4, { f: 7.5, c: CZ }); barras(L, x0, y + 6, (W - 2 * M) * 0.4, 26, T3, x => x.h + 'h', null, x => x.v === mx ? VD : null); }
    // indicadores
    y = 120 + dY; sec('SEUS NÚMEROS DO MÊS', y);
    const ok = r => r && r.extras != null && r.produtos_qtd != null && Number(r.atendimentos) > 0, pm2 = {};
    for(const q of perf){ if(q.mes >= anoMes() || ehDonoNome(q.barbeiro) || !ok(q)) continue; const z = pm2[q.mes] || (pm2[q.mes] = { f: 0, at: 0, ex: 0, pr: 0 }); z.f += fatDe(q); z.at += Number(q.atendimentos); z.ex += Number(q.extras); z.pr += Number(q.produtos_qtd); }
    const bm = Object.values(pm2).sort((a, b) => b.f - a.f)[0];
    const ind = [['Atendimentos', fmtNum(at), null, null], ['Extras a cada 100', at && r.extras != null ? fmtNum(r.extras / at * 100, 0) : '–', bm ? fmtNum(bm.ex / bm.at * 100, 0) : null, at && bm && r.extras != null ? r.extras / at >= bm.ex / bm.at : null],
      ['Produtos a cada 100', at && r.produtos_qtd != null ? fmtNum(r.produtos_qtd / at * 100, 1) : '–', bm ? fmtNum(bm.pr / bm.at * 100, 1) : null, at && bm && r.produtos_qtd != null ? r.produtos_qtd / at >= bm.pr / bm.at : null],
      ['Taxa de retorno', retFech(r) != null ? fmtNum(retFech(r), 0) + '% · ' + faixaRet(retFech(r))[0] : '–', '70% (excelente 80%)', retFech(r) != null ? retFech(r) >= 70 : null],
      ['Avaliações', r.aval_qtd ? `${fmtNum(r.aval_qtd)} · nota ${fmtNum(r.aval_media, 1)}` : '–', null, null]];
    const cw2 = (W - 2 * M - 8) / 3; ind.forEach(([t, v, ref, bom], i) => { const xx = M + (i % 3) * (cw2 + 4), yy = y + 4 + Math.floor(i / 3) * 24; doc.setDrawColor(225, 225, 225); doc.setLineWidth(0.3); doc.roundedRect(xx, yy, cw2, 20, 2.5, 2.5, 'S');
      tx(t.toUpperCase(), xx + 4, yy + 6, { b: true, f: 6.5, cs: 0.3, c: CZ }); tx(v, xx + 4, yy + 13.5, { b: true, f: 12, c: bom === null ? [17, 17, 17] : bom ? VD : [201, 54, 59] });
      if(ref) tx(`referência: ${ref}`, xx + 4, yy + 17.5, { f: 6.8, c: CZ }); });
    // 6 meses
    y = 178 + dY; sec('SUA COMISSÃO NOS ÚLTIMOS 6 MESES', y);
    const ms = []; for(let k = 5; k >= 0; k--){ const m = addMes(mes, -k), q = pagDe(nome, m); ms.push({ m, v: q ? q.total : 0 }); }
    barras(ms, M, y + 6, W - 2 * M, 40, T2, x => nomeMes(x.m), x => x.v ? R(x.v).replace(/,\d\d$/, '') : '', x => x.m === mes ? VD : null);
    doc.setDrawColor(230, 230, 230); doc.setLineWidth(0.3); doc.line(M, 282, W - M, 282); tx('VM Barbearia', M, 288, { b: true, f: 8, c: [80, 80, 80] }); tx('Página 2 · desempenho', W - M, 288, { f: 8, c: CZ, r: true });
    doc.setPage(1);
  }
  baixarBlob(doc.output('blob'), `${nome ? 'pagamento ' + nome : 'folha de pagamento'} ${mes}.pdf`);
}
// ================= CONTAS A PAGAR (03/12) =================
let contas = [], entradasMan = [], contasOk = true, contasCarr = false, contasMes = '', contasFiltro = 'mes', contasDia = '';
const CAT_CONTA = ['aluguel', 'energia', 'água', 'internet', 'sistema', 'produtos', 'impostos', 'funcionário · salário', 'funcionário · bônus', 'salários', 'outros'];
async function carregarContas(){
  const r = await tudo('contas_pagar', '*', 'vencimento');
  if(r.error){ contasOk = !/does not exist|relation|schema cache/i.test(r.error.message); contas = []; return; }
  contasOk = true; const ehEnt = c => /^ent:/.test(c.chave || ''); entradasMan = (r.data || []).filter(ehEnt); contas = (r.data || []).filter(c => !ehEnt(c));
  // mensal/anual: mantém sempre as próximas ocorrências criadas
  const novas = [], lim = addMes(anoMes(), 6) + '-01';
  for(const sId of new Set(contas.filter(c => c.serie && c.repeticao !== 'unica').map(c => c.serie))){
    const l = contas.filter(c => c.serie === sId).sort((a, b) => a.vencimento.localeCompare(b.vencimento)), u = l[l.length - 1];
    let v = u.vencimento; const passo = u.repeticao === 'anual' ? 12 : 1;
    while(v < lim && novas.length < 60){ v = somaMesDia(v, passo, l[0].vencimento); novas.push({ descricao: u.descricao, categoria: u.categoria, valor: u.valor, vencimento: v, repeticao: u.repeticao, serie: sId, obs: u.obs }); }
  }
  if(novas.length){ const r2 = await sb.from('contas_pagar').insert(novas).select(); if(!r2.error) contas.push(...r2.data); }
}
function somaMesDia(d, n, orig){ const m = addMes(d.slice(0, 7), n), dia = Math.min(+orig.slice(8, 10), +ultDia(m).slice(8, 10)); return m + '-' + String(dia).padStart(2, '0'); }
// a folha do Bold entra sozinha nos dias 10 e 25 (folha do mês anterior)
function contasFolha(mes){
  if(!perf.length || mes < '2026-12') return []; // folha automática começa em dez/2026
  const ant = addMes(mes, -1), l = nomesPag(ant).map(n => pagDe(n, ant)).filter(Boolean); if(!l.length) return [];
  const d10 = l.reduce((t, x) => t + x.d10, 0), d25 = l.reduce((t, x) => t + x.d25, 0), out = [];
  for(const [dia, v, t] of [[10, d10, 'avulso e produtos'], [25, d25, 'assinaturas']]){ const ch = `folha-${ant}-${dia}`, salva = contas.find(c => c.chave === ch);
    if(!salva && v > 0) out.push({ id: ch, chave: ch, virtual: true, descricao: `Folha de ${nomeMes(ant)}/${ant.slice(2, 4)} · ${t}`, categoria: 'salários', valor: Math.round(v * 100) / 100, vencimento: `${mes}-${dia}`, repeticao: 'unica', obs: 'Calculada pelo Bold Performance' }); }
  return out;
}
const contasTodas = mes => { const ms = new Set(contas.map(c => c.vencimento.slice(0, 7))); ms.add(anoMes()); ms.add(addMes(anoMes(), 1)); if(mes) ms.add(mes); return [...contas, ...[...ms].flatMap(contasFolha)]; };
const stConta = c => c.pago_em ? 'paga' : c.vencimento < hoje() ? 'atrasada' : c.vencimento <= addDias(hoje(), 3) ? 'perto' : 'futura';
const contasAlerta = () => contasTodas().filter(c => !c.pago_em && c.vencimento <= addDias(hoje(), 3)).sort((a, b) => a.vencimento.localeCompare(b.vencimento));
function viewContas(){
  const cab = `<div class="hd"><h1>Contas a <em>pagar</em></h1></div>`;
  if(!soDono()) return cab + '<div class="empty">Só o dono vê as contas.</div>';
  if(!contasCarr) return cab + carregandoHTML('Carregando as contas');
  if(!contasOk) return cab + '<div class="empty">Falta criar a tabela de contas no banco.<br>Rode o arquivo <b>schema-contas-pagar.sql</b> no SQL Editor do Supabase.</div>';
  const mes = contasMes || anoMes(), todas = contasTodas(mes), h = hoje(), semFim = addDias(segunda(h), 6);
  const F = { atrasadas: ['Atrasadas', c => !c.pago_em && c.vencimento < h], semana: ['Esta semana', c => !c.pago_em && c.vencimento >= h && c.vencimento <= semFim], mes: ['Este mês', c => c.vencimento.slice(0, 7) === mes], pagas: ['Pagas', c => c.pago_em && c.vencimento.slice(0, 7) === mes] };
  const soma = l => l.reduce((t, c) => t + Number(c.pago_em ? c.valor_pago ?? c.valor : c.valor), 0);
  const ini = new Date(mes + '-01T12:00').getDay(), nd = +ultDia(mes).slice(8, 10), cels = [];
  for(let i = 0; i < ini; i++) cels.push('<span></span>');
  for(let d = 1; d <= nd; d++){ const dia = `${mes}-${String(d).padStart(2, '0')}`, l = todas.filter(c => c.vencimento === dia), sts = [...new Set(l.map(stConta))];
    cels.push(`<button type="button" class="ct-d${dia === h ? ' hj' : ''}${dia === contasDia ? ' on' : ''}" data-ctdia="${dia}"><b>${d}</b><span>${sts.map(t => `<i class="ct-${t}"></i>`).join('')}</span></button>`); }
  const lista = contasDia ? todas.filter(c => c.vencimento === contasDia) : todas.filter(F[contasFiltro][1]);
  const linha = c => { const st = stConta(c); return `<div class="ct-l ct-l-${st}"><div><b>${esc(c.descricao)}</b><span>${esc(fmtData(c.vencimento))} · ${esc(c.categoria)}${c.repeticao !== 'unica' ? ' · ' + (c.repeticao === 'mensal' ? 'todo mês' : 'todo ano') : ''}${c.pago_em ? ` · paga em ${esc(fmtData(c.pago_em))}` : st === 'atrasada' ? ' · atrasada' : ''}</span>${c.obs ? `<small>${esc(c.obs)}</small>` : ''}</div><strong>${brl(c.pago_em ? c.valor_pago ?? c.valor : c.valor)}</strong><div class="ct-acts">${c.pago_em ? `<button type="button" class="btn g" data-ctdesf="${esc(c.id)}">Desfazer</button>` : `<button type="button" class="btn pr" data-ctpag="${esc(c.id)}">Paguei</button>`}${c.virtual ? '' : `<button type="button" class="btn g" data-ctedit="${esc(c.id)}">Editar</button>`}</div></div>`; };
  return cab + `<div class="ct-top"><div class="filt">${Object.entries(F).map(([k, [n, f]]) => { const l = todas.filter(f); return `<button type="button" data-ctf="${k}" aria-pressed="${!contasDia && contasFiltro === k}">${n} · ${brl(soma(l), 0)}</button>`; }).join('')}</div><button type="button" class="btn pr" data-ctnova="1">+ Nova conta</button><button type="button" class="btn g" data-ctexp="1">PDF ou planilha</button></div>
  <div class="chart ct-cal"><div class="ct-cab"><button type="button" class="btn g" data-ctmes="-1" aria-label="Mês anterior">‹</button><h3>${esc(nomeMes(mes, 1))}</h3><button type="button" class="btn g" data-ctmes="1" aria-label="Próximo mês">›</button></div>
    <div class="ct-g">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<small>${x}</small>`).join('')}${cels.join('')}</div>
    <p class="ct-leg"><i class="ct-atrasada"></i>atrasada <i class="ct-perto"></i>vence em até 3 dias <i class="ct-paga"></i>paga <i class="ct-futura"></i>futura</p></div>
  <h2 class="s">${contasDia ? `Contas de ${esc(fmtData(contasDia))} <button type="button" class="lnk" data-ctdia="">ver todas</button>` : esc(F[contasFiltro][0])} · ${brl(soma(lista), 2)}</h2>
  <div class="ct-lista">${lista.sort((a, b) => a.vencimento.localeCompare(b.vencimento)).map(linha).join('') || '<div class="empty">Nenhuma conta aqui.</div>'}</div>`;
}
function formConta(c){
  c = c || { descricao: '', categoria: 'outros', valor: '', vencimento: hoje(), repeticao: 'unica', obs: '' };
  $('#frm').innerHTML = `<h2>${c.id ? 'Editar conta' : 'Nova conta'}</h2>
    <label><span id="ctDescL">${ehCatFunc(c) ? 'Nome do funcionário' : 'Descrição'}</span><input id="ctDesc" value="${esc(c.descricao)}" maxlength="120" placeholder="${ehCatFunc(c) ? 'Ex.: Ana' : 'Ex.: Aluguel'}"></label>
    <label>Categoria<select id="ctCat">${[...new Set([...catsSaida(), c.categoria])].map(x => `<option ${x === c.categoria ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
    <p class="pf-sub" id="ctFuncDica" ${ehCatFunc(c) ? '' : 'hidden'}>Entra sozinho na Folha de pagamento do mês anterior ao vencimento (ex.: vence em dezembro = folha de novembro). Na observação, coloque a função (ex.: Recepção).</p>
    <label>Valor (R$)<input id="ctVal" type="number" step="0.01" min="0" value="${esc(String(c.valor))}"></label>
    <label>Vencimento<input id="ctVenc" type="date" value="${esc(c.vencimento)}"></label>
    ${c.id ? '' : `<label>Repetição<select id="ctRep"><option value="unica">Única</option><option value="mensal">Todo mês</option><option value="anual">Todo ano</option></select></label>`}
    <label>Observação<input id="ctObs" value="${esc(c.obs || '')}" maxlength="200"></label>
    <div class="acts">${c.id ? `<button type="button" class="btn g" data-ctapaga="${esc(c.id)}">Apagar</button>` : ''}<button type="button" class="btn g" id="pfPdfX">Cancelar</button><button type="button" class="btn pr" data-ctsalva="${esc(c.id || '')}">Salvar</button></div>`;
  $('#dlg').showModal();
}
async function salvaConta(id){
  const o = { descricao: $('#ctDesc').value.trim(), categoria: $('#ctCat').value, valor: Number($('#ctVal').value || 0), vencimento: $('#ctVenc').value, obs: $('#ctObs').value.trim() };
  if(!o.descricao || !o.vencimento) return toast('Preencha a descrição e o vencimento.');
  if(id){ const r = await sb.from('contas_pagar').update(o).eq('id', id); if(r.error) return toast('Erro: ' + r.error.message); }
  else { o.repeticao = $('#ctRep').value; const l = [o];
    if(o.repeticao !== 'unica'){ o.serie = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())); for(let i = 1; i < (o.repeticao === 'mensal' ? 12 : 2); i++) l.push({ ...o, vencimento: somaMesDia(o.vencimento, o.repeticao === 'mensal' ? i : 12 * i, o.vencimento) }); }
    const r = await sb.from('contas_pagar').insert(l); if(r.error) return toast('Erro: ' + r.error.message); }
  $('#dlg').close(); await carregarContas(); render(); toast('Conta salva.');
}
function formPaguei(id){
  const c = contasTodas().find(x => x.id === id); if(!c) return;
  $('#frm').innerHTML = `<h2>Paguei: ${esc(c.descricao)}</h2><label>Valor pago (R$)<input id="ctPV" type="number" step="0.01" min="0" value="${esc(String(c.valor))}"></label><label>Data do pagamento<input id="ctPD" type="date" value="${hoje()}"></label>
    <div class="acts"><button type="button" class="btn g" id="pfPdfX">Cancelar</button><button type="button" class="btn pr" data-ctpagok="${esc(id)}">Confirmar</button></div>`;
  $('#dlg').showModal();
}
async function confirmaPago(id){
  const c = contasTodas().find(x => x.id === id), up = { pago_em: $('#ctPD').value || hoje(), valor_pago: Number($('#ctPV').value || 0) };
  const r = c.virtual ? await sb.from('contas_pagar').upsert({ chave: c.chave, descricao: c.descricao, categoria: c.categoria, valor: c.valor, vencimento: c.vencimento, repeticao: 'unica', obs: c.obs, ...up }, { onConflict: 'chave' }) : await sb.from('contas_pagar').update(up).eq('id', id);
  if(r.error) return toast('Erro: ' + r.error.message); $('#dlg').close(); await carregarContas(); render(); toast('Pagamento anotado.');
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-ctexp],[data-ctexpgo],[data-ctdia],[data-ctf],[data-ctmes],[data-ctnova],[data-ctedit],[data-ctsalva],[data-ctapaga],[data-ctpag],[data-ctpagok],[data-ctdesf]'); if(!t) return; const d = t.dataset;
  if(d.ctexp) dlgExpContas();
  else if(d.ctexpgo) expContas(d.ctexpgo).catch(x => toast('Erro: ' + x.message));
  else if(d.ctdia !== undefined){ contasDia = contasDia === d.ctdia ? '' : d.ctdia; if(tab !== 'contas'){ tab = 'contas'; } render(); }
  else if(d.ctf){ contasFiltro = d.ctf; contasDia = ''; render(); }
  else if(d.ctmes){ contasMes = addMes(contasMes || anoMes(), +d.ctmes); contasDia = ''; contasFiltro = 'mes'; render(); }
  else if(d.ctnova) formConta();
  else if(d.ctedit) formConta(contas.find(c => c.id === d.ctedit));
  else if(d.ctsalva !== undefined) salvaConta(d.ctsalva);
  else if(d.ctapaga){ const c = contas.find(x => x.id === d.ctapaga), serie = c && c.serie && c.repeticao !== 'unica';
    const q = sb.from('contas_pagar').delete(); const r = serie ? await q.eq('serie', c.serie).is('pago_em', null).gte('vencimento', c.vencimento) : await q.eq('id', d.ctapaga);
    if(r.error) return toast('Erro: ' + r.error.message); $('#dlg').close(); await carregarContas(); render(); toast(serie ? 'Conta e as próximas repetições apagadas.' : 'Conta apagada.'); }
  else if(d.ctpag) formPaguei(d.ctpag);
  else if(d.ctpagok) confirmaPago(d.ctpagok);
  else if(d.ctdesf){ const r = await sb.from('contas_pagar').update({ pago_em: null, valor_pago: null }).eq('id', d.ctdesf); if(r.error) return toast('Erro: ' + r.error.message); await carregarContas(); render(); }
});
// ---- Exportar contas (PDF e planilha) por período (05/12) ----
function perContas(k, de, ate){
  const h = hoje(), seg = segunda(h), m = anoMes();
  const P = { hoje: [h, h, 'Hoje'], amanha: [addDias(h, 1), addDias(h, 1), 'Amanhã'], semana: [seg, addDias(seg, 6), 'Esta semana'], prox: [addDias(seg, 7), addDias(seg, 13), 'Próxima semana'],
    mes: [m + '-01', ultDia(m), nomeMes(m, 1)], proxmes: [addMes(m, 1) + '-01', ultDia(addMes(m, 1)), nomeMes(addMes(m, 1), 1)], ant: [addMes(m, -1) + '-01', ultDia(addMes(m, -1)), nomeMes(addMes(m, -1), 1)],
    livre: [de || h, ate && ate >= (de || h) ? ate : (de || h), 'Período escolhido'] }[k] || [m + '-01', ultDia(m), nomeMes(m, 1)];
  return { ini: P[0], fim: P[1], rot: P[2] };
}
function dlgExpContas(){
  $('#frm').innerHTML = `<h2>Contas: PDF ou planilha</h2>
    <label>Período<select id="ceP"><option value="hoje">Hoje</option><option value="amanha">Amanhã</option><option value="semana">Esta semana</option><option value="prox">Próxima semana</option><option value="mes" selected>Este mês</option><option value="proxmes">Próximo mês</option><option value="ant">Mês passado</option><option value="livre">Escolher datas</option></select></label>
    <div id="ceLivre" hidden><label>De<input type="date" id="ceDe" value="${hoje()}"></label><label>Até<input type="date" id="ceAte" value="${ultDia(anoMes())}"></label></div>
    <label>Quais contas<select id="ceS"><option value="todas">Todas</option><option value="abertas">Só a pagar</option><option value="pagas">Só as pagas</option></select></label>
    <p class="count">Conta pelo dia do vencimento. As pagas mostram a data e o valor pago.</p>
    <div class="acts"><button type="button" class="btn g" id="pfPdfX">Fechar</button><button type="button" class="btn g" data-ctexpgo="xlsx">Planilha</button><button type="button" class="btn pr" data-ctexpgo="pdf">PDF</button></div>`;
  $('#ceP').onchange = () => { $('#ceLivre').hidden = $('#ceP').value !== 'livre'; };
  $('#dlg').showModal();
}
const vlConta = c => Number(c.pago_em ? c.valor_pago ?? c.valor : c.valor);
const stNome = c => ({ paga: 'Paga', atrasada: 'Atrasada', perto: 'Vence logo', futura: 'A pagar' })[stConta(c)];
async function expContas(fmt){
  const P = perContas($('#ceP').value, $('#ceDe') && $('#ceDe').value, $('#ceAte') && $('#ceAte').value), st = $('#ceS').value;
  const L = []; for(let m = P.ini.slice(0, 7); m <= P.fim.slice(0, 7); m = addMes(m, 1)) for(const c of contasTodas(m)) if(!L.some(x => x.id === c.id)) L.push(c);
  const l = L.filter(c => c.vencimento >= P.ini && c.vencimento <= P.fim && (st === 'todas' || (st === 'pagas' ? c.pago_em : !c.pago_em))).sort((a, b) => a.vencimento.localeCompare(b.vencimento) || a.descricao.localeCompare(b.descricao));
  if(!l.length) return toast('Nenhuma conta nesse período.');
  $('#dlg').close();
  const per = `${fmtData(P.ini)} a ${fmtData(P.fim)}`, arq = `contas-a-pagar-${P.ini}${P.fim !== P.ini ? '_' + P.fim : ''}`;
  const tPago = l.filter(c => c.pago_em).reduce((t, c) => t + vlConta(c), 0), tAberto = l.filter(c => !c.pago_em).reduce((t, c) => t + vlConta(c), 0), tAtr = l.filter(c => stConta(c) === 'atrasada').reduce((t, c) => t + vlConta(c), 0);
  const porCat = {}; for(const c of l) porCat[c.categoria] = (porCat[c.categoria] || 0) + vlConta(c);
  if(fmt === 'xlsx'){
    await carregaSheetJS();
    const ws = XLSX.utils.aoa_to_sheet([['VM BARBEARIA · Contas a pagar', '', '', '', '', '', ''], [`Período: ${per} (${P.rot})`], [],
      ['Vencimento', 'Descrição', 'Categoria', 'Valor (R$)', 'Situação', 'Pago em', 'Observação'],
      ...l.map(c => [fmtData(c.vencimento), c.descricao, c.categoria, Math.round(vlConta(c) * 100) / 100, stNome(c), c.pago_em ? fmtData(c.pago_em) : '', c.obs || '']),
      [], ['', 'Total pago', '', Math.round(tPago * 100) / 100], ['', 'Total a pagar', '', Math.round(tAberto * 100) / 100], ['', 'Total do período', '', Math.round((tPago + tAberto) * 100) / 100]]);
    ws['!cols'] = [{ wch: 12 }, { wch: 34 }, { wch: 12 }, { wch: 12 }, { wch: 11 }, { wch: 11 }, { wch: 30 }];
    const ws2 = XLSX.utils.aoa_to_sheet([['Categoria', 'Valor (R$)'], ...Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, Math.round(v * 100) / 100])]); ws2['!cols'] = [{ wch: 16 }, { wch: 12 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Contas'); XLSX.utils.book_append_sheet(wb, ws2, 'Por categoria'); XLSX.writeFile(wb, arq + '.xlsx'); return;
  }
  toast('Gerando o PDF…');
  const A = await pdfAssets(), { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 16, CZ = [115, 115, 115], R = v => brl(v, 2), COR = { paga: [17, 167, 101], atrasada: [229, 72, 77], perto: [161, 118, 0], futura: [90, 90, 90] };
  const tx = (t, x, y, o = {}) => { doc.setFont('X', o.b ? 'bold' : 'normal'); doc.setFontSize(o.f || 9.5); doc.setTextColor(...(o.c || [20, 20, 20])); doc.text(t, x, y, { align: o.r ? 'right' : 'left' }); };
  let pg = 0; const fundo = () => { if(pg++) doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST');
    tx('VM BARBEARIA · CNPJ 46.867.713/0001-58 · uso interno', M, 290, { f: 8, c: CZ }); tx(`Emitido em ${fmtData(hoje())}`, W - M, 290, { f: 8, c: CZ, r: true }); };
  fundo(); doc.addImage(A.logoP, 'PNG', M, 12, 34, 34 * 258 / 533, 'logoVMp', 'FAST');
  tx('Contas a pagar', M, 40, { b: true, f: 22 }); tx(`${P.rot} · ${per}${st !== 'todas' ? ' · ' + (st === 'pagas' ? 'só as pagas' : 'só a pagar') : ''}`, M, 47, { f: 10.5, c: CZ });
  const ks = [['Total do período', tPago + tAberto, [10, 10, 10]], ['Já pago', tPago, COR.paga], ['A pagar', tAberto, [10, 10, 10]], ['Atrasado', tAtr, COR.atrasada]], kw = (W - 2 * M - 9) / 4;
  ks.forEach(([t, v, c], i) => { const x = M + i * (kw + 3); doc.setDrawColor(225, 225, 225); doc.setFillColor(255, 255, 255); doc.rect(x, 53, kw, 18, 'FD'); tx(t.toUpperCase(), x + 3, 59, { f: 7, c: CZ }); tx(R(v), x + 3, 67, { b: true, f: 11.5, c }); });
  let y = 82; const cx = [M, M + 22, M + 98, M + 128, W - M];
  const cab = () => { [['Vencimento', 0], ['Descrição', 1], ['Categoria', 2], ['Situação', 3], ['Valor', 4]].forEach(([t, i]) => tx(t.toUpperCase(), cx[i], y, { f: 7.5, c: CZ, r: i === 4, b: true })); doc.setDrawColor(200, 200, 200); doc.line(M, y + 2, W - M, y + 2); y += 7.5; };
  cab();
  for(const c of l){ if(y > 272){ fundo(); y = 20; cab(); } const s2 = stConta(c);
    tx(fmtData(c.vencimento), cx[0], y); const dl = doc.splitTextToSize(c.descricao, 72), ds = dl[0] + (dl.length > 1 ? '…' : ''); tx(ds, cx[1], y, { b: true }); tx(c.categoria, cx[2], y, { c: [70, 70, 70] });
    tx(stNome(c) + (c.pago_em ? ' ' + fmtData(c.pago_em).slice(0, 5) : ''), cx[3], y, { f: 8.5, c: COR[s2] }); tx(R(vlConta(c)), cx[4], y, { r: true, b: true });
    doc.setDrawColor(235, 235, 235); doc.line(M, y + 2.5, W - M, y + 2.5); y += 7.5; }
  y += 4; if(y > 240){ fundo(); y = 24; }
  tx('POR CATEGORIA', M, y, { b: true, f: 9 }); y += 6; const tot = tPago + tAberto;
  for(const [k, v] of Object.entries(porCat).sort((a, b) => b[1] - a[1])){ if(y > 278){ fundo(); y = 24; } tx(k, M, y); doc.setFillColor(17, 167, 101); doc.rect(M + 30, y - 2.8, Math.max(0.5, 100 * v / tot), 3.2, 'F'); tx(`${R(v)} · ${Math.round(v / tot * 100)}%`, W - M, y, { r: true }); y += 6.5; }
  baixarBlob(doc.output('blob'), arq + '.pdf');
}
// ---- Fluxo de caixa no Financeiro (só o dono): entradas do faturamento × contas ----
function fluxoCaixaHTML(ini, fim, entradas){
  if(!soDono()) return '';
  if(!contasCarr) return '';
  if(!contasOk) return `<h2 class="s">Fluxo de caixa</h2><div class="empty">Rode o schema-contas-pagar.sql no Supabase para as contas entrarem aqui.</div>`;
  const L = []; for(let m = ini.slice(0, 7); m <= fim.slice(0, 7) && L.length < 5000; m = addMes(m, 1)) for(const c of contasTodas(m)) if(!L.some(x => x.id === c.id)) L.push(c);
  const pagas = L.filter(c => c.pago_em && c.pago_em >= ini && c.pago_em <= fim), fimA = fim === hoje() ? ultDia(fim.slice(0, 7)) : fim, abertas = L.filter(c => !c.pago_em && c.vencimento <= fimA && (c.vencimento >= ini || c.vencimento < hoje()));
  const man = entradasMan.filter(c => c.vencimento >= ini && c.vencimento <= fim).reduce((t, c) => t + vlConta(c), 0); entradas += man;
  const sP = pagas.reduce((t, c) => t + vlConta(c), 0), sA = abertas.reduce((t, c) => t + vlConta(c), 0), saldo = entradas - sP, prev = saldo - sA;
  const porCat = {}; for(const c of [...pagas, ...abertas]) porCat[c.categoria] = (porCat[c.categoria] || 0) + vlConta(c);
  const k = (v, t, sub, cls) => `<div class="kpi"><strong class="${cls || ''}">${v}</strong><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  return `<h2 class="s">Fluxo de caixa <button class="lnk" type="button" data-tab="caixa">abrir fluxo de caixa</button></h2>
  <div class="kpis">${k(brl(entradas, 0), 'entradas', man ? `faturamento + ${brl(man, 0)} lançados à mão` : 'faturamento do período')}${k(brl(sP, 0), 'saídas pagas', `${pagas.length} conta${pagas.length === 1 ? '' : 's'} paga${pagas.length === 1 ? '' : 's'} no período`)}${k(brl(saldo, 0), 'saldo', 'entradas − pagas', saldo >= 0 ? 't-up' : 't-down')}${k(brl(sA, 0), `a pagar até ${fmtData(fimA).slice(0, 5)}`, `inclui atrasadas · saldo previsto: ${brl(prev, 0)}`)}</div>
  ${Object.keys(porCat).length ? `<div class="chart"><h3>Saídas por categoria (pagas + a pagar)</h3>${hbarras(Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([c, v]) => ({ rotulo: c, v: Math.round(v), t: brl(v, 0) })))}</div>` : ''}`;
}
// ================= FLUXO DE CAIXA (só o dono, pedido 08/12) =================
// Entradas: cada lançamento do Cash Barber (tabela financeiro, a mesma do Financeiro) + entradas manuais.
// Saídas: contas pagas (Contas a pagar, pela data do pagamento) + saídas manuais (viram conta já paga).
// Entrada manual fica em contas_pagar com chave 'ent:...' (só o dono lê essa tabela); carregarContas separa em entradasMan.
// Categorias criadas pelo dono: config.cats_caixa = { entrada: [...], saida: [...] }.
let cxMes = '', cxFiltro = 'tudo', cxFin = {}, cxCarr = {}, cxAbertos = null;
const CAT_ENT_MAN = ['dinheiro do dono (aporte)', 'venda fora do Cash Barber', 'empréstimo', 'outros'];
const catsCx = () => { try{ const o = JSON.parse(cfg.cats_caixa || '{}') || {}; return { entrada: Array.isArray(o.entrada) ? o.entrada : [], saida: Array.isArray(o.saida) ? o.saida : [] }; }catch(x){ return { entrada: [], saida: [] }; } };
const catsSaida = () => [...new Set([...CAT_CONTA, ...catsCx().saida])];
const catsEntrada = () => [...new Set([...CAT_ENT_MAN, ...catsCx().entrada])];
async function salvaCatsCx(o){
  const v = JSON.stringify(o), r = await sb.from('config').upsert({ chave: 'cats_caixa', valor: v }, { onConflict: 'chave' });
  if(r.error){ toast('Não salvou a categoria: ' + r.error.message); return false; } cfg.cats_caixa = v; return true;
}
const catCB = t => t === 'Assinatura' ? 'Assinaturas VM Club' : t === 'Comanda' ? 'Comandas (serviços e produtos)' : t === 'Bar' ? 'Bar' : t === 'Produto' ? 'Produtos' : t === 'Serviço' ? 'Serviços' : (t || 'Comandas');
async function carregarCx(mes){
  if(cxCarr[mes]) return; cxCarr[mes] = true;
  const ini = mes + '-01', fim = ultDia(mes), l = [];
  for(let i = 0; i < 40000; i += 1000){
    const r = await sb.from('financeiro').select('dia,data_hora,tipo,profissional,cliente,comanda,valor,externo').gte('dia', ini).lte('dia', fim).order('data_hora', { ascending: true }).range(i, i + 999);
    if(r.error){ cxFin[mes] = { erro: r.error.message, l: [] }; return; }
    for(const x of r.data || []) if(x.dia >= ini && x.dia <= fim && Number(x.valor) > 0) l.push(x);
    if(!r.data || r.data.length < 1000) break;
  }
  cxFin[mes] = { l };
}
// todos os movimentos de um período (usado na tela, no PDF, na planilha e no Financeiro: uma conta só)
function movCaixa(ini, fim){
  const E = [], S = [];
  for(let m = ini.slice(0, 7); m <= fim.slice(0, 7); m = addMes(m, 1)) for(const x of (cxFin[m] || {}).l || []){ if(x.dia < ini || x.dia > fim) continue;
    const hora = String(x.data_hora || '').slice(11, 16), tp = x.tipo === 'Assinatura' ? 'Assinatura' : 'Comanda';
    E.push({ dia: x.dia, hora, cat: catCB(x.tipo), desc: `${tp}${x.comanda ? ' ' + x.comanda : ''}${x.profissional ? ' · ' + x.profissional : ''}`, cli: x.cliente || '', prof: x.profissional || '', valor: Number(x.valor), cb: true }); }
  for(const c of entradasMan) if(c.vencimento >= ini && c.vencimento <= fim) E.push({ dia: c.vencimento, hora: '', cat: c.categoria, desc: c.descricao, cli: '', obs: c.obs || '', valor: vlConta(c), id: c.id, man: true });
  for(const c of contas) if(c.pago_em && c.pago_em >= ini && c.pago_em <= fim) S.push({ dia: c.pago_em, hora: '', cat: c.categoria, desc: c.descricao, obs: c.obs || '', valor: vlConta(c), id: c.id, venc: c.vencimento });
  const soma = l => l.reduce((t, x) => t + x.valor, 0), porCat = l => { const o = {}; for(const x of l) o[x.cat] = (o[x.cat] || 0) + x.valor; return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const dias = {}; for(const x of E){ const d = dias[x.dia] = dias[x.dia] || { e: [], s: [] }; d.e.push(x); } for(const x of S){ const d = dias[x.dia] = dias[x.dia] || { e: [], s: [] }; d.s.push(x); }
  return { E, S, tE: soma(E), tS: soma(S), cE: porCat(E), cS: porCat(S), dias, soma };
}
// DRE do mês (pedido 08/12), regime de caixa: usa exatamente os movimentos do fluxo (bate com o fluxo e com Contas a pagar)
const CAT_NAO_RECEITA = ['dinheiro do dono (aporte)', 'empréstimo'];
function dreDe(X){
  const somaC = (l, f) => l.filter(([c]) => f(c)).reduce((t, [, v]) => t + v, 0), lin = (l, f) => l.filter(([c]) => f(c));
  const naoRec = c => CAT_NAO_RECEITA.includes(c), ehCom = c => c === 'salários', ehProd = c => c === 'produtos', ehImp = c => c === 'impostos';
  const rec = lin(X.cE, c => !naoRec(c)), tRec = somaC(X.cE, c => !naoRec(c));
  const imp = somaC(X.cS, ehImp), liq = tRec - imp;
  const custos = lin(X.cS, c => ehCom(c) || ehProd(c)), tCus = somaC(X.cS, c => ehCom(c) || ehProd(c)), bruto = liq - tCus;
  const desp = lin(X.cS, c => !ehCom(c) && !ehProd(c) && !ehImp(c)), tDesp = somaC(X.cS, c => !ehCom(c) && !ehProd(c) && !ehImp(c)), res = bruto - tDesp;
  const nao = lin(X.cE, naoRec), tNao = somaC(X.cE, naoRec);
  const nomeC = c => c === 'salários' ? 'Comissões e folha dos barbeiros' : c === 'produtos' ? 'Compra de produtos' : c;
  return { rec, tRec, imp, liq, custos: custos.map(([c, v]) => [nomeC(c), v]), tCus, bruto, desp, tDesp, res, nao, tNao, caixa: res + tNao, mg: tRec ? res / tRec * 100 : 0 };
}
function dreHTML(X){
  const D = dreDe(X), L = (t, v, o = {}) => `<tr class="${o.cls || ''}"><td>${o.sub ? '<span class="dre-sub">' + esc(t) + '</span>' : esc(t)}</td><td>${v === null ? '' : (v < 0 ? '− ' : '') + brl(Math.abs(v), 2)}</td></tr>`;
  return `<div class="chart"><h3>DRE do mês <button type="button" class="lnk" data-cxexp="dre">baixar PDF</button></h3><div class="cm-tab"><table class="dre"><tbody>
    ${L('Receita bruta', D.tRec, { cls: 'dre-t' })}${D.rec.map(([c, v]) => L(c, v, { sub: 1 })).join('')}
    ${L('(−) Impostos', -D.imp)}${L('= Receita líquida', D.liq, { cls: 'dre-t' })}
    ${L('(−) Custos', -D.tCus)}${D.custos.map(([c, v]) => L(c, -v, { sub: 1 })).join('')}${L('= Lucro bruto', D.bruto, { cls: 'dre-t' })}
    ${L('(−) Despesas', -D.tDesp)}${D.desp.map(([c, v]) => L(c, -v, { sub: 1 })).join('')}
    ${L(`= Resultado do mês${D.tRec ? ' · margem ' + fmtNum(D.mg, 1) + '%' : ''}`, D.res, { cls: 'dre-r ' + (D.res >= 0 ? 't-up' : 't-down') })}
    ${D.nao.length ? L('(+) Entradas que não são receita', D.tNao) + D.nao.map(([c, v]) => L(c, v, { sub: 1 })).join('') + L('= Saldo do caixa no mês', D.caixa, { cls: 'dre-t' }) : ''}
  </tbody></table></div><p class="pf-sub">Regime de caixa: o que entrou e o que foi pago neste mês, as mesmas contas do fluxo acima. Comissões pagas no dia 10 e no dia 25 entram no mês em que foram pagas.</p></div>`;
}
const cxPronto = mes => contasCarr && cxFin[mes];
function viewCaixa(){
  const cab = `<div class="hd"><h1>Fluxo de <em>caixa</em></h1></div>`;
  if(!soDono()) return caixaRec() ? viewCaixaRec() : cab + '<div class="empty">Só o dono vê o fluxo de caixa.</div>';
  const mes = cxMes || anoMes();
  if(!contasCarr || !cxFin[mes]) return cab + carregandoHTML('Carregando o fluxo de caixa');
  if(!contasOk) return cab + '<div class="empty">Falta criar a tabela de contas no banco.<br>Rode o arquivo <b>schema-contas-pagar.sql</b> no SQL Editor do Supabase.</div>';
  const ini = mes + '-01', fim = ultDia(mes), X = movCaixa(ini, fim), saldo = X.tE - X.tS, h = hoje();
  const abertas = mes >= anoMes() ? contasTodas(mes).filter(c => !c.pago_em && c.vencimento <= fim && (c.vencimento >= ini || c.vencimento < h)) : [], tA = abertas.reduce((t, c) => t + vlConta(c), 0);
  const nCB = X.E.filter(x => x.cb).length;
  const k = (v, t, sub, cls) => `<div class="kpi"><strong class="${cls || ''}">${v}</strong><span>${t}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
  const F = { tudo: 'Tudo', ent: 'Entradas', sai: 'Saídas' };
  const dias = Object.keys(X.dias).sort().reverse();
  if(cxAbertos === null) cxAbertos = new Set(dias.slice(0, 1));
  const linha = (x, s) => `<div class="cx-l${s ? ' cx-s' : ''}"><span class="cx-h">${esc(x.hora || '')}</span><div><b>${esc(x.desc)}</b><small>${esc(x.cat)}${x.cli ? ' · ' + esc(x.cli) : ''}${x.obs ? ' · ' + esc(x.obs) : ''}${x.man ? ' · lançada à mão' : ''}${s && x.venc && x.venc !== x.dia ? ' · vencia ' + esc(fmtData(x.venc)) : ''}</small></div><strong class="${s ? 't-down' : 't-up'}">${s ? '−' : '+'} ${brl(x.valor, 2)}</strong>${x.id ? `<button type="button" class="lnk" data-cxedit="${s ? 's' : 'e'}:${esc(x.id)}">editar</button>` : ''}</div>`;
  const blocoDia = d => { const D = X.dias[d], e = cxFiltro === 'sai' ? [] : D.e, s = cxFiltro === 'ent' ? [] : D.s; if(!e.length && !s.length) return '';
    const te = X.soma(D.e), ts = X.soma(D.s), cb = e.filter(x => x.cb);
    return `<details class="cx-dia" data-cxdia="${d}" ${cxAbertos.has(d) ? 'open' : ''}><summary><b>${esc(fmtData(d))} · ${esc(['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(d + 'T12:00').getDay()])}</b><span class="t-up">+ ${brl(te, 2)}</span><span class="t-down">− ${brl(ts, 2)}</span><span class="${te - ts >= 0 ? 't-up' : 't-down'}">= ${brl(te - ts, 2)}</span></summary>
      ${s.map(x => linha(x, true)).join('')}${e.filter(x => !x.cb).map(x => linha(x)).join('')}${cb.length ? `<p class="cx-sub">Cash Barber · ${cb.length} lançamento${cb.length === 1 ? '' : 's'} · ${brl(X.soma(cb), 2)}</p>${cb.map(x => linha(x)).join('')}` : ''}</details>`; };
  return cab + `<div class="ct-top"><div class="filt">${Object.entries(F).map(([kk, n]) => `<button type="button" data-cxf="${kk}" aria-pressed="${cxFiltro === kk}">${n}</button>`).join('')}</div>
    <button type="button" class="btn pr" data-cxnova="e">+ Entrada</button><button type="button" class="btn pr" data-cxnova="s">+ Saída</button><button type="button" class="btn g" data-cxexp="pdf">PDF</button><button type="button" class="btn g" data-cxexp="xlsx">Planilha</button><button type="button" class="btn g" data-cxexp="dre">DRE</button><button type="button" class="btn g" data-cxcats="1">Categorias</button></div>
  <div class="chart"><div class="ct-cab"><button type="button" class="btn g" data-cxmes="-1" aria-label="Mês anterior">‹</button><h3>${esc(nomeMes(mes, 1))}</h3><button type="button" class="btn g" data-cxmes="1" aria-label="Próximo mês">›</button></div>
  <div class="kpis" style="margin:0">${k(brl(X.tE, 0), 'entrou', `${nCB} lançamento${nCB === 1 ? '' : 's'} do Cash Barber${X.E.length > nCB ? ` + ${X.E.length - nCB} à mão` : ''}`, 't-up')}${k(brl(X.tS, 0), 'saiu', `${X.S.length} pagamento${X.S.length === 1 ? '' : 's'}`, 't-down')}${k(brl(saldo, 0), 'saldo do mês', 'entrou − saiu', saldo >= 0 ? 't-up' : 't-down')}${mes >= anoMes() ? k(brl(tA, 0), `a pagar até ${fmtData(fim).slice(0, 5)}`, `${abertas.length} conta${abertas.length === 1 ? '' : 's'} · saldo previsto ${brl(saldo - tA, 0)}`) : ''}</div>
  ${(cxFin[mes] || {}).erro ? `<p class="pf-sub t-down">Não consegui ler as entradas do Cash Barber: ${esc(cxFin[mes].erro)}</p>` : ''}</div>
  <div class="charts cx-charts"><div class="chart"><h3>Entradas por categoria</h3>${X.cE.length ? hbarras(X.cE.map(([c, v]) => ({ rotulo: `${c} · ${Math.round(v / (X.tE || 1) * 100)}%`, v: Math.round(v), t: brl(v, 0), c: 'up' }))) : '<p class="vazio">Nenhuma entrada neste mês.</p>'}</div>
    <div class="chart"><h3>Saídas por categoria</h3>${X.cS.length ? hbarras(X.cS.map(([c, v]) => ({ rotulo: `${c} · ${Math.round(v / (X.tS || 1) * 100)}%`, v: Math.round(v), t: brl(v, 0), c: 'down' }))) : '<p class="vazio">Nenhuma saída paga neste mês. As contas entram aqui quando você marca "Paguei" em Contas a pagar.</p>'}</div></div>
  ${dreHTML(X)}
  <h2 class="s">Dia a dia · ${esc(F[cxFiltro])} <button type="button" class="lnk" data-cxtodos="1">${cxAbertos.size >= dias.length ? 'fechar todos' : 'abrir todos'}</button></h2>
  <div class="cx-lista">${dias.map(blocoDia).join('') || '<div class="empty">Nada neste mês.</div>'}</div>
  <p class="pf-sub">As entradas do Cash Barber são as mesmas do Financeiro (comandas e assinaturas, pela data do pagamento). As saídas são as contas marcadas como pagas em Contas a pagar, pela data em que você pagou.</p>`;
}
// recepção: só lança e vê os próprios lançamentos do mês (sem totais, saldo, DRE ou entradas do Cash Barber)
function viewCaixaRec(){
  const cab = `<div class="hd"><h1>Entradas e <em>saídas</em></h1></div>`, mes = cxMes || anoMes();
  if(!contasCarr) return cab + carregandoHTML('Carregando');
  const meus = c => c.criado_por === eu.id && c.pago_em && c.pago_em.slice(0, 7) === mes;
  const L = [...entradasMan.filter(meus).map(c => ({ c, e: true })), ...contas.filter(meus).map(c => ({ c, e: false }))].sort((a, b) => b.c.pago_em.localeCompare(a.c.pago_em));
  return cab + `<div class="ct-top"><button type="button" class="btn pr" data-cxnova="e">+ Entrada</button><button type="button" class="btn pr" data-cxnova="s">+ Saída</button></div>
  <div class="chart"><div class="ct-cab"><button type="button" class="btn g" data-cxmes="-1" aria-label="Mês anterior">‹</button><h3>${esc(nomeMes(mes, 1))}</h3><button type="button" class="btn g" data-cxmes="1" aria-label="Próximo mês">›</button></div>
  <p class="pf-sub" style="margin:0">Lance aqui o que entrar ou sair do caixa (ex.: venda em dinheiro, compra de café). Você vê só o que você lançou. O dono vê tudo no fluxo de caixa.</p></div>
  <h2 class="s">Seus lançamentos</h2><div class="cx-lista"><div class="cx-dia">${L.map(({ c, e }) => `<div class="cx-l${e ? '' : ' cx-s'}"><span class="cx-h">${esc(fmtData(c.pago_em).slice(0, 5))}</span><div><b>${esc(c.descricao)}</b><small>${esc(c.categoria)}${c.obs ? ' · ' + esc(c.obs) : ''}</small></div><strong class="${e ? 't-up' : 't-down'}">${e ? '+' : '−'} ${brl(vlConta(c), 2)}</strong><button type="button" class="lnk" data-cxedit="${e ? 'e' : 's'}:${esc(c.id)}">editar</button></div>`).join('') || '<div class="empty">Nada lançado por você neste mês.</div>'}</div></div>`;
}
function formCx(tipo, c){
  const ent = tipo === 'e', cats = ent ? catsEntrada() : catsSaida();
  c = c || { descricao: '', categoria: ent ? 'outros' : 'outros', valor: '', vencimento: hoje(), obs: '' };
  const v = c.id ? (c.valor_pago ?? c.valor) : c.valor, dt = c.id ? (c.pago_em || c.vencimento) : c.vencimento;
  $('#frm').innerHTML = `<h2>${c.id ? 'Editar' : 'Nova'} ${ent ? 'entrada' : 'saída'}</h2>
    <label>Descrição<input id="cxDesc" value="${esc(c.descricao)}" maxlength="120" placeholder="${ent ? 'Ex.: Venda de pomada em dinheiro' : 'Ex.: Café e açúcar'}"></label>
    <label>Categoria<select id="cxCat">${cats.map(x => `<option ${x === c.categoria ? 'selected' : ''}>${esc(x)}</option>`).join('')}${c.categoria && !cats.includes(c.categoria) ? `<option selected>${esc(c.categoria)}</option>` : ''}<option value="__nova">+ Criar categoria nova…</option></select></label>
    <label id="cxNovaL" hidden>Nome da categoria nova<input id="cxNova" maxlength="40" placeholder="Ex.: manutenção"></label>
    <div class="two"><label>Valor (R$)<input id="cxVal" type="number" step="0.01" min="0" value="${esc(String(v))}"></label><label>Data<input id="cxData" type="date" value="${esc(dt)}"></label></div>
    <label>Observação<input id="cxObs" value="${esc(c.obs || '')}" maxlength="200"></label>
    ${ent || !soDono() ? '' : '<p class="count">A saída entra também em Contas a pagar, já como paga.</p>'}
    <div class="acts">${c.id ? `<button type="button" class="btn g" data-cxapaga="${tipo}:${esc(c.id)}">Apagar</button>` : ''}<button type="button" class="btn g" id="pfPdfX">Cancelar</button><button type="button" class="btn pr" data-cxsalva="${tipo}:${esc(c.id || '')}">Salvar</button></div>`;
  $('#cxCat').onchange = () => { $('#cxNovaL').hidden = $('#cxCat').value !== '__nova'; if(!$('#cxNovaL').hidden) $('#cxNova').focus(); };
  $('#dlg').showModal();
}
async function salvaCx(tipo, id){
  const ent = tipo === 'e'; let cat = $('#cxCat').value;
  if(cat === '__nova'){ cat = $('#cxNova').value.trim().toLowerCase(); if(!cat) return toast('Escreva o nome da categoria nova.');
    const o = catsCx(), l = ent ? o.entrada : o.saida, base = ent ? CAT_ENT_MAN : CAT_CONTA; if(!base.includes(cat) && !l.includes(cat)){ l.push(cat); if(!await salvaCatsCx(o)) return; } }
  const valor = Math.round(Number($('#cxVal').value || 0) * 100) / 100, data = $('#cxData').value, descricao = $('#cxDesc').value.trim();
  if(!descricao || !data || !(valor > 0)) return toast('Preencha a descrição, o valor e a data.');
  const o = { descricao, categoria: cat, valor, valor_pago: valor, vencimento: data, pago_em: data, obs: $('#cxObs').value.trim() };
  let r;
  if(id) r = await sb.from('contas_pagar').update(o).eq('id', id);
  else r = await sb.from('contas_pagar').insert({ ...o, repeticao: 'unica', ...(eu && eu.id ? { criado_por: eu.id } : {}), ...(ent ? { chave: 'ent:' + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)) } : {}) });
  if(r.error) return toast('Erro: ' + r.error.message);
  $('#dlg').close(); await carregarContas(); render(); toast(ent ? 'Entrada lançada.' : 'Saída lançada.');
}
function formCatsCx(){
  const o = catsCx(), bloco = (t, base, l, k) => `<h3 style="margin:14px 0 6px">${t}</h3><p class="count">${base.map(esc).join(' · ')}</p>
    ${l.map(x => `<div class="cx-cat"><span>${esc(x)}</span><button type="button" class="lnk" data-cxcatdel="${k}:${esc(x)}">remover</button></div>`).join('')}
    <div class="two"><label>Nova categoria<input id="cxCatN${k}" maxlength="40"></label><div style="align-self:end"><button type="button" class="btn g" data-cxcatadd="${k}">Criar</button></div></div>`;
  $('#frm').innerHTML = `<h2>Categorias</h2><p class="pf-sub">As categorias de saída também aparecem em Contas a pagar. Remover uma categoria não muda o que já foi lançado.</p>
    ${bloco('Saídas e contas a pagar', CAT_CONTA, o.saida, 's')}${bloco('Entradas lançadas à mão', CAT_ENT_MAN, o.entrada, 'e')}
    <p class="count">As entradas do Cash Barber já vêm separadas em comandas e assinaturas.</p>
    <div class="acts"><button type="button" class="btn pr" id="pfPdfX">Fechar</button></div>`;
  $('#dlg').showModal();
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-cxf],[data-cxmes],[data-cxnova],[data-cxedit],[data-cxsalva],[data-cxapaga],[data-cxexp],[data-cxcats],[data-cxcatadd],[data-cxcatdel],[data-cxtodos]'); if(!t || !(soDono() || caixaRec())) return; const d = t.dataset;
  if(!soDono() && (d.cxexp || d.cxcats || d.cxcatadd || d.cxcatdel || d.cxtodos)) return;
  if(d.cxf){ cxFiltro = d.cxf; render(); }
  else if(d.cxmes){ cxMes = addMes(cxMes || anoMes(), +d.cxmes); cxAbertos = null; render(); if(soDono() && !cxFin[cxMes]) carregarCx(cxMes).then(render); }
  else if(d.cxnova) formCx(d.cxnova);
  else if(d.cxedit){ const [k, id] = d.cxedit.split(':'), c = (k === 'e' ? entradasMan : contas).find(x => String(x.id) === id); if(c) formCx(k, c); }
  else if(d.cxsalva !== undefined){ const i = d.cxsalva.indexOf(':'); salvaCx(d.cxsalva.slice(0, i), d.cxsalva.slice(i + 1)); }
  else if(d.cxapaga){ const id = d.cxapaga.slice(d.cxapaga.indexOf(':') + 1); const q = sb.from('contas_pagar').delete(); const r = await q.eq('id', id);
    if(r.error) return toast('Erro: ' + r.error.message); $('#dlg').close(); await carregarContas(); render(); toast('Lançamento apagado.'); }
  else if(d.cxexp) expCaixa(d.cxexp).catch(x => toast('Erro: ' + (x.message || x)));
  else if(d.cxcats) formCatsCx();
  else if(d.cxcatadd){ const k = d.cxcatadd, inp = $('#cxCatN' + k), n = (inp.value || '').trim().toLowerCase(); if(!n) return; const o = catsCx(), l = k === 'e' ? o.entrada : o.saida, base = k === 'e' ? CAT_ENT_MAN : CAT_CONTA;
    if(base.includes(n) || l.includes(n)) return toast('Essa categoria já existe.'); l.push(n); if(await salvaCatsCx(o)){ formCatsCx(); toast('Categoria criada.'); } }
  else if(d.cxcatdel){ const i = d.cxcatdel.indexOf(':'), k = d.cxcatdel.slice(0, i), n = d.cxcatdel.slice(i + 1), o = catsCx(); if(k === 'e') o.entrada = o.entrada.filter(x => x !== n); else o.saida = o.saida.filter(x => x !== n); if(await salvaCatsCx(o)) formCatsCx(); }
  else if(d.cxtodos){ const ds = Object.keys(movCaixa((cxMes || anoMes()) + '-01', ultDia(cxMes || anoMes())).dias); cxAbertos = cxAbertos && cxAbertos.size >= ds.length ? new Set() : new Set(ds); render(); }
});
document.addEventListener('toggle', e => { const el = e.target; if(!el || !el.dataset || !el.dataset.cxdia || !cxAbertos) return; if(el.open) cxAbertos.add(el.dataset.cxdia); else cxAbertos.delete(el.dataset.cxdia); }, true);
function pdfDRE(doc, A, X, mes){
  const D = dreDe(X), W = 210, M = 16, CZ = [115, 115, 115], VD = [17, 167, 101], VM = [229, 72, 77];
  const tx = (t, x, y, o = {}) => { doc.setFont('X', o.b ? 'bold' : 'normal'); doc.setFontSize(o.f || 10); doc.setTextColor(...(o.c || [20, 20, 20])); doc.text(String(t), x, y, { align: o.r ? 'right' : 'left' }); };
  let y = 0; const fundo = n => { if(n) doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST');
    tx('VM BARBEARIA · CNPJ 46.867.713/0001-58 · uso interno', M, 290, { f: 8, c: CZ }); tx(`Emitido em ${fmtData(hoje())}`, W - M, 290, { f: 8, c: CZ, r: true }); y = 22; };
  fundo(0); doc.addImage(A.logoP, 'PNG', M, 12, 34, 34 * 258 / 533, 'logoVMp', 'FAST');
  tx('DRE · Demonstração do resultado', M, 40, { b: true, f: 20 }); tx(`${nomeMes(mes, 1)} · regime de caixa`, M, 47, { f: 10.5, c: CZ });
  // destaque do resultado
  const cor = D.res >= 0 ? VD : VM; doc.setFillColor(246, 246, 246); doc.rect(M, 54, W - 2 * M, 24, 'F'); doc.setFillColor(...cor); doc.rect(M, 54, 1.6, 24, 'F');
  tx('RESULTADO DO MÊS', M + 6, 61.5, { b: true, f: 8.5, c: CZ }); tx((D.res < 0 ? '− ' : '') + brl(Math.abs(D.res), 2), M + 6, 72, { b: true, f: 18, c: cor });
  tx(D.tRec ? `margem ${fmtNum(D.mg, 1)}% da receita` : '', W - M - 6, 72, { r: true, f: 10, c: CZ });
  y = 90;
  const linha = (t, v, o = {}) => { if(y > 276){ fundo(1); } if(o.tot){ doc.setFillColor(242, 247, 240); doc.rect(M, y - 5, W - 2 * M, 7.5, 'F'); }
    tx(t, M + (o.sub ? 6 : 2), y, { b: !o.sub, f: o.sub ? 9.5 : 10.5, c: o.sub ? [70, 70, 70] : o.c || [20, 20, 20] });
    if(v !== null) tx((v < 0 ? '− ' : '') + brl(Math.abs(v), 2), W - M - 2, y, { r: true, b: !o.sub, f: o.sub ? 9.5 : 10.5, c: o.c || (o.sub ? [70, 70, 70] : [20, 20, 20]) });
    if(!o.tot){ doc.setDrawColor(236, 236, 236); doc.line(M, y + 2.4, W - M, y + 2.4); } y += o.tot ? 9.5 : 6.8; };
  linha('Receita bruta', D.tRec, { tot: 1 }); D.rec.forEach(([c, v]) => linha(c, v, { sub: 1 }));
  linha('(−) Impostos', -D.imp); linha('= Receita líquida', D.liq, { tot: 1 });
  linha('(−) Custos', -D.tCus); D.custos.forEach(([c, v]) => linha(c, -v, { sub: 1 })); linha('= Lucro bruto', D.bruto, { tot: 1 });
  linha('(−) Despesas', -D.tDesp); D.desp.forEach(([c, v]) => linha(c, -v, { sub: 1 }));
  y += 2; linha('= Resultado do mês', D.res, { tot: 1, c: cor });
  if(D.nao.length){ y += 4; linha('(+) Entradas que não são receita', D.tNao); D.nao.forEach(([c, v]) => linha(c, v, { sub: 1 })); linha('= Saldo do caixa no mês', D.caixa, { tot: 1 }); }
  y += 6; if(y > 262) fundo(1);
  for(const t of ['Regime de caixa: entra o que foi recebido e sai o que foi pago neste mês. São os mesmos números do Fluxo de caixa e de Contas a pagar.',
    'Receita: comandas e assinaturas do Cash Barber + entradas lançadas à mão (menos aporte do dono e empréstimo).',
    'Custos: comissões e folha dos barbeiros (pagas no dia 10 e no dia 25) e compra de produtos. Despesas: as demais contas pagas.'])
    for(const l of doc.splitTextToSize(t, W - 2 * M)){ tx(l, M, y, { f: 8.5, c: CZ }); y += 4.4; }
  baixarBlob(doc.output('blob'), nomePdf(`dre ${mes}.pdf`));
}
async function expCaixa(fmt){
  const mes = cxMes || anoMes(), ini = mes + '-01', fim = ultDia(mes); await carregarCx(mes);
  const X = movCaixa(ini, fim), saldo = X.tE - X.tS, dias = Object.keys(X.dias).sort(), R2 = v => Math.round(v * 100) / 100;
  const base = nomePdf(`fluxo de caixa ${mes}.pdf`).replace(/\.pdf$/, '');
  if(fmt === 'xlsx'){
    await carregaSheetJS();
    const res = XLSX.utils.aoa_to_sheet([['VM BARBEARIA · Fluxo de caixa'], [nomeMes(mes, 1)], [], ['Entrou (R$)', R2(X.tE)], ['Saiu (R$)', R2(X.tS)], ['Saldo do mês (R$)', R2(saldo)], [],
      ['ENTRADAS POR CATEGORIA', 'R$', '%'], ...X.cE.map(([c, v]) => [c, R2(v), Math.round(v / (X.tE || 1) * 1000) / 10]), [], ['SAÍDAS POR CATEGORIA', 'R$', '%'], ...X.cS.map(([c, v]) => [c, R2(v), Math.round(v / (X.tS || 1) * 1000) / 10])]);
    res['!cols'] = [{ wch: 34 }, { wch: 14 }, { wch: 8 }];
    const wsE = XLSX.utils.aoa_to_sheet([['Data', 'Hora', 'Categoria', 'Descrição', 'Profissional', 'Cliente', 'Valor (R$)', 'Origem', 'Observação'],
      ...X.E.slice().sort((a, b) => (a.dia + a.hora).localeCompare(b.dia + b.hora)).map(x => [fmtData(x.dia), x.hora, x.cat, x.desc, x.prof || '', x.cli || '', R2(x.valor), x.cb ? 'Cash Barber' : 'Lançada à mão', x.obs || '']), [], ['', '', '', 'Total', '', '', R2(X.tE)]]);
    wsE['!cols'] = [{ wch: 11 }, { wch: 6 }, { wch: 28 }, { wch: 34 }, { wch: 18 }, { wch: 26 }, { wch: 12 }, { wch: 14 }, { wch: 24 }];
    const wsS = XLSX.utils.aoa_to_sheet([['Pago em', 'Categoria', 'Descrição', 'Vencimento', 'Valor (R$)', 'Observação'], ...X.S.slice().sort((a, b) => a.dia.localeCompare(b.dia)).map(x => [fmtData(x.dia), x.cat, x.desc, fmtData(x.venc), R2(x.valor), x.obs || '']), [], ['', '', 'Total', '', R2(X.tS)]]);
    wsS['!cols'] = [{ wch: 11 }, { wch: 22 }, { wch: 34 }, { wch: 11 }, { wch: 12 }, { wch: 28 }];
    let ac = 0; const wsD = XLSX.utils.aoa_to_sheet([['Dia', 'Entrou (R$)', 'Saiu (R$)', 'Saldo do dia (R$)', 'Saldo acumulado (R$)'], ...dias.map(d => { const e = X.soma(X.dias[d].e), s = X.soma(X.dias[d].s); ac += e - s; return [fmtData(d), R2(e), R2(s), R2(e - s), R2(ac)]; })]);
    wsD['!cols'] = [{ wch: 11 }, { wch: 13 }, { wch: 13 }, { wch: 16 }, { wch: 19 }];
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, res, 'Resumo'); XLSX.utils.book_append_sheet(wb, wsE, 'Entradas'); XLSX.utils.book_append_sheet(wb, wsS, 'Saídas'); XLSX.utils.book_append_sheet(wb, wsD, 'Por dia');
    XLSX.writeFile(wb, base + '.xlsx'); return;
  }
  toast('Gerando o PDF…');
  const A = await pdfAssets(), { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 16, CZ = [115, 115, 115], VD = [17, 167, 101], VM = [229, 72, 77], R = v => brl(v, 2);
  if(fmt === 'dre') return pdfDRE(doc, A, X, mes);
  const tx = (t, x, y, o = {}) => { doc.setFont('X', o.b ? 'bold' : 'normal'); doc.setFontSize(o.f || 9.5); doc.setTextColor(...(o.c || [20, 20, 20])); doc.text(String(t), x, y, { align: o.r ? 'right' : 'left' }); };
  let pg = 0, y = 0; const fundo = () => { if(pg++) doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST');
    tx('VM BARBEARIA · CNPJ 46.867.713/0001-58 · uso interno', M, 290, { f: 8, c: CZ }); tx(`Emitido em ${fmtData(hoje())}`, W - M, 290, { f: 8, c: CZ, r: true }); y = 22; };
  const quebra = n => { if(y + n > 278) fundo(); };
  fundo(); doc.addImage(A.logoP, 'PNG', M, 12, 34, 34 * 258 / 533, 'logoVMp', 'FAST');
  tx('Fluxo de caixa', M, 40, { b: true, f: 22 }); tx(`${nomeMes(mes, 1)} · ${fmtData(ini)} a ${fmtData(fim)}`, M, 47, { f: 10.5, c: CZ });
  const ks = [['Entrou', X.tE, VD], ['Saiu', X.tS, VM], ['Saldo do mês', saldo, saldo >= 0 ? VD : VM]], kw = (W - 2 * M - 8) / 3;
  ks.forEach(([t, v, c], i) => { const x = M + i * (kw + 4); doc.setFillColor(246, 246, 246); doc.rect(x, 54, kw, 22, 'F'); doc.setFillColor(...c); doc.rect(x, 54, 1.4, 22, 'F'); tx(t.toUpperCase(), x + 5, 61, { b: true, f: 8, c: CZ }); tx(R(v), x + 5, 70.5, { b: true, f: 14, c }); });
  y = 88;
  const cats = (t, l, tot, c) => { quebra(14); tx(t, M, y, { b: true, f: 9 }); y += 6;
    if(!l.length){ tx('Nada no mês.', M, y, { c: CZ }); y += 7; return; }
    for(const [k, v] of l){ quebra(7); const kk = doc.splitTextToSize(k, 58)[0]; tx(kk, M, y); doc.setFillColor(...c); doc.rect(M + 62, y - 2.8, Math.max(0.5, 70 * v / (l[0][1] || 1)), 3.2, 'F'); tx(`${R(v)} · ${Math.round(v / (tot || 1) * 100)}%`, W - M, y, { r: true }); y += 6.5; } y += 4; };
  cats('ENTRADAS POR CATEGORIA', X.cE, X.tE, VD); cats('SAÍDAS POR CATEGORIA', X.cS, X.tS, VM);
  // dia a dia
  quebra(24); tx('DIA A DIA', M, y, { b: true, f: 9 }); y += 6;
  const cx = [M, M + 56, M + 88, M + 124, W - M];
  const cabT = () => { tx('Dia', cx[0], y, { b: true, f: 8, c: CZ }); tx('Entrou', cx[1] + 30, y, { b: true, f: 8, c: CZ, r: true }); tx('Saiu', cx[2] + 30, y, { b: true, f: 8, c: CZ, r: true }); tx('Saldo do dia', cx[3] + 30, y, { b: true, f: 8, c: CZ, r: true }); tx('Acumulado', cx[4], y, { b: true, f: 8, c: CZ, r: true }); y += 2.5; doc.setDrawColor(210, 210, 210); doc.line(M, y, W - M, y); y += 5; };
  cabT(); let ac = 0;
  for(const d of dias){ if(y + 6 > 278){ fundo(); cabT(); } const e = X.soma(X.dias[d].e), s = X.soma(X.dias[d].s); ac += e - s;
    tx(`${fmtData(d)} · ${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(d + 'T12:00').getDay()]}`, cx[0], y); tx(R(e), cx[1] + 30, y, { r: true, c: VD }); tx(s ? R(s) : '–', cx[2] + 30, y, { r: true, c: s ? VM : CZ }); tx(R(e - s), cx[3] + 30, y, { r: true, b: true, c: e - s >= 0 ? [20, 20, 20] : VM }); tx(R(ac), cx[4], y, { r: true, c: ac >= 0 ? [20, 20, 20] : VM });
    doc.setDrawColor(238, 238, 238); doc.line(M, y + 2.3, W - M, y + 2.3); y += 6.3; }
  // saídas e entradas lançadas à mão, uma por linha
  const lista = (t, l, c) => { if(!l.length) return; y += 5; quebra(20); tx(t, M, y, { b: true, f: 9 }); y += 6;
    for(const x of l.slice().sort((a, b) => a.dia.localeCompare(b.dia))){ quebra(7); tx(fmtData(x.dia), M, y); tx(doc.splitTextToSize(x.desc, 78)[0], M + 24, y, { b: true }); tx(doc.splitTextToSize(x.cat, 40)[0], M + 106, y, { c: CZ }); tx(R(x.valor), W - M, y, { r: true, c }); doc.setDrawColor(238, 238, 238); doc.line(M, y + 2.3, W - M, y + 2.3); y += 6.3; } };
  lista('SAÍDAS DO MÊS', X.S, VM); lista('ENTRADAS LANÇADAS À MÃO', X.E.filter(x => x.man), VD);
  y += 6; quebra(10); tx('Entradas do Cash Barber: as mesmas do Financeiro, pela data do pagamento. O detalhe de cada comanda está na planilha.', M, y, { f: 8, c: CZ });
  baixarBlob(doc.output('blob'), base + '.pdf');
}
// ================= DASHBOARD DO DONO =================
// ---- Dashboard da recepção e do barbeiro: só o que cada um já acessa no app (recepção sem R$; barbeiro só os números dele) ----
function dashEquipe(){
  const m = anoMes(), cards = [], card = (tab, t, b, s, c, x) => cards.push(`<button type="button" class="db-c${c ? ' db-' + c : ''}" data-tab="${tab}" ${x || ''}><small>${esc(t)}</small><b>${b}</b><span>${s}</span></button>`);
  let meu = '';
  const nome = meuBarb();
  if(nome && perfOk && (!perfCarr || !perfPronto)) return carregandoHTML('Carregando os seus números');
  if(nome && perfCarr){ const I = infoBarb(nome, m);
    if(I.r){ const MC = metaCom(I, m), Z = mesaDe(nome, m), top = Z && Z.lev[0];
      card('meudesempenho', 'Minha comissão no mês', `${brl(I.comissao, 0)} ${seta(MC.ok)}`, `meta ${brl(MC.meta, 0)} (${esc(MC.alvoN.nome)}) · para hoje ${brl(MC.esp, 0)} · <b class="${MC.ok ? 't-up' : 't-down'}">${MC.ok ? 'acima' : 'abaixo'} do ritmo</b>`, MC.ok ? 'up' : 'down');
      card('meudesempenho', MC.falta ? 'Falta de comissão para a meta' : 'Meta de comissão', MC.falta ? brl(MC.falta, 0) : 'Batida!', MC.falta ? `${brl(MC.porDia, 0)} por dia nos ${I.resta} dias que faltam` : `${I.nivel.nome} · ${I.pct}%`, MC.falta ? 'mid' : 'up');
      if(Z && Z.tot > 1) card('meudesempenho', 'Comissão na mesa', brl(Z.com, 0), top ? `Comece por: ${esc(top.nome.toLowerCase())}` : '', 'down');
      meu = `<div class="chart db-eq"><div>${relogio(I.nota, 'Minha Nota Bold', 'g')}</div><div class="db-al"><h3>Minha ação de hoje</h3>${top ? `<p class="db-a db-a-mid">${esc(top.acao)}</p>` : '<p class="vazio">Tudo na meta. Continue assim!</p>'}<button type="button" class="btn g" data-tab="meudesempenho">Ver meu desempenho</button></div></div>`; }
    else card('meudesempenho', 'Meu desempenho', 'Em breve', 'Os números do mês aparecem quando o robô Bold importar.'); }
  if(pode('rotina') && rotinaOk && tarefas.length){ const r = resumoDia(hoje()); card('rotina', 'Rotina de hoje', `${r.feitas} de ${r.total}`, r.total - r.feitas ? `${r.total - r.feitas} tarefa${r.total - r.feitas > 1 ? 's' : ''} para fazer` : 'tudo feito!', r.total - r.feitas ? 'mid' : 'up'); }
  if(pode('espera')){ const n = clientes.filter(c => c.aguardando).length; card('espera', 'Aguardando horário', String(n), n ? 'clientes esperando encaixe' : 'ninguém na espera', n ? 'mid' : ''); }
  if(pode('novos') && novosOk){ const sb2 = novos.filter(n => !n.barbeiro).length; card('novos', 'Clientes novos no mês', String(novosDoMes(m).length), sb2 ? `${sb2} sem barbeiro marcado` : 'todos com barbeiro', sb2 ? 'mid' : ''); }
  if(pode('vmclub') && assinOk){ const inad = assin.filter(a => /atras/i.test(a.status)).length, ent = hist.filter(x => x.dia.slice(0, 7) === m).reduce((t, x) => t + x.entraram, 0); card('vmclub', 'VM Club', `${assin.length} assinantes`, `${ent} novos no mês · ${inad} atrasado${inad === 1 ? '' : 's'}`, inad ? 'mid' : ''); }
  if(pode('indicacoes') && indOk){ const v = indic.filter(i => i.status === 'Veio').length; if(v) card('indicacoes', 'Indicações', String(v), 'vieram e ainda não fecharam plano', 'mid'); }
  if(pode('comprar') && compOk){ const a = comprasAbertas(), u = a.filter(c => /urgente/i.test(c.urgencia || '')).length; card('comprar', 'Comprar e consertar', `${a.length} em aberto`, u ? `${u} urgente${u > 1 ? 's' : ''}` : 'nada urgente', u ? 'down' : ''); }
  if(pode('clientes')){ const s = clientes.filter(sumido).length; card('clientes', 'Clientes sumidos', String(s), `mais de ${SUMIDO_DIAS} dias sem vir`, '', 'data-dfc="sumidos"'); }
  return cards.length || meu ? `<div class="db-cards">${cards.join('')}</div>${meu}` : '';
}
function dashDono(){
  const h = hoje(), m = anoMes(), cards = [];
  // contas
  if(!soDono()){} else if(contasCarr && contasOk){ const al = contasAlerta(), atr = al.filter(c => c.vencimento < h), prx = al.filter(c => c.vencimento >= h), sm = l => brl(l.reduce((t, c) => t + Number(c.valor), 0), 0);
    cards.push(`<button type="button" class="db-c${atr.length ? ' db-down' : prx.length ? ' db-mid' : ''}" data-tab="contas"><small>Contas</small><b>${atr.length ? `${atr.length} atrasada${atr.length > 1 ? 's' : ''} · ${sm(atr)}` : prx.length ? `${prx.length} vence${prx.length > 1 ? 'm' : ''} em até 3 dias` : 'Nada vencendo'}</b><span>${prx.length ? `Próximas: ${sm(prx)} · ${prx.slice(0, 3).map(c => esc(c.descricao) + ' ' + esc(fmtData(c.vencimento).slice(0, 5))).join(', ')}` : 'Toque para ver o calendário'}</span></button>`); }
  else if(soDono() && contasCarr && !contasOk) cards.push(`<button type="button" class="db-c" data-tab="contas"><small>Contas</small><b>Ativar contas a pagar</b><span>Rode o schema-contas-pagar.sql no Supabase.</span></button>`);
  // folha
  if(perfCarr && perf.length){ const ant = addMes(m, -1), l = nomesPag(ant).map(n => pagDe(n, ant)).filter(Boolean), d10 = l.reduce((t, x) => t + x.d10, 0), d25 = l.reduce((t, x) => t + x.d25, 0);
    if(l.length) cards.push(`<button type="button" class="db-c" data-pffolha="1"><small>Folha de ${esc(nomeMes(ant))}</small><b>${brl(d10 + d25, 0)}</b><span>Dia 10: ${brl(d10, 0)} · dia 25: ${brl(d25, 0)}</span></button>`); }
  // VM Club
  if(assinOk){ const ativos = assin.length, inad = assin.filter(a => /atras/i.test(a.status)).length, hm = hist.filter(x => x.dia.slice(0, 7) === m), ent = hm.reduce((t, x) => t + x.entraram, 0), sai = hm.reduce((t, x) => t + x.sairam, 0);
    cards.push(`<button type="button" class="db-c${inad ? ' db-mid' : ''}" data-tab="vmclub" data-dfclub="atrasados"><small>VM Club</small><b>${ativos} assinantes</b><span>${ent} novos · ${sai} cancelados no mês · ${inad} inadimplente${inad === 1 ? '' : 's'}</span></button>`); }
  const sum = clientes.filter(sumido).length; cards.push(`<button type="button" class="db-c" data-tab="clientes" data-dfc="sumidos"><small>Clientes sumidos</small><b>${sum}</b><span>mais de ${SUMIDO_DIAS} dias sem vir · ver a lista</span></button>`);
  // nota da equipe + alertas
  let equipe = '';
  if(perfCarr && perf.length){ const Is = barbsPerf().map(n => ({ n, ...infoBarb(n, m) })).filter(I => I.r);
    if(Is.length){ const nota = Math.round(Is.reduce((t, I) => t + I.nota, 0) / Is.length * 10) / 10, al = [];
      for(const I of Is){ const alvo = metaFatDe(I), r = I.r; if(alvo && I.proj < alvo * 0.9 && I.dp >= 5) al.push(['mid', `${I.n}: ritmo de ${brl(I.proj, 0)}, abaixo da meta de ${brl(alvo, 0)}`]);
        if(retFech(r) !== null && retFech(r) < 60) al.push(['down', `${I.n}: retorno de ${fmtNum(retFech(r), 1)}%`]); }
      equipe = `<div class="chart db-eq"><div>${relogio(nota, 'Nota da equipe', 'g')}</div><div class="db-al"><h3>Alertas dos barbeiros</h3>${al.length ? al.slice(0, 6).map(([c, t]) => `<p class="db-a db-a-${c}">${esc(t)}</p>`).join('') : '<p class="vazio">Ninguém fora da meta agora.</p>'}<button type="button" class="lnk" data-tab="performance">abrir Bold Performance</button></div></div>`; } }
  const at = [['importar', 'Atualizar planilhas', ''], ['', 'Folha de pagamento', 'data-pffolha="1"'], ['comissoes', 'Comissões', ''], ['performance', 'Bold Performance', ''], ['servicos', 'Serviços e preços', ''], ...(soDono() ? [['contas', 'Contas a pagar', '']] : [])];
  return `<div class="db-cards">${cards.join('')}</div>${equipe}<div class="db-at">${at.map(([k, n, x]) => `<button type="button" class="btn g" ${k ? `data-tab="${k}"` : ''} ${x}>${n}</button>`).join('')}</div>`;
}
// ---- Celular do barbeiro: só os dados dele ----
const meuBarb = () => (barbs.find(b => b.perfil_id === eu?.id) || {}).nome || '';
const comPartes = I => { const C = I.C || partesCom(I.r, I.pct, I.n), e = k => C.est.includes(k) ? '*' : '';
  return `<div class="pf-cp">${[['Serviços avulsos' + e('avulso'), C.av], ['Assinaturas (pote)' + e('assinaturas'), C.pote], ['Produtos' + e('produtos'), C.prod]].map(([t, v]) => `<p><span>${t}</span><b>${brl(v, 0)}</b></p>`).join('')}</div>`; };
// faturamento geral da barbearia = Relatório Faturamento do Cash Barber (Financeiro): tudo, inclusive bar, assinaturas e o dono
function fatGeralHTML(P, totBarb){
  if(!admin() || !pode('financeiro')) return '';
  if(!finCarr){ finCarr = true; carregarFin().then(render); }
  const soma = (a, b) => fin.filter(f => f.dia >= a && f.dia <= b).reduce((t, f) => t + f.valor, 0);
  if(!fin.length) return `<div class="chart pf-fg"><p class="pf-sub">Faturamento geral: importe o Relatório Faturamento do Cash Barber em Financeiro para aparecer aqui.</p></div>`;
  const ult = fin.reduce((m, f) => f.dia > m ? f.dia : m, ''), parcial = P.mensal && P.mes === anoMes();
  const antFim = parcial ? addMes(P.mes, -1) + '-' + String(Math.min(+hoje().slice(8, 10), +ultDia(addMes(P.mes, -1)).slice(8, 10))).padStart(2, '0') : P.antFim;
  const v = soma(P.ini, P.fim), va = soma(P.antIni, antFim), vr = va ? Math.round((v / va - 1) * 100) : null;
  return `<div class="chart pf-fg"><small>Faturamento da barbearia · ${esc(P.mensal ? nomeMes(P.mes, 1) : P.txt)}</small><p class="pf-big"><b>${brl(v, 0)}</b>${vr === null ? '' : ` <span class="pf-t-${vr >= 0 ? 'up' : 'down'}">${vr >= 0 ? '↑' : '↓'} ${Math.abs(vr)}%</span>`}</p>
    <p class="pf-sub">${va ? `${parcial ? 'Mesmos dias de ' + esc(nomeMes(addMes(P.mes, -1))) : P.mensal ? esc(nomeMes(addMes(P.mes, -1), 1)) : 'Período anterior'}: ${brl(va, 0)} · ` : ''}Tudo: serviços, assinaturas, produtos, bar e o dono. Barbeiros (com você): ${brl(totBarb, 0)}.</p>
    <p class="pf-conf">Igual ao Cash Barber · Relatório Faturamento${ult ? ` (dados até ${fmtData(ult).slice(0, 5)})` : ''}</p></div>`;
}
/* ---- Dinheiro na mesa: quanto cada barbeiro deixa de ganhar por indicador e o que fazer (mês) ---- */
const valorIndX = (r, k) => { if(!r) return null; if(k === 'pordia'){ const d = Number(r.dias_trabalhados) || (r.mes ? diasPassados(r.mes) : 0); return d && Number(r.atendimentos) ? Number(r.atendimentos) / d : null; } if(k === 'dias') return r.dias_trabalhados ? Number(r.dias_trabalhados) : null; return valorInd(r, k); };
function mesaDe(nome, mes){
  const I = infoBarb(nome, mes), r = I.r; if(!r || !Number(r.atendimentos)) return null;
  const agora = mes === anoMes(), fator = agora ? DIAS_TRAB_MES / Math.max(1, diasPassados(mes)) : 1, at = Number(r.atendimentos), sem = DIAS_TRAB_MES / fator / 6; // tudo no período real (até hoje no mês atual)
  const ticket = (Number(r.fat_avulso || 0) + Number(r.pote || 0)) / Number(r.atendimentos), precoP = r.produtos_qtd ? Number(r.fat_produtos || 0) / r.produtos_qtd : PRODUTO_DICA[1];
  const eq = barbsPerf().map(n => rowMes(n, mes)).filter(x => x && Number(x.atendimentos) > 30);
  // média da equipe SEM ele, igual a numerosBarb(); com ele dentro, o roteiro dizia "76% acima" ao lado de "37,1 · equipe 17,0" (26/12)
  const media = k => { const v = eq.filter(x => x.barbeiro !== nome).map(x => valorIndX(x, k)).filter(v => v !== null && v !== undefined && !isNaN(v)); return v.length ? v.reduce((t, x) => t + x, 0) / v.length : null; };
  const hist = perf.filter(x => x.barbeiro === nome && x.mes !== mes && Number(x.atendimentos) > 50);
  const melhor = (k, inv) => { const v = hist.map(x => valorIndX(x, k)).filter(v => v !== null && v !== undefined && !isNaN(v)); return v.length ? (inv ? Math.min(...v) : Math.max(...v)) : null; };
  const p75 = (k, inv) => { const v = eq.map(x => valorIndX(x, k)).filter(v => v !== null && v !== undefined && !isNaN(v)).sort((a, b) => a - b); if(v.length < 2) return null; const q = inv ? 0.25 : 0.75, pos = (v.length - 1) * q, lo = Math.floor(pos); return v[lo] + (v[Math.min(v.length - 1, lo + 1)] - v[lo]) * (pos - lo); };
  const L = [];
  // alvo alcançável e que só depende dele: o melhor entre o melhor mês dele e os 25% melhores da equipe
  const add = (k, nome2, meta, inv, fn) => { const v = valorIndX(r, k); if(v === null || v === undefined || isNaN(v)) return; const e = media(k), b = melhor(k, inv), t = p75(k, inv);
    const cands = [b, t].filter(x => x !== null && x !== undefined); const cheio = cands.length ? (inv ? Math.min(...cands) : Math.max(...cands)) : meta;
    // alvo do mês = metade do caminho até o alvo final (pedido dele 05/12: somar tudo no alvo cheio ficava exagerado)
    const ref = (inv ? cheio < v : cheio > v) ? v + (cheio - v) / 2 : cheio, gap = inv ? v - ref : ref - v;
    const o = { k, nome: nome2, v, meta, eq: e, best: b, top: t, ref, cheio, inv, gap: Math.max(0, gap) }; Object.assign(o, fn(o)); L.push(o); };
  add('extras', 'Serviços extras', 30, false, o => { const un = o.gap / 100 * at; return { qtd: un, rs: un * PRECO_EXTRA, un: '/100', acao: `+${Math.max(1, Math.round(un / sem))} extras por semana. Com o cliente na cadeira, ofereça ${sugExtras()}: "Quer que eu já faça uma hidratação? Deixa o cabelo e a barba bem melhores." Ofereça em todo corte.` }; });
  add('prod', 'Produtos', 5, false, o => { const un = o.gap / 100 * at; return { qtd: un, rs: un * precoP, un: '/100', dec: 1, acao: `+${Math.max(1, Math.round(un / sem))} produto${Math.round(un / sem) > 1 ? 's' : ''} por semana. Finalize o corte com a pomada, coloque o pote na mão do cliente e mostre como usar em casa (média ${brl(precoP, 0)}).` }; });
  add('retorno', 'Taxa de retorno', 70, false, o => { const cl = o.gap / 100 * at; return { qtd: cl, rs: cl * ticket, un: '%', acao: `+${Math.max(1, Math.round(cl))} clientes voltando por mês: atendimento caprichado, mensagem no WhatsApp no 20º dia sem vir e chamar os ausentes de 35 dias.` }; });
  add('pordia', 'Atendimentos por dia (encaixes)', 12, false, o => { const un = o.gap * (Number(r.dias_trabalhados) || diasPassados(mes)); return { rs: un * ticket, un: '', dec: 1, acao: `+${fmtNum(Math.max(0.5, Math.round(o.gap * 2) / 2), 1)} atendimento por dia: aceite encaixes, comece na hora e mantenha o tempo do corte (${Math.round(un)} a mais no mês).` }; });
  { const o = L.find(x => x.k === 'pordia'); if(o){ if(o.best === null || o.best === undefined) L.splice(L.indexOf(o), 1); else { const d = Number(r.dias_trabalhados) || diasPassados(mes); o.top = null; o.cheio = o.best; o.ref = o.best > o.v ? o.v + (o.best - o.v) / 2 : o.best; o.gap = Math.max(0, o.ref - o.v); o.qtd = o.gap * d; o.rs = o.gap * d * ticket; o.acao = `+${fmtNum(Math.max(0.5, Math.round(o.gap * 2) / 2), 1)} atendimento por dia, como no melhor mês: aceite encaixes, comece na hora e mantenha o tempo do corte.`; } } }
  if(!agora) add('dias', 'Dias trabalhados (faltas e folgas extras)', DIAS_TRAB_MES, false, o => ({ rs: o.gap * (I.fat / Math.max(1, o.v)), un: ' dias', acao: `+${Math.round(o.gap)} dia${Math.round(o.gap) > 1 ? 's' : ''} de agenda no mês: evite folgas fora da escala e faltas.` }));
  const semRS = [], alvoU = k => { const c = [melhor(k), p75(k)].filter(x => x !== null && x !== undefined); return c.length ? Math.max(...c) : null; };
  const club = CLUB_BARB ? valorIndX(r, 'club') : null, cR = alvoU('club'); if(club !== null && club !== undefined && cR !== null && cR > club) semRS.push(['Vendas do VM Club', `${fmtNum(club)} no mês, alvo ${fmtNum(Math.round(cR))}. Ofereça o plano a todo avulso que veio 2 vezes no mês.`]);
  const av = valorInd(r, 'aval'); if(av !== null && av < 4.9) semRS.push(['Avaliações', `nota média ${fmtNum(av, 1)}, alvo 4,9. Capriche no acabamento e peça a avaliação ao cliente satisfeito.`]);
  // ênfase em vendas (pedido 07/12): extras e produtos SEMPRE aparecem e vêm primeiro; se ele já está no alvo, mostra quanto rende vender 20% a mais (não entra no "deixa de ganhar")
  for(const [k, preco, nm] of [['extras', PRECO_EXTRA, 'extras'], ['prod', precoP, 'produtos']]){ const o = L.find(x => x.k === k); if(!o) continue;
    const un = Math.max(o.v / 100 * at * 0.2, at * 0.02), s2 = Math.max(1, Math.round(un / sem)); if(o.rs >= un * preco) continue;
    Object.assign(o, { stretch: true, qtd: un, rs: un * preco, ref: o.v * 1.2, acao: `${o.gap > 0 ? 'Quase no alvo' : 'Já está no alvo'}: vendendo ${s2} ${s2 > 1 ? nm : nm.replace(/s$/, '')} a mais por semana, rende ainda mais. ` + o.acao.replace(/^\+\d+ [^.]+\. /, '') }); }
  // produto tem faixa própria: vender mais pode subir a faixa e melhorar a comissão de tudo o que ele já vendeu no mês
  const fatP = Number(r.fat_produtos || 0), comDe = (x, pct) => x.k === 'prod' ? comProd(fatP + x.rs) - comProd(fatP) : x.rs * pct / 100; for(const x of L) x.com = comDe(x, I.pct);
  const venda = x => x.k === 'extras' || x.k === 'prod', lev = [...L.filter(x => venda(x) && x.rs > 1).sort((a, b) => b.rs - a.rs), ...L.filter(x => !venda(x) && x.rs > 1).sort((a, b) => b.rs - a.rs)], tot = lev.filter(x => !x.stretch).reduce((t, x) => t + x.rs, 0);
  const proj = agora ? I.proj : I.fat, falta = I.prox ? Math.max(0, I.prox.min - proj) : 0; // falta no mês inteiro (ritmo)
  let acum = 0, chega = 0; for(const x of lev.filter(x => !x.stretch)){ if(acum >= falta) break; acum += x.rs * fator; chega++; }
  const fatFez = I.fat, fatPot = fatFez + tot, okLider = (r.retorno_pct || 0) > 75 && (r.aval_media || 0) >= 4.9;
  let nivPot = NIVEIS[0]; for(const x of NIVEIS){ if(fatPot * fator >= x.min && (x.k !== 'lider' || okLider)) nivPot = x; }
  if(NIVEIS.indexOf(nivPot) < NIVEIS.indexOf(I.nivel)) nivPot = I.nivel;
  const pctPot = Math.max(nivPot.pct, I.pct), comHoje = I.comissao, comMais = lev.filter(x => !x.stretch).reduce((t, x) => t + comDe(x, pctPot), 0), comPot = I.comissao + comMais + (fatFez - fatP) * (pctPot - I.pct) / 100;
  const diasT = Math.max(1, Number(r.dias_trabalhados) || diasPassados(mes));
  return { I, nome, mes, agora, L, lev, tot, diasT, com: lev.filter(x => !x.stretch).reduce((t, x) => t + x.com, 0), falta, chega: falta && acum >= falta ? chega : 0, ticket, semRS, fator, pot: { fatHoje: fatFez, fatPot, nivPot, pctPot, comHoje, comPot, comMais, ganho: comPot - comHoje, liderTrav: !okLider && fatPot * fator >= NIVEIS[NIVEIS.length - 1].min } };
}
// "no dia a dia": o alvo do mês traduzido em ações por dia e comissão por dia
function diaADia(Z){
  const d = Z.diasT, q = k => (Z.lev.find(x => x.k === k && !x.stretch) || {}).qtd || 0, it = [];
  const ex = q('extras') / d, pr = q('prod') / d, at = q('pordia') / d, rt = q('retorno'), fa = q('faltas');
  const fx = v => v >= 0.95 ? fmtNum(Math.round(v)) : fmtNum(Math.max(0.5, Math.round(v * 2) / 2), 1);
  if(ex >= 0.2) it.push(`${fx(ex)} extra${ex >= 1.5 ? 's' : ''} a mais por dia`); else if(q('extras') >= 1) it.push(`${fmtNum(Math.ceil(q('extras') / (d / 6)))} extra${q('extras') / (d / 6) > 1 ? 's' : ''} a mais por semana`);
  if(pr >= 0.2) it.push(`${fx(pr)} produto${pr >= 1.5 ? 's' : ''} a mais por dia`); else if(q('prod') >= 1) it.push(`${fmtNum(Math.ceil(q('prod') / (d / 6)))} produto${q('prod') / (d / 6) > 1 ? 's' : ''} a mais por semana`);
  if(at >= 0.2) it.push(`${fx(at)} atendimento a mais por dia`);
  if(rt >= 1) it.push(`${fmtNum(Math.round(rt))} cliente${Math.round(rt) > 1 ? 's' : ''} a mais voltando no mês`);
  if(fa >= 1) it.push(`${fmtNum(Math.round(fa))} falta${Math.round(fa) > 1 ? 's' : ''} a menos no mês`);
  return { it, comDia: Z.pot.comMais / d, fatDia: Z.tot / d };
}
function diaHTML(Z, eu){ const D = diaADia(Z); if(!D.it.length) return '';
  return `<div class="cs-dia"><h3>No dia a dia</h3><p>${D.it.map(esc).join(' · ')}</p><p class="pf-big"><b>+ ${brl(D.comDia, 0)}</b> de comissão por dia ${eu ? 'pra você' : 'pra ele'}${eu ? '' : ` <small>(+ ${brl(D.fatDia, 0)} de faturamento por dia)</small>`}</p></div>`; }
function potHTML(Z, eu){
  const p = Z.pot, mx = Math.max(p.fatPot, 1), mc = Math.max(p.comPot, 1), per = Z.agora ? `em ${nomeMes(Z.mes)} até hoje` : `em ${nomeMes(Z.mes, 1)}`, bar = (t, v, m, c) => `<p><span>${t}</span><i><i class="${c}" style="width:${(v / m * 100).toFixed(1)}%"></i></i><b>${brl(v, 0)}</b></p>`;
  return `<div class="cs-pot"><h3>${eu ? 'Sua comissão x quanto poderia ganhar' : 'Quanto fez x quanto poderia ter feito'}</h3><p class="pf-sub">${esc(per)}, se ${eu ? 'você tivesse' : 'ele tivesse'} chegado no alvo do mês de cada ponto abaixo (metade do caminho até o alvo final):</p>
    <div class="cs-pot-n">${chipNivel(Z.I.nivel, Z.I.pct)}<span>→</span>${chipNivel(p.nivPot, p.pctPot)}</div>
    <div class="cs-cmpb cs-potb">${eu ? '' : `<small>Faturamento</small>${bar('Fez', p.fatHoje, mx, 'g')}${bar('Poderia', p.fatPot, mx, 'up')}`}<small>Comissão</small>${bar('Recebe', p.comHoje, mc, 'g')}${bar('Poderia', p.comPot, mc, 'up')}</div>
    <p class="pf-big cs-ganho"><b>+ ${brl(p.ganho, 0)}</b> a mais no bolso ${eu ? 'seu' : 'dele'} ${esc(per)}</p>
    ${p.liderTrav ? '<p class="pf-sub">Para o Líder ainda precisa de taxa de retorno acima de 75% e nota 4,9 nas avaliações.</p>' : ''}<p class="count">${Z.I.comReal ? 'Comissão de hoje do Cash Barber' : 'Comissão estimada pela %'}; a diferença usa a % do nível que ${eu ? 'você alcançaria' : 'ele alcançaria'}.</p></div>`;
}
// pontos fortes e fracos de cada barbeiro (pedido 07/12), só pelos números: forte = mais acima da equipe; fraco = o que mais tira comissão; empate favorece vendas
function fortesFracos(nome, mes){
  const Z = mesaDe(nome, mes); if(!Z) return null; const venda = x => x.k === 'extras' || x.k === 'prod';
  const rel = x => x.eq === null || x.eq === undefined || !x.eq ? null : (x.inv ? (x.eq - x.v) / x.eq : (x.v - x.eq) / x.eq);
  const ok = Z.L.filter(x => rel(x) !== null && x.k !== 'dias'), bonus = x => venda(x) ? 0.05 : 0;
  // ponto forte nunca pode ser algo que o relógio mostra abaixo da meta dele (pedido 07/12: "produtos ruim no relógio e ponto forte produtos")
  const Tg = tresNums(Z.I), rg = { extras: Tg.ex, prod: Tg.pr }, ruimRel = x => { if(x.k === 'retorno') return x.v < RET_META; const g = rg[x.k]; if(!g) return false; const v = notaPct(g.nq ?? g.pct); return v !== null && !isNaN(v) && v < 7.5; };
  const forte = ok.filter(x => rel(x) > 0 && !ruimRel(x)).sort((a, b) => (rel(b) + bonus(b)) - (rel(a) + bonus(a)))[0] || null;
  // fraco: primeiro o que está ABAIXO da equipe; entre esses, o que mais tira comissão (empate de 10% favorece vendas)
  const abaixo = ok.filter(x => rel(x) < 0 && x !== forte), perde = abaixo.length ? abaixo : Z.L.filter(x => !x.stretch && x.rs > 1 && x !== forte), mx = Math.max(0, ...perde.map(x => x.com || 0));
  let fraco = perde.filter(x => (x.com || 0) >= mx * 0.9).sort((a, b) => (venda(b) - venda(a)) || (b.com - a.com))[0] || ok.filter(x => x !== forte).sort((a, b) => rel(a) - rel(b))[0] || null;
  const rtv = retFech(Z.I.r);
  if(rtv !== null && rtv < RET_META) fraco = { k: 'retorno', nome: 'Taxa de retorno' + retMesTxt(Z.I.r), v: rtv, un: '%', meta: RET_META, com: (Z.L.find(x => x.k === 'retorno') || {}).com || 0, acao: `Cliente tem que querer voltar com você: capriche na consulta (perguntar como ele gosta), no acabamento e no "te espero daqui a 20 dias". Mande mensagem no 20º dia sem vir. Meta: ${RET_META}% dos clientes voltando.` };
  return { Z, forte, fraco, rel, lista: ok.slice().sort((a, b) => rel(b) - rel(a)) };
}
// 1ª vez com ele: dos clientes que cortaram pela 1ª vez com o barbeiro, quantos voltaram em até 45 dias (termômetro do atendimento, pedido 07/12)
// usa o histórico de agendamentos; só conta como "1ª vez" quem não aparece nos 60 primeiros dias do histórico (para não confundir com cliente antigo)
function primeiraVez(nome, fim){
  const A = agsFin(); if(!A.length) return null; const ini0 = addDias(A[0].dia, 60), ate = addDias(fim < hoje() ? fim : hoje(), -45), de = addDias(ate, -120), porCli = {};
  for(const a of A) (porCli[a.cli] = porCli[a.cli] || []).push(a);
  let n = 0, volta = 0, mesmo = 0;
  for(const vs of Object.values(porCli)){ const p = vs[0]; if(p.prof !== nome || p.dia < ini0 || p.dia < de || p.dia > ate) continue; n++;
    const prox = vs.find(o => o.dia > p.dia && o.dia <= addDias(p.dia, 45)); if(prox){ volta++; if(prox.prof === nome) mesmo++; } }
  return n >= 3 ? { n, volta, mesmo, pct: volta / n * 100, pctMesmo: mesmo / n * 100 } : null;
}
// meta da "1ª vez com ele e voltou" (pedido 07/12): no mínimo 70%; abaixo é RUIM e vira ponto fraco
// faixas da taxa de retorno (pedido 07/12): <60 RUIM, 60-69 REGULAR, 70-79 BOM (meta mínima), 80+ ÓTIMO (excelência)
const faixaRet = v => v >= 80 ? ['ÓTIMO', 'up'] : v >= 70 ? ['BOM', 'up'] : v >= 60 ? ['REGULAR', 'mid'] : ['RUIM', 'down'];
const PV_META = 70, RET_META = 70; // taxa de retorno = Pump/Cash Barber (pedido 07/12); 1ª vez = secundário, sem meta
const pvDe = (nome, mes) => { const N = numerosBarb(nome, mes); return N && N.eu.pv !== null && N.eu.pv !== undefined ? { v: N.eu.pv, PV: N.eu.PV, e: (N.L.find(x => x.k === 'pv') || {}).e ?? null } : null; };
// números que ele resolve, comparados com a equipe
function numerosBarb(nome, mes){
  const fim = mes === anoMes() ? hoje() : ultDia(mes), dp = Math.max(1, diasPassados(mes));
  const um = n => { const r = rowMes(n, mes); if(!r || !Number(r.atendimentos)) return null; const at = Number(r.atendimentos), d = Number(r.dias_trabalhados) || dp, rt = retorno40(n, fim);
    // 1ª vez que voltou: do robô (relatório Novos clientes x agenda: novos_voltaram ÷ novos); sem a coluna, cai na conta pelo histórico
    const rN = [r, rowMes(n, addMes(mes, -1))].find(x => x && Number(x.novos) > 0 && x.novos_voltaram !== null && x.novos_voltaram !== undefined), pv = rN ? { n: Number(rN.novos), volta: Number(rN.novos_voltaram), pct: Number(rN.novos_voltaram) / Number(rN.novos) * 100, pctMesmo: null, mes: rN.mes } : primeiraVez(n, fim);
    return { atDia: at / d, ex: r.extras != null ? r.extras / at * 100 : null, pr: r.produtos_qtd != null ? r.produtos_qtd / at * 100 : null, ret: retFech(r) ?? (rt ? rt.pct : null), mesmo: rt ? rt.pctMesmo : null, pv: pv ? pv.pct : null, pvMesmo: pv ? pv.pctMesmo : null, PV: pv, club: r.club_vendas ?? null }; };
  const eu = um(nome); if(!eu) return null; const eq = barbsPerf().filter(n => n !== nome).map(um).filter(Boolean);
  const med = k => { const v = eq.map(x => x[k]).filter(v => v !== null && v !== undefined && !isNaN(v)); return v.length ? v.reduce((t, x) => t + x, 0) / v.length : null; };
  const L = [['pv', 'Retorno de clientes novos', '%', 'Dos clientes que cortaram pela 1ª vez com ele, quantos voltaram.'], ['pvMesmo', 'Novos que voltaram com ele', '%', 'Voltaram e escolheram ele de novo.'], ['ret', 'Taxa de retorno', '%', 'Dos clientes que cortaram com ele, quantos voltaram (mesma conta do Cash Barber). Meta 70%.'], ['mesmo', 'Voltam com ele', '%', 'Dos clientes dele, quantos voltaram com ele mesmo (40 dias).'], ['atDia', 'Atendimentos por dia', '', 'Quanto ele atende.'], ['ex', 'Extras a cada 100 atendimentos', '', 'É bom em extras?'], ['pr', 'Produtos a cada 100 atendimentos', '', 'Vende produtos?'], ...(CLUB_BARB ? [['club', 'Vendas do VM Club', '', 'Planos vendidos no mês.']] : [])];
  return { eu, L: L.map(([k, t, u, d]) => ({ k, t, u, d, v: eu[k], e: med(k) })).filter(x => x.v !== null && x.v !== undefined && !isNaN(x.v)) };
}
function numerosHTML(nome, mes, eu){
  const N = numerosBarb(nome, mes); if(!N) return ''; const f = (v, u) => v === null || v === undefined ? '–' : fmtNum(v, u === '%' ? 0 : 1) + u;
  const temPV = N.L.some(x => x.k === 'pv');
  return `<h3 style="margin-top:14px">${eu ? 'Seus números' : 'Números dele'} x equipe</h3><div class="nb-g">${N.L.map(x => { const ok = x.k === 'ret' ? x.v >= RET_META : x.e === null ? null : x.v >= x.e; return `<div class="nb-c${x.k === 'ret' ? ' nb-dest' + (x.v < 60 ? ' nb-ruim' : x.v < 70 ? ' nb-reg' : '') : ''}"><small>${esc(x.t)}</small><b>${f(x.v, x.u)} ${seta(ok)}</b><span>${x.k === 'ret' ? `${faixaRet(x.v)[0]} · meta ${RET_META}%, excelente 80% · equipe ${f(x.e, x.u)}` : 'equipe ' + f(x.e, x.u)}</span>${x.k === 'pv' && N.eu.PV ? `<em>${N.eu.PV.volta} de ${N.eu.PV.n} clientes voltaram${N.eu.PV.mes ? ' (' + esc(nomeMes(N.eu.PV.mes)) + ')' : ''}</em>` : ''}<i>${esc(x.d)}</i></div>`; }).join('')}</div>
  ${temPV ? '' : '<p class="count">O retorno de clientes novos aparece quando o histórico de agendamentos tiver uns 4 meses: precisa saber quem é cliente novo e esperar 45 dias para ver se voltou.</p>'}`;
}
function fortesHTML(nome, mes, eu){
  const F = fortesFracos(nome, mes); if(!F || (!F.forte && !F.fraco)) return '<div class="chart"><p class="vazio">Ainda não há números suficientes para comparar com a equipe.</p></div>';
  const fv = x => x.un === '/100' ? `${fmtNum(x.v, x.dec || 0)} a cada 100 atendimentos` : x.un === '%' ? fmtNum(x.v, x.dec || 0) + '%' : fmtNum(x.v, x.dec || 1), fe = x => x.un === '/100' ? fmtNum(x.eq, 1) : x.un === '%' ? fmtNum(x.eq, 1) + '%' : fmtNum(x.eq, 1);
  const pc = x => Math.round(Math.abs(F.rel(x)) * 100), ele = eu ? 'você' : primeiro(nome), dEle = eu ? 'seu' : 'dele';
  const forte = F.forte ? `<div class="ff-c ff-up"><small>PONTO FORTE</small><b>${esc(F.forte.nome)}</b><p>${esc(fv(F.forte))}: <b>${pc(F.forte)}% ${F.forte.inv ? 'melhor' : 'acima'}</b> da média da equipe (${esc(fe(F.forte))}).${F.forte.best != null && (F.forte.inv ? F.forte.v <= F.forte.best : F.forte.v >= F.forte.best) ? ` É ${eu ? 'o seu' : 'o'} melhor mês ${eu ? 'nisso' : 'dele nisso'}.` : ''}</p><p class="pf-sub">${eu ? 'Continue assim e ensine o seu jeito para a equipe.' : 'Elogie na reunião e peça para ele mostrar como faz para a equipe.'}</p></div>` : `<div class="ff-c"><small>PONTO FORTE</small><p>Ainda não está acima da equipe em nenhum ponto este mês.</p></div>`;
  const fr = F.fraco, fraco = fr ? `<div class="ff-c ff-down"><small>PONTO FRACO</small><b>${esc(fr.nome)}</b><p>${esc(fv(fr))}${fr.k === 'retorno' ? ` · ${faixaRet(fr.v)[0]} (meta ${fr.meta}%, excelente 80%)` : fr.eq != null ? ` (equipe ${esc(fe(fr))})` : ''}.${fr.com > 1 ? ` ${fr.stretch ? 'Vendendo mais aqui' : 'Chegando no alvo'}, ${eu ? 'você ganha' : 'ele ganha'} <b class="t-up">+${brl(fr.com, 0)}</b> de comissão ${F.Z.agora ? 'até hoje' : 'no mês'}.` : ''}</p></div>` : '';
  const acao = fr ? `<div class="ff-ac"><small>O QUE FAZER ESTA SEMANA</small><p>${esc(fr.acao)}</p></div>` : '';
  const tab = `<table class="ff-t"><tr><th>Ponto</th><th>${eu ? 'Você' : esc(primeiro(nome))}</th><th>Equipe</th><th></th></tr>${F.lista.map(x => `<tr${x === F.forte ? ' class="ff-f"' : x === F.fraco ? ' class="ff-w"' : ''}><td>${venda2(x) ? '★ ' : ''}${esc(x.nome)}</td><td>${esc(x.un === '/100' ? fmtNum(x.v, x.dec || 0) : fv(x))}</td><td>${esc(fe(x))}</td><td>${seta(F.rel(x) >= 0)}</td></tr>`).join('')}</table><p class="count">Extras e produtos contam a cada 100 atendimentos. ★ = vendas.</p>`;
  return `<div class="chart ff"><h3>Pontos fortes e fracos ${eu ? '' : 'de ' + esc(primeiro(nome)) + ' '}· ${esc(nomeMes(mes, 1))}</h3><div class="ff-g">${forte}${fraco}</div>${acao}${numerosHTML(nome, mes, eu)}</div>`;
}
const venda2 = x => x.k === 'extras' || x.k === 'prod';
function mesaHTML(nome, mes, eu){
  const Z = mesaDe(nome, mes); if(!Z) return '';
  const { I } = Z, quem = eu ? 'você deixa' : `${esc(primeiro(nome))} deixa`, fv = (x, v) => v === null || v === undefined ? '–' : fmtNum(v, x.dec || 0) + (x.un === '%' ? '%' : '');
  if(!Z.lev.length) return `<div class="chart cs-mesa"><h3>Dinheiro na mesa</h3><p class="pf-big"><b>R$ 0</b></p><p class="pf-sub">Todos os indicadores estão na meta e acima da média da equipe. ${eu ? 'Continue assim!' : ''}</p></div>`;
  const vv = v => eu ? v * I.pct / 100 : v; // barbeiro vê tudo em comissão
  const mxOf = x => Math.max(x.v || 0, x.ref || 0, x.cheio || 0, x.eq || 0, x.best || 0, x.top || 0) * 1.1 || 1;
  const comp = x => `<div class="cs-cmpb">${[[eu ? 'Você' : primeiro(nome), x.v, x.inv ? (x.v <= x.ref ? 'up' : 'down') : (x.v >= x.ref ? 'up' : 'down')], ['Equipe', x.eq, 'g'], [eu ? 'Seu melhor mês' : 'Melhor mês dele', x.best, 'g'], ['25% melhores da equipe', x.top, 'g'], ['Alvo final', x.cheio, 'g'], ['Alvo do mês', x.ref, 'm']].filter(y => y[1] !== null && y[1] !== undefined).map(([t, v, c]) => `<p><span>${esc(t)}</span><i><i class="${c}" style="width:${Math.min(100, v / mxOf(x) * 100).toFixed(1)}%"></i></i><b>${fv(x, v)}</b></p>`).join('')}</div>`;
  return `<div class="chart cs-mesa"><h3>Dinheiro na mesa · ${esc(nomeMes(mes, 1))}</h3>
    <p class="pf-big"><b>${brl(vv(Z.tot), 0)}</b> ${eu ? 'de comissão que você deixa de ganhar' : `que ${quem} de faturar`} ${Z.agora ? `em ${esc(nomeMes(mes))} até hoje` : `em ${esc(nomeMes(mes, 1))}`}</p>
    <p class="pf-sub">${eu ? '' : `Na comissão dele (${I.pct}%): <b>${brl(Z.com, 0)} a mais</b>.`}${Z.falta && !eu ? ` Falta ${brl(Z.falta, 0)} para o ${esc(I.prox.nome)}${Z.chega ? `: ${Z.chega === 1 ? 'só a 1ª alavanca já resolve' : `as ${Z.chega} primeiras alavancas resolvem`}` : ''}.` : ''} Só conta o que depende ${eu ? 'de você' : 'dele'}. O alvo do mês é <b>metade do caminho</b> até o alvo final (o melhor entre ${eu ? 'o seu melhor mês' : 'o melhor mês dele'} e os 25% melhores da equipe): dá para chegar em um mês.</p>
    ${diaHTML(Z, eu)}${potHTML(Z, eu)}
    <h3 style="margin-top:6px">Onde está o dinheiro</h3><p class="pf-sub">Comece pelas <b>vendas</b>: extras e produtos são o dinheiro mais fácil, porque o cliente já está na cadeira.</p>${hbarras(Z.lev.map(x => ({ rotulo: (x.k === 'extras' || x.k === 'prod' ? '★ ' : '') + x.nome, v: Math.round(eu ? x.com : x.rs), t: eu ? '+' + brl(x.com, 0) : brl(x.rs, 0), c: x.stretch ? 'up' : 'down' })))}
    <div class="cs-lev">${Z.lev.map((x, i) => { const vd = x.k === 'extras' || x.k === 'prod'; return `<div class="cs-lv${vd ? ' cs-venda' : ''}"><div class="cs-lv-t"><b>${i + 1}. ${vd ? '<span class="cs-tag">VENDA</span> ' : ''}${esc(x.nome)}</b><span class="${x.stretch ? 't-up' : 't-down'}">+${brl(x.com, 0)} ${eu ? 'pra você' : 'pra ele'}${eu ? '' : ` <small>(${brl(x.rs, 0)} de faturamento)</small>`}</span></div>${comp(x)}<p class="cs-acao">${esc(x.acao)}</p></div>`; }).join('')}</div>
    ${Z.semRS.length ? `<div class="cs-lv"><div class="cs-lv-t"><b>Também depende ${eu ? 'de você' : 'dele'}</b></div>${Z.semRS.map(([t, d]) => `<p class="pf-sub"><b>${esc(t)}:</b> ${esc(d)}</p>`).join('')}</div>` : ''}
    <p class="count">${eu ? `Estimativa da sua comissão (${I.pct}%) com os números do Cash Barber.` : `Estimativa com os números do Cash Barber: ticket médio ${brl(Z.ticket, 0)} por atendimento, extras a ${brl(PRECO_EXTRA, 0)} e produtos pelo preço médio que ele vende.`}</p></div>`;
}
// setinha verde (acima do ritmo/meta) ou vermelha (abaixo)
const seta = ok => ok === null || ok === undefined ? '' : `<span class="seta ${ok ? 'su' : 'sd'}" aria-label="${ok ? 'acima' : 'abaixo'}">${ok ? '▲' : '▼'}</span>`;
// meta do barbeiro em COMISSÃO: a comissão que ele ganha no próximo nível; ritmo = proporcional aos dias de trabalho
function metaCom(I, mes){
  const mb = I.metaB || metaBarb(I.b.nome, mes), alvoN = mb ? { nome: 'combinada com você', pct: I.pct, min: Number(mb.fat) } : (I.prox || I.nivel), pct = mb ? I.pct : Math.max(alvoN.pct, Number(I.b.comissao_min || 0)), meta = mb ? (Number(mb.com) || Number(mb.fat) * I.pct / 100) : (alvoN.min || NIVEIS[1].min) * pct / 100;
  const agora = mes === anoMes(), esp = agora ? meta * Math.max(1, I.dp) / DIAS_TRAB_MES : meta, ok = I.comissao >= esp;
  const falta = Math.max(0, meta - I.comissao), porDia = agora ? falta / Math.max(1, I.resta) : 0;
  return { meta, pct, alvoN, esp, ok, falta, porDia, agora, obs: mb ? mb.obs || '' : '', ex: mb && mb.ex != null ? Number(mb.ex) : null, pr: mb && mb.pr != null ? Number(mb.pr) : null };
}
// aba "Plano da minha comissão" (pedido 07/12): para ganhar a comissão da meta, o que ele precisa fazer por dia; sem mostrar faturamento ao barbeiro
let meuAba = 'mes';
document.addEventListener('click', e => { const t = e.target.closest('[data-meuaba]'); if(!t) return; meuAba = t.dataset.meuaba; render(); });
function planoMeuHTML(I, mes){
  const agora = mes === anoMes(), r = I.r || {}, PM = planoMeta(I, mes), MC = metaCom(I, mes), D = DIAS_TRAB_MES, dp = agora ? Math.max(1, I.dp) : D, resta = agora ? Math.max(1, I.resta) : 0, fr = dp / D;
  if(!PM) return `<div class="chart"><h3>Para ganhar ${brl(MC.meta, 0)} de comissão</h3><p class="vazio">Ainda não há um mês seu com atendimentos importados para montar o plano.</p></div>`;
  const n1 = v => fmtNum(v, 1), n0 = v => fmtNum(Math.round(v)), R = v => brl(v, 0);
  // um cartão por linha no celular, 2x2 no PC; comissão primeiro e em destaque (pedido 07/12)
  const linhas = [['com', 'Comissão pra você', MC.meta, I.comissao, R, R], ['at', 'Atendimentos', PM.at, r.atendimentos, n1, n0], ['ex', 'Serviços extras', PM.ex, r.extras, n1, n0], ['pr', 'Produtos vendidos', PM.pq, r.produtos_qtd, n1, n0]].filter(x => x[2] != null && x[2] > 0);
  const cel = ([k, t, m, feito, fm, fM]) => { const f = Number(feito || 0), esp = m * fr, ok = f >= esp - 1e-9, falta = Math.max(0, m - f), pc = Math.min(100, f / m * 100), pd = falta / Math.max(1, resta);
    return `<div class="pm2${k === 'com' ? ' pm2-com' : ''}"><div class="pm2-t"><span>${esc(t)}</span><b>${fm(m / D)}<small> por dia</small></b></div>
      ${agora ? `<div class="pm2-bar"><i class="${ok ? '' : 'down'}" style="width:${pc.toFixed(1)}%"></i><u style="left:${Math.min(100, fr * 100).toFixed(1)}%"></u></div>
      <p class="pm2-s">Até hoje <b>${fM(f)}</b> de ${fM(esp)} esperado · meta do mês ${fM(m)}</p>
      <p class="pm2-a ${!falta || ok ? 't-up' : 't-down'}">${!falta ? '▲ Meta batida!' : ok ? `▲ No ritmo: mantenha ${fm(pd)} por dia` : `▼ Precisa de ${fm(pd)} por dia nos ${resta} dias que faltam`}</p>`
      : `<p class="pm2-s">Você fez <b>${fM(f)}</b> de ${fM(m)} ${seta(f >= m)}</p>`}</div>`; };
  const proj = agora ? I.comissao / dp * D : I.comissao;
  return `<div class="chart pf-plano"><h3>Para ganhar <b>${brl(MC.meta, 0)}</b> de comissão em ${esc(nomeMes(mes, 1))}</h3>
    <p class="pf-sub">Sua meta ${PM.combinada ? 'combinada com o Vinicius' : `do ${esc(MC.alvoN.nome)}`} (${MC.pct}%). Isso é o que você precisa fazer em cada um dos ${D} dias de trabalho:</p>
    <div class="pm2-g">${linhas.map(cel).join('')}</div>
    ${agora ? `<p class="pf-sub">No ritmo de hoje você fecha o mês com <b class="${proj >= MC.meta ? 't-up' : 't-down'}">${brl(proj, 0)}</b> de comissão ${seta(proj >= MC.meta)}${proj < MC.meta ? ` · faltariam ${brl(MC.meta - proj, 0)}` : ''}.</p>` : ''}
    ${(() => { const X = proxDaMeta(I, PM); if(!X) return ''; return `<div class="pm-niv"><b>Plano de carreira</b>${X.sobe ? `<p class="t-up">▲ Batendo essa meta você sobe no mês seguinte para o ${esc(X.nv.nome)} (${X.pctN}%) e o mesmo trabalho passa a render ${brl(X.comN, 0)} por mês.</p>` : `<p>Batendo essa meta você fica no ${esc(X.nv.nome)} (${X.pctN}%).</p>`}${X.prox ? `<p>Para chegar ao <b>${esc(X.prox.n.nome)} (${X.prox.pct}%)</b>: ${X.prox.atDia ? `mais <b>${fmtNum(X.prox.atDia, 1)} atendimento${X.prox.atDia >= 1.05 ? 's' : ''} por dia</b> além dessa meta` : 'um pouco mais além dessa meta'}. Lá sua comissão seria de <b class="t-up">${brl(X.prox.com, 0)}</b> por mês (+${brl(Math.max(0, X.prox.com - MC.meta), 0)}).</p>` : '<p class="t-up">Essa meta já é do nível mais alto do plano de carreira.</p>'}</div>`; })()}
    ${MC.obs ? `<p class="pf-sub"><b>Combinado:</b> ${esc(MC.obs)}</p>` : ''}
    <small class="mb-pds">Conta feita com o seu valor médio por atendimento e o seu jeito de vender em ${esc(nomeMes(PM.rB.mes, 1))}. O tracinho preto na barra marca onde você deveria estar hoje.</small></div>
    <h2 class="s">Como estou na minha meta</h2><div class="chart">${tresHTML(I, 'Meta de comissão', true)}</div>`;
}
function viewMeu(nomeForcado, mesF){
  const nome = nomeForcado || meuBarb();
  if(!nome) return '<div class="empty">Sua conta ainda não está ligada ao seu nome de barbeiro. Peça ao Vinicius para ligar em Equipe.</div>';
  if(!perfCarr || !perfPronto) return carregandoHTML();
  if(!perfOk) return '<div class="empty">Em breve.</div>';
  const ms = [...new Set([...perf.filter(x => x.barbeiro === nome).map(x => x.mes), ...perfDia.filter(x => x.barbeiro === nome).map(x => x.dia.slice(0, 7))])].sort(), mes = mesF || (ms.includes(anoMes()) ? anoMes() : ms[ms.length - 1] || anoMes()), agora = mes === anoMes(), I = infoBarb(nome, mes), r = I.r, d = destaquesDe(nome, mes), dc = dicasPerf(I);
  if(!r) return `<div class="hd"><h1>Olá, <em>${esc(nomeTela(nome))}</em></h1></div><div class="empty">Os números de ${esc(nomeMes(mes, 1))} ainda não chegaram. O robô Bold atualiza todo dia.</div>`;
  const porDiaAt = r.atendimentos / Math.max(1, I.dp), ticket = r.atendimentos ? (Number(r.fat_avulso) + Number(r.pote)) / r.atendimentos : 0;
  const extrasDia = Math.max(1, Math.round(porDiaAt * 0.3 - r.extras / Math.max(1, I.dp))), feitoK = 'vm-meu-' + hoje();
  let F = {}; try{ F = JSON.parse(localStorage.getItem(feitoK) || '{}'); }catch(x){}
  const tarefas = [['ag', `${Math.round(porDiaAt)} atendimentos na agenda`, brl(porDiaAt * ticket * I.pct / 100, 0) + ' pra você'], ['ex', `Oferecer ${sugExtras()} a ${extrasDia} cliente${extrasDia > 1 ? 's' : ''}`, '+ ' + brl(extrasDia * 20 * I.pct / 100, 0) + ' pra você'], ['pr', `Vender 1 ${PRODUTO_DICA[0]}`, '+ ' + brl(PRODUTO_DICA[1] * pctProd(Number(r.fat_produtos || 0) + PRODUTO_DICA[1]) / 100, 0) + ' pra você'], ...(CLUB_BARB ? [['cl', 'Oferecer o VM Club a 2 clientes avulsos', '+ Club']] : [])];
  const selos = []; if((retFech(r) || 0) >= 75) selos.push(['up', 'Rei do retorno']); if(CLUB_BARB && r.club_vendas >= 3) selos.push(['mid', `${r.club_vendas} vendas do Club`]); if(I.nota >= 8) selos.push(['up', `Nota Bold ${fmtNota(I.nota)}`]);
  return `<div class="hd"><div><p class="eyebrow">${esc(nomeMes(mes, 1))}${agora ? ` · dia ${I.dp} de ${DIAS_TRAB_MES}` : ' · mês fechado'}</p><h1>Olá, <em>${esc(nomeTela(nome))}</em></h1></div></div>
  <div class="pf-meuabas">${[['mes', 'Meu mês'], ['plano', 'Plano da comissão'], ['ff', 'Fortes e fracos']].map(([k, t]) => `<button type="button" class="btn ${meuAba === k ? 'pr' : 'g'}" data-meuaba="${k}" aria-pressed="${meuAba === k}">${t}</button>`).join('')}</div>
  <div class="pf-meu">${chipNivel(I.nivel, I.pct)}</div>
  ${meuAba === 'plano' ? planoMeuHTML(I, mes) : meuAba === 'ff' ? fortesHTML(nome, mes, true) : `<div class="chart pf-topg">${tresHTML(I, 'Meta de comissão', true)}</div>${(() => { const MC = metaCom(I, mes), pr = Math.min(100, I.comissao / (MC.meta || 1) * 100);
    return `<div class="chart pf-com"><h3>Minha comissão em ${esc(nomeMes(mes, 1))}</h3><p class="pf-big"><b>${brl(I.comissao, 0)}</b>${agora ? ' até hoje' : ''} · ${I.pct}% ${seta(MC.ok)}</p>
    <p class="pf-mc">Meta: <b>${brl(MC.meta, 0)}</b> (${esc(MC.alvoN.nome)}, ${MC.pct}%)${agora ? ` · para hoje: ${brl(MC.esp, 0)} ${seta(MC.ok)} <span class="${MC.ok ? 't-up' : 't-down'}">${MC.ok ? 'acima do ritmo' : 'abaixo do ritmo'}</span>` : ''}</p>${MC.ex != null || MC.pr != null ? (() => { const q = (v, m, t) => { if(m == null) return ''; const e = agora ? m * Math.max(1, I.dp) / DIAS_TRAB_MES : m, ok = Number(v || 0) >= e; return `<span class="mb-qm"><b>${fmtNum(v || 0)}</b> de ${fmtNum(m)} ${t} ${seta(ok)}${agora && m > (v || 0) ? ` <small>faltam ${fmtNum(m - (v || 0))}, ${fmtNum((m - (v || 0)) / Math.max(1, I.resta), 1)} por dia</small>` : ''}</span>`; };
      return `<p class="pf-sub mb-qms">${q(r.extras, MC.ex, 'extras')}${q(r.produtos_qtd, MC.pr, 'produtos')}</p>`; })() : ''}${MC.obs ? `<p class="pf-sub"><b>Combinado:</b> ${esc(MC.obs)}</p>` : ''}
    <div class="pf-barra"><i class="${MC.ok ? '' : 'down'}" style="width:${pr.toFixed(1)}%"></i></div>
    ${MC.falta && agora ? `<p class="pf-sub">Faltam <b>${brl(MC.falta, 0)}</b> de comissão para a meta · <b>${brl(MC.porDia, 0)} por dia</b> nos ${I.resta} dias que faltam.</p>` : !MC.falta ? '<p class="pf-sub t-up">Meta de comissão batida!</p>' : ''}
    ${comPartes(I)}<p class="pf-sub">${I.comReal ? 'Valores do Cash Barber.' : 'Partes marcadas com * são estimadas pela sua %.'}${I.comProx ? ` No ${esc(I.prox.nome)} (${I.prox.pct}%), com o mesmo trabalho, seria <b>${brl(I.comProx, 0)}</b>.` : ''}</p></div>`; })()}
  ${mesaHTML(nome, mes, true)}
  ${agora ? `<h2 class="s">Para bater a meta hoje</h2><div class="pf-tar">${tarefas.map(([k, t, v]) => `<button type="button" class="pf-t${F[k] ? ' ok' : ''}" data-meut="${k}"><i></i><span>${esc(t)}</span><b>${esc(v)}</b></button>`).join('')}</div>` : `<p class="count">Os números de ${esc(nomeMes(anoMes(), 1))} aparecem aqui assim que o robô Bold importar.</p>`}
  ${dc[0] ? `<div class="pf-dica pf-d-${dc[0][0]}"><b>Dica do Bold: ${esc(dc[0][1])}</b><span>${esc(dc[0][2])}</span></div>` : ''}
  <h2 class="s">Todos os indicadores</h2><div class="chart">${todosHTML(I, nome, { ini: mes + '-01', fim: agora ? hoje() : ultDia(mes), mes, mensal: true })}</div>
  <h2 class="s">Minhas conquistas</h2><div class="pf-dest">
    ${d.diaMes ? `<div><small>Meu melhor dia</small><b>${brl(d.diaMes.valor * I.pct / 100, 0)} de comissão · ${dtDest(d.diaMes)}</b><span>${d.diaMes.atend ? d.diaMes.atend + ' atendimentos · ' : ''}média ${brl(I.comissao / Math.max(1, I.dp), 0)} de comissão por dia</span></div>` : ''}
    ${d.comMes ? `<div><small>Minha maior comanda</small><b>${brl(d.comMes.valor * I.pct / 100, 0)} de comissão · ${dtDest(d.comMes)}</b></div>` : ''}
    ${selos.length ? `<div><small>Selos do mês</small><p class="pf-selos">${selos.map(([c, t]) => `<span class="fc-s ${c ? 'fc-' + c : ''}">${esc(t)}</span>`).join('')}</p></div>` : ''}</div>`}`;
}
async function mudaBarbPerf(nome, campos){
  const r = await sb.from('barbeiros').update(campos).eq('nome', nome);
  if(r.error) return toast(/column|schema cache/i.test(r.error.message) ? 'Rode o arquivo schema-bold-performance.sql no Supabase.' : 'Erro: ' + r.error.message);
  await carregarBarbs(); render();
}
const NIVEL_COR = { base: [163, 163, 163], n1: [17, 167, 101], n2: [37, 99, 235], n3: [124, 58, 237], lider: [212, 160, 23] };
// o que levar para a reunião: ponto forte, ponto a melhorar e 3 ações
function pautaReuniao(I){
  const r = I.r || {}, av = INDIC.map(x => [x, avaliaInd(x, r)]).filter(([, a]) => a.v !== null);
  const fmtA = (x, a) => `${fmtNum(a.v, x.dec)}${x.suf || ''} (meta ${x.inv ? 'até ' : ''}${fmtNum(a.meta, a.meta % 1 && (a.meta < 10 || !x.ritmo) ? 1 : 0)}${x.suf || ''})`;
  const bons = av.filter(([, a]) => a.c === 'up').sort((a, b) => b[0].peso - a[0].peso), ruins = av.filter(([, a]) => a.c !== 'up').sort((a, b) => (a[1].ratio - b[1].ratio) || (b[0].peso - a[0].peso));
  const forte = bons[0] ? `${bons[0][0].nome}: ${fmtA(...bons[0])}` : `Faturamento de ${brl(I.fat, 0)}`;
  const melhorar = ruins[0] ? `${ruins[0][0].nome}: ${fmtA(...ruins[0])}` : 'Tudo dentro da meta. Manter o ritmo.';
  const PAD = { retorno: 'Mandar mensagem no WhatsApp para o cliente no 20º dia sem vir e chamar os ausentes de 35 dias.', get extras(){ return `Oferecer ${sugExtras()} a pelo menos 2 clientes por dia.`; }, prod: `Finalizar com a ${PRODUTO_DICA[0]} e mostrar como usar em casa: 1 venda por dia.`, club: 'Oferecer o VM Club a quem vem toda semana ou a cada 15 dias.', faltas: 'Confirmar os horários do dia seguinte pelo WhatsApp até as 18h.', aval: 'Perguntar no fim do corte se ficou do jeito que o cliente queria e acertar na hora, para a nota subir.', atend: 'Abrir horários no app e avisar os clientes antigos que sumiram.' };
  const acoes = [...ruins.map(([x]) => PAD[x.k]), PAD.extras, PAD.prod, PAD.retorno].filter((v, i, l) => v && l.indexOf(v) === i).slice(0, 3);
  return { forte, melhorar, acoes };
}
function relogioPNG(v, rot, meta){
  const c = document.createElement('canvas'); c.width = 360; c.height = 300; const g = c.getContext('2d'), n = Math.max(0, Math.min(10, Number(v) || 0)), cx = 180, cy = 124, R = 110, N = 80, [fx, fc, fb] = meta ? faixaMeta(Number(v) || 0) : faixaNota(n);
  const ang = v => (RL_GRAU(v) - 90) * Math.PI / 180, arco = (a, b, cor, cap) => { g.strokeStyle = cor; g.lineCap = cap; g.beginPath(); g.arc(cx, cy, R, ang(a), ang(b)); g.stroke(); };
  g.lineWidth = 18; arco(0, 10, '#E9E9E9', 'round');
  if(n > 0){ arco(0, .01, corPos(0), 'round'); arco(n - .01, n, corPos(n / 10), 'round'); for(let i = 0; i < N * n / 10; i++) arco(i * 10 / N, Math.min(n, (i + 1.3) * 10 / N), corPos((i + .5) / N), 'butt'); }
  g.strokeStyle = '#B5B5B5'; g.lineWidth = 2; for(let k = 0; k <= 10; k++){ const a = ang(k), r = k % 5 ? 89 : 84; g.beginPath(); g.moveTo(cx + 95 * Math.cos(a), cy + 95 * Math.sin(a)); g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); g.stroke(); }
  const a = ang(n), px = -Math.sin(a), py = Math.cos(a);
  g.fillStyle = '#0A0A0A'; g.beginPath(); g.moveTo(cx + px * 7, cy + py * 7); g.lineTo(cx + Math.cos(a) * 82, cy + Math.sin(a) * 82); g.lineTo(cx - px * 7, cy - py * 7); g.fill(); g.beginPath(); g.arc(cx, cy, 14, 0, 7); g.fill(); g.fillStyle = fb; g.beginPath(); g.arc(cx, cy, 5.5, 0, 7); g.fill();
  g.textAlign = 'center'; g.fillStyle = fc; g.font = 'bold 44px sans-serif'; g.fillText(fmtNota(notaVis(n)), cx, 212); g.font = 'bold 22px sans-serif'; g.fillText(fx, cx, 246);
  if(rot){ g.font = '600 26px sans-serif'; g.fillStyle = '#404040'; g.fillText(rot, cx, 287); }
  return c.toDataURL('image/png');
}
// melhores e piores dias do barbeiro, em comissão (pedido dele 05/12)
function diasBarb(nome, P, pct){
  let ini = P.ini, fim = P.fim; const dias = l => l.filter(d => d.barbeiro === nome && d.dia >= ini && d.dia <= fim && (Number(d.fat_avulso || 0) + Number(d.fat_produtos || 0)) > 0);
  let l = dias(perfDia); if(l.length < 8){ fim = hoje(); ini = addDias(fim, -30); l = dias(perfDia); } if(l.length < 6) return null;
  // só mostra se há valor por dia na maior parte dos dias trabalhados: com poucos dias, "dia forte" e "dia fraco" enganam
  const trab = perfDia.filter(d => d.barbeiro === nome && d.dia >= ini && d.dia <= fim && Number(d.atendimentos || 0) > 0).length; if(l.length < trab * 0.7) return null;
  const pP = pctProd(l.reduce((t, d) => t + Number(d.fat_produtos || 0), 0));
  const com = d => d.com_servicos !== null && d.com_servicos !== undefined ? Number(d.com_servicos || 0) + Number(d.com_produtos || 0) : Number(d.fat_avulso || 0) * pct / 100 + Number(d.fat_produtos || 0) * pP / 100;
  const L = l.map(d => ({ dia: d.dia, com: com(d), at: Number(d.atendimentos || 0), ex: Number(d.extras || 0), pr: Number(d.produtos_qtd || 0), dw: new Date(d.dia + 'T12:00').getDay() }));
  const ord = L.slice().sort((a, b) => b.com - a.com), n = Math.min(5, Math.floor(L.length / 2)), media = L.reduce((t, d) => t + d.com, 0) / L.length;
  const sem = [1, 2, 3, 4, 5, 6].map(w => { const x = L.filter(d => d.dw === w); return { w, n: x.length, med: x.length ? x.reduce((t, d) => t + d.com, 0) / x.length : null }; });
  const mm = a => a.length ? a.reduce((t, d) => t + d.at, 0) / a.length : 0;
  return { ini, fim, L, top: ord.slice(0, n), pior: ord.slice(-n).reverse(), media, sem, atTop: mm(ord.slice(0, n)), atPior: mm(ord.slice(-n)), exTop: ord.slice(0, n).reduce((t, d) => t + d.ex + d.pr, 0) / n, exPior: ord.slice(-n).reduce((t, d) => t + d.ex + d.pr, 0) / n };
}
async function pdfReuniao(nomes){
  if(!nomes.length) return toast('Sem barbeiros com números neste período.');
  toast('Gerando o PDF…');
  const P = periodoPerf(), A = await pdfAssets();
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 16, COR = { up: [17, 167, 101], mid: [161, 118, 0], down: [229, 72, 77], '': [10, 10, 10] };
  const quando = P.mensal ? nomeMes(P.mes, 1) : `${P.rot.toLowerCase()} (${P.txt})`;
  nomes.forEach((nome, pg) => {
    const I = infoP(nome, P), pt = pautaReuniao(I); if(pg) doc.addPage();
    const Z = P.mensal || P.mes ? mesaDe(nome, P.mes) : null, temZ = !!(Z && Z.lev.length), DB = diasBarb(nome, P, I.pct), tp = 2 + (DB ? 1 : 0) + (temZ ? 1 : 0), pZ = tp;
    doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST');
    doc.addImage(A.logoP, 'PNG', M, 12, 34, 34 * 258 / 533, 'logoVMp', 'FAST');
    doc.setFont('X', 'bold'); doc.setFontSize(22); doc.setTextColor(10, 10, 10); doc.text('Reunião · ' + nome, M, 40);
    const nc = NIVEL_COR[I.nivel.k] || NIVEL_COR.base, nt = `${I.nivel.nome} · ${I.pct}%`; doc.setFontSize(9); const nw = doc.getTextWidth(nt) + 6;
    doc.setFillColor(...nc); doc.rect(M, 44, nw, 6, 'F'); doc.setTextColor(255, 255, 255); doc.text(nt, M + 3, 48.2);
    doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(115, 115, 115); doc.text(`${quando} · Nota Bold ${fmtNota(I.nota)} de 10`, M + nw + 4, 48.4);
    const T = tresNums(I), gs = [[T.ex, 'Extras', 34], [T.meta, P.mensal ? 'Meta do mês' : 'Meta do período', 46], [T.pr, 'Produtos', 34]];
    gs.forEach(([g, rot, gw], k) => { const w = (W - 2 * M) / 3, cx = M + k * w + w / 2, top = 54 + (46 - gw) * 0.83; doc.addImage(relogioPNG(k === 1 ? (g.nota ?? g.pct) / 10 : notaPct(g.nota ?? g.pct), rot, true), 'PNG', cx - gw / 2, top, gw, gw * 300 / 360);
      doc.setFont('X', 'normal'); doc.setFontSize(9); doc.setTextColor(90, 90, 90); doc.text(g.v === null || !g.m ? ['sem dados'] : [`${brl(g.v, 0)} de ${brl(g.m, 0)}`, ...(g.fe && g.fe < 1 ? [`esperado hoje ${brl(g.m * g.fe, 0)}`] : [])], cx, 54 + 46 * 300 / 360 + 4, { align: 'center' }); });
    let y = 54 + 46 * 300 / 360 + 10; const linha = (k, v, cor) => { doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); doc.text(k, M, y); doc.setFont('X', 'bold'); doc.setTextColor(...(cor || COR[''])); doc.text(v, W - M, y, { align: 'right' }); doc.setDrawColor(235, 235, 235); doc.line(M, y + 2.5, W - M, y + 2.5); y += 7.5; };
    const tit = t => { y += 3; doc.setFont('X', 'bold'); doc.setFontSize(11); doc.setTextColor(10, 10, 10); doc.text(t, M, y); y += 7; };
    tit(P.mensal ? 'NÚMEROS DO MÊS' : 'NÚMEROS DO PERÍODO');
    const pr = I.metaFat ? Math.round(I.fat / I.metaFat * 100) : 0;
    linha('Faturamento', brl(I.fat, 0)); linha(P.mensal ? `Meta (${nomeMetaDe(I)})` : 'Meta do período', `${brl(I.metaFat, 0)} · ${pr}%`, pr >= 100 ? COR.up : pr >= 80 ? COR.mid : COR.down);
    linha(P.mensal ? 'Sobre o mês anterior' : 'Sobre o período anterior', varTxt(I.fat, I.fatAnt)); linha('Comissão (' + I.pct + '%)', brl(I.comissao, 0) + (I.comReal ? '' : ' (estimada)'));
    tit('TODOS OS INDICADORES (NOTA 0 A 10, DO PIOR PARA O MELHOR)');
    for(const x of todosInd(I, nome, P)){ const cor = x.nota >= 7.5 ? COR.up : x.nota >= 6 ? COR.mid : COR.down; doc.setFont('X', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...cor); doc.text(fmtNota(x.nota), M, y); doc.setTextColor(10, 10, 10); doc.text(x.t, M + 11, y);
      doc.setFont('X', 'normal'); doc.setFontSize(9); doc.setTextColor(90, 90, 90); doc.text(`${x.atual} · meta ${x.meta} · ${x.falta}`, W - M, y, { align: 'right' }); doc.setDrawColor(235, 235, 235); doc.line(M, y + 2.5, W - M, y + 2.5); y += 7.5; }
    const bloco = (t, txt, cor) => { tit(t); doc.setFillColor(...cor); doc.rect(M, y - 4.2, 1.6, 5.5, 'F'); doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); const ls = doc.splitTextToSize(txt, W - 2 * M - 5); doc.text(ls, M + 5, y); y += ls.length * 5 + 1; };
    bloco('PONTO FORTE', pt.forte, COR.up); bloco('PONTO A MELHORAR', pt.melhorar, [232, 185, 0]);
    tit(P.mensal ? '3 AÇÕES PARA O PRÓXIMO MÊS' : '3 AÇÕES DA SEMANA');
    pt.acoes.forEach((a, i) => { doc.setDrawColor(120, 120, 120); doc.rect(M, y - 3.6, 4, 4); doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); const ls = doc.splitTextToSize(`${i + 1}. ${a}`, W - 2 * M - 8); doc.text(ls, M + 7, y); y += ls.length * 5 + 2.5; });
    const rod = t => { doc.setFont('X', 'normal'); doc.setFontSize(8); doc.setTextColor(115, 115, 115); doc.text('VM BARBEARIA · CNPJ 46.867.713/0001-58 · uso interno', M, 290); doc.text(t, W - M, 290, { align: 'right' }); };
    rod(`${nome} · 1/${tp}`);
    // página 2: clientes, semanas e agenda
    doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST');
    doc.setFont('X', 'bold'); doc.setFontSize(16); doc.setTextColor(10, 10, 10); doc.text(nome + ' · clientes e agenda', M, 22); y = 34;
    const fc = faltasCanc(nome, P), rt = retorno40(nome, P.fim), oc = ocupacao({ ...I, n: nome }), vcl = viraramClub(P.ini, P.fim), nAus = clientes.length ? (() => { const g = [ausDe, ausAte, ausBarb]; ausDe = 45; ausAte = 90; ausBarb = nome; const n = listaAusentes().length; [ausDe, ausAte, ausBarb] = g; return n; })() : null;
    tit('CLIENTES');
    linha('Voltaram em até 40 dias', rt ? `${Math.round(rt.pct)}% (${rt.volta} de ${rt.base})` : '–');
    linha('Avulsos que viraram VM Club', vcl ? String(vcl[nome] || 0) : '–'); linha('Ausentes de 45 a 90 dias', nAus === null ? '–' : String(nAus));
    tit('AGENDA'); linha('Faltas', fc ? `${fmtNum(fc.f / fc.ag * 100, 1)}% (${fc.f})` : '–'); linha('Cancelamentos', fc ? `${fmtNum(fc.c / fc.ag * 100, 1)}% (${fc.c})` : '–'); linha('Agenda ocupada', oc ? `${Math.round(oc.pct)}% (${oc.at} de ${oc.cap} vagas)` : 'defina as vagas por dia');
    const sm = semanas(nome, P.fim, 8);
    if(sm.some(x => x.fin !== null)){ tit('FINALIZADOS POR SEMANA'); const mx = Math.max(1, ...sm.map(x => x.fin || 0)), bw = (W - 2 * M) / sm.length, hh = 32;
      sm.forEach((x, k) => { const h = (x.fin || 0) / mx * hh, bx = M + k * bw + bw * 0.2; doc.setFillColor(...(NIVEL_COR[I.nivel.k] || NIVEL_COR.base)); doc.rect(bx, y + hh - h, bw * 0.6, h, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(8); doc.setTextColor(10, 10, 10); doc.text(x.fin === null ? '–' : String(x.fin), bx + bw * 0.3, y + hh - h - 1.5, { align: 'center' }); doc.setFont('X', 'normal'); doc.setTextColor(115, 115, 115); doc.text(fmtData(x.de).slice(0, 5), bx + bw * 0.3, y + hh + 4.5, { align: 'center' }); });
      y += hh + 12; }
    const mc = mapaCalor(nome, P);
    if(mc){ tit('AGENDA: DIA × HORA (FINALIZADOS)'); const DN = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], nh = mc.h1 - mc.h0 + 1, cw = (W - 2 * M - 12) / nh, ch = 6.5;
      doc.setFontSize(7.5); doc.setTextColor(115, 115, 115); for(let h = 0; h < nh; h++) doc.text(String(mc.h0 + h), M + 12 + h * cw + cw / 2, y, { align: 'center' }); y += 2;
      [1, 2, 3, 4, 5, 6, 0].forEach((dw, r) => { doc.setTextColor(70, 70, 70); doc.text(DN[dw], M, y + r * ch + 4.5); for(let h = 0; h < nh; h++){ const v = mc.M[dw + '|' + (mc.h0 + h)] || 0, a = v / mc.max; if(v) doc.setFillColor(Math.round(255 - (255 - 17) * (0.15 + a * 0.85)), Math.round(255 - (255 - 167) * (0.15 + a * 0.85)), Math.round(255 - (255 - 101) * (0.15 + a * 0.85))); else doc.setFillColor(244, 244, 245); doc.rect(M + 12 + h * cw + 0.3, y + r * ch, cw - 0.6, ch - 0.6, 'F'); } });
      y += 7 * ch + 6; }
    tit('COMBINADOS'); for(let i = 0; i < 2; i++){ doc.setDrawColor(190, 190, 190); doc.line(M, y + 1, W - M, y + 1); y += 9; }
    rod(`${nome} · 2/${tp}`);
    if(DB){ // página 3: melhores e piores dias
      doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST');
      doc.setFont('X', 'bold'); doc.setFontSize(16); doc.setTextColor(10, 10, 10); doc.text(nome + ' · melhores e piores dias', M, 22);
      doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(115, 115, 115); doc.text(`${fmtData(DB.ini)} a ${fmtData(DB.fim)} · ${DB.L.length} dias trabalhados · comissão estimada por dia`, M, 28);
      const DN = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], mx = Math.max(...DB.L.map(d => d.com), 1), lx = M + 34, bl = W - 2 * M - 34 - 40;
      const barra = (d, cor) => { doc.setFont('X', 'normal'); doc.setFontSize(9.5); doc.setTextColor(60, 60, 60); doc.text(`${DN[d.dw]} ${fmtData(d.dia).slice(0, 5)}`, M, y + 3.6); doc.setFillColor(241, 241, 241); doc.rect(lx, y, bl, 5, 'F'); doc.setFillColor(...cor); doc.rect(lx, y, Math.max(0.6, d.com / mx * bl), 5, 'F');
        doc.setFont('X', 'bold'); doc.setTextColor(...cor); doc.text(brl(d.com, 0), W - M - 22, y + 3.8, { align: 'right' }); doc.setFont('X', 'normal'); doc.setFontSize(8.5); doc.setTextColor(115, 115, 115); doc.text(`${d.at} atend.`, W - M, y + 3.8, { align: 'right' }); y += 7.4; };
      y = 38; tit('MELHORES DIAS'); DB.top.forEach(d => barra(d, COR.up));
      y += 4; tit('PIORES DIAS'); DB.pior.forEach(d => barra(d, COR.down));
      // linha da média
      y += 2; doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(38, 38, 38); { const t = doc.splitTextToSize(`Média: ${brl(DB.media, 0)} de comissão por dia. Num dia bom ele faz ${fmtNum(DB.atTop, 0)} atendimentos e ${fmtNum(DB.exTop, 1)} extras ou produtos; num dia fraco, ${fmtNum(DB.atPior, 0)} e ${fmtNum(DB.exPior, 1)}.`, W - 2 * M); y += 3; doc.text(t, M, y); y += t.length * 5 + 10; }
      tit('MÉDIA POR DIA DA SEMANA (COMISSÃO)');
      const sv = DB.sem.filter(x => x.med !== null), mxs = Math.max(...sv.map(x => x.med), 1), hh = 46, bw = (W - 2 * M) / 6;
      DB.sem.forEach((x, k) => { const bx = M + k * bw + bw * 0.18, ww = bw * 0.64; doc.setFont('X', 'normal'); doc.setFontSize(9); doc.setTextColor(90, 90, 90); doc.text(DN[x.w], bx + ww / 2, y + hh + 5, { align: 'center' }); if(x.med === null) return;
        const h = x.med / mxs * hh, c = x.med >= DB.media ? COR.up : COR.down; doc.setFillColor(...c); doc.rect(bx, y + hh - h, ww, h, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...c); doc.text(brl(x.med, 0), bx + ww / 2, y + hh - h - 1.5, { align: 'center' }); });
      doc.setDrawColor(10, 10, 10); doc.setLineDashPattern([1.2, 1], 0); const ym = y + hh - DB.media / mxs * hh; doc.line(M, ym, W - M, ym); doc.setLineDashPattern([], 0); doc.setFont('X', 'normal'); doc.setFontSize(7.5); doc.setTextColor(10, 10, 10); doc.text('média', W - M, ym - 1, { align: 'right' });
      y += hh + 12; const fr = sv.slice().sort((a, b) => a.med - b.med)[0], fo = sv.slice().sort((a, b) => b.med - a.med)[0];
      if(fr && fo && fr !== fo){ doc.setFillColor(17, 167, 101); doc.setFont('X', 'normal'); doc.setFontSize(10); const t = doc.splitTextToSize(`Para conversar: ${['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][fo.w]} é o dia mais forte (${brl(fo.med, 0)}) e ${['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][fr.w]} o mais fraco (${brl(fr.med, 0)}). No dia fraco, chamar clientes ausentes pelo WhatsApp e oferecer extras a quem já está na cadeira ajuda a encher a agenda.`, W - 2 * M - 6); doc.rect(M, y - 1, 1.4, t.length * 4.8 + 1, 'F'); doc.setFontSize(10); doc.setTextColor(38, 38, 38); doc.text(t, M + 4, y + 2.8); }
      rod(`${nome} · 3/${tp}`);
    }
    if(temZ){ // última página: dinheiro na mesa
      doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST');
      doc.setFont('X', 'bold'); doc.setFontSize(16); doc.setTextColor(10, 10, 10); doc.text(nome + ' · dinheiro na mesa', M, 22);
      doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(115, 115, 115); doc.text(nomeMes(P.mes, 1) + (Z.agora ? ' · até hoje' : ''), M, 28);
      doc.setFont('X', 'bold'); doc.setFontSize(26); doc.setTextColor(...COR.down); doc.text(brl(Z.tot, 0), M, 42); const tw = doc.getTextWidth(brl(Z.tot, 0));
      doc.setFont('X', 'normal'); doc.setFontSize(11); doc.setTextColor(38, 38, 38); doc.text(Z.agora ? `ficaram na mesa em ${nomeMes(Z.mes)} até hoje` : `ficaram na mesa em ${nomeMes(Z.mes)}`, M + tw + 3, 42);
      y = 50; doc.setFontSize(10.5); const lt = doc.splitTextToSize(`Na comissão (${Z.I.pct}%): ${brl(Z.com, 0)} a mais.${Z.falta ? ` Falta ${brl(Z.falta, 0)} para o ${Z.I.prox.nome}${Z.chega ? (Z.chega === 1 ? ': só a 1ª alavanca já resolve.' : `: as ${Z.chega} primeiras alavancas resolvem.`) : '.'}` : ''}`, W - 2 * M); doc.text(lt, M, y); y += lt.length * 5 + 4;
      { const pp = Z.pot; doc.setFillColor(246, 246, 246); doc.rect(M, y - 2, W - 2 * M, 46, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(11); doc.setTextColor(10, 10, 10); doc.text('FEZ x PODERIA TER FEITO (alvo do mês: metade do caminho)', M + 4, y + 4);
        const ch = (n, pc, x0) => { const t = `${n.nome} · ${pc}%`; doc.setFontSize(8.5); const w0 = doc.getTextWidth(t) + 5; doc.setFillColor(...(NIVEL_COR[n.k] || NIVEL_COR.base)); doc.rect(x0, y + 7, w0, 5.5, 'F'); doc.setTextColor(255, 255, 255); doc.text(t, x0 + 2.5, y + 10.8); return w0; };
        const w1 = ch(Z.I.nivel, Z.I.pct, M + 4); doc.setTextColor(90, 90, 90); doc.setFontSize(10); doc.text('→', M + 7 + w1, y + 11); ch(pp.nivPot, pp.pctPot, M + 13 + w1);
        const bx = M + 44, bl = W - 2 * M - 78; let yy = y + 18;
        const pb = (t, v, m, c) => { doc.setFont('X', 'normal'); doc.setFontSize(9); doc.setTextColor(90, 90, 90); doc.text(t, M + 4, yy + 2.8); doc.setFillColor(230, 230, 230); doc.rect(bx, yy, bl, 3.6, 'F'); doc.setFillColor(...c); doc.rect(bx, yy, v / m * bl, 3.6, 'F'); doc.setFont('X', 'bold'); doc.setTextColor(38, 38, 38); doc.text(brl(v, 0), W - M - 4, yy + 2.8, { align: 'right' }); yy += 5.4; };
        pb('Faturamento: fez', pp.fatHoje, pp.fatPot, [189, 189, 189]); pb('Faturamento: poderia', pp.fatPot, pp.fatPot, COR.up); pb('Comissão: recebe', pp.comHoje, pp.comPot, [189, 189, 189]); pb('Comissão: poderia', pp.comPot, pp.comPot, COR.up);
        doc.setFont('X', 'bold'); doc.setFontSize(12); doc.setTextColor(...COR.up); doc.text(`+ ${brl(pp.ganho, 0)} a mais no bolso dele · cerca de + ${brl(pp.ganho * Z.fator * 12, 0)} por ano`, M + 4, yy + 4); y += 52; }
      const mxR = Math.max(...Z.lev.map(x => x.rs), 1), bw = W - 2 * M - 70;
      // (o valor de cada alavanca já aparece no título de cada bloco)
      y += 4; const mxOf = x => Math.max(x.v || 0, x.ref || 0, x.eq || 0, x.best || 0, x.top || 0) * 1.1 || 1, fv = (x, v) => fmtNum(v, x.dec || 0) + (x.un === '/100' ? ' a cada 100' : x.un === '%' ? '%' : x.un || '');
      Z.lev.forEach((x, i) => { if(i >= 3){ doc.setDrawColor(225, 225, 225); doc.line(M, y, W - M, y); y += 6; doc.setFont('X', 'bold'); doc.setFontSize(10.5); doc.setTextColor(10, 10, 10); doc.text(`${i + 1}. ${x.nome}`, M, y); doc.setTextColor(...COR.down); doc.text(brl(x.rs, 0), W - M, y, { align: 'right' }); y += 5; doc.setFont('X', 'normal'); doc.setFontSize(9.5); doc.setTextColor(60, 60, 60); const al2 = doc.splitTextToSize(`${fv(x, x.v)} (alvo do mês ${fv(x, x.ref)}). ${x.acao}`, W - 2 * M); doc.text(al2, M, y); y += al2.length * 4.4 + 2; return; }
        if(y > 262){ rod(`${nome} · ${pZ}/${tp}`); doc.addPage(); doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); y = 22; }
        doc.setDrawColor(225, 225, 225); doc.line(M, y, W - M, y); y += 6; doc.setFont('X', 'bold'); doc.setFontSize(11.5); doc.setTextColor(10, 10, 10); doc.text(`${i + 1}. ${x.nome}`, M, y); doc.setTextColor(...COR.down); doc.text(brl(x.rs, 0), W - M, y, { align: 'right' }); y += 6;
        for(const [t, v, c] of [[primeiro(nome), x.v, (x.inv ? x.v <= x.ref : x.v >= x.ref) ? COR.up : COR.down], ['Equipe', x.eq, [189, 189, 189]], ['Melhor mês dele', x.best, [189, 189, 189]], ['Alvo do mês', x.ref, [10, 10, 10]]]){ if(v === null || v === undefined) continue;
          doc.setFont('X', 'normal'); doc.setFontSize(9); doc.setTextColor(90, 90, 90); doc.text(t, M, y + 2.8); doc.setFillColor(241, 241, 241); doc.rect(M + 34, y, W - 2 * M - 64, 3.6, 'F'); doc.setFillColor(...c); doc.rect(M + 34, y, Math.max(0.5, Math.min(1, v / mxOf(x)) * (W - 2 * M - 64)), 3.6, 'F'); doc.setTextColor(38, 38, 38); doc.text(fv(x, v), W - M, y + 2.8, { align: 'right' }); y += 4.6; }
        y += 1.5; doc.setFillColor(17, 167, 101); const al = doc.splitTextToSize('Ação: ' + x.acao, W - 2 * M - 6); doc.rect(M, y - 1, 1.4, al.length * 4.8 + 1, 'F'); doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(38, 38, 38); doc.text(al, M + 4, y + 2.8); y += al.length * 4.8 + 4; });
      rod(`${nome} · ${pZ}/${tp}`);
    }
  });
  baixarBlob(doc.output('blob'), `reunião ${nomes.length > 1 ? 'equipe' : nomes[0]} ${P.mensal ? P.mes : P.ini}.pdf`);
}
// ---- PDF da reunião individual POR ETAPAS (prévia 07/12) ----
async function pdfReuniaoEtapas(nome){
  toast('Gerando o PDF…');
  const P = periodoPerf(), A = await pdfAssets(), mes = P.mes || anoMes();
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 16, CW = W - 2 * M, COR = { up: [17, 167, 101], mid: [161, 118, 0], down: [229, 72, 77], '': [10, 10, 10] };
  const I = infoP(nome, P), pt = pautaReuniao(I), F = fortesFracos(nome, mes), N = numerosBarb(nome, mes), Z = mesaDe(nome, mes), PM = planoMeta(I, mes), PX = proxDaMeta(I, PM), MC = metaCom(I, mes), pv = pvDe(nome, mes);
  const pn = primeiro(nome); let y = 0, pg = 0;
  const rod = () => { doc.setFont('X', 'normal'); doc.setFontSize(8); doc.setTextColor(115, 115, 115); doc.text('VM BARBEARIA · CNPJ 46.867.713/0001-58 · uso interno', M, 290); doc.text(`${nome} · página ${pg}`, W - M, 290, { align: 'right' }); };
  const pagina = () => { if(pg) { rod(); doc.addPage(); } pg++; doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST'); y = 20; };
  const cabe = h => { if(y + h > 278) pagina(); };
  const txt = (t, o = {}) => { doc.setFont('X', o.b ? 'bold' : 'normal'); doc.setFontSize(o.f || 10.5); doc.setTextColor(...(o.c || [38, 38, 38])); const ls = doc.splitTextToSize(t, (o.w || CW) - (o.x || 0)); cabe(ls.length * (o.lh || 5)); doc.text(ls, M + (o.x || 0), y); y += ls.length * (o.lh || 5) + (o.after ?? 1.5); };
  const linha = (k, v, cor) => { cabe(8); doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); doc.text(k, M, y); doc.setFont('X', 'bold'); doc.setTextColor(...(cor || COR[''])); doc.text(v, W - M, y, { align: 'right' }); doc.setDrawColor(235, 235, 235); doc.line(M, y + 2.5, W - M, y + 2.5); y += 7.5; };
  const etapa = (n, t, min, obj, h) => { cabe(h || 40); y += 4; doc.setFillColor(10, 10, 10); doc.rect(M, y - 5.5, CW, 9, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(12); doc.setTextColor(255, 255, 255); doc.text(`ETAPA ${n} · ${t.toUpperCase()}`, M + 3, y + 0.6);
    y += 9;
    txt(obj, { f: 9.5, c: [100, 100, 100], after: 3 }); };
  const perg = l => { doc.setFontSize(10); const ls = l.map(q => doc.splitTextToSize('• ' + q, CW - 10)); const h = ls.reduce((t, x) => t + x.length * 4.8, 0) + 9; cabe(h); doc.setFillColor(246, 246, 246); doc.rect(M, y - 4, CW, h, 'F'); doc.setFillColor(232, 185, 0); doc.rect(M, y - 4, 1.4, h, 'F');
    doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(115, 115, 115); doc.text('PERGUNTE', M + 5, y); y += 5; doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(38, 38, 38); for(const x of ls){ doc.text(x, M + 5, y); y += x.length * 4.8; } y += 5; };
  const anotar = (n, rot) => { cabe(8 + n * 8); if(rot){ doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(115, 115, 115); doc.text(rot, M, y); y += 2; } for(let i = 0; i < n; i++){ y += 7.5; doc.setDrawColor(200, 200, 200); doc.line(M, y, W - M, y); } y += 6; };
  const caixa = (tag, cor, corpo) => { doc.setFontSize(10.5); const ls = doc.splitTextToSize(corpo, CW - 8), h = ls.length * 5 + 9; cabe(h); doc.setFillColor(...cor); doc.rect(M, y - 4, 1.6, h, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...cor); doc.text(tag, M + 5, y); y += 5; doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); doc.text(ls, M + 5, y); y += ls.length * 5 + 5; };
  // capa / cabeçalho
  pagina();
  doc.addImage(A.logoP, 'PNG', M, 12, 34, 34 * 258 / 533, 'logoVMp', 'FAST'); y = 38;
  doc.setFont('X', 'bold'); doc.setFontSize(22); doc.setTextColor(10, 10, 10); doc.text('Roteiro da reunião · ' + nome, M, y); y += 7;
  { const nc = NIVEL_COR[I.nivel.k] || NIVEL_COR.base, nt = `${I.nivel.nome} · ${I.pct}%`; doc.setFontSize(9); const nw = doc.getTextWidth(nt) + 6; doc.setFillColor(...nc); doc.rect(M, y - 4, nw, 6, 'F'); doc.setTextColor(255, 255, 255); doc.text(nt, M + 3, y + 0.2);
    doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(115, 115, 115); doc.text(`${nomeMes(mes, 1)} · data: ____/____/______`, M + nw + 4, y + 0.4); y += 9; }
  { const E = [['1', 'Abertura', 2], ['2', 'Reconhecimento', 3], ['3', 'Números do mês', 5], ['4', 'O que melhorar', 6], ['5', 'Plano e meta', 5], ['6', 'Compromisso', 4]], bw = CW / 6;
    E.forEach(([n, t, m], k) => { const x = M + k * bw; doc.setFillColor(k % 2 ? 236 : 244, k % 2 ? 236 : 244, k % 2 ? 236 : 244); doc.rect(x, y, bw - 1, 10, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(10, 10, 10); doc.text(`${n}. ${t}`, x + 2, y + 6); }); y += 17; }
  // 1
  etapa(1, 'Abertura', 2, 'Deixar ele à vontade. A reunião é para ajudar ele a ganhar mais, não para dar bronca. Ele fala primeiro.');
  perg(['Como foi o mês para você, de 0 a 10?', 'O que te ajudou e o que atrapalhou no mês?', 'Tem alguma coisa na barbearia que está te incomodando?']);
  anotar(3, 'O QUE ELE DISSE');
  // 2
  etapa(2, 'Reconhecimento', 3, 'Começar pelo que ele faz bem, com número. Elogio específico vale mais que "parabéns".');
  if(F && F.forte){ const x = F.forte; caixa('PONTO FORTE', COR.up, `${x.nome}: ${x.un === '/100' ? fmtNum(x.v, x.dec || 0) + ' a cada 100 atendimentos' : fmtNum(x.v, x.dec || 0) + (x.un === '%' ? '%' : '')}, ${Math.round(Math.abs(F.rel(x)) * 100)}% acima da média da equipe.`); }
  if(N){ const bons = N.L.filter(x => x.e !== null && (x.k === 'ret' ? x.v >= RET_META : x.v > x.e * 1.03)).slice(0, 3); for(const x of bons) linha(x.t, `${fmtNum(x.v, x.u === '%' ? 0 : 1)}${x.u} · equipe ${fmtNum(x.e, x.u === '%' ? 0 : 1)}${x.u}`, COR.up); }
  perg(['Como você faz isso? O que você fala com o cliente?', 'Topa mostrar o seu jeito para a equipe na reunião de quinta?']);
  // 3
  etapa(3, 'Números do mês', 5, 'Mostrar os relógios e os números juntos. Ele precisa ver onde está e onde deveria estar hoje.', 85);
  { const T = tresNums(I), gs = [[T.ex, 'Extras', 34], [T.meta, 'Meta do mês', 46], [T.pr, 'Produtos', 34]]; cabe(52);
    gs.forEach(([g, rot, gw], k) => { const w = CW / 3, cx = M + k * w + w / 2, top = y + (46 - gw) * 0.83; doc.addImage(relogioPNG(k === 1 ? (g.nota ?? g.pct) / 10 : notaPct(g.nq ?? g.nota ?? g.pct), rot, true), 'PNG', cx - gw / 2, top, gw, gw * 300 / 360);
      doc.setFont('X', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90, 90, 90); doc.text(g.v === null || !g.m ? ['sem dados'] : k === 1 ? [`${brl(g.v, 0)} de ${brl(g.m, 0)}`, ...(g.fe && g.fe < 1 ? [`esperado hoje ${brl(g.m * g.fe, 0)}`] : [])] : g.mq ? [`${fmtNum(g.q)} de ${fmtNum(Math.round(g.mq))}`, ...(g.fe && g.fe < 1 ? [`esperado hoje ${fmtNum(Math.round(g.mq * g.fe))}`] : [])] : [brl(g.v, 0)], cx, y + 46 * 300 / 360 + 4, { align: 'center' }); });
    y += 46 * 300 / 360 + 16; }
  const fe = MC.agora ? MC.esp / (MC.meta || 1) : 1, cr = v => v >= 100 ? COR.up : v >= 80 ? COR.mid : COR.down, pcC = I.comissao / (MC.esp || 1) * 100, pcF = I.metaFat ? I.fat / (I.metaFat * fe) * 100 : 0;
  linha(`Comissão (${I.pct}%)`, `${brl(I.comissao, 0)} de ${brl(MC.meta, 0)}${MC.agora ? ` · esperado hoje ${brl(MC.esp, 0)}` : ''}`, cr(pcC));
  linha(`Faturamento x meta (${nomeMetaDe(I)})`, `${brl(I.fat, 0)} de ${brl(I.metaFat, 0)}${MC.agora ? ` · esperado hoje ${brl(I.metaFat * fe, 0)}` : ''}`, cr(pcF));
  if(!MC.agora) linha('Sobre o mês anterior', varTxt(I.fat, I.fatAnt));
  { const rv = retFech(I.r); if(rv !== null) linha('Taxa de retorno' + retMesTxt(I.r), `${fmtNum(rv, 0)}% · ${faixaRet(rv)[0]} · meta ${RET_META}%`, COR[faixaRet(rv)[1]]); }
  linha('Nível no plano de carreira', `${I.nivel.nome} · ${I.pct}%`);
  perg(['Olhando os relógios: onde você acha que dá para melhorar mais rápido?']);
  // 4
  etapa(4, 'Ponto de melhoria', 6, 'Escolher UM ponto só. Mostrar quanto ele deixou de ganhar e ouvir o motivo antes de dar a solução.');
  if(F && F.fraco){ const x = F.fraco; caixa('PONTO A MELHORAR', COR.down, `${x.nome}: ${x.un === '/100' ? fmtNum(x.v, x.dec || 0) + ' a cada 100 atendimentos' : fmtNum(x.v, x.dec || 0) + (x.un === '%' ? '%' : '')}${x.k === 'retorno' ? ` (meta ${x.meta}%)` : x.eq != null ? ` (equipe ${fmtNum(x.eq, 1)})` : ''}.`); caixa('SUGESTÃO', [232, 185, 0], x.acao); }
  if(Z && Z.tot > 1){ cabe(16); doc.setFont('X', 'bold'); doc.setFontSize(20); doc.setTextColor(...COR.down); doc.text(brl(Z.com, 0), M, y + 3); const w0 = doc.getTextWidth(brl(Z.com, 0)); doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); doc.text(`de comissão ficaram na mesa em ${nomeMes(mes)}${Z.agora ? ' até hoje' : ''} (extras, produtos, retorno e encaixes).`, M + w0 + 3, y + 3); y += 11; }
  perg(['Por que você acha que isso está acontecendo?', 'O que você precisa de mim para melhorar isso (treino, produto, agenda)?']);
  anotar(2, 'O QUE ELE DISSE');
  // 5
  etapa(5, 'Plano e meta', 5, 'Combinar a meta junto com ele e mostrar o que ela vira por dia. Meta que ele entende é meta que ele persegue.');
  if(PM){ const D = DIAS_TRAB_MES; linha('Meta do mês (faturamento)', brl(PM.f, 0)); linha('Comissão se bater a meta', brl(PM.com, 0), COR.up);
    if(PM.at) linha('Atendimentos por dia', fmtNum(PM.at / D, 1)); if(PM.ex != null) linha('Extras por dia', fmtNum(PM.ex / D, 1)); if(PM.pq) linha('Produtos por dia', fmtNum(PM.pq / D, 1)); linha('Comissão por dia', brl(PM.com / D, 0), COR.up);
    if(PX){ caixa('PRÓXIMO NÍVEL', NIVEL_COR[(PX.prox || {}).n ? PX.prox.n.k : PX.nv.k] || COR.up, PX.prox ? `Batendo esta meta ele fica no ${PX.nv.nome} (${PX.pctN}%). Para chegar no ${PX.prox.n.nome} (${PX.prox.pct}%) faltariam ${brl(PX.prox.gap, 0)} por mês${PX.prox.atDia ? `, cerca de ${fmtNum(PX.prox.atDia, 1)} atendimento a mais por dia` : ''}. No ${PX.prox.n.nome} a comissão vai para ${brl(PX.prox.com, 0)} por mês, a partir do mês seguinte ao que ele bater.` : `Batendo esta meta ele fica no ${PX.nv.nome}, o nível mais alto.`); } }
  perg(['Essa meta é possível para você? O que faria ela ficar mais fácil?']);
  anotar(1, 'META COMBINADA: R$');
  // 6
  etapa(6, 'Compromisso', 4, 'Fechar com no máximo 3 ações, escritas e com data. Ele repete com as palavras dele.');
  pt.acoes.forEach((a, i) => { doc.setFontSize(10.5); const ls = doc.splitTextToSize(`${i + 1}. ${a}`, CW - 8); cabe(ls.length * 5 + 3); doc.setDrawColor(120, 120, 120); doc.rect(M, y - 3.6, 4, 4); doc.setFont('X', 'normal'); doc.setTextColor(38, 38, 38); doc.text(ls, M + 7, y); y += ls.length * 5 + 2.5; });
  anotar(1, 'AÇÃO DELE (ELE ESCOLHE)');
  cabe(40); linha('Próxima conversa (acompanhamento)', '____/____/______');
  y += 16; doc.setDrawColor(120, 120, 120); doc.line(M, y, M + 70, y); doc.line(W - M - 70, y, W - M, y); doc.setFont('X', 'normal'); doc.setFontSize(9); doc.setTextColor(90, 90, 90); doc.text(nome, M, y + 5); doc.text('Vinicius Moreira · VM Barbearia', W - M - 70, y + 5);
  rod();
  baixarBlob(doc.output('blob'), `roteiro da reunião ${nome} ${mes}.pdf`);
}
// ---- Resumo da reunião PARA O BARBEIRO (mandar depois): só comissão, sem faturamento (prévia 07/12) ----
async function pdfResumoBarb(nome, C = {}){
  toast('Gerando o PDF…');
  const P = C.P || periodoPerf(), A = await pdfAssets(), mes = P.mes || anoMes();
  const { jsPDF } = window.jspdf, doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.addFileToVFS('B.ttf', A.ls); doc.addFont('B.ttf', 'X', 'bold'); doc.addFileToVFS('R.ttf', A.p4); doc.addFont('R.ttf', 'X', 'normal');
  const W = 210, M = 16, CW = W - 2 * M, COR = { up: [17, 167, 101], mid: [161, 118, 0], down: [229, 72, 77], '': [10, 10, 10] };
  const I = infoP(nome, P), pt = pautaReuniao(I), F = fortesFracos(nome, mes), PM = planoMeta(I, mes), PX = proxDaMeta(I, PM), MC = metaCom(I, mes), pv = pvDe(nome, mes), T = tresNums(I), pn = primeiro(nome), Li = C.bons ? null : reuIndic(I, nome, { ...P, mes }), bons = C.bons || Li.filter(indBom).reverse(), ruins = C.ruins || Li.filter(x => !indBom(x)), fe = espDe(mes);
  let y = 0, pg = 0;
  const rod = () => { doc.setFont('X', 'normal'); doc.setFontSize(8); doc.setTextColor(115, 115, 115); doc.text('VM BARBEARIA · CNPJ 46.867.713/0001-58', M, 290); doc.text(`${nome} · página ${pg}`, W - M, 290, { align: 'right' }); };
  const pagina = () => { if(pg) { rod(); doc.addPage(); } pg++; doc.setFillColor(255, 255, 255); doc.rect(0, 0, W, 297, 'F'); doc.addImage(A.rc, 'JPEG', 0, 297 - W * 880 / 1240, W, W * 880 / 1240, 'relevoP', 'FAST'); y = 20; };
  const cabe = h => { if(y + h > 278) pagina(); };
  const tit = t => { cabe(20); y += 4; doc.setFont('X', 'bold'); doc.setFontSize(11.5); doc.setTextColor(10, 10, 10); doc.text(t, M, y); doc.setDrawColor(10, 10, 10); doc.setLineWidth(0.5); doc.line(M, y + 2, M + 12, y + 2); doc.setLineWidth(0.2); y += 9; };
  const linha = (k, v, cor) => { cabe(8); doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); doc.text(k, M, y); doc.setFont('X', 'bold'); doc.setTextColor(...(cor || COR[''])); doc.text(v, W - M, y, { align: 'right' }); doc.setDrawColor(235, 235, 235); doc.line(M, y + 2.5, W - M, y + 2.5); y += 7.5; };
  const caixa = (tag, cor, corpo) => { doc.setFontSize(10.5); const ls = doc.splitTextToSize(corpo, CW - 8), h = ls.length * 5 + 9; cabe(h); doc.setFillColor(...cor); doc.rect(M, y - 4, 1.6, h, 'F'); doc.setFont('X', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...cor); doc.text(tag, M + 5, y); y += 5; doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); doc.text(ls, M + 5, y); y += ls.length * 5 + 5; };
  const semMsg = t => (t || '').split(/(?<=\.)\s+/).filter(f => !/mensag|whats|ausentes|avis[ae]r|chamar/i.test(f)).join(' ');
  const vx = x => x.un === '/100' ? fmtNum(x.v, x.dec || 0) + ' a cada 100 atendimentos' : fmtNum(x.v, x.dec || 0) + (x.un === '%' ? '%' : '');
  // barra de porcentagem com o risco do esperado para hoje
  const barra = (yy, h, pc, cor, marca) => { doc.setFillColor(232, 232, 232); doc.rect(M, yy, CW, h, 'F'); doc.setFillColor(...cor); if(pc > 0) doc.rect(M, yy, CW * Math.min(100, pc) / 100, h, 'F'); if(marca !== null){ doc.setFillColor(10, 10, 10); doc.rect(M + CW * marca - 0.4, yy - 1, 0.8, h + 2, 'F'); } };
  pagina();
  doc.addImage(A.logoP, 'PNG', M, 12, 34, 34 * 258 / 533, 'logoVMp', 'FAST'); y = 38;
  doc.setFont('X', 'bold'); doc.setFontSize(20); doc.setTextColor(10, 10, 10); doc.text(`${pn}, o resumo da nossa conversa`, M, y); y += 7;
  { const nc = NIVEL_COR[I.nivel.k] || NIVEL_COR.base, nt = `${I.nivel.nome} · ${I.pct}%`; doc.setFontSize(9); const nw = doc.getTextWidth(nt) + 6; doc.setFillColor(...nc); doc.rect(M, y - 4, nw, 6, 'F'); doc.setTextColor(255, 255, 255); doc.text(nt, M + 3, y + 0.2);
    doc.setFont('X', 'normal'); doc.setFontSize(10); doc.setTextColor(115, 115, 115); doc.text(`${nomeMes(mes, 1)}${C.data ? ' · conversa de ' + fmtData(C.data) : ''}`, M + nw + 4, y + 0.4); y += 10; }
  // 1. onde você está
  tit('ONDE VOCÊ ESTÁ');
  if(T.meta.m){ const G = metaGeralBarb(I, T), cf = f => f[0] === 'RUIM' ? COR.down : f[0] === 'REGULAR' ? COR.mid : COR.up, cor = cf(G.fx), pc = pctMeta(G.pc, 100); y += 3;
    doc.setFont('X', 'bold'); doc.setFontSize(24); doc.setTextColor(...cor); doc.text(`${pc}%`, M, y + 2); const lw = doc.getTextWidth(`${pc}%`) + 4; doc.setFontSize(11.5); doc.setTextColor(10, 10, 10); doc.text(G.bateu ? 'Meta geral batida' : 'da sua meta geral', M + lw, y - 2.4);
    doc.setFont('X', 'normal'); doc.setFontSize(9.5); doc.setTextColor(90, 90, 90); doc.text(`resultado da sua cadeira contra a ${G.ref}`, M + lw, y + 2);
    if(G.aberto && !G.bateu){ doc.setFont('X', 'bold'); doc.setTextColor(...cor); doc.text(G.pj >= 100 ? 'No ritmo, vai bater' : G.pj >= 95 ? 'Quase lá, falta pouco' : 'Precisa acelerar', W - M, y - 2.4, { align: 'right' }); doc.setFont('X', 'normal'); doc.setTextColor(90, 90, 90); doc.text(`no ritmo de hoje fecha em ${pctMeta(G.pj, 100)}%`, W - M, y + 2, { align: 'right' }); }
    barra(y + 5, 4, G.pc, cor, G.esp ? G.esp / 100 : null); y += 15; }
  { const fC = espDe(mes), pcC = I.comissao / (MC.meta || 1) * 100, gs = [[notaPct(T.ex.nq ?? T.ex.pct), 'Extras', 34, true, T.ex], [pcC / fC / 10, 'Sua comissão', 46, true, null], [notaPct(T.pr.nq ?? T.pr.pct), 'Produtos', 34, true, T.pr]];
    gs.forEach(([v, rot, gw, mt, g], k) => { const w = CW / 3, cx = M + k * w + w / 2, top = y + (46 - gw) * 0.83; doc.addImage(relogioPNG(v, rot, mt), 'PNG', cx - gw / 2, top, gw, gw * 300 / 360);
      doc.setFont('X', 'normal'); doc.setFontSize(8.5); doc.setTextColor(90, 90, 90); doc.text(g ? (g.mq ? [`${fmtNum(g.q)} de ${fmtNum(Math.round(g.mq))}`, ...(g.fe && g.fe < 1 ? [`esperado hoje ${fmtNum(Math.round(g.mq * g.fe))}`] : [])] : g.v && g.m ? [`${brl(g.v, 0)} de ${brl(g.m, 0)}`, ...(g.fe < 1 ? [`esperado hoje ${brl(g.m * g.fe, 0)}`] : [])] : ['sem dados']) : [`${brl(I.comissao, 0)} de ${brl(MC.meta, 0)}`, ...(MC.agora ? [`esperado hoje ${brl(MC.esp, 0)}`] : [])], cx, y + 46 * 300 / 360 + 4, { align: 'center' }); });
    y += 46 * 300 / 360 + 16; }
  { const rv = retFech(I.r); if(rv !== null) linha('Taxa de retorno' + retMesTxt(I.r), `${fmtNum(rv, 0)}% · ${faixaRet(rv)[0]} · meta ${RET_META}%`, COR[faixaRet(rv)[1]]); }
  linha('Nível no plano de carreira', `${I.nivel.nome} · ${I.pct}%`);
  // 2. forte e melhorar
  // vindo do painel da reunião: todos os indicadores, separados em bom e a melhorar
  const lista = l => { for(const x of l){ const [fx] = indFx(x), cor = indBom(x) ? COR.up : ['MÉDIO', 'REGULAR'].includes(fx) ? COR.mid : COR.down, tem = x.pm !== null && x.pm !== undefined; cabe(16); doc.setFont('X', 'bold'); doc.setFontSize(10.5); doc.setTextColor(10, 10, 10); doc.text(x.t, M, y); doc.setTextColor(...cor); doc.text(`${fmtNota(notaVis(x.nota))} · ${fx}`, W - M, y, { align: 'right' });
    doc.setFont('X', 'normal'); doc.setFontSize(9.5); doc.setTextColor(90, 90, 90); doc.text(`${x.atual} · meta ${x.meta} · ${x.falta}`, M, y + 4.8);
    if(tem){ doc.setFont('X', 'bold'); doc.setTextColor(10, 10, 10); doc.text(pmTxt(x), W - M, y + 4.8, { align: 'right' }); }
    barra(y + 7, 2, tem ? x.pm : x.nota * 10, cor, tem && !x.fixo && fe < 1 ? fe : null); y += 15; } };
  cabe(34); tit('O QUE ESTÁ BOM'); if(bons.length) lista(bons); else caixa('VAMOS CONSTRUIR', COR.up, 'Neste mês nenhum indicador chegou em BOM. Com as ações combinadas, o primeiro vem rápido.');
  cabe(34); tit('O QUE PRECISA MELHORAR'); if(ruins.length) lista(ruins); else caixa('PARABÉNS', COR.up, 'Todos os seus indicadores estão bons. O próximo passo é subir de nível.');
  if(!C.bons && F && F.fraco) caixa('COMO MELHORAR', [232, 185, 0], semMsg(F.fraco.acao) || `Ofereça ${sugExtras()} a quem está na cadeira.`);
  if(C.conversa){ tit('NOSSA CONVERSA'); doc.setFontSize(10.5); for(const l of C.conversa.split('\n').flatMap(p => doc.splitTextToSize(p || ' ', CW))){ cabe(6); doc.setFont('X', 'normal'); doc.setFontSize(10.5); doc.setTextColor(38, 38, 38); doc.text(l, M, y); y += 5; } y += 3; }
  // 3. meta combinada: meta, quanto já fez e quanto por cento já bateu (pedido 28/12)
  { const N0 = v => fmtNum(Math.round(v)), un = (v, s, p) => `${N0(v)} ${Math.round(v) === 1 ? s : p}`, L3 = [['Comissão', brl(MC.meta, 0), brl(I.comissao, 0), I.comissao / (MC.meta || 1) * 100, I.comissao / ((MC.meta || 1) * fe)]];
    if(T.ex.mq) L3.push(['Serviços extras', un(T.ex.mq, 'extra', 'extras'), N0(T.ex.q), T.ex.q / T.ex.mq * 100, T.ex.nq / 100]);
    if(T.pr.mq) L3.push(['Produtos', un(T.pr.mq, 'produto', 'produtos'), N0(T.pr.q), T.pr.q / T.pr.mq * 100, T.pr.nq / 100]);
    else if(T.pr.v && T.pr.m) L3.push([MC.pr ? `Produtos (combinado: ${N0(MC.pr)})` : 'Produtos', brl(T.pr.m, 0), brl(T.pr.v, 0), T.pr.pct, T.pr.nq / 100]);
    cabe(28 + L3.length * 8); tit(PM && PM.combinada ? 'A META QUE COMBINAMOS' : 'SUA META DO MÊS'); const cx = [M + 92, M + 134, W - M];
    doc.setFont('X', 'normal'); doc.setFontSize(9); doc.setTextColor(115, 115, 115); ['Meta do mês', mes === anoMes() ? 'Já fez' : 'Fez', 'Já bateu'].forEach((t, i) => doc.text(t, cx[i], y, { align: 'right' })); y += 6;
    for(const [t, m, f, pc, rt] of L3){ doc.setFontSize(10.5); doc.setFont('X', 'normal'); doc.setTextColor(38, 38, 38); doc.text(t, M, y); doc.text(m, cx[0], y, { align: 'right' }); doc.text(f, cx[1], y, { align: 'right' }); doc.setFont('X', 'bold'); doc.setTextColor(...(rt >= .95 ? COR.up : rt >= .8 ? COR.mid : COR.down)); doc.text(pctMeta(pc, 100) + '%', cx[2], y, { align: 'right' }); doc.setDrawColor(235, 235, 235); doc.line(M, y + 2.5, W - M, y + 2.5); y += 7.5; }
    if(MC.falta && MC.agora) linha('Falta de comissão para bater', `${brl(MC.falta, 0)} · ${brl(MC.porDia, 0)} por dia`);
    if(MC.obs){ y += 3; caixa('COMBINADO', COR.up, MC.obs); } }
  if(PM) tit('PARA BATER A META, POR DIA');
  if(PM){ const D = DIAS_TRAB_MES; linha('Comissão por dia', brl(PM.com / D, 0), COR.up);
    if(PM.at) linha('Atendimentos por dia', fmtNum(PM.at / D, 1)); if(PM.ex != null) linha('Extras por dia', fmtNum(PM.ex / D, 1)); if(PM.pq) linha('Produtos por dia', fmtNum(PM.pq / D, 1));
    if(PX && PX.prox) caixa('PRÓXIMO NÍVEL', NIVEL_COR[PX.prox.n.k] || COR.up, `No ${PX.prox.n.nome} sua comissão vai para ${PX.prox.pct}%, cerca de ${brl(PX.prox.com, 0)} por mês, a partir do mês seguinte ao que você bater.${PX.prox.atDia ? ` Dá para chegar com uns ${fmtNum(PX.prox.atDia, 1)} atendimento a mais por dia, além da meta.` : ''}`); }
  // 4. combinados
  tit(C.bons ? 'O QUE VOCÊ VAI FAZER PARA MELHORAR' : 'O QUE COMBINAMOS');
  const base = (C.acoes && C.acoes.length ? C.acoes : pt.acoes).map(semMsg).filter(Boolean), extra = [`Oferecer ${sugExtras()} a pelo menos 2 clientes por dia.`, `Finalizar com a ${PRODUTO_DICA[0]} e mostrar como usar em casa: 1 venda por dia.`, CLUB_BARB ? 'Oferecer o VM Club a quem vem toda semana ou a cada 15 dias.' : 'Perguntar no começo como o cliente gosta e caprichar no acabamento.'];
  const acs = C.bons ? semClub(C.acoes) : [...semClub(base), ...extra].filter((v, i, l) => l.indexOf(v) === i).slice(0, 3).concat(C.acaoDele ? [C.acaoDele] : []);
  acs.forEach((a, i) => { doc.setFontSize(10.5); const ls = doc.splitTextToSize(a, CW - 8); cabe(ls.length * 5 + 3); doc.setDrawColor(...COR.up); doc.setLineWidth(0.4); doc.rect(M, y - 3.6, 4, 4); doc.setLineWidth(0.2); doc.setFont('X', 'normal'); doc.setTextColor(38, 38, 38); doc.text(ls, M + 7, y); y += ls.length * 5 + 2.5; });
  if(C.prox) { y += 2; linha('Próxima conversa', fmtData(C.prox) + (C.hora ? ' às ' + C.hora : '')); }
  y += 4; caixa('', [10, 10, 10], 'Acompanhe tudo no app, em Meu desempenho. Qualquer dúvida, me chama.');
  rod();
  baixarBlob(doc.output('blob'), `resumo da reunião ${nome} ${mes}.pdf`);
}
const pdfPerf = nome => pdfReuniaoEtapas(nome);
// ---- PAINEL DA REUNIÃO INDIVIDUAL (pedido 26/12): tela cheia para o dono conduzir a conversa com o barbeiro ao lado ----
// o barbeiro vê a tela: só comissão, nunca o faturamento dele. Nenhuma conta nova: tudo vem das mesmas funções do Bold Performance.
// o que foi conversado fica em metas alvo 'barb:<nome>|reuniao' (mês da conversa), dados.lista = [{ data, ref, conversa, priv, acoes: [{ t, ok }], prox, hora }]
let reu = null, reuTimer = 0;
const reuAlvo = nome => 'barb:' + nome + '|reuniao';
const reuLinha = (nome, mes) => ((metas || []).find(x => x.mes === mes && x.alvo === reuAlvo(nome)) || {}).dados?.lista || [];
const reuTodas = nome => (metas || []).filter(x => x.alvo === reuAlvo(nome)).flatMap(x => x.dados?.lista || []).sort((a, b) => a.data.localeCompare(b.data));
const periodoMes = mes => ({ k: 'm:' + mes, ini: mes + '-01', fim: mes === anoMes() ? hoje() : ultDia(mes), rot: nomeMes(mes, true), txt: mes === anoMes() ? 'parcial' : 'mês fechado', mes, mensal: true, antIni: addMes(mes, -1) + '-01', antFim: ultDia(addMes(mes, -1)) });
// todos os indicadores numa lista só, com a nota que o app já mostra nos relógios e em "Todos os indicadores"
// extras e produtos usam as faixas de meta, iguais às do velocímetro; o resto, as da nota
const indFx = x => { if(x.demeta) return faixaMeta(x.nota); const f = faixaNota(x.nota); return ['retorno', 'aval'].includes(x.k) && f[0] === 'MÉDIO' ? ['REGULAR', ...f.slice(1)] : f; }, indBom = x => ['BOM', 'ÓTIMO'].includes(indFx(x)[0]);
const pmTxt = x => x.pm === null || x.pm === undefined ? '' : `${pctMeta(x.pm, 100)}% da meta${x.fixo ? '' : ' do mês'}`;
function reuIndic(I, nome, P){
  const T = tresNums(I), N = numerosBarb(nome, P.mes), ant = addMes(P.mes, -1), rA = rowMes(nome, ant), un = k => k === 'retorno' ? '%' : '', d = k => k === 'prod' || k === 'pordia' ? 1 : 0;
  const eq = k => { const x = N && N.L.find(z => z.k === ({ retorno: 'ret', extras: 'ex', prod: 'pr', club: 'club' })[k]); return x ? x.e : null; };
  const cmp = (k, v) => { const e = eq(k), a = k === 'retorno' ? null : k === 'aval' || k === 'atend' ? null : valorInd(rA, k), taxa = k === 'extras' || k === 'prod', f = z => fmtNum(z, k === 'club' && z % 1 ? 1 : d(k)) + un(k);
    return [taxa ? `${f(v)} a cada 100 atendimentos` : '', e === null || e === undefined ? '' : 'equipe ' + f(e), a === null || a === undefined ? '' : `${nomeMes(ant)} ${f(a)}`, k === 'retorno' ? retMesTxt(I.r).replace(/^ \(|\)$/g, '') : ''].filter(Boolean).join(' · '); };
  const L = [];
  for(const [k, t, g, un1] of [['extras', 'Serviços extras', T.ex, 'extras'], ['prod', 'Produtos vendidos', T.pr, 'produtos']]){
    const v = valorInd(I.r, k), soValor = k === 'prod' && v === null && Number(I.r.fat_produtos) > 0; if((v === null && !soValor) || g.pct === null) continue;
    const pm = g.mq ? g.q / g.mq * 100 : g.pct; // quanto da meta do mês inteiro já foi
    // quantidade não importada (Rel. 13): usa o valor vendido, como o velocímetro, em vez de sumir com o indicador (28/12)
    if(soValor){ L.push({ k, t, nota: Math.round(notaPct(g.nq) * 10) / 10, atual: brl(g.v, 0), meta: brl(g.m, 0) + ' no mês', falta: g.v >= g.m ? 'meta batida' : `faltam ${brl(g.m - g.v, 0)}`, cmp: '', pm, demeta: true }); continue; }
    const nota = notaPct(g.nq ?? g.pct), esp = g.mq ? Math.round(g.mq) : null, fl = esp === null ? 0 : Math.max(0, esp - g.q);
    L.push({ k, t, nota: Math.round(nota * 10) / 10, atual: g.mq ? `${fmtNum(g.q)} ${un1}` : `${fmtNum(v, d(k))} a cada 100`, meta: esp === null ? (k === 'prod' ? '5 a cada 100' : '30 a cada 100') : fmtNum(esp) + ' no mês', falta: fl <= 0 ? 'meta batida' : `falta${fl > 1 ? 'm' : ''} ${fmtNum(fl)}`, cmp: cmp(k, v), pm, demeta: true });
  }
  for(const x of todosInd(I, nome, P)) if(x.k !== 'nota') L.push({ ...x, cmp: x.k === 'pv' ? '' : cmp(x.k, valorInd(I.r, x.k)) });
  return L.sort((a, b) => a.nota - b.nota);
}
// o que ele faz para melhorar cada indicador (só o que depende dele; mensagem para cliente é da recepção)
function reuAcoes(I, mes, L){
  const PM = planoMeta(I, mes), D = DIAS_TRAB_MES, r = I.r || {}, dp = Math.max(1, mes === anoMes() ? I.dp : D);
  const exD = PM && PM.ex ? PM.ex / D : 0, exH = Number(r.extras || 0) / dp, prS = PM && PM.pq ? PM.pq / D * 6 : 0, prH = Number(r.produtos_qtd || 0) / dp * 6;
  const T = {
    retorno: 'Perguntar no começo como o cliente gosta, caprichar no acabamento e se despedir com "te espero daqui a 20 dias".',
    extras: `${exD > exH ? `Fazer ${fmtNum(exD, 1)} extras por dia (hoje faz ${fmtNum(exH, 1)}): oferecer` : 'Oferecer'} ${sugExtras()} em todo corte, com o cliente na cadeira.`,
    prod: `${prS > prH && r.produtos_qtd != null ? `Vender ${fmtNum(prS, 1)} produtos por semana (hoje vende ${fmtNum(prH, 1)}): finalizar` : 'Finalizar'} com a ${PRODUTO_DICA[0]}, colocar na mão do cliente e mostrar como usar em casa.`,
    club: 'Oferecer o VM Club a todo cliente avulso que vem toda semana ou a cada 15 dias.',
    aval: 'Subir a nota das avaliações: perguntar no fim do corte se ficou do jeito que o cliente queria e acertar na hora.',
    atend: 'Aceitar encaixes, começar na hora marcada e manter o tempo do corte.' };
  return L.filter(x => T[x.k]).map(x => ({ k: x.k, t: T[x.k], ruim: !indBom(x) }));
}
function reuDados(){
  const P = periodoMes(reu.mes), I = infoP(reu.nome, P); if(!I.r) return { P, I, L: [], sug: [] };
  const L = reuIndic(I, reu.nome, P); return { P, I, L, bons: L.filter(indBom).reverse(), ruins: L.filter(x => !indBom(x)), sug: reuAcoes(I, reu.mes, L) };
}
function abreReuniao(nome, mes = periodoPerf().mes){
  if(!admin()) return;
  const salva = reuLinha(nome, anoMes()).find(x => x.data === hoje());
  reu = { nome, mes, r: salva ? JSON.parse(JSON.stringify(salva)) : null, est: '' };
  if(!reu.r){ const s = reuDados().sug, prox = addDias(hoje(), 14); reu.r = { data: hoje(), ref: mes, conversa: '', priv: '', acoes: s.filter(x => x.ruim).concat(s.filter(x => !x.ruim)).slice(0, 3).map(x => ({ t: x.t })), prox: new Date(prox + 'T12:00').getDay() === 0 ? addDias(prox, 1) : prox, hora: '09:00', agenda: true }; }
  if(reu.r.acoes) reu.r.acoes = semClub(reu.r.acoes);
  let el = $('#reuBox'); if(!el){ el = document.createElement('div'); el.id = 'reuBox'; el.className = 'reu'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Painel da reunião'); document.body.appendChild(el); document.documentElement.classList.add('reu-on');
    try{ if(!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {}); }catch(x){} }
  desenhaReu(true);
}
async function fechaReuniao(){
  await salvaReu(); const el = $('#reuBox'); if(el) el.remove(); document.documentElement.classList.remove('reu-on'); reu = null;
  try{ if(document.fullscreenElement) document.exitFullscreen().catch(() => {}); }catch(x){}
}
// grava sozinho 1 segundo depois da última mudança; só a linha deste barbeiro neste mês
function mudouReu(){ if(!reu) return; reu.suja = true; reuEstado('Salvando…'); clearTimeout(reuTimer); reuTimer = setTimeout(salvaReu, 1000); }
function reuEstado(t){ if(reu) reu.est = t; const e = $('#reuEst'); if(e) e.textContent = t; }
async function reuGrava(nome, mes, lista){
  const r = await sb.from('metas').upsert({ mes, alvo: reuAlvo(nome), dados: { lista }, atualizado_em: new Date().toISOString() }, { onConflict: 'mes,alvo' }).select();
  if(r.error) throw r.error; const l = r.data && r.data[0]; if(l) metas = (metas || []).filter(x => !(x.mes === mes && x.alvo === l.alvo)).concat(l);
}
async function salvaReu(){
  clearTimeout(reuTimer); if(!reu || !reu.suja) return true; const R = reu; R.suja = false; const d = JSON.parse(JSON.stringify(R.r)), m = d.data.slice(0, 7);
  try{ await reuGrava(R.nome, m, reuLinha(R.nome, m).filter(x => x.data !== d.data).concat(d)); if(reu === R && !R.suja) reuEstado('Salvo'); return true; }
  catch(x){ R.suja = true; if(reu === R) reuEstado('Não salvou'); toast('Não consegui salvar a reunião: ' + x.message); return false; }
}
function reuAcoesHTML(sug){
  const A = reu.r.acoes, tem = t => A.some(a => a.t === t), l = sug.filter(x => !tem(x.t));
  return A.map((a, i) => `<label class="reu-a on"><input type="checkbox" checked data-reutira="${i}"><span>${esc(a.t)}</span></label>`).join('') + (l.length ? `<details class="reu-mais"><summary>Outras sugestões (${l.length})</summary>${l.map(x => `<label class="reu-a"><input type="checkbox" data-reupoe="${esc(x.t)}"><span>${esc(x.t)}</span></label>`).join('')}</details>` : '');
}
function desenhaReu(topo){
  const el = $('#reuBox'); if(!el || !reu) return; const { nome, mes } = reu, y = topo ? 0 : (el.querySelector('.reu-corpo') || {}).scrollTop || 0;
  const { P, I, L, bons, ruins, sug } = reuDados(), pn = primeiro(nome), meses = mesesComDados();
  const barra = `<div class="reu-topo"><img src="logo.png" alt="VM Barbearia"><label class="reu-sel"><span>Barbeiro</span><select id="reuNome">${barbsPerf().slice().sort((a, b) => a.localeCompare(b)).map(n => `<option ${n === nome ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label><label class="reu-sel"><span>Mês</span><select id="reuMes">${(meses.includes(mes) ? meses : [mes, ...meses]).map(m => `<option value="${m}" ${m === mes ? 'selected' : ''}>${esc(nomeMes(m, 1))}</option>`).join('')}</select></label><span class="reu-est" id="reuEst" aria-live="polite">${esc(reu.est)}</span>${I.r ? `<button type="button" class="reu-pdf" data-reupdf="1">Gerar PDF</button>` : ''}<button type="button" class="reu-x" id="reuX" aria-label="Fechar o painel">✕</button></div>`;
  if(!I.r){ el.innerHTML = barra + `<div class="reu-corpo"><div class="reu-c"><p>Sem números de ${esc(nome)} em ${esc(nomeMes(mes, 1))}. Escolha outro mês.</p></div></div>`; return; }
  const MC = metaCom(I, mes), PM = planoMeta(I, mes), PX = proxDaMeta(I, PM), Z = mesaDe(nome, mes), F = fortesFracos(nome, mes), agora = MC.agora, D = DIAS_TRAB_MES;
  const proj = agora ? I.comissao / Math.max(1, I.dp) * D : I.comissao, pc = I.comissao / (MC.esp || 1) * 100, cAnt = rowMes(nome, addMes(mes, -1)) ? infoBarb(nome, addMes(mes, -1)).comissao : null;
  const cor = pc >= 100 ? 'up' : pc >= 80 ? 'mid' : 'down';
  const frase = agora ? (pc >= 100 ? `No ritmo da meta. Continuando assim, fecha o mês com ${brl(proj, 0)} de comissão.` : `Está em ${Math.round(pc)}% do esperado até hoje. Neste ritmo fecha com ${brl(proj, 0)}, e a meta é ${brl(MC.meta, 0)}.`) : pc >= 100 ? `Bateu a meta de comissão de ${nomeMes(mes, 1)}.` : `Fechou ${nomeMes(mes, 1)} em ${Math.round(pc)}% da meta de comissão. Faltaram ${brl(MC.falta, 0)}.`;
  const kp = [[brl(I.comissao, 0), agora ? 'comissão até hoje' : 'comissão do mês', cAnt ? `${nomeMes(addMes(mes, -1))}: ${brl(cAnt, 0)}` : ''], agora ? [brl(proj, 0), 'projeção do mês', `meta ${brl(MC.meta, 0)}`] : [brl(MC.meta, 0), 'meta do mês', ''], agora ? (MC.falta ? [brl(MC.porDia, 0), 'por dia para bater a meta', `${I.resta} ${I.resta === 1 ? 'dia' : 'dias'} de trabalho`] : ['Batida', 'meta de comissão', '']) : [brl(MC.falta, 0), 'faltou para a meta', ''], [fmtNota(I.nota), 'Nota Bold', faixaNota(I.nota)[0].toLowerCase()]];
  const li = x => { const [fx, fc, fb] = indFx(x), tem = x.pm !== null && x.pm !== undefined, eH = espDe(mes); return `<div class="reu-i"><div class="reu-i-t"><b>${esc(x.t)}</b><strong style="color:${fc}">${fmtNota(x.nota)} <small>${fx}</small></strong></div><i class="reu-b"><s style="width:${Math.min(100, tem ? x.pm : x.nota * 10)}%;background:${fb}"></s>${tem && !x.fixo && eH < 1 ? `<u style="left:${eH * 100}%" title="esperado para hoje"></u>` : ''}</i><p><b>${esc(x.atual)}</b> · meta ${esc(x.meta)} · ${esc(x.falta)}${pmTxt(x) ? ` · <b>${pmTxt(x)}</b>` : ''}</p>${x.cmp ? `<p class="reu-m">${esc(x.cmp)}</p>` : ''}</div>`; };
  const ms = meses.slice().reverse().filter(m => m <= mes && rowMes(nome, m)).slice(-6), serie = ms.map(m => { const J = infoBarb(nome, m); return { rotulo: nomeMes(m), v: Math.round(J.comissao), t: (J.comissao / 1000).toFixed(1).replace('.', ',') + 'k', c: 'lv-' + J.nivel.k, dica: `${nomeMes(m, 1)}: ${brl(J.comissao, 0)} de comissão · ${J.nivel.nome}` }; });
  const lev = Z ? Z.lev.filter(x => !x.stretch && x.com >= 1).sort((a, b) => b.com - a.com) : [], mais = Z ? Z.lev.filter(x => x.stretch && x.com >= 1) : [], ult = reuTodas(nome).filter(x => x.data < reu.r.data).pop();
  const dia = PM ? [['Comissão', brl(PM.com / D, 0)], PM.at ? ['Atendimentos', fmtNum(PM.at / D, 1)] : null, PM.ex != null ? ['Extras', fmtNum(PM.ex / D, 1)] : null, PM.pq ? ['Produtos', fmtNum(PM.pq / D, 1)] : null].filter(Boolean) : [];
  el.innerHTML = barra + `<div class="reu-corpo"><div class="reu-w">
    <section class="reu-cab"><div class="reu-c reu-res"><div><p class="reu-ey">Reunião individual · ${esc(nomeMes(mes, 1))}${agora ? ` · dia ${I.dp} de ${D}` : ' · mês fechado'}</p><h1>${esc(nome)}</h1>${chipNivel(I.nivel, I.pct)}</div><p class="reu-fr reu-${cor}">${esc(frase)}</p><div class="reu-kp">${kp.map(([v, t, s]) => `<div><b>${esc(v)}</b><span>${esc(t)}</span>${s ? `<small>${esc(s)}</small>` : ''}</div>`).join('')}</div></div>
      <div class="reu-c reu-rel">${tresHTML(I, 'Meta de comissão', true)}</div></section>
    ${ult && ult.acoes && ult.acoes.length ? `<section class="reu-c"><h2>O que combinamos em ${esc(fmtData(ult.data))}</h2><p class="reu-m">Marque o que ele cumpriu.</p><div class="reu-ult">${ult.acoes.map((a, i) => `<label class="reu-a${a.ok ? ' on' : ''}"><input type="checkbox" data-reuult="${i}" ${a.ok ? 'checked' : ''}><span>${esc(a.t)}</span></label>`).join('')}</div></section>` : ''}
    <section class="reu-2"><div class="reu-c reu-bt-up"><h2>O que está bom <em>${bons.length}</em></h2>${F && F.forte ? `<p class="reu-dq">Ponto forte: <b>${esc(F.forte.nome.toLowerCase())}</b>, ${Math.round(Math.abs(F.rel(F.forte)) * 100)}% acima da média da equipe.</p>` : ''}${bons.map(li).join('') || '<p>Nenhum indicador chegou em BOM neste mês. O primeiro vem com o plano abaixo.</p>'}</div>
      <div class="reu-c reu-bt-down"><h2>O que precisa melhorar <em>${ruins.length}</em></h2>${ruins.length ? `<p class="reu-dq">Comece por: <b>${esc(ruins[0].t)}</b>, o mais longe da meta.</p>` : ''}${ruins.map(li).join('') || '<p>Todos os indicadores estão bons. O próximo passo é subir de nível.</p>'}</div></section>
    <section class="reu-3"><div class="reu-c"><h2>Comissão mês a mês</h2>${barras(serie, 'Comissão por mês')}<p class="reu-m">A cor é o nível dele em cada mês.${agora ? ` ${nomeMes(mes)} vai só até hoje.` : ''}</p></div>
      <div class="reu-c"><h2>Quanto dá para ganhar a mais</h2>${lev.length ? `<p class="reu-g">+ ${brl(lev.reduce((t, x) => t + x.com, 0), 0)}</p><p class="reu-m">de comissão ${agora ? 'até hoje' : 'no mês'}, chegando no alvo do mês de cada ponto:</p>${lev.map(x => `<div class="reu-l"><span>${esc(x.nome)}</span><b>+ ${brl(x.com, 0)}</b></div>`).join('')}` : '<p>Ele já está no alvo em tudo o que o app mede.</p>'}${mais.length ? `<p class="reu-m reu-vm">E vendendo 20% a mais do que hoje:</p>${mais.map(x => `<div class="reu-l"><span>${esc(x.nome)}</span><b>+ ${brl(x.com, 0)}</b></div>`).join('')}` : ''}</div>
      <div class="reu-c"><h2>Meta e próximo nível</h2><p class="reu-g">${brl(MC.meta, 0)}</p><p class="reu-m">de comissão no mês${PM && PM.combinada ? ', meta combinada com ele' : ''}. Por dia de trabalho:</p><div class="reu-dia">${dia.map(([t, v]) => `<div><b>${v}</b><span>${t}</span></div>`).join('')}</div>${PX ? `<p class="reu-px">${PX.prox ? `No <b>${esc(PX.prox.n.nome)} (${PX.prox.pct}%)</b> a comissão vai para cerca de <b>${brl(PX.prox.com, 0)}</b> por mês.${PX.prox.atDia >= 0.05 ? ` Falta, além da meta, ${fmtNum(PX.prox.atDia, 1)} atendimento${PX.prox.atDia >= 1.95 ? 's' : ''} por dia.` : ''}${PX.prox.n.extra ? ` Também pede ${esc(PX.prox.n.extra)}.` : ''}` : 'Essa meta já é do nível mais alto.'}</p>` : ''}<button type="button" class="btn g" data-pfmetab="${esc(nome)}">${I.metaB ? 'Mudar a meta' : 'Definir a meta com ele'}</button></div></section>
    <section class="reu-c reu-plano"><h2>Plano de ação</h2><div class="reu-2b"><div><h3>O que o ${esc(pn)} vai fazer</h3><div id="reuAc">${reuAcoesHTML(sug)}</div><div class="reu-add"><input id="reuNova" maxlength="200" placeholder="Escrever outra ação" aria-label="Escrever outra ação"><button type="button" class="btn g" id="reuAdd">Adicionar</button></div></div>
      <div><label class="reu-lb">Resumo da conversa <small>sai no PDF dele</small><textarea id="reuConv" rows="4" maxlength="900" placeholder="O que vocês conversaram, o que ele disse, o que ficou decidido">${esc(reu.r.conversa)}</textarea></label>
      <label class="reu-lb">Anotação sua <small>não sai no PDF</small><textarea id="reuPriv" rows="2" maxlength="900">${esc(reu.r.priv)}</textarea></label>
      <div class="reu-dt"><label class="reu-lb">Próxima conversa<input type="date" id="reuProx" min="${hoje()}" value="${esc(reu.r.prox)}"></label><label class="reu-lb">Horário<input type="time" id="reuHora" value="${esc(reu.r.hora)}"></label></div>
      <label class="reu-a"><input type="checkbox" id="reuAg" ${reu.r.agenda ? 'checked' : ''}><span>Marcar na agenda de Reuniões ao gerar o PDF</span></label></div></div>
      <button type="button" class="btn pr reu-fim" data-reupdf="1">Gerar PDF para o ${esc(pn)}</button></section>
  </div></div>`;
  el.querySelector('.reu-corpo').scrollTop = y;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-pfreu],#reuX,[data-reupdf],#reuAdd'); if(!t) return;
  if(t.dataset.pfreu) return abreReuniao(t.dataset.pfreu);
  if(!reu) return;
  if(t.id === 'reuX') return fechaReuniao();
  if(t.id === 'reuAdd'){ const v = $('#reuNova').value.trim(); if(!v) return $('#reuNova').focus(); if(!reu.r.acoes.some(a => a.t === v)) reu.r.acoes.push({ t: v }); $('#reuNova').value = ''; $('#reuAc').innerHTML = reuAcoesHTML(reuDados().sug); return mudouReu(); }
  if(t.dataset.reupdf) reuPDF();
});
async function reuPDF(){
  const { P, bons, ruins } = reuDados(), R = reu.r, nome = reu.nome; reu.suja = true; await salvaReu();
  try{ await pdfResumoBarb(nome, { P, data: R.data, bons, ruins, conversa: R.conversa.trim(), acoes: R.acoes.map(a => a.t), prox: R.prox, hora: R.hora }); }catch(x){ return toast('Erro no PDF: ' + x.message); }
  if(R.agenda && R.prox) marcaReuInd(nome, R.prox, R.hora, R.acoes.map(a => '- ' + a.t).join('\n'));
}
// a próxima conversa vai direto para a agenda de Reuniões (pedido 07/12), sem duplicar
function marcaReuInd(n, prox, hr, det){
  const tit = 'Reunião individual · ' + nomeTela(n); if(items.some(i => i.secao === 'reunioes' && i.titulo === tit && i.data === prox)) return;
  salvar(null, { secao: 'reunioes', titulo: tit, data: prox, hora: hr || null, status: 'Agendada', detalhe: `Acompanhamento da conversa de ${fmtData(hoje())}.${det ? '\n' + det : ''}` }).then(() => toast('Marcada na agenda de Reuniões: ' + fmtData(prox) + (hr ? ' às ' + hr : ''))).catch(() => {});
}
document.addEventListener('input', e => { if(!reu) return; const k = { reuConv: 'conversa', reuPriv: 'priv', reuProx: 'prox', reuHora: 'hora' }[e.target.id]; if(k){ reu.r[k] = e.target.value; mudouReu(); } });
document.addEventListener('change', async e => {
  if(!reu) return; const t = e.target, d = t.dataset;
  if(t.id === 'reuNome'){ const n = t.value, m = reu.mes; await salvaReu(); perfBarb = n; abreReuniao(n, m); render(); }
  else if(t.id === 'reuMes'){ reu.mes = t.value; desenhaReu(true); }
  else if(t.id === 'reuAg'){ reu.r.agenda = t.checked; mudouReu(); }
  else if(d.reutira !== undefined || d.reupoe){ if(d.reupoe) reu.r.acoes.push({ t: d.reupoe }); else reu.r.acoes.splice(+d.reutira, 1); const ab = $('#reuAc details') && $('#reuAc details').open; $('#reuAc').innerHTML = reuAcoesHTML(reuDados().sug); if(ab && $('#reuAc details')) $('#reuAc details').open = true; mudouReu(); }
  else if(d.reuult !== undefined){ const u = reuTodas(reu.nome).filter(x => x.data < reu.r.data).pop(); if(!u) return; u.acoes[+d.reuult].ok = t.checked; t.closest('.reu-a').classList.toggle('on', t.checked); const m = u.data.slice(0, 7);
    try{ reuEstado('Salvando…'); await reuGrava(reu.nome, m, reuLinha(reu.nome, m)); reuEstado('Salvo'); }catch(x){ reuEstado('Não salvou'); toast('Não consegui salvar: ' + x.message); } }
});
document.addEventListener('keydown', e => { if(!reu) return; if(e.key === 'Enter' && e.target.id === 'reuNova'){ e.preventDefault(); $('#reuAdd').click(); } else if(e.key === 'Escape' && !$('#dlg').open) fechaReuniao(); });
// a meta combinada é mudada na janela de sempre; quando ela fecha, o painel mostra a conta nova
$('#dlg').addEventListener('close', () => { if(reu) desenhaReu(); });
// ---- Modo apresentação (celular ou TV): um barbeiro por vez ----
function slidesPerf(){
  const P = periodoPerf(), Is = barbsPerf().map(n => ({ n, ...infoP(n, P) })).filter(I => I.r).sort((a, b) => a.n.localeCompare(b.n));
  return { P, Is };
}
function showHTML(){
  const { P, Is } = slidesPerf(), tot = Is.length + 1, i = Math.max(0, Math.min(perfShow, tot - 1)); perfShow = i;
  const quando = P.mensal ? nomeMes(P.mes, true) : `${P.rot} · ${P.txt}`;
  let body;
  if(i === 0){
    const fat = Is.reduce((s, I) => s + I.fat, 0), ant = Is.reduce((s, I) => s + (I.fatAnt || 0), 0), meta = Is.reduce((s, I) => s + (I.metaFat || 0), 0), nota = Is.length ? Math.round(Is.reduce((s, I) => s + I.nota, 0) / Is.length * 10) / 10 : 0;
    const top = Is.slice().sort((a, b) => b.fat / (b.metaFat || 1) - a.fat / (a.metaFat || 1))[0];
    body = `<p class="pf-sh-ey">Reunião da equipe</p><h2 class="pf-sh-h">${esc(quando)}</h2><div class="pf-casa">${relogio(nota, 'Nota da barbearia', 'g')}<div class="pf-gs">${Is.map(I => relogio(I.nota, I.n, 'p')).join('')}</div></div>
      <div class="pf-sh-kp"><div><b>${brl(fat, 0)}</b><span>faturamento dos barbeiros</span></div><div><b>${meta ? Math.round(fat / meta * 100) + '%' : '–'}</b><span>da meta</span></div><div><b>${varTxt(fat, ant)}</b><span>sobre ${P.mensal ? 'o mês anterior' : 'a semana anterior'}</span></div><div><b>${fmtNota(nota)}</b><span>Nota Bold média</span></div></div>
      ${top ? `<div class="pf-sh-box pf-sh-up"><small>Destaque</small><b>${esc(top.n)}</b><span>${Math.round(top.fat / (top.metaFat || 1) * 100)}% da meta</span></div>` : ''}`;
  } else {
    const I = Is[i - 1], pt = pautaReuniao(I), pr = I.metaFat ? Math.round(I.fat / I.metaFat * 100) : 0;
    const mini = ['extras', 'prod', ...(CLUB_BARB ? ['club'] : []), 'retorno'].map(k => { const x = INDIC.find(z => z.k === k), a = avaliaInd(x, I.r); return `<div class="pf-sh-mi pf-sh-${a.c || 'x'}"><b>${a.v === null ? '–' : fmtNum(a.v, x.dec) + (x.suf || '')}</b><span>${esc({ extras: 'extras a cada 100', prod: 'produtos a cada 100', club: 'vendas VM Club', faltas: 'faltas', retorno: 'taxa de retorno' + (I.r._retMensal ? ' (mês)' : '') }[k])}</span><small>meta ${x.inv ? 'até ' : ''}${fmtNum(a.meta, a.meta < 10 && x.ritmo ? 1 : 0)}${x.suf || ''}</small></div>`; }).join('');
    body = `<div class="pf-sh-nome"><h2 class="pf-sh-h">${esc(I.n)}</h2>${chipNivel(I.nivel, I.pct)}</div>
      <p class="pf-sh-big"><b>${brl(I.fat, 0)}</b> de ${brl(I.metaFat, 0)} · <b>${pr}%</b></p><div class="pf-barra pf-sh-bar"><i class="${pr >= 100 ? '' : pr >= 80 ? 'mid' : 'down'}" style="width:${Math.min(100, pr)}%"></i></div>
      <p class="pf-sh-sub">${varTxt(I.fat, I.fatAnt)} sobre ${P.mensal ? 'o mês anterior' : 'a semana anterior'} · ${I.r.atendimentos} atendimentos</p>
      ${tresHTML(I, P.mensal ? 'Meta do mês' : 'Meta do período')}
      <div class="pf-sh-box"><small>Todos os indicadores</small>${todosHTML(I, I.n, P)}</div>
      <div class="pf-sh-2"><div class="pf-sh-box pf-sh-up"><small>Ponto forte</small><b>${esc(pt.forte)}</b></div><div class="pf-sh-box pf-sh-mid"><small>Ponto a melhorar</small><b>${esc(pt.melhorar)}</b></div></div>
      <div class="pf-sh-box"><small>3 ações ${P.mensal ? 'do mês' : 'da semana'}</small><ol>${pt.acoes.map(a => `<li>${esc(a)}</li>`).join('')}</ol></div>`;
  }
  return `<div class="pf-sh-top"><span>${esc(quando)}</span><span>${i + 1} de ${tot}</span><button type="button" id="pfShX" aria-label="Fechar">✕</button></div>
    <div class="pf-sh-body">${body}</div>
    <div class="pf-sh-nav"><button type="button" id="pfShPrev" ${i === 0 ? 'disabled' : ''}>‹ Anterior</button><button type="button" id="pfShNext" ${i === tot - 1 ? 'disabled' : ''}>Próximo ›</button></div>`;
}
function abreShow(i){
  perfShow = i; let el = document.getElementById('pfShowBox');
  if(i < 0){ if(el) el.remove(); try{ if(document.fullscreenElement) document.exitFullscreen(); }catch(x){} return; }
  if(!el){ el = document.createElement('div'); el.id = 'pfShowBox'; el.className = 'pf-show'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Apresentação'); document.body.appendChild(el); try{ el.requestFullscreen && el.requestFullscreen().catch(() => {}); }catch(x){} }
  el.innerHTML = showHTML();
}
document.addEventListener('keydown', e => { if(perfShow < 0 || !document.getElementById('pfShowBox')) return; if(e.key === 'ArrowRight' || e.key === ' ') abreShow(perfShow + 1); else if(e.key === 'ArrowLeft') abreShow(Math.max(0, perfShow - 1)); else if(e.key === 'Escape') abreShow(-1); });
document.addEventListener('fullscreenchange', () => { if(!document.fullscreenElement && perfShow >= 0 && document.getElementById('pfShowBox') && window.__pfFs) abreShow(-1); window.__pfFs = !!document.fullscreenElement; });

document.addEventListener('click', e => {
  const t = e.target.closest('[data-pfsub],[data-pfmes],[data-pfbarb],[data-pfver],[data-pfprev],#pfSaiPrev,[data-pfpdf],[data-pfres],#pfResGo,[data-meut],#pfShow,#pfPdfSem,#pfShX,#pfShPrev,#pfShNext,[data-pfpdfq],[data-pfcons],#pfPdfX,[data-ausfx],[data-pfpag],[data-pffolha],#pagGo'); if(!t) return;
  const d = t.dataset;
  if(d.pfsub){ perfSub = d.pfsub; render(); }
  else if(d.pfmes){ perfPer = d.pfmes; render(); }
  else if(t.id === 'pfShow') abreShow(0);
  else if(t.id === 'pfShX') abreShow(-1);
  else if(t.id === 'pfShPrev') abreShow(perfShow - 1);
  else if(t.id === 'pfShNext') abreShow(perfShow + 1);
  else if(t.id === 'pfPdfSem'){ const { Is, P } = slidesPerf(); $('#frm').innerHTML = `<h2>PDF da reunião</h2><p class="count">${esc(P.mensal ? nomeMes(P.mes, true) : P.rot + ' · ' + P.txt)}. Para outro período, mude o período antes.</p><div class="list"><button type="button" class="btn pr" data-pfpdfq="*">Equipe toda (${Is.length} barbeiros)</button>${Is.map(I => `<button type="button" class="btn g" data-pfpdfq="${esc(I.n)}">Só ${esc(I.n)}</button>`).join('')}</div><div class="acts"><button type="button" class="btn g" id="pfPdfX">Fechar</button></div>`; $('#dlg').showModal(); }
  else if(t.dataset.pfres){ const n = t.dataset.pfres, pr = addDias(hoje(), 14); $('#frm').innerHTML = `<h2>Resumo para ${esc(primeiro(n))}</h2><p class="count">PDF para mandar a ele depois da reunião: só a comissão, sem faturamento. Preencha o que vocês combinaram.</p>
    <label>Ação que ele escolheu (opcional)<textarea id="resAcao" rows="3" maxlength="300" placeholder="Ex.: perguntar no começo do corte como o cliente gosta e convidar para voltar em 20 dias"></textarea></label>
    <div class="two"><label>Próxima conversa<input type="date" id="resProx" value="${pr}"></label><label>Horário<input type="time" id="resHora" value="09:00"></label></div>
    <label class="chk" style="color:#0A0A0A!important"><input type="checkbox" id="resAg" checked> Marcar na agenda de Reuniões</label>
    <div class="acts"><button type="button" class="btn pr" id="pfResGo" data-n="${esc(n)}">Gerar o PDF</button><button type="button" class="btn g" id="pfPdfX">Fechar</button></div>`; $('#dlg').showModal(); }
  else if(t.id === 'pfResGo'){ const a = $('#resAcao').value.trim(), C = { data: hoje(), acaoDele: a ? 'Minha ação: ' + a : '', prox: $('#resProx').value }; $('#dlg').close(); const n = t.dataset.n, ag = $('#resAg') && $('#resAg').checked, hr = ($('#resHora') || {}).value || '';
    pdfResumoBarb(n, C).catch(x => toast('Erro no PDF: ' + x.message));
    if(ag && C.prox) marcaReuInd(n, C.prox, hr, a ? 'Ação dele: ' + a : ''); }
  else if(t.dataset.pfpdfq){ const { Is } = slidesPerf(); $('#dlg').close(); pdfReuniao(t.dataset.pfpdfq === '*' ? Is.map(I => I.n) : [t.dataset.pfpdfq]).catch(x => toast('Erro no PDF: ' + x.message)); }
  else if(t.id === 'pfPdfX') $('#dlg').close();
  else if(d.pfcons) dlgConsumo(d.pfcons, perfMes || anoMes());
  else if(d.pfpag) dlgPag(false, d.pfpag === '*' ? '' : d.pfpag);
  else if(d.pffolha) dlgPag(true);
  else if(t.id === 'pagGo'){ const m = $('#pagMes').value, n = d.folha ? '' : ($('#pagNome') || {}).value; $('#dlg').close(); pdfPagamento(m, n).catch(x => toast('Erro no PDF: ' + x.message)); }
  else if(t.dataset.ausfx){ [ausDe, ausAte] = t.dataset.ausfx.split('-').map(Number); render(); }
  else if(d.pfbarb){ perfBarb = d.pfbarb; render(); }
  else if(d.pfver){ perfBarb = d.pfver; perfSub = 'barbeiro'; render(); scrollTo(0, 0); }
  else if(d.pfprev){ perfVerComo = d.pfprev; render(); scrollTo(0, 0); }
  else if(t.id === 'pfSaiPrev'){ perfVerComo = ''; render(); }
  else if(d.pfpdf) pdfPerf(d.pfpdf).catch(x => toast('Erro no PDF: ' + x.message));
  else if(d.meut){ const k = 'vm-meu-' + hoje(); let F = {}; try{ F = JSON.parse(localStorage.getItem(k) || '{}'); }catch(x){} F[d.meut] = !F[d.meut]; try{ localStorage.setItem(k, JSON.stringify(F)); }catch(x){} t.classList.toggle('ok', !!F[d.meut]); }
});
document.addEventListener('change', e => {
  const d = e.target.dataset;
  if(e.target.id === 'pfMesSel'){ perfPer = e.target.value; if(perfPer === 'custom' && !perfDe){ const P = periodoPerf(); perfDe = P.ini; perfAte = P.fim; } render(); }
  else if(e.target.id === 'ausDe' || e.target.id === 'ausAte'){ const v = Math.max(0, Math.round(Number(e.target.value) || 0)); if(e.target.id === 'ausDe') ausDe = v; else ausAte = v; render(); }
  else if(e.target.id === 'ausBarbSel'){ ausBarb = e.target.value; render(); }
  else if(e.target.id === 'pfDe' || e.target.id === 'pfAte'){ if(e.target.id === 'pfDe') perfDe = e.target.value; else perfAte = e.target.value; render(); }
  else if(d.pfaparece) mudaBarbPerf(d.pfaparece, { perf_aparece: e.target.checked });
  else if(d.pfmin){ const v = Number(e.target.value); if(v >= 30 && v <= 60) mudaBarbPerf(d.pfmin, { comissao_min: v }); else toast('Use um número entre 30 e 60.'); }
  else if(d.pfvagas !== undefined) salvaVagas(d.pfvagas, Math.max(0, Math.round(Number(e.target.value) || 0)));
  else if(d.pfconta) mudaBarbPerf(d.pfconta, { perfil_id: e.target.value || null });
});

document.addEventListener('click', e => { if(e.target.closest('[data-csmeta]') && admin()) abrirMetasCasa(); });
document.addEventListener('click', e => { const t = e.target.closest('[data-nvsalva],[data-nvpadrao]'); if(!t || !soDono()) return; if(t.dataset.nvsalva) salvaNiveis(false); else if(confirm('Voltar os níveis para Base 35%, N1 R$ 8.000 37%, N2 R$ 12.000 38%, N3 R$ 15.000 40% e Líder R$ 17.000 45%?')) salvaNiveis(true); });

/* ================= EVENTOS ================= */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if(!b || $('#app').hidden && !b.closest('dialog')) return;
  if(b.id==='encolher'){ mini(!document.body.classList.contains('mini')); return; }
  if(b.id==='burger'){ menu(true); return; }
  if(b.id==='fechar'){ menu(false); return; }
  if(b.dataset.dfclub) gaIr(b.dataset.dfclub);
  if(b.dataset.dfnovos) filtroNovos = b.dataset.dfnovos;
  if(b.dataset.dfc) filtroCli = b.dataset.dfc;
  if(b.dataset.hojefeito){ marcaFeito(b.dataset.hojefeito); toast('Feito!'); render(); return; }
  if(b.dataset.hojedesfaz){ const f = feitosHoje(); delete f[b.dataset.hojedesfaz]; try{ localStorage.setItem(feitoKey(), JSON.stringify(f)); }catch(x){} render(); return; }
  if(b.dataset.fichabtn !== undefined){ abrirFicha(b.dataset.fichabtn, b.dataset.fichatel || ''); return; }
  if(b.dataset.fichaedita){ abrirCliente(b.dataset.fichaedita); return; }
  if(b.id === 'cmdPedir'){ b.disabled = true; pedirAtualizacao(); return; }
  if(b.id === 'cmdCancela'){ if(bCmd) sb.from('bold_comandos').update({ status: 'cancelado', etapa: 'Cancelado por você' }).eq('id', bCmd.id).then(() => carregarCmd().then(render)); return; }
  if(b.id === 'hojeTudo'){ hojeTudo = !hojeTudo; render(); return; }
  if(b.id === 'hojeVer'){ hojeVerFeitos = !hojeVerFeitos; render(); return; }
  if(b.dataset.hojeresp){ if(b.dataset.hojeresp !== 'nao') marcaFeito(b.dataset.k, b.dataset.hojeresp); $('#dlg').close(); render(); return; }
  if(b.id === 'barraMais'){ menu(true); return; }
  if(b.dataset.bgcli !== undefined){ busca = b.dataset.bgcli; filtroCli = 'todos'; buscaG = ''; tab = 'clientes'; try{ history.replaceState(null,'','#clientes'); }catch(x){} render(); scrollTo(0,0); return; }
  if(b.dataset.bgclub !== undefined){ buscaClub = b.dataset.bgclub; gaIr('todos'); buscaG = ''; tab = 'vmclub'; try{ history.replaceState(null,'','#vmclub'); }catch(x){} render(); scrollTo(0,0); return; }
  if(b.dataset.tab){ buscaG = ''; menu(false); tab = b.dataset.tab; filtro = 'abertos'; try{ history.replaceState(null,'','#'+tab); }catch(x){} render(); scrollTo(0,0); return; }
  if(b.dataset.f){ filtro = b.dataset.f; render(); return; }
  if(b.dataset.fc){ filtroCli = b.dataset.fc; render(); return; }
  if(b.dataset.id || b.dataset.open){ abrir(b.dataset.id || b.dataset.open); return; }
  if(b.id==='fab' && tab==='espera'){ abrirCliente(null,{aguardando:true}); return; }
  if(b.id==='fab' && tab==='clientes'){ abrirCliente(null); return; }
  if(b.id==='fab'){ abrir(null, tab==='painel'?'ideias':tab, tab==='reunioes'?{titulo:'Reunião mensal',data:primeiraQuinta(),hora:'09:00'}:null); return; }
  if(b.id==='agendar'){ abrir(null,'reunioes',{titulo:'Reunião mensal',data:primeiraQuinta(),hora:'09:00'}); return; }
  if(b.id==='cancel'){ $('#dlg').close(); importacao = null; bmProxFila(); return; }
  if(b.dataset.fclub){ filtroClub = b.dataset.fclub; render(); return; }
  if(b.dataset.usomes){ usoMes = b.dataset.usomes; render(); return; }
  if(b.dataset.usosub){ usoSub = b.dataset.usosub; render(); return; }
  if(b.id === 'ativarPush'){ ativarPush(); return; }
  if(b.id === 'barbCriar'){ criarBarbs(); return; }
  if(b.dataset.barbativo){ const x = barbs.find(y => y.nome === b.dataset.barbativo); if(x) mudaBarb(x.nome, { ativo: !x.ativo }); return; }
  if(b.dataset.dica){ escolheDica(b.dataset.dica, b.dataset.esc); return; }
  if(b.dataset.msgassin){ abrirMsgAssin(b.dataset.msgassin, b.dataset.sug); return; }
  if(b.id==='importarClub'){ modoArquivo = 'club'; $('#arquivo').value = ''; $('#arquivo').click(); return; }
  if(b.id==='importarAuto'){ modoArquivo = 'auto'; $('#arquivo').value = ''; $('#arquivo').click(); return; }
  if(b.dataset.imptipo){ modoArquivo = b.dataset.imptipo; $('#arquivo').value = ''; $('#arquivo').click(); return; }
  if(b.dataset.msgcanc){ abrirMsgCanc(b.dataset.msgcanc); return; }
  if(b.dataset.fnovos){ filtroNovos = b.dataset.fnovos; render(); return; }
  if(b.dataset.novper){ novPer = b.dataset.novper; if(novPer === 'datas' && !novDe){ novAte = hoje(); novDe = addDias(hoje(), -30); } render(); return; }
  if(b.dataset.novaba){ novAba = b.dataset.novaba; render(); return; }
  if(b.dataset.novlink){ const v = $('#novLink').value.trim().slice(0, 300); if(v && !/^https?:\/\//i.test(v)) return toast('O link precisa começar com https://');
    sb.from('config').upsert({ chave: 'link_agenda', valor: v }, { onConflict: 'chave' }).then(r => { if(r.error) return toast('Não salvou: ' + r.error.message); cfg.link_agenda = v; toast(v ? 'Link salvo. Já vai nas mensagens.' : 'Link removido.'); render(); }); return; }
  if(b.dataset.novo){ abrirNovo(b.dataset.novo); return; }
  if(b.dataset.msgnovo){ abrirMsgNovo(b.dataset.msgnovo); return; }
  if(b.id==='novo-ok'){ salvarNovo(b); return; }
  if(b.dataset.canc){ abrirCanc(b.dataset.canc); return; }
  if(b.id==='canc-ok' && cancAtual){ b.disabled = true; const st = $('#c-st').value, up = { status: st, obs: $('#c-obs').value.trim().slice(0,2000) };
    if(st === 'Voltou' && !cancAtual.voltou_em) up.voltou_em = new Date().toISOString();
    if(await salvarCanc(cancAtual.id, up)){ $('#dlg').close(); cancAtual = null; toast('Salvo'); render(); } else b.disabled = false; return; }
  if(b.id==='canc-del' && cancAtual){ const r = await sb.from('cancelados').delete().eq('id', cancAtual.id); if(r.error){ toast('Erro: '+r.error.message); return; } canc = canc.filter(x => x.id !== cancAtual.id); cancAtual = null; $('#dlg').close(); toast('Apagado'); render(); return; }
  if(b.dataset.modorot){ modoRot = b.dataset.modorot; render(); return; }
  if(b.dataset.diarot){ diaRot = addDias(diaRot, Number(b.dataset.diarot)); if(diaRot > hoje()) diaRot = hoje(); render(); return; }
  if(b.dataset.tar){ b.disabled = true; await marcarTarefa(b.dataset.tar); return; }
  if(b.id==='tarNova'){ abrirTarefa(null); return; }
  if(b.dataset.taredit){ abrirTarefa(b.dataset.taredit); return; }
  if(b.id==='tarOk'){ await salvarTarefa(b); return; }
  if(b.id==='tarDel' && tarAtual){ if(!b.dataset.conf){ b.dataset.conf = 1; b.textContent = 'Toque de novo para apagar'; return; } const r = await sb.from('tarefas').delete().eq('id', tarAtual.id); if(r.error){ toast('Erro: '+r.error.message); return; } tarefas = tarefas.filter(x => x.id !== tarAtual.id); tarAtual = null; $('#dlg').close(); toast('Tarefa apagada'); render(); return; }
  if(b.dataset.fbver){ verFeedback(b.dataset.fbver); return; }
  if(b.dataset.fbnovo){ abrirFeedback(b.dataset.fbnovo); return; }
  if(b.dataset.fbedita){ $('#dlg').close(); abrirFeedback(b.dataset.fbedita); return; }
  if(b.dataset.nota){ $('#frm').querySelectorAll('.nota').forEach(x => x.classList.toggle('on', x === b)); return; }
  if(b.id==='fbOk'){ await enviarFeedback(b); return; }
  if(b.dataset.find){ filtroInd = b.dataset.find; render(); return; }
  if(b.id==='indNovo'){ abrirIndNovo(); return; }
  if(b.id==='indOk'){ await salvarIndNovo(b); return; }
  if(b.dataset.ind){ abrirInd(b.dataset.ind); return; }
  if(b.id==='indSalva'){ await salvarInd(b); return; }
  if(b.dataset.msgind){ abrirMsgInd(b.dataset.msgind); return; }
  if(b.id==='indCfg'){ abrirIndCfg(); return; }
  if(b.id==='cfgOk'){ await salvarCfg(b); return; }
  if(b.id==='indDel' && indAtual){ if(!b.dataset.conf){ b.dataset.conf = 1; b.textContent = 'Toque de novo para apagar'; return; } const r = await sb.from('indicacoes').delete().eq('id', indAtual.id); if(r.error){ toast('Erro: '+r.error.message); return; } indic = indic.filter(x => x.id !== indAtual.id); indAtual = null; $('#dlg').close(); toast('Apagado'); render(); return; }
  if(b.dataset.fcomp){ filtroComp = b.dataset.fcomp; render(); return; }
  if(b.id==='compNovo'){ abrirCompra(null); return; }
  if(b.dataset.comp){ abrirCompra(b.dataset.comp); return; }
  if(b.dataset.urgc){ $('#frm').querySelectorAll('.ug').forEach(x => x.classList.toggle('on', x === b)); return; }
  if(b.dataset.tipoc){ $('#frm').querySelectorAll('.tp').forEach(x => x.classList.toggle('on', x === b)); return; }
  if(b.id==='compOk'){ await salvarCompra(b); return; }
  if(b.dataset.compok){ b.disabled = true; await resolverCompra(b.dataset.compok); return; }
  if(b.id==='compDel' && compAtual){ if(!b.dataset.conf){ b.dataset.conf = 1; b.textContent = 'Toque de novo para apagar'; return; } const r = await sb.from('compras').delete().eq('id', compAtual.id); if(r.error){ toast('Erro: '+r.error.message); return; } compras = compras.filter(x => x.id !== compAtual.id); compAtual = null; $('#dlg').close(); toast('Apagado'); render(); return; }
  if(b.dataset.per){ relPer = b.dataset.per; render(); return; }
  if(b.id==='relGerar'){ b.disabled = true; try{ await gerarRelatorio(relPer, relData || hoje(), admin() ? ($('#relPessoa')?.value || null) : eu.id); }catch(x){ toast('Erro ao gerar o PDF: ' + (x.message || x)); } b.disabled = false; return; }
  if(b.dataset.pdfdia){ b.disabled = true; try{ await gerarRelatorio('Dia', b.dataset.pdfdia, b.dataset.pdfpessoa || eu.id); }catch(x){ toast('Erro ao gerar o PDF: ' + (x.message || x)); } b.disabled = false; return; }
  if(b.id==='relBaixar'){ baixarUltimo(); return; }
  if(b.id==='relShare'){ await compartilharUltimo(); return; }
  if(b.dataset.relabre){ const w = window.open('', '_blank'); const r = await sb.storage.from('relatorios').createSignedUrl(b.dataset.relabre, 600); if(r.data?.signedUrl){ if(w) w.location = r.data.signedUrl; else location.href = r.data.signedUrl; } else { if(w) w.close(); toast('Não consegui abrir o PDF.'); } return; }
  if(b.id==='club-ok'){ await confirmaContratos(b); return; }
  if(b.dataset.msgcli){ abrirMensagens(b.dataset.msgcli, b.dataset.sug); return; }
  if(b.dataset.cli){ abrirCliente(b.dataset.cli); return; }
  if(b.dataset.espera){ try{ await salvarCliente(b.dataset.espera, {aguardando:true, aguardando_desde:new Date().toISOString()}); toast('Colocado na lista de espera'); const c = clientes.find(x => x.id === b.dataset.espera); registraContato('Lista de espera', 'Entrou na espera', c?.nome, c?.telefone); }catch(x){} return; }
  if(b.dataset.agendado){ try{ await salvarCliente(b.dataset.agendado, {aguardando:false, aguardando_desde:null}); toast('Saiu da lista de espera'); const c = clientes.find(x => x.id === b.dataset.agendado); registraContato('Lista de espera', 'Agendado', c?.nome, c?.telefone); }catch(x){} return; }
  if(b.id==='importar'){ modoArquivo = 'clientes'; $('#arquivo').value = ''; $('#arquivo').click(); return; }
  if(b.id==='i-ok'){ await confirmaImportacao(b); return; }
  if(b.id==='cdel'){ if(!cliDel){ cliDel = true; b.textContent = 'Toque de novo para apagar'; return; } $('#dlg').close();
    const r = await sb.from('clientes').delete().eq('id', cliAtual.id).select(); if(r.error || !r.data?.length){ toast('Não foi possível apagar.'); return; } clientes = clientes.filter(x => x.id !== cliAtual.id); guardaCacheCli(null);
    clientes = clientes.filter(c => c.id !== cliAtual.id); render(); toast('Cliente apagado'); return; }
  if(b.id==='trocaSenha'){ menu(false); atual = null; cliAtual = null; cliMsg = null;
    $('#frm').innerHTML = `<h2>Trocar <span style="color:var(--teal)">senha</span></h2>
    <label>Senha nova<input id="s1" type="password" minlength="6" autocomplete="new-password"></label>
    <label>Repita a senha nova<input id="s2" type="password" minlength="6" autocomplete="new-password"></label>
    <div class="err" id="serr" style="text-align:left"></div>
    <div class="acts"><div></div><div><button type="button" class="btn g" id="cancel">Cancelar</button><button type="button" class="btn t" id="senha-ok">Salvar senha</button></div></div>`;
    $('#dlg').showModal(); return; }
  if(b.id==='senha-ok'){ const a = $('#s1').value, c = $('#s2').value;
    if(a.length < 6){ $('#serr').textContent = 'A senha precisa ter pelo menos 6 caracteres.'; return; }
    if(a !== c){ $('#serr').textContent = 'As duas senhas não são iguais.'; return; }
    b.disabled = true; const r = await sb.auth.updateUser({ password: a }); b.disabled = false;
    if(r.error){ $('#serr').textContent = traduz(r.error.message); return; }
    $('#dlg').close(); toast('Senha alterada!'); return; }
  if(b.id==='sair'){ try{ localStorage.removeItem(CACHE_CLI); }catch(x){} sb.auth.signOut(); return; }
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
  if(b.dataset.aprov) return perfilAcao(b.dataset.aprov, {aprovado:true, papel: document.querySelector(`select[data-aprovpapel="${b.dataset.aprov}"]`)?.value || 'equipe'}, 'Acesso liberado');
  if(b.dataset.bloq) return perfilAcao(b.dataset.bloq, {aprovado:false}, 'Acesso bloqueado');
  if(b.dataset.recusa) return perfilAcao(b.dataset.recusa, null, 'Pedido recusado');
});
$('#frm').addEventListener('submit', async e => {
  e.preventDefault(); if(cliAtual){ await salvarFormCliente(); return; } if(!atual) return; const o = ler(); if(!o.titulo) return; $('#ok').disabled = true;
  try{ await salvar(atual.id, o); $('#dlg').close(); toast('Salvo'); }catch(x){ $('#ok').disabled = false; }
});
$('#scrim').addEventListener('click', () => menu(false));
document.addEventListener('change', e => { if(e.target.dataset && e.target.dataset.barbtel !== undefined){ const t = normTel(e.target.value); mudaBarb(e.target.dataset.barbtel, { telefone: t || '' }); } });
document.addEventListener('change', e => { if(e.target.id === 'finDe' || e.target.id === 'finAte'){ if(e.target.id === 'finDe') finDe = e.target.value; else finAte = e.target.value; render(); } });
document.addEventListener('change', e => { if(e.target.id === 'relData'){ relData = e.target.value || hoje(); render(); } if(e.target.id === 'relPessoa'){ relPessoa = e.target.value; } });
document.addEventListener('change', e => { if(e.target.id === 'novDe' || e.target.id === 'novAte'){ novDe = $('#novDe').value; novAte = $('#novAte').value; if(novDe && novAte) render(); } });
document.addEventListener('change', e => { const sel = e.target.closest('select[data-papel]'); if(!sel) return;
  if(sel.value === 'dono' && !confirm('Dar a função de DONO para essa pessoa? Ela vai ver e mexer em tudo, igual a você: Financeiro, Fluxo de caixa, Contas a pagar, comissões e a Equipe.')){ render(); return; }
  mudaPerfil(sel.dataset.papel, {papel: sel.value, acessos: null}, sel.value === 'dono' ? 'Agora essa pessoa é dono também' : 'Perfil atualizado'); });
document.addEventListener('click', e => { if(e.target.closest('a[data-fecha]')) setTimeout(() => $('#dlg').close(), 300); });
document.addEventListener('click', e => { const a = e.target.closest('a[data-lo]'); if(a) registraContato(a.dataset.lo, a.dataset.lt, a.dataset.ln, a.dataset.lp); });
document.addEventListener('click', e => { const a = e.target.closest('a[data-indcont]'); if(!a) return; const i = indic.find(x => x.id === a.dataset.indcont); if(!i) return;
  const up = { contatado_em: new Date().toISOString() }; if(i.status === 'Veio') up.status = 'Contatado'; gravaInd(i.id, up).then(ok => { if(ok) setTimeout(render, 350); }); });
document.addEventListener('click', e => { const a = e.target.closest('a[data-canccont]'); if(!a) return; const c = canc.find(x => x.id === a.dataset.canccont); if(!c) return;
  const up = { contatado_em: new Date().toISOString() }; if(c.status === 'A contatar') up.status = 'Contatado';
  salvarCanc(c.id, up).then(ok => { if(ok) setTimeout(render, 350); }); });
document.addEventListener('click', e => { const a = e.target.closest('a[data-wa]'); if(!a) return; const id = a.dataset.wa;
  const agora = new Date().toISOString(), up = {ultimo_contato: agora}, c = clientes.find(x => x.id === id);
  if(a.dataset.modelo === 'club' && c && !c.vm_club){ up.vm_club = 'convidado'; up.convidado_em = agora; }
  sb.from('clientes').update(up).eq('id', id).then(r => { if(!r.error && c){ Object.assign(c, up); } });
  if($('#dlg').open && cliMsg) setTimeout(() => { $('#dlg').close(); cliMsg = null; render(); }, 300); });
document.addEventListener('input', e => { if(e.target.id === 'busca'){ busca = e.target.value; $('#clist').innerHTML = listaClientes(); }
  if(e.target.id === 'buscaClub'){ buscaClub = e.target.value; $('#clublist').innerHTML = gaAba === 'saidas' ? gaListaSai(gaDados()) : listaClub(); } });
$('#arquivo').addEventListener('change', e => { const f = e.target.files[0]; if(f) lerArquivo(f); });
document.addEventListener('dragover', e => { if(tab !== 'importar' || !$('.drop')) return; e.preventDefault(); $('.drop').classList.add('on'); });
document.addEventListener('dragleave', e => { if(!e.relatedTarget && $('.drop')) $('.drop').classList.remove('on'); });
document.addEventListener('drop', e => { if(tab !== 'importar' || !$('.drop')) return; e.preventDefault(); $('.drop').classList.remove('on'); const f = e.dataTransfer?.files?.[0]; if(f){ modoArquivo = 'auto'; lerArquivo(f); } });
addEventListener('keydown', e => { if(e.key==='Escape') menu(false); });
$('#dlg').addEventListener('click', e => { if(e.target === $('#dlg')) $('#dlg').close(); });
addEventListener('hashchange', () => { const h = location.hash.slice(1); if((ABAS.includes(h)||SEC[h]) && pode(h)){ tab = h; render(); } });

/* ================= INÍCIO ================= */
let iniciando = false;
async function iniciar(){
  let m = false; try { m = localStorage.getItem('vm-menu-mini') === '1'; } catch(e){}
  mini(m);
  if(iniciando) return; iniciando = true;
  try{
    const { data:{ session } } = await sb.auth.getSession();
    if(recuperando && session){ telaNovaSenha(); return; }
    if(recuperando && !session && /error/.test(location.hash)){ recuperando = false; modo = 'entrar'; telaLogin('O link expirou ou já foi usado. Peça um novo em “Esqueci minha senha”.'); try{ history.replaceState(null,'',location.pathname); }catch(x){} return; }
    if(!session){ eu = null; if(canal){ sb.removeChannel(canal); canal = null; } telaLogin(); return; }
    const r = await sb.from('perfis').select('*').eq('id', session.user.id).maybeSingle();
    if(r.error){ telaLogin('Não foi possível carregar seu perfil. O banco já foi configurado? ('+r.error.message+')'); return; }
    eu = r.data || {id:session.user.id, nome:session.user.email, aprovado:false, papel:'equipe'};
    if(!eu.aprovado){ telaAguardando(); return; }
    if(!pode(tab)) tab = 'hoje';
    if(admin() && tab === 'hoje' && !location.hash.slice(1)) tab = 'painel'; // o dono abre no Dashboard
    $('#auth').hidden = true; $('#app').hidden = false;
    $('#who').innerHTML = `<span class="nm">${esc(eu.nome)}${' · ' + (PAPEIS[eu.papel] || 'Barbeiro').toLowerCase()}</span><span class="foot-btns"><button id="trocaSenha" type="button" title="Trocar senha">${IC(ICONES.senha)}<span class="tx">Trocar senha</span></button><button id="sair" type="button" title="Sair">${IC(ICONES.sair)}<span class="tx">Sair</span></button></span>`;
    await Promise.all([carregar(), carregarClientes(), carregarAssin(), carregarRotina(), carregarCompras(), carregarIndic(), carregarNovos(), carregarContatos(), carregarMetas(), gestao() ? carregarRelLista() : null]); render();
    if(!canal) canal = sb.channel('vm').on('postgres_changes', {event:'*', schema:'public', table:'itens'}, agendaRecarga).subscribe();
  } finally { iniciando = false; }
}

// ===== Site dos planos (contador de visitas e cliques da landing /p) — só dono e admin =====
let siteP = 'hoje', siteTabAnt = '', sitePg = 'planos', siteRes = null, siteAp = null, siteCarr = false, siteErr = '';
const SITE_INICIO = 'https://barbeariavm.com.br/', SITE_URL = 'https://barbeariavm.com.br/p', SITE_LINKS = 'https://barbeariavm.com.br/links', SITE_PRIMEIRA = 'https://barbeariavm.com.br/primeira-vez';
const sitePadrao = () => sitePg === 'pesquisa' || sitePg === 'nps' ? '30' : 'hoje'; // as pesquisas têm pouco movimento por dia
function sitePer(){ const h = hoje(), d = new Date(h + 'T12:00');
  if(siteP === 'hoje') return [h, h];
  if(siteP === 'ontem'){ d.setDate(d.getDate() - 1); const o = iso(d); return [o, o]; }
  if(siteP === 'mes') return [h.slice(0, 8) + '01', h];
  if(siteP === 'mesant'){ const a = new Date(d.getFullYear(), d.getMonth() - 1, 1), b = new Date(d.getFullYear(), d.getMonth(), 0); return [iso(a), iso(b)]; }
  const n = +siteP || 7; d.setDate(d.getDate() - (n - 1)); return [iso(d), h]; }
async function siteCarregar(){
  if(siteCarr) return; siteCarr = true; siteErr = '';
  const [a, b] = sitePer(), [r, ap] = await Promise.all([sb.rpc('site_resumo', { ini: a, fim: b, pg: sitePg }), sb.rpc('site_aparelhos', { ini: a, fim: b, pg: sitePg })]);
  siteAp = ap.error ? (/site_aparelhos|function|schema cache/i.test(ap.error.message || '') ? 'sql' : 'erro') : (ap.data || []);
  siteCarr = false;
  if(r.error){ siteRes = null; siteErr = /site_resumo|function|schema cache/i.test(r.error.message || '') ? 'sql' : (r.error.message || 'erro'); }
  else siteRes = r.data || {};
  if(tab === 'site') render();
}
function viewSite(){
  const cab = `<div class="hd"><div><p class="eyebrow">Só dono e admin</p><h1>Site e <em>links</em></h1></div></div>${brush}`;
  const per = [['hoje','Hoje'],['ontem','Ontem'],['7','7 dias'],['30','30 dias'],['mes','Este mês'],['mesant','Mês passado']];
  const IN = sitePg === 'site', LK = IN || sitePg === 'links', PV = sitePg === 'primeira', BV = sitePg === 'boasvindas', PQ = sitePg === 'pesquisa', NP = sitePg === 'nps';
  const topo = `<div class="pf-chips">${[['site','Site completo'],['planos','Site dos planos'],['links','Links da bio'],['primeira','Primeira vez'],['boasvindas','Boas-vindas VM Club'],['pesquisa','Pesquisa cliente novo'],['nps','Pesquisa NPS']].map(([k, n]) => `<button type="button" data-sitepg="${k}" aria-pressed="${sitePg === k}">${n}</button>`).join('')}</div>
    ${NP ? `<div class="pq-link"><div><b>Link da pesquisa NPS</b><code>${esc(npsLink(''))}</code></div><div class="pq-bts"><button type="button" class="btn t" data-fmcopiar="nps">Copiar link</button><button type="button" class="btn g" data-sitenps="enviar">Enviar para os clientes</button><button type="button" class="btn g" data-sitenps="resultado">Ver resultado completo</button></div></div>` : PQ ? `<div class="pq-link"><div><b>Link da pesquisa</b><code>${esc(pesqLink(''))}</code></div><div class="pq-bts"><button type="button" class="btn t" data-sitecopia="pq">Copiar link</button><button type="button" class="btn g" data-sitepesq="enviar">Enviar para um cliente</button><button type="button" class="btn g" data-sitepesq="respostas">Ver respostas completas</button></div></div>` : BV ? '' : `<div class="pf-acts pf-topo"><a class="btn pr" href="${IN ? SITE_INICIO : PV ? SITE_PRIMEIRA : LK ? SITE_LINKS : SITE_URL}" target="_blank" rel="noopener">Abrir ${IN ? 'o site' : PV ? 'a página' : LK ? 'a página de links' : 'o site'}</a>${IN ? `<button type="button" class="btn t" data-sitecopia="site">Copiar link do site</button>` : PV ? `<button type="button" class="btn t" data-sitecopia="pv">Copiar link para o story</button>` : LK ? `<button type="button" class="btn t" data-sitecopia="bio">Copiar link da bio</button>` : `<button type="button" class="btn t" data-sitecopia="ig">Copiar link do Instagram</button><button type="button" class="btn t" data-sitecopia="wa">Copiar link do WhatsApp</button>`}</div>`}
    <div class="pf-chips">${per.map(([k, n]) => `<button type="button" data-sitep="${k}" aria-pressed="${siteP === k}">${n}</button>`).join('')}</div>`;
  if(PQ) return cab + topo + sitePesqHTML();
  if(NP) return cab + topo + siteNpsHTML();
  if(siteErr === 'sql') return cab + topo + `<div class="empty">Falta preparar o contador no banco.<br>Rode o arquivo <b>schema-site-planos.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(siteErr) return cab + topo + `<div class="empty">Não consegui ler os números agora (${esc(siteErr)}).</div>`;
  if(!siteRes){ siteCarregar(); return cab + topo + carregandoHTML('Contando as visitas'); }
  if(IN && !(siteRes.versao >= 5)) return cab + topo + `<div class="empty">Falta preparar este contador no banco.<br>Rode o arquivo <b>schema-site-completo.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(BV && !(siteRes.versao >= 2)) return cab + topo + `<div class="empty">Falta preparar este contador no banco.<br>Rode o arquivo <b>schema-site-pesquisa.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  const R = siteRes, ev = R.eventos || [], dias = R.dias || [];
  const soma = (t, f) => ev.filter(x => x.tipo === t && (!f || f(x.detalhe))).reduce((s, x) => s + (x.n || 0), 0);
  const pess = (t) => { const m = ev.filter(x => x.tipo === t); return m.length ? Math.max(...m.map(x => x.p || 0)) : 0; };
  const visitas = soma('visita'), pessoas = R.pessoas || 0, viu = pess('viu_planos'), ass = soma('assinar'), wa = soma('whatsapp');
  const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '–';
  const kpL = [[visitas, 'visitas', 'vezes que a página foi aberta'], [pessoas, 'pessoas', 'aparelhos diferentes'], [soma('agendar'), 'cliques em Agendar', pct(soma('agendar'), pessoas) + ' sobre as pessoas'], [soma('planos'), 'foram ver o VM Club', pct(soma('planos'), pessoas) + ' sobre as pessoas'], [wa, 'cliques no WhatsApp', '']];
  const kpP = [[visitas, 'visitas', 'vezes que a página foi aberta'], [pessoas, 'pessoas', 'aparelhos diferentes'], [viu, 'leram a história', pct(viu, pessoas) + ' das pessoas'], [soma('agendar'), 'cliques em Agendar', pct(soma('agendar'), pessoas) + ' sobre as pessoas'], [wa, 'cliques no WhatsApp', ''], [pess('curtiu'), 'curtiram a história', '']];
  const kpB = [[visitas, 'aberturas', 'vezes que a página foi aberta'], [pessoas, 'pessoas', 'aparelhos diferentes'], [soma('agendar'), 'cliques em Agendar', pct(soma('agendar'), pessoas) + ' sobre as pessoas'], [soma('contrato'), 'abriram o contrato', ''], [wa, 'cliques no WhatsApp', '']];
  const kp = BV ? kpB : PV ? kpP : LK ? kpL : [[visitas, 'visitas', 'vezes que o site foi aberto'], [pessoas, 'pessoas', 'aparelhos diferentes'], [viu, 'viram os planos', pct(viu, pessoas) + ' das pessoas'], [ass, 'cliques em Assinar', pct(ass, pessoas) + ' sobre as pessoas'], [wa, 'cliques no WhatsApp', 'todos os botões']];
  const ct = Array.isArray(siteAp) ? siteAp.filter(x => x.segundos) : [];
  if(ct.length) kp.push([siteTempo(ct.reduce((s, x) => s + +x.segundos, 0) / ct.length), 'tempo médio', 'por pessoa na página']);
  const mx = Math.max(1, ...dias.map(d => d.visitas || 0));
  const barras = dias.length ? `<div class="site-bars">${dias.map(d => `<div title="${esc(fmtData(d.dia))}: ${d.visitas} visitas, ${d.pessoas} pessoas"><i style="height:${Math.max(3, Math.round((d.visitas || 0) / mx * 78))}%"></i><b>${d.visitas || 0}</b><small>${esc(String(d.dia).slice(8, 10))}/${esc(String(d.dia).slice(5, 7))}</small></div>`).join('')}</div>` : '';
  const PL = { start: 'Start', prime: 'Prime', black: 'Black' }, TP = { corte: 'Corte', corte_barba: 'Corte e barba', barba: 'Barba' };
  const planos = {}; for(const x of ev.filter(x => x.tipo === 'assinar' && x.detalhe !== 'final')){ const [p, t] = String(x.detalhe).split(':'); const k = (PL[p] || p) + (t ? ' · ' + (TP[t] || t) : ''); planos[k] = (planos[k] || 0) + x.n; }
  const fin = soma('assinar', d => d === 'final'); if(fin) planos['Botão do fim da página'] = fin;
  const NOME = { agendar: 'Agendar horário', planos: 'Conheça o VM Club', whatsapp: 'Falar no WhatsApp', servicos: 'Abriu a aba Serviços', instagram: 'Instagram', mapa: 'Abrir no mapa', avaliacoes: 'Avaliações do Google', galeria: 'Abriu foto da galeria', tipo: 'Trocou Corte / Corte e barba / Barba', curtiu: 'Curtiu a história', contrato: 'Ver o contrato', extras: 'Conhecer os serviços extras', historia: 'Conhecer a história', contato: 'Salvar contato' };
  const outros = Object.keys(NOME).filter(k => LK || PV || BV || (k !== 'agendar' && k !== 'planos' && k !== 'whatsapp')).map(k => [NOME[k], soma(k)]).filter(x => x[1]);
  const WAN = { topo: 'Topo da página', final: 'Fim da página', flutuante: 'Botão verde flutuante' };
  const was = {}; for(const x of ev.filter(x => x.tipo === 'whatsapp')){ const k = WAN[x.detalhe] || (/^plano /.test(x.detalhe) ? 'Dúvida no plano ' + (PL[x.detalhe.slice(6)] || x.detalhe.slice(6)) : x.detalhe); was[k] = (was[k] || 0) + x.n; }
  const ORI = { direto: 'Link direto (WhatsApp, digitado)', whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook', google: 'Google', status: 'Status do WhatsApp', site: 'Site da barbearia', bio: 'Links da bio', primeira: 'Página Primeira vez', outro: 'Outros sites' };
  const ori = (R.origens || []).map(x => [ORI[x.origem] || x.origem || 'Direto', x.p]).sort((a, b) => b[1] - a[1]);
  // Leitura do período: só aparece depois que o banco manda os campos novos (schema-site-tempo.sql)
  const cartao = (tit, L) => L.length ? `<h3 class="site-h">${tit}</h3><div class="list">${L.map(([n, q]) => `<div class="pessoa"><span>${esc(n)}</span><b>${esc(String(q))}</b></div>`).join('')}</div>` : '';
  let extra = '';
  if(R.visitantes){
    const VT = R.visitantes, hs = R.horas || [], mh = Math.max(1, ...hs.map(x => x.n)), hn = Object.fromEntries(hs.map(x => [x.h, x.n])), h0 = Math.min(...hs.map(x => x.h)), h1 = Math.max(...hs.map(x => x.h));
    const hB = []; for(let h = h0; h <= h1; h++) hB.push(`<div title="${h}h: ${hn[h] || 0} visitas"><i style="height:${hn[h] ? Math.max(3, Math.round(hn[h] / mh * 78)) + '%' : '0;min-height:0'}"></i><b>${hn[h] || ''}</b><small>${h}h</small></div>`);
    const DS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'], ds = {}; for(const d of dias){ const k = new Date(d.dia + 'T12:00').getDay(); (ds[k] = ds[k] || []).push(d.visitas || 0); }
    const sem = dias.length >= 7 ? Object.entries(ds).map(([k, v]) => [DS[k], Math.round(v.reduce((a, b) => a + b, 0) / v.length)]).sort((a, b) => b[1] - a[1]) : [];
    const ac = PV || LK || BV ? 'clicou em Agendar' : 'clicou em Assinar';
    extra = cartao('Quem visitou', [['Pessoas novas', `${R.novos} (${pct(R.novos, VT)})`], ['Já tinham visitado antes', `${VT - R.novos} (${pct(VT - R.novos, VT)})`], ['Saíram sem clicar em nada', `${R.sem_clique} (${pct(R.sem_clique, VT)})`]])
      + (hs.length ? `<h3 class="site-h">Visitas por horário</h3><div class="site-bars">${hB.join('')}</div>` : '')
      + cartao('Média de visitas por dia da semana', sem)
      + (BV ? '' : cartao('De cada origem, quem ' + ac, (R.origens || []).filter(x => x.p).sort((a, b) => b.p - a.p).map(x => [ORI[x.origem] || x.origem || 'Direto', `${x.ag || 0} de ${x.p} (${pct(x.ag || 0, x.p)})`])));
  }
  const lista = (tit, arr) => `<h3 class="site-h">${tit}</h3><div class="list">${arr.length ? arr.sort((a, b) => b[1] - a[1]).map(([n, q]) => `<div class="pessoa"><span>${esc(n)}</span><b>${q}</b></div>`).join('') : '<div class="empty">Nada ainda nesse período.</div>'}</div>`;
  const duv = ev.filter(x => x.tipo === 'duvida').reduce((s, x) => s + x.n, 0);
  return cab + topo + `<div class="kpis">${kp.map(([v, t, s2]) => `<div class="kpi"><strong>${v}</strong><span>${t}</span><small>${s2}</small></div>`).join('')}</div>
    ${barras ? `<h3 class="site-h">Visitas por dia</h3>${barras}` : ''}
    ${BV ? lista('Pessoas que abriram, por plano', ev.filter(x => x.tipo === 'plano').map(x => [nomePlanoBV(x.detalhe), x.p])) + lista('Cliques em cada botão', outros.concat(duv ? [['Abriu uma pergunta de Bom saber', duv]] : [])) : PV ? lista('Cliques em cada botão', outros.concat(soma('agendar', d => d === 'fixo') ? [['Agendar (barra fixa embaixo)', soma('agendar', d => d === 'fixo')]] : [])) : LK ? lista('Cliques em cada botão', outros.concat(soma('duvida', d => d === 'primeira') ? [['Primeira vez na VM?', soma('duvida', d => d === 'primeira')]] : [], soma('duvida', d => d === 'vaga') ? [['Trabalhe conosco', soma('duvida', d => d === 'vaga')]] : [], IN && ass ? [['Assinar agora (planos)', ass]] : [], IN && soma('duvida', d => /^\d+$/.test(d)) ? [['Abriu uma pergunta', soma('duvida', d => /^\d+$/.test(d))]] : [])) : lista('Cliques em Assinar agora', Object.entries(planos)) + lista('Cliques no WhatsApp', Object.entries(was))}
    ${BV ? '' : lista('De onde as pessoas vieram', ori)}
    ${LK || PV || BV ? '' : lista('Outros cliques', outros.concat(duv ? [['Abriu uma dúvida do FAQ', duv]] : []))}
    ${extra}
    ${siteApHTML()}
    <p class="count">Não guarda nome, telefone nem IP de ninguém. "Pessoas" conta aparelhos diferentes. O tempo só conta com a página aberta na tela e para depois de 1 minuto sem mexer. Para saber de onde veio, use os links copiados acima no Instagram e no WhatsApp. Abra o site uma vez com <b>?teste=1</b> no fim do link para os seus testes não contarem nesse aparelho.</p>`;
}
// Pesquisa do cliente novo: respostas e envios vêm da própria pesquisa; só as aberturas vêm do contador
function sitePesqHTML(){
  if(!siteRes && !siteErr) siteCarregar();
  if(!pesqOk) return `<div class="empty">Falta preparar a pesquisa no banco.<br>Rode o arquivo <b>schema-pesquisa-clientes-novos.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(!pesqCarr || (!siteRes && !siteErr)) return carregandoHTML('Contando as respostas');
  const [a, b] = sitePer(), noP = t => { const d = diaSP(t); return d >= a && d <= b; };
  const resp = pesqResp.filter(x => noP(x.criado_em)), env = pesqConv.filter(c => noP(c.criado_em)), falta = env.filter(c => !pesqResp.some(r => r.token === c.token));
  const conta = siteRes && siteRes.versao >= 3, ab = conta ? (siteRes.eventos || []).filter(x => x.tipo === 'visita').reduce((s, x) => s + x.n, 0) : 0;
  const hr = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).replace(',', '');
  const ns = resp.map(x => pesqInfo(x).nota).filter(n => n !== null), pct = (n, t) => t ? Math.round(n / t * 100) + '%' : '–';
  const kp = [[env.length, 'enviadas', 'com o link pessoal'], ...(conta ? [[ab, 'aberturas', `${siteRes.visitantes || 0} aparelhos diferentes`]] : []), [resp.length, 'responderam', ''], [falta.length, 'não responderam', env.length ? pct(falta.length, env.length) + ' das enviadas' : ''], [ns.length ? (ns.reduce((s, n) => s + n, 0) / ns.length).toFixed(1).replace('.', ',') : '–', 'nota média', 'de 10']];
  return `<div class="kpis">${kp.map(([v, t, s]) => `<div class="kpi"><strong>${v}</strong><span>${t}</span><small>${s}</small></div>`).join('')}</div>
    <h3 class="site-h">Quem respondeu</h3><div class="list">${resp.length ? resp.map(x => { const i = pesqInfo(x); return `<div class="pessoa site-ap"><span><b>${esc(x.nome || 'Sem nome')}</b><br><small class="count">${esc(hr(x.criado_em))}${i.barbeiro ? ' · com ' + esc(i.barbeiro) : ''} · ${x.token ? 'link pessoal' : 'link geral'}</small><br><small class="count">${esc(VM_PESQ.DESTINOS[i.destino].nome)}${x.feito ? ' (feito)' : ''}</small></span><b>${i.nota === null ? 'sem nota' : 'nota ' + String(i.nota).replace('.', ',')}</b></div>`; }).join('') : '<div class="empty">Ninguém respondeu nesse período.</div>'}</div>
    <h3 class="site-h">Receberam e ainda não responderam</h3><div class="list">${falta.length ? falta.map(c => `<div class="pessoa site-ap"><span><b>${esc(c.nome || 'Sem nome')}</b><br><small class="count">enviada ${esc(hr(c.criado_em))}${c.barbeiro ? ' · com ' + esc(c.barbeiro) : ''}</small></span>${c.telefone ? `<a class="btn wa" href="${esc(waTxt(c, pesqEnvio(c, pesqLink(c.token))))}" target="_blank" rel="noopener" ${lg('Pesquisa', 'Pesquisa', c.nome, c.telefone)}>Enviar de novo</a>` : ''}</div>`).join('') : `<div class="empty">${env.length ? 'Todos os que receberam já responderam.' : 'Nenhuma pesquisa enviada nesse período.'}</div>`}</div>
    ${conta ? siteApHTML() : `<p class="count">Para contar também quantas pessoas abriram o link, rode o arquivo <b>schema-site-pesquisa.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</p>`}
    <p class="count">"Enviada" quer dizer que o WhatsApp foi aberto com a mensagem pelo app. Quem abre o link e não responde aparece só como aparelho, sem nome.</p>`;
}
// Pesquisa NPS: envios e respostas vêm da própria pesquisa; só as aberturas vêm do contador (site_resumo versão 4 em diante aceita a página nps)
function siteNpsHTML(){
  if(!siteRes && !siteErr) siteCarregar();
  if(!npsOk) return `<div class="empty">Falta preparar a pesquisa NPS no banco.<br>Rode o arquivo <b>schema-nps.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(!npsCarr || !pesqCarr || (!siteRes && !siteErr)) return carregandoHTML('Contando as respostas');
  const [a, b] = sitePer(), noP = t => { const d = diaSP(t); return d >= a && d <= b; };
  const resp = npsResp.filter(x => noP(x.criado_em)), env = npsConv.filter(c => c.canal !== 'geral' && noP(c.criado_em)), falta = env.filter(c => !c.respondido_em);
  const conta = siteRes && siteRes.versao >= 4, ab = conta ? (siteRes.eventos || []).filter(x => x.tipo === 'visita').reduce((s, x) => s + x.n, 0) : 0, N = VM_NPS.conta(resp);
  const hr = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).replace(',', '');
  const geral = new Set(npsConv.filter(c => c.canal === 'geral').map(c => c.token));
  const kp = [[env.length, 'enviadas', 'com o link pessoal'], ...(conta ? [[ab, 'aberturas', `${siteRes.visitantes || 0} aparelhos diferentes`]] : []), [resp.length, 'responderam', ''], [falta.length, 'não responderam', env.length ? Math.round(falta.length / env.length * 100) + '% das enviadas' : ''], [npsSinal(N.nps), 'NPS', N.n ? `${N.promotor} promotores, ${N.neutro} neutros, ${N.detrator} detratores` : '']];
  return `<div class="kpis">${kp.map(([v, t, s]) => `<div class="kpi"><strong>${v}</strong><span>${t}</span><small>${s}</small></div>`).join('')}</div>
    <h3 class="site-h">Quem respondeu</h3><div class="list">${resp.length ? resp.slice(0, 100).map(x => `<div class="pessoa site-ap"><span><b>${esc(x.nome || 'Sem nome')}</b><br><small class="count">${esc(hr(x.criado_em))}${x.barbeiro ? ' · com ' + esc(x.barbeiro) : ''} · ${geral.has(x.token) ? 'link geral' : 'link pessoal'}</small>${(x.motivos || []).length ? `<br><small class="count">${esc(x.motivos.join(', '))}</small>` : ''}</span><b>nota ${x.nota}</b></div>`).join('') : '<div class="empty">Ninguém respondeu nesse período.</div>'}</div>
    <h3 class="site-h">Receberam e ainda não responderam</h3><div class="list">${falta.length ? falta.slice(0, 100).map(c => `<div class="pessoa site-ap"><span><b>${esc(c.nome || 'Sem nome')}</b><br><small class="count">enviada ${esc(hr(c.criado_em))}${c.barbeiro ? ' · com ' + esc(c.barbeiro) : ''}</small></span><a class="btn wa" href="${esc(waTxt(c, npsMsg(c.nome, c.token)))}" target="_blank" rel="noopener" ${lg('Pesquisa NPS', 'Convite', c.nome, c.telefone)}>Enviar de novo</a></div>`).join('') : `<div class="empty">${env.length ? 'Todos os que receberam já responderam.' : 'Nenhuma pesquisa enviada nesse período.'}</div>`}</div>
    ${resp.length > 100 || falta.length > 100 ? '<p class="count">Mostrando até 100 em cada lista. O resto está em Ver resultado completo.</p>' : ''}
    ${conta ? siteApHTML() : `<p class="count">Para contar também quantas pessoas abriram o link, rode o arquivo <b>schema-nps.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</p>`}
    <p class="count">"Enviada" quer dizer que o WhatsApp foi aberto com a mensagem pelo app. Quem abre o link e não responde aparece só como aparelho, sem nome.</p>`;
}
const nomePlanoBV = d => { const [p, ...s] = String(d).split('-'); return p.replace(/^./, m => m.toUpperCase()) + ' · ' + ({ corte: 'Corte', barba: 'Barba', 'corte-e-barba': 'Corte e Barba' }[s.join('-')] || s.join(' ')); };
const siteTempo = s => { s = Math.round(+s || 0); if(s < 60) return s + ' s'; const m = Math.floor(s / 60), r = s % 60; return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min' + (r ? ' ' + r + ' s' : ''); };
function siteApHTML(){
  const tit = '<h3 class="site-h">Aparelhos</h3>';
  if(siteAp === 'sql') return tit + `<div class="empty">Para ver a lista de aparelhos, rode o arquivo <b>schema-site-aparelhos.sql</b> no <a href="${SQL_LINK}" target="_blank" rel="noopener">SQL Editor do Supabase</a>.</div>`;
  if(!Array.isArray(siteAp)) return tit + '<div class="empty">Não consegui carregar a lista de aparelhos.</div>';
  if(!siteAp.length) return tit + '<div class="empty">Nenhum aparelho nesse período.</div>';
  let eu = ''; try{ eu = localStorage.getItem('vm-site-v') || ''; }catch(x){}
  const ordem = siteAp.slice().sort((a, b) => String(a.primeira).localeCompare(String(b.primeira))), num = {}; ordem.forEach((x, i) => num[x.v] = i + 1);
  const IPH = { '12.1':'11','12.3':'11 Pro','12.5':'11 Pro Max','12.8':'SE (2ª ger.)','13.1':'12 mini','13.2':'12','13.3':'12 Pro','13.4':'12 Pro Max','14.4':'13 mini','14.5':'13','14.2':'13 Pro','14.3':'13 Pro Max','14.6':'SE (3ª ger.)','14.7':'14','14.8':'14 Plus','15.2':'14 Pro','15.3':'14 Pro Max','15.4':'15','15.5':'15 Plus','16.1':'15 Pro','16.2':'15 Pro Max','17.1':'16 Pro','17.2':'16 Pro Max','17.3':'16','17.4':'16 Plus','17.5':'16e' };
  const MOD = m => { const i = String(m).match(/^iPhone(\d+\.\d+)$/); if(i) return IPH[i[1]] ? 'iPhone ' + IPH[i[1]] : (+i[1].split('.')[0] >= 18 ? 'iPhone 17 (linha)' : 'iPhone'); return String(m).replace(/^samsung /i, 'Samsung ').replace(/^motorola /i, 'Motorola ').replace(/^xiaomi /i, 'Xiaomi ').replace(/^redmi /i, 'Redmi '); };
  const AP = d => { if(!d) return 'Aparelho'; if(d === 'celular') return 'Celular'; if(d === 'computador') return 'Computador'; const [m, n] = String(d).split(' - '); return MOD(m) + (n ? ' · ' + n : ''); };
  const ORI = { direto: 'link direto', whatsapp: 'WhatsApp', instagram: 'Instagram', facebook: 'Facebook', google: 'Google', status: 'Status', bio: 'bio', ig: 'Instagram', wa: 'WhatsApp', outro: 'outro site' };
  const CL = { agendar: 'Agendar', planos: 'VM Club', whatsapp: 'WhatsApp', mapa: 'Mapa', avaliacoes: 'Avaliações', instagram: 'Instagram', servicos: 'Serviços', tipo: 'trocou tipo', galeria: 'galeria', assinar: 'Assinar', contrato: 'Contrato', extras: 'Serviços extras', historia: 'Nossa história', contato: 'Salvar contato' };
  const cl = x => (x.cliques || []).filter(c => c.tipo !== 'plano').map(c => { let n = c.tipo === 'duvida' ? (c.detalhe === 'vaga' ? 'Trabalhe conosco' : c.detalhe === 'primeira' ? 'Nossa história' : 'FAQ') : c.tipo === 'assinar' && c.detalhe && c.detalhe !== 'final' ? 'Assinar ' + String(c.detalhe).split(':')[0].replace(/^./, m => m.toUpperCase()) : (CL[c.tipo] || c.tipo); return n + (c.n > 1 ? ' ×' + c.n : ''); });
  const hr = t => { try{ return new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).replace(',', ''); }catch(x){ return ''; } };
  return tit + `<div class="list">${siteAp.map(x => { const c = cl(x); return `<div class="pessoa site-ap"><span><b>Aparelho ${num[x.v]}${x.v === eu ? ' <em class="site-eu">você</em>' : ''}</b> <small class="count">${esc(AP(x.aparelho))}${sitePg === 'boasvindas' ? (x.cliques || []).filter(c => c.tipo === 'plano').map(c => ' · plano ' + esc(nomePlanoBV(c.detalhe))).join('') : x.origem ? ' · veio de ' + esc(ORI[x.origem] || x.origem) : ''}</small><br><small class="count">${sitePg === 'pesquisa' || sitePg === 'nps' ? (c.length ? 'Respondeu a pesquisa' : 'Abriu e não respondeu') : c.length ? 'Clicou: ' + esc(c.join(', ')) : 'Só olhou, sem clicar'}</small><br><small class="count">Entrou pela 1ª vez ${esc(hr(x.primeira))}${x.visitas > 1 ? ' · última vez ' + esc(hr(x.ultima)) : ''}</small>${x.segundos ? `<br><small class="count">Ficou <b>${siteTempo(x.segundos)}</b> na página${x.visitas > 1 ? ', somando as visitas' : ''}</small>` : ''}</span><b>${x.visitas || 0} ${x.visitas == 1 ? "visita" : "visitas"}</b></div>`; }).join('')}</div>`;
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-sitep],[data-sitepg],[data-sitecopia],[data-sitepesq]'); if(!t) return;
  if(t.dataset.sitepesq){ pesqAba = t.dataset.sitepesq; if(pesqAba === 'respostas') pesqFiltro = 'todas'; tab = 'pesquisa'; render(); scrollTo(0, 0); return; }
  if(t.dataset.sitepg){ sitePg = t.dataset.sitepg; siteP = sitePadrao(); siteRes = null; siteAp = null; siteErr = ''; render(); return; }
  if(t.dataset.sitep){ siteP = t.dataset.sitep; siteRes = null; siteAp = null; siteErr = ''; render(); return; }
  const u = t.dataset.sitecopia === 'pq' ? pesqLink('') : t.dataset.sitecopia === 'pv' ? SITE_PRIMEIRA + '?o=st' : t.dataset.sitecopia === 'bio' ? SITE_LINKS : t.dataset.sitecopia === 'site' ? SITE_INICIO : SITE_URL + '?o=' + t.dataset.sitecopia;
  try{ await navigator.clipboard.writeText(u); toast('Link copiado: ' + u); }catch(x){ prompt('Copie o link:', u); }
});
/* ================= TODOS OS LINKS (23/12, pedido dele): nome + link, copiar ou enviar no WhatsApp ================= */
// Link novo no site? É só acrescentar aqui. [nome, para que serve, link, mensagem pronta (opcional)]
const TL_AGENDAR = 'https://www.cashbarber.com.br/vmbarbearia';
const tlGrupos = () => [
  ['Principais', [
    ['Site da VM', 'A página inicial, com tudo da barbearia', SITE_INICIO],
    ['Planos de assinatura', 'Os planos do VM Club, para conhecer e assinar', SITE_URL],
    ['Desconto para legendários', 'Até 30% no primeiro mês do plano, com o número de legendário', DOMINIO + '/legendarios', n => `Olá${n ? ', ' + n : ''}! Legendário tem desconto na VM BARBEARIA: até 30% no primeiro mês do plano. Escolha o seu e mande o seu número por aqui: ${DOMINIO}/legendarios`],
    ['Agendar horário', 'Cash Barber: cadastro, agendamento e assinatura', TL_AGENDAR],
    ['Links da bio', 'A página que fica no perfil do Instagram', SITE_LINKS],
    ['Primeira vez na VM?', 'Como funciona, para quem ainda não conhece', SITE_PRIMEIRA],
    ['Nossa história', 'Um sonho de pai que se tornou realidade', DOMINIO + '/historia'],
    ['Contrato do VM Club', 'O contrato de adesão dos planos', DOMINIO + '/contrato']
  ]],
  ['Pesquisas e formulários', [
    ['Pesquisa do cliente novo', 'Para quem cortou pela primeira vez', pesqLink(''), n => pesqMsg(n, pesqLink(''))],
    ['Pesquisa NPS', 'Nota de 0 a 10, para todos os clientes', npsLink(''), n => npsMsg(n, '')],
    ['Trabalhe conosco', 'Pré Entrevista para barbeiros', entLink(), () => entMsgConvite(entLink())]
  ]],
  ['Contato e localização', [
    ['WhatsApp da VM', 'Abre a conversa com a recepção', 'https://wa.me/5516988139242'],
    ['Salvar o contato da VM', 'Baixa o contato pronto para a agenda do celular', DOMINIO + '/bem-vindo/vm-barbearia.vcf'],
    ['Instagram', '@vmbarbearia_', 'https://www.instagram.com/vmbarbearia_/'],
    ['Avaliações no Google', 'Para ver e deixar uma avaliação', 'https://share.google/UqwLh4tT4ehIcESh0'],
    ['Como chegar (Google Maps)', 'Av. Adhemar Pereira de Barros, 2051', 'https://www.google.com/maps/search/?api=1&query=VM+Barbearia+Avenida+Adhemar+Pereira+de+Barros+2051+Franca+SP'],
    ['Como chegar (Waze)', 'Av. Adhemar Pereira de Barros, 2051', 'https://waze.com/ul?q=Avenida%20Adhemar%20Pereira%20de%20Barros%202051%20Franca%20SP&navigate=yes']
  ]],
  ['Boas-vindas do VM Club', BV_PLANOS.flatMap(p => BV_SERV.map(s => ['Boas-vindas ' + p + ' ' + s, 'Para quem assinou o plano ' + p + ' ' + s, bvLink(p, s, ''), n => bvMsg(p, s, n)]))],
  ['Para postar (contam separado em Site e links)', [
    ['Planos, para o Instagram', 'Mostra quantos vieram do Instagram', SITE_URL + '?o=ig'],
    ['Planos, para o WhatsApp', 'Mostra quantos vieram do WhatsApp', SITE_URL + '?o=wa'],
    ['Primeira vez, para o story', 'Mostra quantos vieram do story', SITE_PRIMEIRA + '?o=st']
  ]],
  ...(admin() ? [['Uso interno (só você e os administradores veem)', [
    ['App VM Gestão', 'Para a equipe entrar no app', DOMINIO + '/app'],
    ['App de demonstração', 'Dados fictícios, para testar', 'https://vm-gestao-two.vercel.app/?demo=1'],
    ['Painel do Cash Barber', 'O sistema da barbearia', CB_URL]
  ]]] : [])
];
// Abrir para conferir não conta como visita em Site e links (previa=1); a /historia só redireciona e perderia o previa.
const tlAbrir = l => { const u = l[2]; if(!u.startsWith(DOMINIO + '/') || /\.vcf$|\/app$/.test(u)) return u;
  return u.endsWith('/historia') ? DOMINIO + '/primeira-vez?previa=1#historia' : u + (u.includes('?') ? '&' : '?') + 'previa=1'; };
const tlS = { nome: '', tel: '' };
const tlTel = () => { const t = numWa(tlS.tel); return /^55\d{10,11}$/.test(t) ? t : ''; };
const tlMsg = l => l[3] ? l[3](primeiro(tlS.nome)) : l[0] + ':\n' + l[2];
const tlWa = l => 'https://wa.me/' + tlTel() + '?text=' + encodeURIComponent(tlMsg(l));
const tlAcha = k => { const [g, i] = k.split('|'); return tlGrupos()[g][1][i]; };
const tlNorm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const tlSugestoes = () => { const q = tlNorm(tlS.nome.trim()); if(q.length < 2 || tlTel()) return '';
  return clientes.filter(c => c.telefone && tlNorm(c.nome).includes(q)).slice(0, 5).map(c => `<button type="button" class="btn g" data-tlcli="${esc(c.id)}">${esc(c.nome)}</button>`).join(''); };
const tlPara = () => tlTel() ? `Os botões WhatsApp vão abrir a conversa de <b>${esc(tlS.nome.trim() || tlS.tel)}</b>.` : 'Sem número, o WhatsApp abre para você escolher o contato.';
function viewTodosLinks(){
  return `<div class="hd"><div><p class="eyebrow">Copiar ou enviar</p><h1>Todos os <em>links</em></h1></div></div>${brush}
  <div class="chart ds-box bv-box tl-para"><h3>Enviar para quem? (opcional)</h3>
    <div class="tl-campos"><label>Nome<input id="tlNome" maxlength="60" autocomplete="off" placeholder="Digite para achar o cliente" value="${esc(tlS.nome)}"></label>
    <label>WhatsApp com DDD<input id="tlTel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="Ex.: 16 99999-9999" value="${esc(tlS.tel)}"></label></div>
    <div class="ds-acts" id="tlSug">${tlSugestoes()}</div>
    <p class="count"><span id="tlPara">${tlPara()}</span> <button type="button" class="lnk" data-tllimpa>Limpar</button></p></div>
  ${tlGrupos().map(([g, l], gi) => `<h2 class="s">${esc(g)}</h2><div class="tl-lista">${l.map((x, i) => `<div class="tl-i"><div class="tl-t"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p><code>${esc(x[2].replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</code></div>
    <div class="tl-b"><button type="button" class="btn pr" data-tlcopia="${gi}|${i}" aria-label="Copiar link: ${esc(x[0])}">Copiar</button><a class="btn wa" data-tlwa="${gi}|${i}" target="_blank" rel="noopener" href="${esc(tlWa(x))}" aria-label="Enviar no WhatsApp: ${esc(x[0])}">WhatsApp</a><a class="btn g" target="_blank" rel="noopener" href="${esc(tlAbrir(x))}" aria-label="Abrir: ${esc(x[0])}">Abrir</a></div></div>`).join('')}</div>`).join('')}`;
}
const tlAtualiza = () => { $('#tlSug').innerHTML = tlSugestoes(); $('#tlPara').innerHTML = tlPara(); const G = tlGrupos();
  document.querySelectorAll('[data-tlwa]').forEach(a => { const [g, i] = a.dataset.tlwa.split('|'); a.href = tlWa(G[g][1][i]); }); };
document.addEventListener('input', e => { if(e.target.id === 'tlNome') tlS.nome = e.target.value; else if(e.target.id === 'tlTel') tlS.tel = e.target.value; else return; tlAtualiza(); });
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tlcopia],[data-tlwa],[data-tlcli],[data-tllimpa]'); if(!t) return;
  if(t.dataset.tlwa){ if(tlS.tel.trim() && !tlTel()){ e.preventDefault(); toast('Confira o WhatsApp: precisa do DDD e do número.'); } return; }
  if(t.dataset.tlcopia){ const l = tlAcha(t.dataset.tlcopia); try{ await navigator.clipboard.writeText(l[2]); toast('Link copiado: ' + l[0]); }catch(x){ prompt('Copie o link:', l[2]); } return; }
  const c = t.dataset.tlcli ? clientes.find(x => String(x.id) === t.dataset.tlcli) : null;
  tlS.nome = c ? c.nome : ''; tlS.tel = c ? String(c.telefone) : ''; $('#tlNome').value = tlS.nome; $('#tlTel').value = tlS.tel; tlAtualiza();
});
sb.auth.onAuthStateChange(ev => { if(ev==='PASSWORD_RECOVERY'){ recuperando = true; telaNovaSenha(); return; } if(ev==='SIGNED_IN' || ev==='SIGNED_OUT') setTimeout(iniciar, 0); });
iniciar();
})();
