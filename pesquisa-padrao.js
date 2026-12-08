// VM Gestão · Pesquisa do cliente novo: perguntas padrão e regras de destino (usado pelo app e pela página pública /pesquisa/)
// Cada opção pode ter um "sinal": plano (Oferecer plano), chamar (Chamar de novo), atencao (Atenção do dono), extra (Oferecer extra).
// Nota de 1 a 3 em qualquer pergunta de nota manda para Atenção do dono. Assim as regras seguem valendo quando as perguntas mudam.
(function(){
var PADRAO = [
  { id: 'nota', tipo: 'nota', texto: 'Que nota você dá para o seu corte?', ajuda: '1 = não gostei · 5 = amei', ativa: true, obrig: true, bold: true },
  { id: 'volta', tipo: 'opcoes', texto: 'Pretende voltar na VM?', ativa: true, obrig: true, opcoes: [
    { t: 'Sim, com certeza', s: '' }, { t: 'Talvez', s: 'chamar' }, { t: 'Não', s: 'atencao' } ] },
  { id: 'freq', tipo: 'opcoes', texto: 'De quanto em quanto tempo você costuma cortar?', ativa: true, obrig: true, opcoes: [
    { t: 'Toda semana', s: 'plano', plano: 'Prime' }, { t: 'A cada 15 dias', s: 'plano', plano: 'Start' }, { t: 'A cada 20 a 25 dias', s: 'plano', plano: 'Start' },
    { t: 'Uma vez por mês', s: 'chamar' }, { t: 'Mais de um mês', s: 'chamar' } ] },
  { id: 'extras', tipo: 'varias', texto: 'Além do corte, você costuma fazer:', ajuda: 'Pode marcar mais de um', ativa: true, obrig: false, opcoes: [
    { t: 'Barba', s: 'extra' }, { t: 'Sobrancelha', s: 'extra' }, { t: 'Hidratação ou tratamento', s: 'extra' }, { t: 'Só o corte', s: '' } ] },
  { id: 'origem', tipo: 'opcoes', texto: 'Como você conheceu a VM?', ativa: true, obrig: false, opcoes: [
    { t: 'Instagram', s: '' }, { t: 'Indicação de amigo', s: '' }, { t: 'Passei na frente', s: '' }, { t: 'Google', s: '' }, { t: 'Outro', s: '' } ] },
  { id: 'recado', tipo: 'texto', texto: 'Quer deixar um recado para a gente?', ajuda: 'Opcional', ativa: true, obrig: false }
];
var DESTINOS = {
  atencao: { nome: 'Atenção do dono', cor: 'down', d: 'Ligue para entender o que houve e recuperar o cliente.' },
  plano:   { nome: 'Oferecer plano', cor: 'up', d: 'Corta com frequência: ofereça o VM Club com o plano sugerido.' },
  chamar:  { nome: 'Chamar de novo', cor: 'mid', d: 'Mande mensagem para marcar o próximo horário.' }
};
function lerPerguntas(v){ try { var l = typeof v === 'string' ? JSON.parse(v) : v; if(Array.isArray(l) && l.length) return l; } catch(e){} return JSON.parse(JSON.stringify(PADRAO)); }
// devolve { destino, plano, extra, notas:[...], nota }
function destino(perguntas, r){
  var l = lerPerguntas(perguntas), sin = {}, plano = '', notas = [], extras = [];
  r = r || {};
  l.forEach(function(q){
    var v = r[q.id]; if(v === undefined || v === null || v === '') return;
    if(q.tipo === 'nota'){ var n = +v; if(n >= 1 && n <= 5){ if(q.bold !== false) notas.push(n); if(n <= 3) sin.atencao = 1; } return; }
    if(q.tipo === 'texto') return;
    [].concat(v).forEach(function(t){ var o = (q.opcoes || []).find(function(x){ return x.t === t; }); if(!o || !o.s) return;
      sin[o.s] = 1; if(o.s === 'plano' && o.plano && (!plano || o.plano === 'Black' || (o.plano === 'Prime' && plano === 'Start'))) plano = o.plano; if(o.s === 'extra') extras.push(t); });
  });
  var d = sin.atencao ? 'atencao' : sin.plano ? 'plano' : 'chamar';
  if(d === 'plano'){ plano = plano || 'Start'; if(extras.some(function(t){ return /barba/i.test(t); })) plano += ' Corte e Barba'; }
  var nota = notas.length ? notas.reduce(function(a, b){ return a + b; }, 0) / notas.length : null;
  return { destino: d, plano: d === 'plano' ? plano : '', extra: !!sin.extra, extras: extras, nota: nota };
}
window.VM_PESQ = { PADRAO: PADRAO, DESTINOS: DESTINOS, lerPerguntas: lerPerguntas, destino: destino };
})();
