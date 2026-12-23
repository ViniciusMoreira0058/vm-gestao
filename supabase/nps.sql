-- VM Gestão · 23/12/2026 · Pesquisa NPS (formulário em link público)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo sem problema: nada é apagado.
-- Segurança: o link público NÃO lê nenhuma tabela. Ele só chama 2 funções:
--   nps_abrir     -> devolve só o 1º nome (se o link for o do próprio cliente) e se já respondeu
--   nps_responder -> grava UMA resposta por link
-- As respostas só o dono e o admin leem. A recepção vê apenas para quem foi enviado e quem já respondeu.

-- 1) Envios: link pessoal de cada cliente (o "?c=" no fim do link)
create table if not exists public.nps_convites (
  token text primary key check (token ~ '^[A-Za-z0-9]{8,32}$'),
  nome text not null default '',
  telefone text not null default '',
  barbeiro text not null default '',
  grupo text not null default '' check (grupo in ('', 'assinante', 'frequente', 'eventual')),
  canal text not null default 'whatsapp' check (canal in ('whatsapp', 'geral')),
  ultima_visita date,
  respondido_em timestamptz,
  criado_por uuid default auth.uid(),
  criado_em timestamptz not null default now()
);
create index if not exists nps_convites_dia_idx on public.nps_convites(criado_em);
alter table public.nps_convites enable row level security;
drop policy if exists nc_ver on public.nps_convites;    create policy nc_ver on public.nps_convites for select using (public.eh_gestao());
drop policy if exists nc_criar on public.nps_convites;  create policy nc_criar on public.nps_convites for insert with check (public.eh_gestao() and respondido_em is null);
drop policy if exists nc_apagar on public.nps_convites; create policy nc_apagar on public.nps_convites for delete using (public.eh_dono());

-- 2) Respostas
create table if not exists public.nps_respostas (
  id uuid primary key default gen_random_uuid(),
  token text unique references public.nps_convites(token) on delete set null,
  nome text not null default '',
  telefone text not null default '',
  barbeiro text not null default '',
  grupo text not null default '',
  nota smallint not null check (nota between 0 and 10),
  motivos text[] not null default '{}',
  comentario text not null default '',
  feito boolean not null default false,
  feito_em timestamptz,
  criado_em timestamptz not null default now()
);
create index if not exists nps_respostas_dia_idx on public.nps_respostas(criado_em);
alter table public.nps_respostas enable row level security;
drop policy if exists nr_ver on public.nps_respostas;    create policy nr_ver on public.nps_respostas for select using (public.eh_dono());
drop policy if exists nr_editar on public.nps_respostas; create policy nr_editar on public.nps_respostas for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists nr_apagar on public.nps_respostas; create policy nr_apagar on public.nps_respostas for delete using (public.eh_dono());
-- ninguém grava direto: só pela função nps_responder

-- 3) Abrir a pesquisa (público)
create or replace function public.nps_abrir(t text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c record;
begin
  if coalesce(t, '') <> '' then
    select * into c from public.nps_convites where token = t;
    if found then
      return jsonb_build_object('nome', initcap(split_part(trim(c.nome), ' ', 1)), 'pessoal', true, 'respondido', c.respondido_em is not null);
    end if;
  end if;
  return jsonb_build_object('nome', null, 'pessoal', false, 'respondido', false);
end $$;

-- 4) Responder (público)
create or replace function public.nps_responder(t text, nota int, motivos text[] default '{}', comentario text default '', n text default '', tel text default '')
returns text language plpgsql volatile security definer set search_path = public as $$
declare c record; tk text; m text[];
begin
  if nota is null or nota < 0 or nota > 10 then return 'invalido'; end if;
  select coalesce(array_agg(distinct x), '{}') into m from unnest(motivos) x
    where x in ('Atendimento', 'Qualidade do corte', 'Tempo de espera', 'Horários', 'Preço', 'Ambiente');
  comentario := left(trim(coalesce(comentario, '')), 600);
  if coalesce(t, '') <> '' then
    -- "for update": dois toques seguidos no botão não gravam duas respostas
    select * into c from public.nps_convites where token = t for update;
  end if;
  if coalesce(t, '') = '' or not found then
    -- link geral: precisa de nome e WhatsApp; o mesmo WhatsApp responde 1 vez a cada 90 dias
    n := left(trim(coalesce(n, '')), 80); tel := left(regexp_replace(coalesce(tel, ''), '\D', '', 'g'), 15);
    if length(n) < 2 or length(tel) < 10 then return 'faltanome'; end if;
    perform pg_advisory_xact_lock(hashtext('nps' || right(tel, 9)));
    if exists(select 1 from public.nps_convites x where right(x.telefone, 9) = right(tel, 9) and x.respondido_em > now() - interval '90 days') then return 'ja'; end if;
    -- se a recepção já tinha enviado o link para esse WhatsApp, a resposta entra nesse envio
    select * into c from public.nps_convites x where right(x.telefone, 9) = right(tel, 9) and x.respondido_em is null order by x.criado_em desc limit 1 for update;
    if not found then
      tk := substr(replace(gen_random_uuid()::text, '-', ''), 1, 20);
      insert into public.nps_convites(token, nome, telefone, canal) values (tk, n, tel, 'geral') returning * into c;
    end if;
  end if;
  if c.respondido_em is not null then return 'ja'; end if;
  insert into public.nps_respostas(token, nome, telefone, barbeiro, grupo, nota, motivos, comentario)
    values (c.token, c.nome, c.telefone, c.barbeiro, c.grupo, nps_responder.nota, m, nps_responder.comentario);
  update public.nps_convites set respondido_em = now() where token = c.token;
  return 'ok';
end $$;

revoke all on function public.nps_abrir(text) from public;
revoke all on function public.nps_responder(text, int, text[], text, text, text) from public;
grant execute on function public.nps_abrir(text) to anon, authenticated;
grant execute on function public.nps_responder(text, int, text[], text, text, text) to anon, authenticated;
