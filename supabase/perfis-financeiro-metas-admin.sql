-- VM Gestão · Perfis (Admin, Recepção, Barbeiro) com permissão por seção,
-- Financeiro, Metas do mês e Painel de administração (backup).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo: nada é apagado.

-- 1) Perfis: Admin (igual ao dono), Recepção e Barbeiro (equipe) + seções liberadas por pessoa
alter table public.perfis drop constraint if exists perfis_papel_check;
alter table public.perfis add constraint perfis_papel_check check (papel in ('dono','admin','recepcao','equipe'));
alter table public.perfis add column if not exists acessos jsonb;  -- null = padrão do perfil

create or replace function public.eh_dono_real() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfis where id = auth.uid() and aprovado and papel = 'dono');
$$;
create or replace function public.eh_dono() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfis where id = auth.uid() and aprovado and papel in ('dono','admin'));
$$;
create or replace function public.eh_gestao() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfis where id = auth.uid() and aprovado and (papel in ('dono','admin','recepcao')
    or coalesce(acessos, '[]'::jsonb) ?| array['vmclub','indicacoes','rotina','novos','importar','gestaodono']));
$$;
create or replace function public.pode_financeiro() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfis where id = auth.uid() and aprovado and (papel in ('dono','admin')
    or coalesce(acessos, '[]'::jsonb) ? 'financeiro'));
$$;

-- Só o dono mexe no perfil do dono (o Admin não consegue rebaixar o dono nem virar dono)
drop policy if exists perfis_dono_edita on public.perfis;
create policy perfis_dono_edita on public.perfis for update
  using (public.eh_dono() and (papel <> 'dono' or public.eh_dono_real()))
  with check (public.eh_dono() and (papel <> 'dono' or public.eh_dono_real()));
drop policy if exists perfis_dono_remove on public.perfis;
create policy perfis_dono_remove on public.perfis for delete
  using (public.eh_dono() and id <> auth.uid() and papel <> 'dono');

-- 2) Financeiro (comandas e assinaturas do sistema). Só dono, admin e quem você liberar.
create table if not exists public.financeiro (
  id uuid primary key default gen_random_uuid(),
  chave text not null unique,
  comanda text not null default '',
  profissional text not null default '',
  cliente text not null default '',
  tipo text not null default '',
  externo boolean not null default false,
  valor numeric(12,2) not null default 0,
  data_hora timestamp,
  dia date,
  importado_em timestamptz not null default now(),
  importado_por uuid default auth.uid()
);
create index if not exists financeiro_dia on public.financeiro(dia);
alter table public.financeiro enable row level security;
drop policy if exists fin_ver on public.financeiro;    create policy fin_ver on public.financeiro for select using (public.pode_financeiro());
drop policy if exists fin_criar on public.financeiro;  create policy fin_criar on public.financeiro for insert with check (public.pode_financeiro());
drop policy if exists fin_editar on public.financeiro; create policy fin_editar on public.financeiro for update using (public.pode_financeiro()) with check (public.pode_financeiro());
drop policy if exists fin_apagar on public.financeiro; create policy fin_apagar on public.financeiro for delete using (public.eh_dono());

-- 3) Metas do mês (geral agora; depois por barbeiro em "alvo")
create table if not exists public.metas (
  mes text not null,                 -- 2026-12
  alvo text not null default 'geral',
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now(),
  primary key (mes, alvo)
);
alter table public.metas enable row level security;
drop policy if exists metas_ver on public.metas;    create policy metas_ver on public.metas for select using (public.eh_membro());
drop policy if exists metas_criar on public.metas;  create policy metas_criar on public.metas for insert with check (public.eh_dono());
drop policy if exists metas_editar on public.metas; create policy metas_editar on public.metas for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists metas_apagar on public.metas; create policy metas_apagar on public.metas for delete using (public.eh_dono());

-- 4) Configurações (lista de SQLs rodados etc.)
create table if not exists public.config (
  chave text primary key,
  valor text not null default ''
);
alter table public.config enable row level security;
drop policy if exists cfg_ver on public.config;    create policy cfg_ver on public.config for select using (public.eh_membro());
drop policy if exists cfg_criar on public.config;  create policy cfg_criar on public.config for insert with check (public.eh_dono());
drop policy if exists cfg_editar on public.config; create policy cfg_editar on public.config for update using (public.eh_dono()) with check (public.eh_dono());

-- 5) Backup automático no servidor: 1 cópia por dia, guarda os últimos 5 dias
create table if not exists public.backups (
  dia date primary key,
  dados jsonb not null,
  linhas int not null default 0,
  criado_em timestamptz not null default now()
);
alter table public.backups enable row level security;
drop policy if exists bk_ver on public.backups; create policy bk_ver on public.backups for select using (public.eh_dono());

create or replace function public.fazer_backup() returns int
language plpgsql security definer set search_path = public as $$
declare t record; dados jsonb := '{}'::jsonb; parte jsonb; total int := 0;
begin
  if auth.uid() is not null and not public.eh_dono() then raise exception 'Só o dono faz backup'; end if;
  for t in select tablename from pg_tables where schemaname = 'public' and tablename <> 'backups' order by 1 loop
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from public.%I x', t.tablename) into parte;
    dados := dados || jsonb_build_object(t.tablename, parte);
    total := total + jsonb_array_length(parte);
  end loop;
  insert into public.backups(dia, dados, linhas) values (current_date, dados, total)
    on conflict (dia) do update set dados = excluded.dados, linhas = excluded.linhas, criado_em = now();
  delete from public.backups where dia < current_date - 4;
  return total;
end $$;
revoke execute on function public.fazer_backup() from public, anon;
grant execute on function public.fazer_backup() to authenticated;

create or replace function public.tamanho_banco() returns bigint
language sql stable security definer set search_path = public as $$
  select case when public.eh_dono() then pg_database_size(current_database()) else null end;
$$;
revoke execute on function public.tamanho_banco() from public, anon;
grant execute on function public.tamanho_banco() to authenticated;

-- Agenda o backup todo dia às 3h30 (horário de Brasília = 6h30 UTC), se o pg_cron estiver disponível
do $$ begin
  begin create extension if not exists pg_cron; exception when others then raise notice 'pg_cron indisponível: backup automático fica só manual'; end;
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('vm-backup-diario', '30 6 * * *', 'select public.fazer_backup()');
  end if;
end $$;

-- Primeira cópia agora
select public.fazer_backup();
