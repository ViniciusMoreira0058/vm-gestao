// Envia a notificação "Planilhas atualizadas" para os celulares inscritos.
// Só funciona com o login de quem chama (dono/admin): a lista de celulares é lida com o token da pessoa,
// então as regras do banco decidem quem pode. Chave privada VAPID fica em variável de ambiente da Vercel.
const webpush = require('web-push');
const SB = 'https://ivdehgxtwsewgapkieac.supabase.co';
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ ok: false, erro: 'use POST' });
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const apikey = String(req.headers.apikey || '');
  if (!token || !apikey) return res.status(401).json({ ok: false, erro: 'sem login' });
  if (!process.env.VAPID_PRIVATE || !process.env.VAPID_PUBLIC) return res.status(500).json({ ok: false, erro: 'faltam as chaves VAPID na Vercel' });
  webpush.setVapidDetails('mailto:contato@vmbarbearia.com.br', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  let body = req.body; if (typeof body === 'string') { try { body = JSON.parse(body); } catch (x) { body = {}; } }
  const msg = { titulo: String(body?.titulo || 'VM Gestão').slice(0, 60), texto: String(body?.texto || 'Planilhas atualizadas').slice(0, 180), url: '/#bold' };
  const h = { apikey, Authorization: 'Bearer ' + token };
  const r = await fetch(SB + '/rest/v1/push_inscricoes?select=endpoint,dados', { headers: h });
  if (!r.ok) return res.status(r.status).json({ ok: false, erro: 'não autorizado ou tabela faltando' });
  const lista = await r.json(); let enviados = 0;
  for (const s of lista) {
    try { await webpush.sendNotification(s.dados, JSON.stringify(msg), { TTL: 3600 }); enviados++; }
    catch (x) { if (x.statusCode === 404 || x.statusCode === 410) await fetch(SB + '/rest/v1/push_inscricoes?endpoint=eq.' + encodeURIComponent(s.endpoint), { method: 'DELETE', headers: h }); }
  }
  res.status(200).json({ ok: true, enviados, celulares: lista.length });
};
