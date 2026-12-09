// VM Gestão · Entrevista de barbeiros (candidatos à vaga): perguntas padrão (usado pelo app e pela página pública /entrevista/)
// Nome, WhatsApp e Instagram são fixos na página (sempre pedidos). As perguntas abaixo podem ser mudadas no app.
(function(){
var PADRAO = [
  { id: 'idade', tipo: 'curto', texto: 'Qual a sua idade?', ativa: true, obrig: true },
  { id: 'cidade', tipo: 'curto', texto: 'Em que cidade e bairro você mora?', ativa: true, obrig: true },
  { id: 'tempo', tipo: 'opcoes', texto: 'Há quanto tempo você corta cabelo?', ativa: true, obrig: true, destaque: true, opcoes: [
    { t: 'Menos de 1 ano' }, { t: 'De 1 a 3 anos' }, { t: 'De 3 a 5 anos' }, { t: 'Mais de 5 anos' } ] },
  { id: 'onde', tipo: 'texto', texto: 'Já trabalhou em barbearia? Onde e por quanto tempo?', ajuda: 'Se ainda não trabalhou, conte onde aprendeu', ativa: true, obrig: true },
  { id: 'especialidades', tipo: 'varias', texto: 'Em que você é bom?', ajuda: 'Pode marcar mais de um', ativa: true, obrig: true, opcoes: [
    { t: 'Degradê / fade' }, { t: 'Corte na tesoura' }, { t: 'Barba' }, { t: 'Química (luzes, platinado)' }, { t: 'Desenho / freestyle' }, { t: 'Corte infantil' }, { t: 'Sobrancelha' } ] },
  { id: 'curso', tipo: 'curto', texto: 'Fez curso de barbeiro? Qual e onde?', ajuda: 'Opcional', ativa: true, obrig: false },
  { id: 'dia_cheio', tipo: 'opcoes', texto: 'Quantos clientes você atende num dia cheio?', ativa: true, obrig: true, destaque: true, opcoes: [
    { t: 'Até 8' }, { t: 'De 9 a 12' }, { t: 'De 13 a 16' }, { t: 'Mais de 16' } ] },
  { id: 'clientela', tipo: 'opcoes', texto: 'Você tem clientes próprios que viriam com você?', ativa: true, obrig: true, destaque: true, opcoes: [
    { t: 'Sim, muitos' }, { t: 'Alguns' }, { t: 'Não' } ] },
  { id: 'ferramentas', tipo: 'opcoes', texto: 'Tem suas próprias ferramentas (máquinas, tesouras)?', ativa: true, obrig: true, opcoes: [
    { t: 'Sim, todas' }, { t: 'Algumas' }, { t: 'Não' } ] },
  { id: 'dias', tipo: 'varias', texto: 'Quais dias você pode trabalhar?', ajuda: 'Pode marcar mais de um', ativa: true, obrig: true, opcoes: [
    { t: 'Segunda' }, { t: 'Terça' }, { t: 'Quarta' }, { t: 'Quinta' }, { t: 'Sexta' }, { t: 'Sábado' } ] },
  { id: 'horario', tipo: 'opcoes', texto: 'Qual horário você pode trabalhar?', ativa: true, obrig: true, opcoes: [
    { t: 'Dia todo' }, { t: 'Só de manhã' }, { t: 'Só à tarde e à noite' } ] },
  { id: 'comeco', tipo: 'opcoes', texto: 'Quando você pode começar?', ativa: true, obrig: true, destaque: true, opcoes: [
    { t: 'Agora' }, { t: 'Em até 15 dias' }, { t: 'Em até 30 dias' }, { t: 'Mais de 30 dias' } ] },
  { id: 'modelo', tipo: 'opcoes', texto: 'Que forma de trabalho você prefere?', ativa: true, obrig: true, opcoes: [
    { t: 'Comissão' }, { t: 'Aluguel de cadeira' }, { t: 'Tanto faz' } ] },
  { id: 'pretensao', tipo: 'curto', texto: 'Quanto você espera tirar por mês, em média?', ajuda: 'Opcional', ativa: true, obrig: false },
  { id: 'sistema', tipo: 'opcoes', texto: 'Já usou aplicativo de agenda (Cash Barber, Booksy, Trinks ou outro)?', ativa: true, obrig: false, opcoes: [
    { t: 'Sim' }, { t: 'Não' } ] },
  { id: 'porque', tipo: 'texto', texto: 'Por que você quer trabalhar na VM BARBEARIA?', ativa: true, obrig: true },
  { id: 'mais', tipo: 'texto', texto: 'Quer contar mais alguma coisa sobre você?', ajuda: 'Opcional', ativa: true, obrig: false }
];
var STATUS = {
  novo:    { nome: 'Novo', cor: 'mid' },
  teste:   { nome: 'Chamar para teste', cor: 'up' },
  aprovado:{ nome: 'Aprovado', cor: 'up' },
  reserva: { nome: 'Guardar para depois', cor: '' },
  nao:     { nome: 'Não serve agora', cor: 'down' }
};
function lerPerguntas(v){ try { var l = typeof v === 'string' ? JSON.parse(v) : v; if(Array.isArray(l) && l.length) return l; } catch(e){} return JSON.parse(JSON.stringify(PADRAO)); }
window.VM_ENT = { PADRAO: PADRAO, STATUS: STATUS, lerPerguntas: lerPerguntas };
})();
