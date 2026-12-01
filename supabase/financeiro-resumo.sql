-- VM Gestão · Resumo do Financeiro calculado no banco (o app não precisa baixar milhares de linhas).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
create index if not exists financeiro_dia on public.financeiro(dia);

create or replace function public.fin_resumo() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when not public.pode_financeiro() then null else jsonb_build_object(
    'total', (select count(*) from public.financeiro),
    'linhas', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select dia, tipo, profissional, valor > 0 as pago, count(*)::int as n, sum(valor) as valor,
               (count(*) filter (where externo))::int as en, coalesce(sum(valor) filter (where externo), 0) as ev
        from public.financeiro group by 1, 2, 3, 4 order by 1) x),
    'imps', (select coalesce(jsonb_agg(y), '[]'::jsonb) from (
        select (importado_em at time zone 'America/Sao_Paulo')::date as d, count(*)::int as n
        from public.financeiro group by 1 order by 1 desc limit 10) y)
  ) end;
$$;
revoke execute on function public.fin_resumo() from public, anon;
grant execute on function public.fin_resumo() to authenticated;
