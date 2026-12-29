// Modelo do e-mail aos clientes. O app usa para a prévia e o servidor (api/email.js) usa para montar o que é enviado:
// assim a prévia é sempre igual ao que o cliente recebe.
(function(raiz){
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const primeiro = n => { const p = String(n || '').trim().split(/\s+/)[0] || ''; return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase(); };
  // sem nome: "Olá, {nome}!" vira "Olá!"
  const troca = (t, p) => { const n = primeiro(p.nome); let s = String(t || ''); if(!n) s = s.replace(/^\s*\{nome\},\s*(.)/i, (m, c) => c.toUpperCase()).replace(/,?\s*\{nome\}/gi, ''); return s.replace(/\{nome\}/gi, () => n).replace(/\{plano\}/gi, () => p.plano || 'VM Club'); };
  // {pagina} no link: a página de boas-vindas do plano da pessoa; sem plano conhecido, vai para a página dos planos
  const linkDe = (u, p) => { const s = String(u || ''); if(!/\{pagina\}/i.test(s)) return s;
    const m = /(start|prime|black)\s+(corte e barba|corte|barba)/i.exec(p.plano || ''), n = primeiro(p.nome);
    return m ? s.replace(/\{pagina\}/i, () => (m[1] + '-' + m[2]).toLowerCase().replace(/ /g, '-') + (/^[A-Za-zÀ-ÿ'-]{2,20}$/.test(n) ? '?n=' + encodeURIComponent(n) : '')) : SITE + '/p'; };
  const linkOk = u => /^https:\/\/[^\s"'<>]+$/i.test(String(u || ''));
  const SITE = 'https://barbeariavm.com.br';
  const RB = /^([^\n:]{2,40}): (https:\/\/\S+)$/;
  // nomes dos botões, na ordem em que o clique é registrado: 0 é o principal
  const botoes = c => [c.botao || '', ...String(c.texto || '').split(/\n\s*\n/).map(x => RB.exec(x.trim())).filter(x => x && linkOk(x[2])).map(x => x[1])];
  function montar(c, p){ // c: campanha { assunto, titulo, texto, botao, link }; p: pessoa { nome, plano, sair, px (imagem que registra a abertura), lk (função que troca o link do botão pelo que registra o clique) }
    const assunto = troca(c.assunto, p).replace(/[\r\n]+/g, ' ').trim(), titulo = troca(c.titulo, p).trim(), texto = troca(c.texto, p).trim();
    const sair = p.sair || SITE + '/sair', link = linkDe(c.link, p), bot = c.botao && linkOk(link);
    const vai = (u, i) => p.lk ? p.lk(u, i) : u;
    const F = "font-family:'IBM Plex Sans',Arial,Helvetica,sans-serif;";
    // parágrafo só com "Nome do botão: https://…" vira um segundo botão, depois do principal
    const P = texto.split(/\n\s*\n/).map(x => x.trim()), ex = P.map(x => RB.exec(x)).filter(x => x && linkOk(x[2]));
    const bots = ex.map((x, i) => `<p style="margin:0 0 20px"><a href="${esc(vai(x[2], i + 1))}" style="display:inline-block;background:#FFFFFF;color:#0A0A0A;border:1px solid #0A0A0A;text-decoration:none;${F}font-size:16px;font-weight:600;padding:13px 23px;border-radius:4px">${esc(x[1])}</a></p>`).join('');
    const par = P.filter(x => { const r = RB.exec(x); return !(r && linkOk(r[2])); }).map(x => `<p style="margin:0 0 16px;${F}font-size:16px;line-height:1.55;color:#262626">${esc(x).replace(/\n/g, '<br>')}</p>`).join('');
    const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(assunto)}</title></head>
<body style="margin:0;padding:0;background:#FAFAFA"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAFAFA"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E5E5E5">
<tr><td style="padding:28px 28px 20px;border-bottom:1px solid #E5E5E5"><img src="${SITE}/logo-preto.png" width="96" alt="VM BARBEARIA" style="display:block;border:0;width:96px;height:auto;${F}font-size:16px;font-weight:700;color:#0A0A0A"></td></tr>
<tr><td style="padding:28px 28px 12px">${titulo ? `<h1 style="margin:0 0 16px;${F}font-size:26px;line-height:1.2;font-weight:700;color:#0A0A0A">${esc(titulo)}</h1>` : ''}${par}${bot ? `<p style="margin:8px 0 20px"><a href="${esc(vai(link, 0))}" style="display:inline-block;background:#0A0A0A;color:#FFFFFF;text-decoration:none;${F}font-size:16px;font-weight:600;padding:14px 24px;border-radius:4px">${esc(c.botao)}</a></p>` : ''}${bots}</td></tr>
<tr><td style="padding:18px 28px 26px;border-top:1px solid #E5E5E5;${F}font-size:12px;line-height:1.6;color:#737373"><b style="color:#404040">VM BARBEARIA</b> · CNPJ 46.867.713/0001-58<br>Av. Adhemar Pereira de Barros, 2051, Brasilândia, Franca-SP<br>WhatsApp <a href="https://wa.me/5516988139242" style="color:#404040">(16) 98813-9242</a><br><br>Você recebeu este e-mail porque tem cadastro na VM BARBEARIA. Registramos a abertura e os cliques para melhorar nossos envios. <a href="${esc(sair)}" style="color:#404040">Não quero mais receber e-mails</a>.</td></tr>
</table>${p.px ? `<img src="${esc(p.px)}" width="1" height="1" alt="" style="display:block;border:0;width:1px;height:1px">` : ''}</td></tr></table></body></html>`;
    const text = [titulo, texto, bot ? c.botao + ': ' + link : '', 'VM BARBEARIA · CNPJ 46.867.713/0001-58\nAv. Adhemar Pereira de Barros, 2051, Brasilândia, Franca-SP\nWhatsApp (16) 98813-9242', 'Você recebeu este e-mail porque tem cadastro na VM BARBEARIA. Para não receber mais: ' + sair].filter(Boolean).join('\n\n');
    return { assunto, html, text };
  }
  const M = { montar, botoes, troca, linkOk, linkDe };
  if(typeof module !== 'undefined' && module.exports) module.exports = M; else raiz.VM_EMAIL = M;
})(typeof window !== 'undefined' ? window : globalThis);
