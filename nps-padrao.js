// VM Gestão · Pesquisa NPS: motivos, perguntas por nota e a conta (usado pelo app e pela página pública /nps)
(function(){
var MOTIVOS = ['Atendimento', 'Qualidade do corte', 'Tempo de espera', 'Horários', 'Preço', 'Ambiente']; // iguais aos aceitos em supabase/nps.sql
var FAIXAS = {
  promotor: { nome: 'Promotores', um: 'Promotor', cor: 'up', d: 'nota 9 ou 10', pergunta: 'Que bom! Do que você mais gosta?' },
  neutro:   { nome: 'Neutros', um: 'Neutro', cor: 'mid', d: 'nota 7 ou 8', pergunta: 'O que falta para ser nota 10?' },
  detrator: { nome: 'Detratores', um: 'Detrator', cor: 'down', d: 'nota de 0 a 6', pergunta: 'O que aconteceu? Queremos melhorar.' }
};
// Assinantes do VM Club: perguntas e ordem do Vinicius (29/12), para ESCREVER; só a nota de 0 a 10 é de tocar. Chaves iguais às de supabase/nps.sql (nps_responder_club)
var CLUBE = [
  { k: 'acha', t: 'O que você está achando do seu plano de assinatura?', c: 'O que acha do plano' },
  { k: 'problema', t: 'Tem algum problema que você vem enfrentando com o seu plano?', c: 'Problema com o plano' },
  { k: 'agenda', t: 'Está tendo alguma dificuldade para agendar?', c: 'Dificuldade para agendar' },
  { k: 'barbeiro', t: 'O barbeiro está conseguindo atingir suas expectativas?', c: 'Barbeiro' },
  { k: 'gosta', t: 'O que você mais gosta no plano?', c: 'O que mais gosta' },
  { k: 'falta', t: 'O que falta para ele ficar perfeito?', c: 'O que falta' }
];
function faixa(n){ return +n >= 9 ? 'promotor' : +n >= 7 ? 'neutro' : 'detrator'; }
// NPS = % de promotores menos % de detratores (de -100 a 100)
function conta(l){
  var r = { n: l.length, promotor: 0, neutro: 0, detrator: 0, nps: null };
  l.forEach(function(x){ r[faixa(x.nota)]++; });
  if(r.n) r.nps = Math.round((r.promotor - r.detrator) / r.n * 100);
  return r;
}
window.VM_NPS = { MOTIVOS: MOTIVOS, CLUBE: CLUBE, FAIXAS: FAIXAS, faixa: faixa, conta: conta };
})();
