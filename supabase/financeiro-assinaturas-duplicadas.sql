-- VM Gestão · Financeiro: apaga assinaturas importadas em dobro (mesmo cliente, valor e minuto), mantendo 1.
-- PASSO 1 (só olha, não apaga nada): selecione do "PASSO 1" até o primeiro ";" e clique em Run.
-- PASSO 2 (apaga): rode o arquivo inteiro. Pode rodar de novo sem problema.

-- PASSO 1
with n as (
  select id, dia, valor, importado_em,
         trim(regexp_replace(regexp_replace(lower(translate(regexp_replace(cliente, '#\s*\d+\s*$', ''),
           'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇáàâãäéèêëíìîïóòôõöúùûüç', 'AAAAAEEEEIIIIOOOOOUUUUCaaaaaeeeeiiiiooooouuuuc')), '[^a-z ]', '', 'g'), '\s+', ' ', 'g')) as cli,
         date_trunc('minute', data_hora) as dh
  from public.financeiro where tipo = 'Assinatura'
), d as (
  select id, dia, valor, row_number() over (partition by cli, valor, dh order by importado_em, id) as rn from n
)
select to_char(dia, 'YYYY-MM') as mes, count(*) as linhas_que_saem, sum(valor) as valor_que_sai
from d where rn > 1 group by 1 order by 1;

-- PASSO 2
with n as (
  select id, importado_em,
         trim(regexp_replace(regexp_replace(lower(translate(regexp_replace(cliente, '#\s*\d+\s*$', ''),
           'ÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇáàâãäéèêëíìîïóòôõöúùûüç', 'AAAAAEEEEIIIIOOOOOUUUUCaaaaaeeeeiiiiooooouuuuc')), '[^a-z ]', '', 'g'), '\s+', ' ', 'g')) as cli,
         valor, date_trunc('minute', data_hora) as dh
  from public.financeiro where tipo = 'Assinatura'
), d as (
  select id, row_number() over (partition by cli, valor, dh order by importado_em, id) as rn from n
), apagadas as (
  delete from public.financeiro f using d where f.id = d.id and d.rn > 1 returning f.dia, f.valor
)
select coalesce(to_char(dia, 'YYYY-MM'), 'nenhuma') as mes, count(dia) as linhas_apagadas, coalesce(sum(valor), 0) as valor_apagado
from (select * from apagadas union all select null::date, null::numeric where not exists (select 1 from apagadas)) x group by 1 order by 1;
