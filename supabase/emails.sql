-- VM Gestão · E-mails aos clientes (campanhas, histórico de envio e quem saiu da lista)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Só cria tabelas novas. Não muda nem apaga nada do que já existe. Só dono e admin veem e enviam.

-- 1) Quem saiu da lista (nunca mais recebe)
create table if not exists public.email_saidas (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  origem text not null default 'app',       -- link (o cliente tocou em sair) ou app (tirado por vocês)
  criado_em timestamptz not null default now()
);
-- 2) Pessoas com e-mail que só existem na planilha da Cel Cash
create table if not exists public.email_extras (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  nome text not null default '',
  criado_em timestamptz not null default now()
);
-- 3) Cada e-mail escrito e a lista de quem recebe
create table if not exists public.email_campanhas (
  id uuid primary key default gen_random_uuid(),
  assunto text not null, titulo text not null default '', texto text not null, botao text not null default '', link text not null default '',
  por uuid default auth.uid(), por_nome text not null default '',
  criado_em timestamptz not null default now()
);
create table if not exists public.email_envios (
  id uuid primary key default gen_random_uuid(),
  campanha uuid not null references public.email_campanhas(id) on delete cascade,
  email text not null, nome text not null default '', plano text not null default '',
  token uuid not null unique default gen_random_uuid(),
  status text not null default 'pendente',  -- pendente, enviando, enviado, conferir, saiu, cancelado
  lote uuid, erro text not null default '', enviado_em timestamptz,
  unique (campanha, email)
);
create index if not exists email_envios_dia_idx on public.email_envios(enviado_em);
create index if not exists email_envios_lote_idx on public.email_envios(lote);

alter table public.email_saidas enable row level security;
alter table public.email_extras enable row level security;
alter table public.email_campanhas enable row level security;
alter table public.email_envios enable row level security;
drop policy if exists es_ver on public.email_saidas;    create policy es_ver on public.email_saidas for select using (public.eh_dono());
drop policy if exists es_criar on public.email_saidas;  create policy es_criar on public.email_saidas for insert with check (public.eh_dono());
-- só volta para a lista quem foi tirado pelo app; quem pediu para sair pelo link não volta
drop policy if exists es_apagar on public.email_saidas; create policy es_apagar on public.email_saidas for delete using (public.eh_dono() and origem = 'app');
drop policy if exists ex_ver on public.email_extras;    create policy ex_ver on public.email_extras for select using (public.eh_dono());
drop policy if exists ex_criar on public.email_extras;  create policy ex_criar on public.email_extras for insert with check (public.eh_dono());
drop policy if exists ec_ver on public.email_campanhas;   create policy ec_ver on public.email_campanhas for select using (public.eh_dono());
drop policy if exists ec_criar on public.email_campanhas; create policy ec_criar on public.email_campanhas for insert with check (public.eh_dono() and por = auth.uid());
drop policy if exists ee_ver on public.email_envios;    create policy ee_ver on public.email_envios for select using (public.eh_dono());
drop policy if exists ee_criar on public.email_envios;  create policy ee_criar on public.email_envios for insert with check (public.eh_dono() and status = 'pendente' and enviado_em is null and lote is null);

-- limite por dia (o dia do serviço de envio vira à meia-noite UTC, 21h de Brasília)
create or replace function public.email_limite() returns int language sql stable security definer set search_path = public as $$
  select least(5000, greatest(0, coalesce((select case when valor ~ '^\d{1,5}$' then valor::int end from public.config where chave = 'email_limite_dia'), 90)));
$$;
create or replace function public.email_usados() returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from public.email_envios where status in ('enviando','enviado','conferir') and enviado_em >= date_trunc('day', now() at time zone 'utc') at time zone 'utc';
$$;

-- 4) Separa o próximo lote: tira quem saiu da lista e respeita o limite do dia. Um lote por vez, ninguém recebe duas vezes.
create or replace function public.email_pegar(c uuid, maximo int default 50)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare l uuid := gen_random_uuid(); n int; camp jsonb; ps jsonb; falta int;
begin
  if not public.eh_dono() then raise exception 'sem permissão'; end if;
  perform pg_advisory_xact_lock(hashtext('vm-email'));
  select jsonb_build_object('assunto', assunto, 'titulo', titulo, 'texto', texto, 'botao', botao, 'link', link) into camp from public.email_campanhas where id = c;
  if camp is null then raise exception 'e-mail não encontrado'; end if;
  update public.email_envios set status = 'conferir', erro = 'envio interrompido' where status = 'enviando' and enviado_em < now() - interval '10 minutes';
  update public.email_envios e set status = 'saiu' where campanha = c and status = 'pendente' and exists (select 1 from public.email_saidas s where s.email = lower(e.email));
  n := least(greatest(maximo, 0), 100, greatest(0, public.email_limite() - public.email_usados()));
  with p as (select id from public.email_envios where campanha = c and status = 'pendente' order by nome, id limit n for update),
       u as (update public.email_envios e set status = 'enviando', lote = l, enviado_em = now(), erro = '' from p where e.id = p.id returning e.email, e.nome, e.plano, e.token)
  select coalesce(jsonb_agg(to_jsonb(u)), '[]'::jsonb) into ps from u;
  select count(*) into falta from public.email_envios where campanha = c and status = 'pendente';
  return jsonb_build_object('lote', l, 'campanha', camp, 'pessoas', ps, 'faltam', falta);
end $$;
create or replace function public.email_marcar(l uuid, resultado text, motivo text default '')
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.eh_dono() then raise exception 'sem permissão'; end if;
  if resultado not in ('ok', 'recusado', 'duvida') then raise exception 'resultado inválido'; end if;
  update public.email_envios set status = case resultado when 'ok' then 'enviado' when 'recusado' then 'pendente' else 'conferir' end,
    enviado_em = case when resultado = 'recusado' then null else enviado_em end, erro = left(coalesce(motivo, ''), 200)
  where lote = l and status = 'enviando';
end $$;
create or replace function public.email_cancelar(c uuid) returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.eh_dono() then raise exception 'sem permissão'; end if;
  update public.email_envios set status = 'cancelado' where campanha = c and status = 'pendente';
end $$;

-- 5) Resumo para a página E-mails
create or replace function public.email_resumo() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.eh_dono() then raise exception 'sem permissão'; end if;
  return jsonb_build_object('limite', public.email_limite(), 'usados', public.email_usados(),
    'campanhas', coalesce((select jsonb_agg(x order by x.criado_em desc) from (select c.*, coalesce((select jsonb_object_agg(status, n) from (select status, count(*) n from public.email_envios where campanha = c.id group by status) s), '{}'::jsonb) as n
      from public.email_campanhas c order by c.criado_em desc limit 60) x), '[]'::jsonb),
    'recentes', coalesce((select jsonb_agg(distinct lower(email)) from public.email_envios where status in ('enviando','enviado','conferir') and enviado_em > now() - interval '7 days'), '[]'::jsonb));
end $$;

-- 6) O cliente sai da lista pelo link do e-mail (público: só funciona com o código que veio no e-mail dele)
create or replace function public.email_sair(t uuid) returns boolean language plpgsql volatile security definer set search_path = public as $$
declare e text;
begin
  select lower(email) into e from public.email_envios where token = t;
  if e is null then return false; end if;
  insert into public.email_saidas(email, origem) values (e, 'link') on conflict (email) do update set origem = 'link';
  update public.email_envios set status = 'saiu' where lower(email) = e and status = 'pendente';
  return true;
end $$;
revoke execute on function public.email_limite(), public.email_usados(), public.email_pegar(uuid, int), public.email_marcar(uuid, text, text), public.email_cancelar(uuid), public.email_resumo() from public, anon;
grant execute on function public.email_pegar(uuid, int), public.email_marcar(uuid, text, text), public.email_cancelar(uuid), public.email_resumo() to authenticated;
grant execute on function public.email_sair(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
