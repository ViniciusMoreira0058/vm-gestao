// Envia os e-mails aos clientes (só dono e admin). Quem escolhe os destinatários é o app, que grava a lista no banco;
// aqui o servidor só pega do banco quem está pendente (o banco já tira quem saiu da lista e respeita o limite do dia).
// A chave do serviço de envio fica na variável RESEND_API_KEY da Vercel: nunca no app nem no GitHub.
const crypto = require('crypto');
const { montar } = require('../email-modelo.js');
const SB = 'https://ivdehgxtwsewgapkieac.supabase.co', SITE = 'https://barbeariavm.com.br';
const DE = () => process.env.EMAIL_DE || 'VM BARBEARIA <contato@email.barbeariavm.com.br>';

// ok: aceito | recusado: nada foi enviado, pode tentar de novo | duvida: não dá para saber (não reenvia sozinho, para ninguém receber duas vezes)
async function mandar(lista, chave){
  let ult = 'sem resposta';
  for(let i = 0; i < 2; i++){
    try{
      const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { Authorization: 'Bearer ' + String(process.env.RESEND_API_KEY).trim(), 'Content-Type': 'application/json', 'Idempotency-Key': chave }, body: JSON.stringify(lista) });
      if(r.ok) return { r: 'ok' };
      const j = await r.json().catch(() => ({})); ult = String(j.message || j.name || 'erro ' + r.status).slice(0, 200);
      if(r.status < 500 && r.status !== 409) return { r: 'recusado', erro: ult, status: r.status };
    }catch(x){ ult = 'sem resposta do serviço de envio'; console.error('resend', x && x.name, x && x.cause && x.cause.code); } // sem a mensagem: ela poderia trazer a chave
    await new Promise(ok => setTimeout(ok, 800));
  }
  return { r: 'duvida', erro: ult };
}

// Código que deixa a continuação automática (api/email-fila.js) entrar no banco: sai da própria chave de envio, e o banco guarda só o hash dele.
const segredo = () => crypto.createHmac('sha256', String(process.env.RESEND_API_KEY || '').trim()).update('vm-email-fila').digest('hex');
const chaveOk = () => /^re_[A-Za-z0-9_]{12,}$/.test(String(process.env.RESEND_API_KEY || '').trim());
const respostaPara = v => { const e = String(v || '').trim(); return /^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(e) ? { reply_to: e } : {}; };
// abertura e cliques: os botões passam por api/e.js, que registra e leva para o link assinado aqui
const KEY = 'sb_publishable_bp8Zd89k3zsiGypeUZl6Ew_EQCMycoC'; // pública por natureza (a mesma do config.js)
const assina = (t, b, u) => crypto.createHmac('sha256', segredo()).update(t + '|' + b + '|' + u).digest('hex').slice(0, 20);
const mede = t => ({ px: SITE + '/api/e?t=' + t, lk: (u, b) => SITE + '/api/e?t=' + t + '&b=' + b + '&u=' + encodeURIComponent(u) + '&s=' + assina(t, b, u) });
function mandaLote(l, extra, teste){ // teste: o link de sair da lista não vale
  return mandar(l.pessoas.map(p => { const sair = SITE + '/sair?t=' + (teste ? 'teste' : p.token), m = montar(l.campanha, { nome: p.nome, plano: p.plano, sair, ...mede(p.token) });
    return { from: DE(), to: [p.email], subject: m.assunto, html: m.html, text: m.text, ...extra, headers: { 'List-Unsubscribe': '<' + sair + '>', 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } }; }), 'lote-' + l.lote);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if(req.method !== 'POST') return res.status(405).json({ ok: false, erro: 'use POST' });
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''), apikey = String(req.headers.apikey || '');
  if(!token || !apikey) return res.status(401).json({ ok: false, erro: 'Entre no app de novo.' });
  const h = { apikey, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };
  const rpc = async (f, a) => { const r = await fetch(SB + '/rest/v1/rpc/' + f, { method: 'POST', headers: h, body: JSON.stringify(a || {}) }), t = await r.text(); let j = null; try{ j = t ? JSON.parse(t) : null; }catch(x){} if(!r.ok) throw new Error((j && j.message) || 'banco: erro ' + r.status); return j; };
  try{
    if(await rpc('eh_dono') !== true) return res.status(403).json({ ok: false, erro: 'Só o dono e os administradores enviam e-mails.' });
    let b = req.body; if(typeof b === 'string'){ try{ b = JSON.parse(b); }catch(x){ b = {}; } } b = b || {};
    const chave = String(process.env.RESEND_API_KEY || '').trim(), ligado = !!chave;
    if(b.acao === 'status' && chaveOk()) await rpc('email_fila_ligar', { h: crypto.createHash('sha256').update(segredo()).digest('hex') }).catch(() => {}); // sem o SQL novo, segue sem a continuação automática
    if(b.acao === 'status') return res.status(200).json({ ok: true, ligado });
    if(!ligado) return res.status(503).json({ ok: false, erro: 'O serviço de envio ainda não foi ligado.' });
    if(!chaveOk()) return res.status(503).json({ ok: false, erro: 'A chave do Resend foi guardada incompleta na Vercel. Copie de novo pelo ícone de copiar.' });
    const cr = await fetch(SB + '/rest/v1/config?chave=eq.email_resposta&select=valor', { headers: h }), cj = cr.ok ? await cr.json() : [];
    const extra = respostaPara(cj[0] && cj[0].valor);

    if(b.acao === 'teste'){ // vai só para o e-mail de quem está logado
      const u = await fetch(SB + '/auth/v1/user', { headers: h }).then(r => r.json()), c = b.campanha || {};
      if(!u.email) return res.status(400).json({ ok: false, erro: 'Seu login não tem e-mail.' });
      const camp = { assunto: '[Teste] ' + String(c.assunto || '').slice(0, 150), titulo: String(c.titulo || '').slice(0, 150), texto: String(c.texto || '').slice(0, 5000), botao: String(c.botao || '').slice(0, 40), link: String(c.link || '').slice(0, 500) };
      const nome = String(b.nome || '').slice(0, 120), plano = String(b.plano || 'VM Club').slice(0, 60);
      // o teste segue o mesmo caminho do envio de verdade, para aparecer no Painel; se o banco não separar, vai sem registro
      const id = crypto.randomUUID(), grava = async (t, o) => { const r = await fetch(SB + '/rest/v1/' + t, { method: 'POST', headers: { ...h, Prefer: 'return=minimal' }, body: JSON.stringify(o) }); if(!r.ok) throw new Error('banco: erro ' + r.status); };
      let l = null; try{ await grava('email_campanhas', { id, ...camp, por: u.id, por_nome: nome }); await grava('email_envios', { campanha: id, email: u.email, nome, plano }); l = await rpc('email_pegar', { c: id, maximo: 1 }); }catch(x){ console.error('teste sem registro', String(x.message).slice(0, 80)); }
      if(l && l.pessoas && l.pessoas.length){
        const r = await mandaLote(l, extra, true);
        await rpc('email_marcar', { l: l.lote, resultado: r.r, motivo: r.erro || '' });
        if(r.r !== 'ok'){ await rpc('email_cancelar', { c: id }); return res.status(502).json({ ok: false, erro: r.erro }); }
        const medido = await rpc('email_medir', { l: l.lote }).then(() => true, () => false);
        return res.status(200).json({ ok: true, para: u.email, medido });
      }
      await rpc('email_cancelar', { c: id }).catch(() => {}); // nada fica na fila
      const m = montar(camp, { nome, plano, sair: SITE + '/sair?t=teste' });
      const r = await mandar([{ from: DE(), to: [u.email], subject: m.assunto, html: m.html, text: m.text, ...extra }], 'teste-' + u.id + '-' + Date.now());
      return res.status(r.r === 'ok' ? 200 : 502).json({ ok: r.r === 'ok', para: u.email, erro: r.erro });
    }

    if(b.acao === 'enviar'){ // um lote por chamada; o app chama de novo até acabar
      const l = await rpc('email_pegar', { c: String(b.campanha || ''), maximo: 50 });
      if(!l || !l.pessoas || !l.pessoas.length) return res.status(200).json({ ok: true, enviados: 0, faltam: l ? l.faltam : 0, limite: !!(l && l.faltam) });
      const r = await mandaLote(l, extra);
      await rpc('email_marcar', { l: l.lote, resultado: r.r, motivo: r.erro || '' });
      if(r.r !== 'ok') return res.status(502).json({ ok: false, erro: r.r === 'duvida' ? 'O serviço de envio não confirmou este lote. Ele ficou marcado como "conferir" e não será reenviado sozinho.' : 'O serviço de envio recusou: ' + r.erro + '. Ninguém deste lote recebeu.' });
      await rpc('email_medir', { l: l.lote }).catch(() => {}); // sem o SQL de abertura, segue sem medir
      return res.status(200).json({ ok: true, enviados: l.pessoas.length, faltam: l.faltam });
    }
    return res.status(400).json({ ok: false, erro: 'pedido inválido' });
  }catch(x){ return res.status(500).json({ ok: false, erro: String(x.message || x).slice(0, 200) }); }
};
Object.assign(module.exports, { SB, KEY, assina, segredo, chaveOk, respostaPara, mandaLote });
