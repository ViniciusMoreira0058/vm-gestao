// Cartão do legendário: página e imagem com o número, o nome e o plano de quem pediu o desconto em /legendarios.
// O link vai na mensagem do WhatsApp e o cartão aparece como prévia. Nada é salvo: os dados vêm no próprio link.
//   /legendarios/cartao/<código>             -> página
//   /legendarios/cartao/<código>/imagem.jpg  -> imagem (1200x630)
const fs = require('fs'), path = require('path'), sharp = require('sharp'), opentype = require('opentype.js');
const PLANOS = { start: ['Start', 10], prime: ['Prime', 20], black: ['Black', 30] };
const TIPOS = { corte: 'corte', corte_barba: 'corte e barba' };
const ler = (...p) => fs.readFileSync(path.join(__dirname, '..', ...p));
let F, BASE;
function carrega() {
  if (F) return;
  const fonte = b => opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  BASE = ler('legendarios', 'cartao-base.jpg');
  F = { sp: fonte(ler('fonts', 'LeagueSpartan-700.ttf')), p6: fonte(ler('fonts', 'Poppins-600.ttf')), p4: fonte(ler('fonts', 'Poppins-400.ttf')) };
}
function decodifica(c) {
  if (!/^[A-Za-z0-9_-]{8,240}$/.test(c || '')) return null;
  const [n, p, t, ...r] = Buffer.from(c, 'base64url').toString('utf8').split('|');
  const nome = r.join(' ').normalize('NFC').replace(/[^\p{L}\p{M} .'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!/^\d{1,8}$/.test(n) || !Object.hasOwn(PLANOS, p) || !Object.hasOwn(TIPOS, t || '') || !nome) return null;
  return { n, nome, plano: PLANOS[p][0], off: PLANOS[p][1], tipo: TIPOS[t] };
}
// Texto vira desenho (path): a imagem não depende das fontes instaladas no servidor.
function texto(f, s, x, y, tam, cor, { max, dir } = {}) {
  let w = f.getAdvanceWidth(s, tam);
  if (max && w > max) { tam *= max / w; w = max; }
  return `<path fill="${cor}" d="${f.getPath(s, dir ? x - w : x, y, tam).toPathData(1)}"/>`;
}
async function imagem(d) {
  carrega();
  const num = 'LGND ' + d.n, w = F.sp.getAdvanceWidth(num, 74), L = 1140 - w - 76;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect x="${L}" y="50" width="${w + 76}" height="128" rx="14" fill="#14110E"/>
    <rect x="${L + 12}" y="62" width="${w + 52}" height="104" rx="6" fill="none" stroke="#FF7A00" stroke-width="5" stroke-dasharray="18 12"/>
    ${texto(F.sp, num, L + 38, 140, 74, '#fff')}
    ${texto(F.p6, d.nome, 60, 522, 52, '#fff', { max: 700 })}
    ${texto(F.p4, `Plano ${d.plano}, ${d.tipo}`, 60, 574, 36, '#fff')}
    ${texto(F.sp, d.off + '%', 1140, 524, 168, '#FF7A00', { dir: true })}
    ${texto(F.p4, 'no 1º mês', 1140, 574, 34, '#fff', { dir: true })}
  </svg>`;
  return sharp(BASE).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
function pagina(d, c, host) {
  const u = `https://${host}/legendarios/cartao/${c}`, t = `Legendário LGND ${d.n}`, s = `${esc(d.nome)}: Plano ${d.plano}, ${d.tipo}, com ${d.off}% de desconto no primeiro mês.`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#000000">
<title>${t} · VM BARBEARIA</title><meta name="description" content="${s}">
<meta property="og:type" content="website"><meta property="og:site_name" content="VM BARBEARIA"><meta property="og:title" content="${t}"><meta property="og:description" content="${s}">
<meta property="og:image" content="${u}/imagem.jpg"><meta property="og:image:secure_url" content="${u}/imagem.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${u}"><meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${u}/imagem.jpg"><link rel="icon" href="/icon-192.png?v=2">
<style>@font-face{font-family:Pop;font-weight:400;src:url(/fonts/Poppins-400.woff2) format('woff2')}@font-face{font-family:Pop;font-weight:600;src:url(/fonts/Poppins-600.woff2) format('woff2')}
body{margin:0;min-height:100svh;display:grid;align-content:center;justify-items:center;gap:22px;padding:24px 20px;box-sizing:border-box;background:#000;color:#fff;font:16px/1.5 Pop,system-ui,sans-serif;text-align:center}
.c{width:100%;max-width:760px;height:auto;border-radius:14px;display:block}p{margin:0;max-width:32em}a{display:inline-flex;align-items:center;min-height:52px;padding:0 24px;border-radius:8px;background:#FF7A00;color:#000;font-weight:600;text-decoration:none}</style></head>
<body><img class="c" src="/legendarios/cartao/${c}/imagem.jpg" width="1200" height="630" alt="${t}. ${s}"><p>O desconto vale depois que a recepção da VM confere o número de legendário.</p><a href="/legendarios">Ver os planos com desconto</a></body></html>`;
}
module.exports = async (req, res) => {
  const c = String(req.query.c || ''), d = decodifica(c);
  if (!d) { res.setHeader('Location', '/legendarios'); return res.status(302).end(); }
  res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=604800');
  if (req.query.img) { const b = await imagem(d); res.setHeader('Content-Type', 'image/jpeg'); return res.status(200).send(b); }
  const h = String(req.headers.host || ''), host = /^[a-z0-9.-]+$/i.test(h) ? h : 'barbeariavm.com.br';
  res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.status(200).send(pagina(d, c, host));
};
