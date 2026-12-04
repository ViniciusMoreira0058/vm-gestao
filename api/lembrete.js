// Lembrete das contas a pagar: a Vercel chama todo dia às 11h UTC (08h em Brasília).
// Avisa no celular do dono as contas que vencem hoje e amanhã (e a folha dos dias 10 e 25).
// A senha fica só na variável CRON_SECRET da Vercel; o banco guarda apenas o hash dela.
const webpush = require('web-push');
const SB = 'https://ivdehgxtwsewgapkieac.supabase.co';
const KEY = 'sb_publishable_bp8Zd89k3zsiGypeUZl6Ew_EQCMycoC'; // chave publishable (pública, igual ao config.js)
const brl = v => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
module.exports = async (req, res) => {
  const s = process.env.CRON_SECRET;
  if (!s || req.headers.authorization !== 'Bearer ' + s) return res.status(401).json({ ok: false });
  if (!process.env.VAPID_PRIVATE || !process.env.VAPID_PUBLIC) return res.status(500).json({ ok: false, erro: 'faltam as chaves VAPID' });
  webpush.setVapidDetails('mailto:contato@vmbarbearia.com.br', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
  const r = await fetch(SB + '/rest/v1/rpc/contas_lembrete', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ segredo: s }) });
  if (!r.ok) return res.status(502).json({ ok: false, erro: 'banco ' + r.status });
  const d = await r.json(); if (!d) return res.status(401).json({ ok: false, erro: 'senha não confere' });
  const h = d.hoje, am = new Date(new Date(h + 'T12:00Z').getTime() + 864e5).toISOString().slice(0, 10), itens = [];
  for (const c of d.contas || []) itens.push({ quando: c.vencimento === h ? 'hoje' : 'amanhã', t: c.descricao + ' ' + brl(c.valor) });
  const ant = new Date(h + 'T12:00Z'); ant.setUTCMonth(ant.getUTCMonth() - 1); const mAnt = ant.toISOString().slice(0, 7);
  for (const [dia, v, nome] of [[10, d.folha && d.folha.dia10, 'avulso e produtos'], [25, d.folha && d.folha.dia25, 'assinaturas']]) {
    for (const x of [h, am]) if (+x.slice(8, 10) === dia && v > 0 && !(d.pagas || []).includes('folha-' + mAnt + '-' + dia)) itens.push({ quando: x === h ? 'hoje' : 'amanhã', t: 'Folha (' + nome + ') ' + brl(v) });
  }
  if (!itens.length) return res.status(200).json({ ok: true, enviados: 0 });
  const hj = itens.filter(i => i.quando === 'hoje'), amh = itens.filter(i => i.quando !== 'hoje');
  const msg = { titulo: hj.length ? 'Contas que vencem hoje' : 'Contas que vencem amanhã', texto: [hj.length ? 'Hoje: ' + hj.map(i => i.t).join(', ') : '', amh.length ? 'Amanhã: ' + amh.map(i => i.t).join(', ') : ''].filter(Boolean).join(' · ').slice(0, 180), url: '/#contas' };
  let enviados = 0;
  for (const sub of d.subs || []) { try { await webpush.sendNotification(sub, JSON.stringify(msg), { TTL: 6 * 3600 }); enviados++; } catch (x) {} }
  res.status(200).json({ ok: true, enviados });
};
