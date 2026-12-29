// Registro de abertura e de clique dos e-mails (barbeariavm.com.br/api/e?t=código do envio).
// Sem u: é a imagem invisível do e-mail (abriu). Com u: é um botão; registra o clique e leva para o link.
// Só leva para links que o próprio servidor assinou (s), então ninguém usa este endereço para mandar gente a outro site.
const { SB, KEY, assina } = require('./email.js');
const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
module.exports = async (req, res) => {
  const q = req.query || {}, t = String(q.t || ''), u = String(q.u || ''), b = /^[0-9]$/.test(q.b) ? Number(q.b) : 0;
  res.setHeader('Cache-Control', 'no-store, max-age=0'); res.setHeader('Referrer-Policy', 'no-referrer'); res.setHeader('X-Robots-Tag', 'noindex');
  if(req.method === 'GET' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(t)){ // HEAD não conta: é programa conferindo o link
    try{ await fetch(SB + '/rest/v1/rpc/email_visto', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ t, q: u ? b : -1 }), signal: AbortSignal.timeout(2000) }); }catch(x){} // sem registro, o cliente segue normalmente
  }
  if(!u){ res.setHeader('Content-Type', 'image/gif'); return res.status(200).send(GIF); }
  const ok = /^https:\/\//i.test(u) && String(q.s || '') === assina(t, b, u);
  res.setHeader('Location', ok ? u : 'https://barbeariavm.com.br/links'); return res.status(302).end();
};
