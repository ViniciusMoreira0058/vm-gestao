// VM Gestão · Pesquisa do cliente novo: perguntas padrão e regras de destino (usado pelo app e pela página pública /pesquisa/)
// Cada opção pode ter um "sinal": plano (Oferecer plano), chamar (Chamar de novo), atencao (Atenção do dono), extra (Oferecer extra).
// Nota de 0 a 10: de 0 a 6 manda para Atenção do dono (perguntas antigas de 1 a 5: de 1 a 3). Assim as regras seguem valendo quando as perguntas mudam.
(function(){
var PADRAO = [
  { id: 'nota', tipo: 'nota', max: 10, texto: 'Qual nota você dá para o seu atendimento?', ajuda: '0 = muito ruim · 10 = excelente', ativa: true, obrig: true, bold: true },
  { id: 'exper', tipo: 'nota', max: 10, texto: 'Qual nota você dá para a sua experiência na VM?', ajuda: '0 = muito ruim · 10 = excelente', ativa: true, obrig: true, bold: false },
  { id: 'expect', tipo: 'opcoes', texto: 'O barbeiro conseguiu atender suas expectativas?', ativa: true, obrig: true, opcoes: [
    { t: 'Muito bom', s: '' }, { t: 'Bom', s: '' }, { t: 'Ruim', s: 'atencao' }, { t: 'Péssimo', s: 'atencao' } ] },
  { id: 'origem', tipo: 'opcoes', texto: 'Como você conheceu a VM?', ativa: true, obrig: false, opcoes: [
    { t: 'Instagram', s: '' }, { t: 'Indicação de amigo', s: '' }, { t: 'Passei na frente', s: '' }, { t: 'Google', s: '' }, { t: 'Outro', s: '' } ] },
  { id: 'melhorar', tipo: 'texto', texto: 'Teve alguma coisa que a gente poderia melhorar? Ou gostaria de deixar um elogio?', ajuda: 'Opcional', ativa: true, obrig: false },
  // saíram do formulário em 31/12 (pedido dele); ficam desligadas para as respostas antigas continuarem aparecendo
  { id: 'recado', tipo: 'texto', texto: 'Quer deixar um recado para a gente?', ajuda: 'Opcional', ativa: false, obrig: false },
  { id: 'freq', tipo: 'opcoes', texto: 'De quanto em quanto tempo você costuma cortar?', ativa: false, obrig: true, opcoes: [
    { t: 'Toda semana', s: 'plano', plano: 'Prime' }, { t: 'A cada 15 dias', s: 'plano', plano: 'Start' }, { t: 'A cada 20 a 25 dias', s: 'plano', plano: 'Start' },
    { t: 'Uma vez por mês', s: 'chamar' }, { t: 'Mais de um mês', s: 'chamar' } ] },
  { id: 'volta', tipo: 'opcoes', texto: 'Pretende voltar na VM?', ativa: false, obrig: true, opcoes: [
    { t: 'Sim, com certeza', s: '' }, { t: 'Talvez', s: 'chamar' }, { t: 'Não', s: 'atencao' } ] },
  { id: 'extras', tipo: 'varias', texto: 'Além do corte, você costuma fazer:', ajuda: 'Pode marcar mais de um', ativa: false, obrig: false, opcoes: [
    { t: 'Barba', s: 'extra' }, { t: 'Sobrancelha', s: 'extra' }, { t: 'Hidratação ou tratamento', s: 'extra' }, { t: 'Só o corte', s: '' } ] }
];
var DESTINOS = {
  atencao: { nome: 'Atenção do dono', cor: 'down', d: 'Ligue para entender o que houve e recuperar o cliente.' },
  plano:   { nome: 'Oferecer plano', cor: 'up', d: 'Corta com frequência: ofereça o VM Club com o plano sugerido.' },
  chamar:  { nome: 'Chamar de novo', cor: 'mid', d: 'Mande mensagem para marcar o próximo horário.' }
};
function maxNota(q){ return q && +q.max === 10 ? 10 : 5; }
function lerPerguntas(v){ try { var l = typeof v === 'string' ? JSON.parse(v) : v; if(Array.isArray(l) && l.length) return l; } catch(e){} return JSON.parse(JSON.stringify(PADRAO)); }
// devolve { destino, plano, extra, notas:[...], nota }
function destino(perguntas, r){
  var l = lerPerguntas(perguntas), sin = {}, plano = '', notas = [], extras = [];
  r = r || {};
  l.forEach(function(q){
    var v = r[q.id]; if(v === undefined || v === null || v === '') return;
    if(q.tipo === 'nota'){ var n = +v, mx = maxNota(q); if(n >= 0 && n <= mx){ var n10 = mx === 5 ? n * 2 : n; if(q.bold !== false) notas.push(n10); if(n10 <= 6) sin.atencao = 1; } return; }
    if(q.tipo === 'texto') return;
    [].concat(v).forEach(function(t){ var o = (q.opcoes || []).find(function(x){ return x.t === t; }); if(!o || !o.s) return;
      sin[o.s] = 1; if(o.s === 'plano' && o.plano && (!plano || o.plano === 'Black' || (o.plano === 'Prime' && plano === 'Start'))) plano = o.plano; if(o.s === 'extra') extras.push(t); });
  });
  var d = sin.atencao ? 'atencao' : sin.plano ? 'plano' : 'chamar';
  if(d === 'plano'){ plano = plano || 'Start'; if(extras.some(function(t){ return /barba/i.test(t); })) plano += ' Corte e Barba'; }
  var nota = notas.length ? notas.reduce(function(a, b){ return a + b; }, 0) / notas.length : null;
  return { destino: d, plano: d === 'plano' ? plano : '', extra: !!sin.extra, extras: extras, nota: nota };
}
window.VM_PESQ = { maxNota: maxNota, PADRAO: PADRAO, DESTINOS: DESTINOS, lerPerguntas: lerPerguntas, destino: destino };
})();
