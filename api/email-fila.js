// Continua sozinho a fila de e-mails: a Vercel chama 1 vez por dia, entre 9h e 10h de Brasília (vercel.json, 12h UTC).
// Só manda o que o dono já mandou enviar e ficou na fila por causa do limite do dia; o banco confere o limite e quem saiu da lista.
// Não recebe nada de fora: chamar este endereço só adianta a fila, dentro do mesmo limite.
const { SB, segredo, chaveOk, respostaPara, mandaLote } = require('./email.js');
const KEY = 'sb_publishable_bp8Zd89k3zsiGypeUZl6Ew_EQCMycoC'; // pública por natureza (a mesma do config.js)

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if(!chaveOk()) return res.status(200).json({ ok: true });
  const s = segredo(), fim = Date.now() + 40000;
  const rpc = async (f, a) => { const r = await fetch(SB + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ s, ...a }) }), t = await r.text(); if(!r.ok) throw new Error('banco: erro ' + r.status); return t ? JSON.parse(t) : null; };
  let tot = 0, erro = '';
  try{
    while(Date.now() < fim){
      const l = await rpc('email_fila_pegar', { maximo: 50 });
      if(!l || !l.pessoas.length) break;
      const r = await mandaLote(l, respostaPara(l.resposta));
      await rpc('email_fila_marcar', { l: l.lote, resultado: r.r, motivo: r.erro || '' });
      if(r.r !== 'ok'){ erro = r.r === 'duvida' ? 'um lote ficou para conferir' : 'o serviço de envio recusou: ' + r.erro; break; }
      tot += l.pessoas.length;
    }
    if(tot || erro) await rpc('email_fila_fim', { msg: `${tot} ${tot === 1 ? 'enviado' : 'enviados'}${erro ? '. Parou: ' + erro : ''}` });
  }catch(x){ console.error('email-fila', String(x.message).slice(0, 100)); return res.status(500).json({ ok: false }); }
  return res.status(200).json({ ok: true });
};
