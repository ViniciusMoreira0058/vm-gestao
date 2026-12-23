-- VM Gestão · 14/12/2026 · Contador do site dos planos (vm-gestao-two.vercel.app/p)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo sem problema: nada é apagado.
-- O site NÃO lê nenhuma tabela e NÃO guarda nome, telefone ou IP. Ele só chama site_evento (grava 1 número).
-- Só dono e admin leem o resumo (site_resumo) na página "Site dos planos" do app.

create table if not exists public.site_eventos (
  id bigint generated always as identity primary key,
  criado_em timestamptz not null default now(),
  visitante text not null,
  tipo text not null,
  detalhe text not null default '',
  origem text not null default '',
  pagina text not null default 'planos'
);
alter table public.site_eventos add column if not exists pagina text not null default 'planos';
create index if not exists site_eventos_dia_idx on public.site_eventos(criado_em);
create index if not exists site_eventos_vis_idx on public.site_eventos(visitante, criado_em);
alter table public.site_eventos enable row level security;
drop policy if exists se_ver on public.site_eventos;
create policy se_ver on public.site_eventos for select using (exists(select 1 from public.perfis where id = auth.uid() and aprovado and papel in ('dono','admin')));

drop function if exists public.site_evento(text,text,text,text);
create or replace function public.site_evento(v text, t text, d text default '', o text default '', p text default 'planos')
returns void language plpgsql security definer set search_path = public as $$
begin
  p := coalesce(p, 'planos');
  if v is null or v !~ '^[A-Za-z0-9]{8,32}$' then return; end if;
  if t not in ('visita','viu_planos','assinar','whatsapp','servicos','tipo','instagram','mapa','avaliacoes','duvida','galeria','agendar','planos','curtiu','tempo','plano','extras','contrato','historia','contato','respondeu')
     or p not in ('planos','links','primeira','boasvindas','pesquisa','nps','site') then return; end if;
  if (select count(*) from public.site_eventos where visitante = v and criado_em > now() - interval '1 day') >= 300 then return; end if;
  insert into public.site_eventos(visitante, tipo, detalhe, origem, pagina)
  values (v, t, left(regexp_replace(coalesce(d,''), '[^A-Za-z0-9_ .:-]', '', 'g'), 40), left(regexp_replace(coalesce(o,''), '[^A-Za-z0-9_.-]', '', 'g'), 20), p);
end $$;
revoke all on function public.site_evento(text,text,text,text,text) from public;
grant execute on function public.site_evento(text,text,text,text,text) to anon, authenticated;

-- Resumo do período (datas no horário de Brasília)
drop function if exists public.site_resumo(date,date);
create or replace function public.site_resumo(ini date, fim date, pg text default 'planos')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not exists(select 1 from public.perfis where id = auth.uid() and aprovado and papel in ('dono','admin')) then
    raise exception 'sem permissão';
  end if;
  with e as (
    select (criado_em at time zone 'America/Sao_Paulo')::date as dia, extract(hour from criado_em at time zone 'America/Sao_Paulo')::int as hora, visitante, tipo, detalhe, origem
    from public.site_eventos
    where criado_em >= (ini::timestamp at time zone 'America/Sao_Paulo') and criado_em < ((fim + 1)::timestamp at time zone 'America/Sao_Paulo') and pagina = pg and tipo <> 'tempo'
  ), vis as (
    select visitante, bool_or(tipo not in ('visita','viu_planos','plano')) clicou, bool_or(tipo in ('agendar','assinar')) agendou
    from e group by visitante having bool_or(tipo = 'visita')
  )
  select jsonb_build_object(
    'versao', 5,
    'pessoas', (select count(distinct visitante) from e),
    'dias', coalesce((select jsonb_agg(x order by x->>'dia') from (select jsonb_build_object('dia', dia, 'visitas', count(*) filter (where tipo = 'visita'), 'pessoas', count(distinct visitante)) x from e group by dia) s), '[]'::jsonb),
    'eventos', coalesce((select jsonb_agg(jsonb_build_object('tipo', tipo, 'detalhe', detalhe, 'n', n, 'p', p)) from (select tipo, detalhe, count(*) n, count(distinct visitante) p from e group by tipo, detalhe) s), '[]'::jsonb),
    'origens', coalesce((select jsonb_agg(jsonb_build_object('origem', origem, 'p', p, 'ag', ag)) from (select e.origem, count(distinct e.visitante) p, count(distinct e.visitante) filter (where vis.agendou) ag from e join vis using (visitante) where e.tipo = 'visita' group by e.origem) s), '[]'::jsonb),
    'horas', coalesce((select jsonb_agg(jsonb_build_object('h', hora, 'n', n) order by hora) from (select hora, count(*) n from e where tipo = 'visita' group by hora) s), '[]'::jsonb),
    'visitantes', (select count(*) from vis),
    'sem_clique', (select count(*) from vis where not clicou),
    'novos', (select count(*) from vis where not exists (select 1 from public.site_eventos a where a.visitante = vis.visitante and a.pagina = pg and a.tipo = 'visita' and a.criado_em < (ini::timestamp at time zone 'America/Sao_Paulo')))
  ) into r;
  return r;
end $$;
revoke all on function public.site_resumo(date,date,text) from public;
grant execute on function public.site_resumo(date,date,text) to authenticated;

-- Lista de aparelhos (um por linha; sem nome, telefone ou IP) — 15/12/2026
create or replace function public.site_aparelhos(ini date, fim date, pg text default 'planos')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare r jsonb;
begin
  if not exists(select 1 from public.perfis where id = auth.uid() and aprovado and papel in ('dono','admin')) then
    raise exception 'sem permissão';
  end if;
  with e as (
    select * from public.site_eventos
    where criado_em >= (ini::timestamp at time zone 'America/Sao_Paulo') and criado_em < ((fim + 1)::timestamp at time zone 'America/Sao_Paulo') and pagina = pg
  ), ea as (
    -- numera os acessos: cada 'visita' abre um novo, e o tempo que vem depois é dele
    select *, count(*) filter (where tipo = 'visita') over (partition by visitante order by criado_em, id) as acesso from e
  ), ac as (
    select visitante, acesso, min(criado_em) as entrou,
      sum(case when tipo = 'tempo' and detalhe ~ '^[0-9]{1,4}$' then least(detalhe::int, 3600) end) as seg,
      row_number() over (partition by visitante order by acesso desc) as rn
    from ea where acesso > 0 group by visitante, acesso
  ), v as (
    select visitante,
      min(criado_em) primeira, max(criado_em) ultima,
      count(*) filter (where tipo = 'visita') visitas,
      (array_agg(detalhe order by criado_em desc) filter (where tipo = 'visita'))[1] aparelho,
      (array_agg(origem order by criado_em) filter (where tipo = 'visita'))[1] origem
    from e where tipo <> 'tempo' group by visitante
  )
  select coalesce(jsonb_agg(jsonb_build_object('v', v.visitante, 'primeira', v.primeira, 'ultima', v.ultima, 'visitas', v.visitas, 'aparelho', v.aparelho, 'origem', v.origem,
    'segundos', (select sum(least(detalhe::int, 3600)) from e where e.visitante = v.visitante and e.tipo = 'tempo' and e.detalhe ~ '^[0-9]{1,4}$'),
    'acessos', (select jsonb_agg(jsonb_build_object('q', ac.entrou, 's', ac.seg) order by ac.acesso desc) from ac where ac.visitante = v.visitante and ac.rn <= 20),
    'cliques', coalesce((select jsonb_agg(jsonb_build_object('tipo', c.tipo, 'detalhe', c.detalhe, 'n', c.n)) from (select tipo, detalhe, count(*) n from e where e.visitante = v.visitante and tipo not in ('visita','viu_planos','tempo') group by tipo, detalhe) c), '[]'::jsonb)
  ) order by v.ultima desc), '[]'::jsonb) into r
  from (select * from v order by ultima desc limit 300) v;
  return r;
end $$;
revoke all on function public.site_aparelhos(date,date,text) from public;
grant execute on function public.site_aparelhos(date,date,text) to authenticated;

-- Curtidas da história (página /primeira-vez): o site só lê o TOTAL, nunca quem curtiu
create or replace function public.site_curtidas(p text default 'primeira')
returns integer language sql stable security definer set search_path = public as $$
  select count(distinct visitante)::int from public.site_eventos where tipo = 'curtiu' and pagina = p;
$$;
revoke all on function public.site_curtidas(text) from public;
grant execute on function public.site_curtidas(text) to anon, authenticated;
