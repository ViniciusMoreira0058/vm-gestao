// A página inicial muda conforme o endereço:
//   barbeariavm.com.br      -> site da barbearia (site/index.html)
//   vm-gestao-two.vercel.app -> app interno (index.html), como sempre
// Só roda na página inicial ("/"); todas as outras páginas passam direto.
export const config = { matcher: '/' };
export default function middleware(req) {
  const host = (req.headers.get('host') || '').toLowerCase();
  if (/^(www\.)?barbeariavm\.com\.br$|^vm-gestao-git-claude-project-thread-swv14j/.test(host)) {
    return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/site/index.html', req.url).toString() } });
  }
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}
