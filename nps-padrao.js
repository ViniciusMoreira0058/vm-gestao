// VM Gestão · Pesquisa NPS: motivos, perguntas por nota e a conta (usado pelo app e pela página pública /nps)
(function(){
var MOTIVOS = ['Atendimento', 'Qualidade do corte', 'Tempo de espera', 'Horários', 'Preço', 'Ambiente']; // iguais aos aceitos em supabase/nps.sql
var FAIXAS = {
  promotor: { nome: 'Promotores', um: 'Promotor', cor: 'up', d: 'nota 9 ou 10', pergunta: 'Que bom! Do que você mais gosta?' },
  neutro:   { nome: 'Neutros', um: 'Neutro', cor: 'mid', d: 'nota 7 ou 8', pergunta: 'O que falta para ser nota 10?' },
  detrator: { nome: 'Detratores', um: 'Detrator', cor: 'down', d: 'nota de 0 a 6', pergunta: 'O que aconteceu? Queremos melhorar.' }
};
// Assinantes do VM Club: perguntas e ordem do Vinicius (29/12). As opções são as aceitas em supabase/nps.sql (nps_responder_club)
var CLUBE = [
  { k: 'acha', t: 'O que você está achando do seu plano de assinatura?', ops: ['Ótimo', 'Bom', 'Regular', 'Ruim'] },
  { k: 'problema', t: 'Tem algum problema que você vem enfrentando com o seu plano?', ops: ['Não', 'Sim'], qual: true },
  { k: 'agenda', t: 'Está tendo alguma dificuldade para agendar?', ops: ['Não', 'Às vezes', 'Sim'] },
  { k: 'barbeiro', t: 'O barbeiro está conseguindo atingir suas expectativas?', ops: ['Sim', 'Em parte', 'Não'] },
  { k: 'gosta', t: 'O que você mais gosta no plano?', varias: true, ops: ['Poder vir mais vezes', 'Preço', 'Atendimento', 'Qualidade do serviço', 'Facilidade para agendar', 'Descontos'] },
  { k: 'falta', t: 'O que falta para ele ficar perfeito?', varias: true, so: 'Nada, está ótimo', ops: ['Mais horários livres', 'Mais dias da semana', 'Mais serviços inclusos', 'Mais descontos', 'Mais parceiros', 'Preço melhor', 'Nada, está ótimo'] }
];
// Motivos para o dono falar com o assinante (além da nota de 0 a 6)
function alertas(c){
  if(!c) return [];
  return [c.acha === 'Ruim' && 'Acha o plano ruim', c.problema === 'Sim' && 'Tem problema com o plano', c.agenda === 'Sim' && 'Dificuldade para agendar', c.barbeiro === 'Não' && 'Barbeiro não atinge a expectativa'].filter(Boolean);
}
function faixa(n){ return +n >= 9 ? 'promotor' : +n >= 7 ? 'neutro' : 'detrator'; }
// NPS = % de promotores menos % de detratores (de -100 a 100)
function conta(l){
  var r = { n: l.length, promotor: 0, neutro: 0, detrator: 0, nps: null };
  l.forEach(function(x){ r[faixa(x.nota)]++; });
  if(r.n) r.nps = Math.round((r.promotor - r.detrator) / r.n * 100);
  return r;
}
window.VM_NPS = { MOTIVOS: MOTIVOS, CLUBE: CLUBE, alertas: alertas, FAIXAS: FAIXAS, faixa: faixa, conta: conta };
})();
