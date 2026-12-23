// VM Gestão · Pesquisa NPS: motivos, perguntas por nota e a conta (usado pelo app e pela página pública /nps)
(function(){
var MOTIVOS = ['Atendimento', 'Qualidade do corte', 'Tempo de espera', 'Horários', 'Preço', 'Ambiente']; // iguais aos aceitos em supabase/nps.sql
var FAIXAS = {
  promotor: { nome: 'Promotores', um: 'Promotor', cor: 'up', d: 'nota 9 ou 10', pergunta: 'Que bom! Do que você mais gosta?' },
  neutro:   { nome: 'Neutros', um: 'Neutro', cor: 'mid', d: 'nota 7 ou 8', pergunta: 'O que falta para ser nota 10?' },
  detrator: { nome: 'Detratores', um: 'Detrator', cor: 'down', d: 'nota de 0 a 6', pergunta: 'O que aconteceu? Queremos melhorar.' }
};
function faixa(n){ return +n >= 9 ? 'promotor' : +n >= 7 ? 'neutro' : 'detrator'; }
// NPS = % de promotores menos % de detratores (de -100 a 100)
function conta(l){
  var r = { n: l.length, promotor: 0, neutro: 0, detrator: 0, nps: null };
  l.forEach(function(x){ r[faixa(x.nota)]++; });
  if(r.n) r.nps = Math.round((r.promotor - r.detrator) / r.n * 100);
  return r;
}
window.VM_NPS = { MOTIVOS: MOTIVOS, FAIXAS: FAIXAS, faixa: faixa, conta: conta };
})();
