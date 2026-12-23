// Gera as 9 páginas de boas-vindas do VM Club (bem-vindo/<plano>-<serviço>/index.html).
// Mudou um benefício ou uma regra? Altere aqui e rode: node scripts/gerar-bem-vindo.js
// Os benefícios também aparecem em planos/planos.js (site) e em PLANO_INCLUI no app.js (mensagens).
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..', 'bem-vindo'), SITE = 'https://vmbarbearia.vercel.app', V = 2;
const AGENDAR = 'https://www.cashbarber.com.br/vmbarbearia';
const wa = m => 'https://wa.me/5516988139242?text=' + encodeURIComponent(m);

// Regras de cada plano: texto do Vinicius (22/12/2026)
const SERVICOS = {
  'corte': { nome: 'Corte', cobre: 'O corte de cabelo está incluso na sua mensalidade.', quatro: '4 cortes por mês', livre: 'Corte ilimitado' },
  'barba': { nome: 'Barba', cobre: 'O serviço de barba está incluso na sua mensalidade.', quatro: '4 barbas por mês', livre: 'Barba ilimitada' },
  'corte-e-barba': { nome: 'Corte e Barba', cobre: 'Corte de cabelo e barba estão inclusos na sua mensalidade.', quatro: '4 cortes com barba por mês', livre: 'Corte e barba ilimitados' }
};
const parceiros = ['Descontos em empresas parceiras', 'Pergunte na recepção quais são os parceiros do momento.'];
const desconto = n => [`${n}% de desconto em produtos e serviços extras`, 'Extras são serviços como hidratação, limpeza facial e selagem.'];
const umPorVez = ['Um horário agendado por vez', 'Você marca o próximo assim que o horário atual for finalizado.'];
const ilimitado = s => [s.livre, 'Sem limite de quantidade no mês.'];
const qualquerDia = ['Qualquer dia, de segunda a sábado', 'Escolha o dia que combina com a sua rotina.'];
const PLANOS = {
  start: { nome: 'Start', foto: 'cadeiras', pos: '30% 50%', frase: 'O essencial para manter o visual em dia com economia.',
    ben: s => [[s.quatro, s.cobre], ['De segunda a quarta', 'Os serviços do plano são usados nesses dias.'], umPorVez, desconto(8), parceiros],
    aviso: ['Quer vir de quinta a sábado?', 'Pode vir. Nesses dias você paga o valor normal do serviço, com 8% de desconto.'] },
  prime: { nome: 'Prime', foto: 'salao', pos: '50% 68%', frase: 'Mais liberdade para escolher o seu dia e mais vantagens do Club.',
    ben: s => [ilimitado(s), qualquerDia, umPorVez, desconto(10), parceiros] },
  black: { nome: 'Black', foto: 'cadeira', pos: '50% 52%', frase: 'A experiência máxima da VM, com exclusividade e prioridade.',
    ben: s => [ilimitado(s), qualquerDia, ['Até 4 horários agendados de uma vez', 'Você pode deixar o mês organizado com antecedência.'],
      ['Descontos exclusivos Black todo mês', 'Em serviços e produtos. Fique atento para saber qual é o desconto do mês.'], desconto(10), parceiros] }
};
// Serviços extras e valores avulsos: os mesmos de planos/planos.js (SERV), sem corte, barba e pezinho
const EXTRAS = [['Limpeza facial', 50], ['Hidratação de cabelo', 35], ['Hidratação de barba', 35], ['Selagem', 115], ['Relaxamento', 35], ['Camuflagem de cabelo', 35], ['Camuflagem de barba', 30], ['Sobrancelha', 20], ['Depilação de nariz', 25], ['Depilação de orelha', 25], ['Penteado', 20]];
const REGRAS = [
  ['E se eu não puder ir?', 'Avise com pelo menos <b>1 hora de antecedência</b>. Se você faltar sem avisar, o app bloqueia novos agendamentos por <b>12 horas</b>.', 1],
  ['Como faço para cancelar o plano?', 'O cancelamento é feito pela <b>recepção</b>. Não tem fidelidade: é só avisar antes da cobrança do mês.', 1],
  ['Como é feita a cobrança?', 'Todo mês, automaticamente, no <b>cartão de crédito</b> que você cadastrou.'],
  ['Posso trocar de plano?', '<b>Sim</b>, quando quiser. É só falar com a recepção.']
];
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${d}</svg>`;
const IC = { ig: ic('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>'), es: ic('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  ag: ic('<rect x="3" y="4" width="18" height="17" rx="1"/><path d="M16 2v4M8 2v4M3 9h18M8 14l3 3 5-5"/>'), wa: ic('<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"/>'),
  dc: ic('<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v5h5M9 13h7M9 17h7"/>'),
  ct: ic('<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-6 7-6 1.5 0 2.8.3 4 .8M18 14v6M15 17h6"/>'), mp: ic('<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>') };

function pagina(pk, sk) {
  const p = PLANOS[pk], s = SERVICOS[sk], slug = `${pk}-${sk}`, plano = `${p.nome} ${s.nome}`, url = `${SITE}/bem-vindo/${slug}`, capa = `${url}/capa.jpg?v=${V}`;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="${pk === 'black' ? '#0A0A0A' : '#FAFAFA'}">
<title>Agora você faz parte do VM Club · Plano ${plano}</title>
<meta name="description" content="Tudo sobre o seu plano ${plano}: o que está incluso, como agendar e as regras.">
<meta property="og:type" content="website">
<meta property="og:site_name" content="VM BARBEARIA">
<meta property="og:title" content="Aí sim! Agora você faz parte do VM Club">
<meta property="og:description" content="Seu plano ${plano}: o que está incluso, como agendar e as regras.">
<meta property="og:image" content="${capa}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon-192.png?v=2">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">
<link rel="preload" href="/fonts/IBMPlexSans-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/bem-vindo/estilo.css?v=4">
</head>
<body class="${pk}">
<header class="hero">
  <div class="foto" role="img" aria-label="Salão da VM BARBEARIA" style="background-image:url(/primeira-vez/img/${p.foto}.jpg);background-position:${p.pos}"></div>
  <div class="txt">
    <img class="logo" src="${pk === 'black' ? '/bem-vindo/logo-branco.png' : '/logo-preto.png'}" alt="VM BARBEARIA" width="533" height="258">
    <h1><span id="oi">Aí sim!</span> Agora você faz parte do <em class="nb">VM Club.</em></h1>
    <p class="plano"><span>Plano</span> <b>${p.nome}</b> · ${s.nome}</p>
    <p class="sub">Seu visual sempre alinhado e você sempre pronto, para qualquer ocasião. Obrigado por confiar na VM BARBEARIA!</p>
    <a class="btn grn" data-ev="agendar" target="_blank" rel="noopener" href="${AGENDAR}">${IC.ag}Agendar meu horário</a>
  </div>
</header>
<main>
  <section>
    <h2>O que está <em>incluso</em></h2>
    <p class="lead">${p.frase}</p>
    <ul class="ben">
${p.ben(s).map(b => `      <li><b>${b[0]}</b><span>${b[1]}</span></li>`).join('\n')}
    </ul>${p.aviso ? `
    <p class="aviso"><b>${p.aviso[0]}</b> ${p.aviso[1]}</p>` : ''}
  </section>
  <section>
    <h2>Como <em>usar</em></h2>
    <ol class="passos">
      <li><b>Agende pelo link</b><span>Entre com o mesmo cadastro da assinatura e escolha o barbeiro, o dia e a hora.</span></li>
      <li><b>Venha no horário marcado</b><span>Se surgir um imprevisto, avise com 1 hora de antecedência.</span></li>
      <li><b>Use seus descontos</b><span>Ao levar um produto ou fazer um serviço extra, diga na recepção que você é do VM Club.</span></li>
    </ol>
  </section>
  <section>
    <h2>Serviços <em>extras</em></h2>
    <p class="lead">Cuidados que você pode somar ao seu plano, com ${pk === 'start' ? 8 : 10}% de desconto.</p>
    <details class="extras"><summary class="btn pre" data-ev="extras">Conhecer os serviços extras</summary>
      <ul>
${EXTRAS.map(e => `        <li><span>${e[0]}</span><b>R$ ${e[1]},00</b></li>`).join('\n')}
      </ul>
      <p>Valores sem o desconto do seu plano.</p>
    </details>
    <a class="btn ln duv" data-ev="whatsapp" data-evd="extras" target="_blank" rel="noopener" href="${wa(`Olá! Sou assinante do VM Club, plano ${plano}, e tenho uma dúvida sobre os serviços extras.`)}">${IC.wa}Tirar dúvida no WhatsApp</a>
  </section>
  <section>
    <h2>Bom <em>saber</em></h2>
    <div class="faq">
${REGRAS.map(r => `      <details${r[2] ? ' open' : ''}><summary>${r[0]}</summary><p>${r[1]}</p></details>`).join('\n')}
    </div>
    <a class="btn ln duv" data-ev="contrato" href="/contrato">${IC.dc}Ver o contrato do VM Club</a>
  </section>
  <section>
    <p class="olho">Nossa história</p>
    <h2>Um sonho de pai que se tornou <em>realidade!</em></h2>
    <figure class="frase"><blockquote>Tudo começou com um sonho do meu pai e a primeira maquininha que ele me deu. Desde 2016, a VM cuida do seu visual com carinho.</blockquote><figcaption>Vinicius Moreira, fundador da VM BARBEARIA</figcaption></figure>
    <a class="btn ln hist" data-ev="historia" href="/historia">Conhecer a história da VM</a>
  </section>
  <section>
    <h2>Acompanhe <em>a VM</em></h2>
    <p class="lead">Siga para ficar sabendo das novidades. Gostou do atendimento? Conte no Google.</p>
    <div class="acoes duas">
      <a class="btn ln" target="_blank" rel="noopener" href="https://www.instagram.com/vmbarbearia_/">${IC.ig}Seguir no Instagram</a>
      <a class="btn ln" target="_blank" rel="noopener" href="https://share.google/UqwLh4tT4ehIcESh0">${IC.es}Avaliar no Google</a>
    </div>
  </section>
  <section>
    <h2>Fale com <em>a gente</em></h2>
    <p class="lead">Salve o nosso contato e chame sempre que precisar.</p>
    <div class="acoes">
      <a class="btn pre" data-ev="contato" href="/bem-vindo/vm-barbearia.vcf">${IC.ct}Salvar contato</a>
      <a class="btn ln" data-ev="whatsapp" data-evd="final" target="_blank" rel="noopener" href="${wa(`Olá! Sou assinante do VM Club, plano ${plano}, e quero tirar uma dúvida.`)}">${IC.wa}Chamar no WhatsApp</a>
      <a class="btn ln" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=VM+Barbearia+Avenida+Adhemar+Pereira+de+Barros+2051+Franca+SP">${IC.mp}Como chegar</a>
    </div>
    <dl class="hr">
      <div><dt>Segunda a sexta</dt><dd>09h às 20h</dd></div>
      <div><dt>Sábado</dt><dd>08h às 18h</dd></div>
      <div><dt>Endereço</dt><dd>Av. Adhemar Pereira de Barros, 2051, Brasilândia, Franca/SP</dd></div>
    </dl>
  </section>
</main>
<footer><a target="_blank" rel="noopener" href="https://www.instagram.com/vmbarbearia_/">@vmbarbearia_</a><br>VM BARBEARIA · CNPJ 46.867.713/0001-58</footer>
<script>
// ?n=Carlos (posto pelo app) mostra o primeiro nome do cliente; só letras
(function(){
  var n = (new URLSearchParams(location.search).get('n') || '').trim().split(/\\s+/)[0];
  if(!/^[A-Za-zÀ-ÿ'-]{2,20}$/.test(n)) return;
  document.getElementById('oi').textContent = 'Aí sim, ' + n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() + '!';
})();
</script>
<script src="/config.js"></script>
<script src="/planos/conta.js?v=10" defer></script>
</body>
</html>
`;
}
for (const pk in PLANOS) for (const sk in SERVICOS) {
  const d = path.join(raiz, `${pk}-${sk}`); fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), pagina(pk, sk));
}
module.exports = { PLANOS, SERVICOS };
