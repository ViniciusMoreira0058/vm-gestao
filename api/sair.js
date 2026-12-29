// barbeariavm.com.br/sair?t=... : o cliente sai da lista de e-mails.
// Abrir a página não tira ninguém (antivírus de e-mail abre os links sozinho); sair é o toque no botão,
// ou o botão "Cancelar inscrição" do próprio Gmail, que chama este endereço com POST.
const SB = 'https://ivdehgxtwsewgapkieac.supabase.co', KEY = 'sb_publishable_bp8Zd89k3zsiGypeUZl6Ew_EQCMycoC';
const pagina = (titulo, corpo) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>${titulo} · VM BARBEARIA</title><link rel="icon" href="/icon-192.png?v=2">
<style>@font-face{font-family:Plex;font-weight:400;src:url(/fonts/IBMPlexSans-400.woff2) format('woff2')}@font-face{font-family:Plex;font-weight:700;src:url(/fonts/IBMPlexSans-700.woff2) format('woff2')}
*{box-sizing:border-box}body{margin:0;background:#FAFAFA;color:#0A0A0A;font:17px/1.5 Plex,system-ui,sans-serif}main{max-width:520px;margin:0 auto;padding:32px 20px}img{height:44px;display:block;margin-bottom:32px}h1{font-size:32px;line-height:1.1;margin:0 0 12px}p{margin:0 0 20px;color:#404040}button{width:100%;min-height:52px;border:0;border-radius:4px;background:#0A0A0A;color:#fff;font:700 16px Plex,sans-serif;cursor:pointer}footer{margin-top:40px;font-size:13px;color:#737373}a{color:#0A0A0A}</style></head>
<body><main><img src="/logo-preto.png" alt="VM BARBEARIA"><h1>${titulo}</h1>${corpo}<footer>VM BARBEARIA · CNPJ 46.867.713/0001-58<br><a href="https://wa.me/5516988139242">WhatsApp (16) 98813-9242</a></footer></main></body></html>`;
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'text/html; charset=utf-8');
  const t = String((req.query && req.query.t) || ''), valido = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t);
  if(t === 'teste') return res.status(200).send(pagina('Este é um teste', '<p>No e-mail de verdade, o cliente sai da lista por esta página.</p>'));
  if(!valido) return res.status(400).send(pagina('Link incompleto', '<p>Abra de novo pelo link no fim do e-mail, ou peça para sair da lista pelo nosso WhatsApp.</p>'));
  if(req.method !== 'POST') return res.status(200).send(pagina('Parar de receber e-mails?', `<p>Você deixa de receber os e-mails da VM BARBEARIA. Seu cadastro, seus horários e seu plano continuam iguais.</p><form method="post" action="/sair?t=${t}"><button type="submit">Não quero mais receber</button></form>`));
  try{
    const r = await fetch(SB + '/rest/v1/rpc/email_sair', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ t }) });
    if(!r.ok) throw new Error('banco ' + r.status);
    if(await r.json() !== true) return res.status(404).send(pagina('Link não encontrado', '<p>Peça para sair da lista pelo nosso WhatsApp que a gente tira na hora.</p>'));
    return res.status(200).send(pagina('Pronto, você saiu da lista', '<p>Você não vai mais receber e-mails da VM BARBEARIA. Se foi sem querer, é só avisar pelo WhatsApp.</p>'));
  }catch(x){ return res.status(502).send(pagina('Não deu certo agora', '<p>Tente de novo em alguns minutos ou peça pelo nosso WhatsApp.</p>')); }
};
