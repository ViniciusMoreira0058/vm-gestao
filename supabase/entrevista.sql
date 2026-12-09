-- VM Gestão · 09/12/2026 · Entrevista de barbeiros (ficha do candidato em link público)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo sem problema: nada é apagado.
-- Segurança: o link público NÃO lê nenhuma tabela. Ele só chama 2 funções:
--   entrevista_abrir     -> devolve as perguntas
--   entrevista_responder -> grava UMA ficha
-- As fichas só são vistas pelo dono e pelo admin.

create table if not exists public.entrevista_candidatos (
  id uuid primary key default gen_random_uuid(),
  nome text not null default '',
  telefone text not null default '',
  instagram text not null default '',
  respostas jsonb not null default '{}'::jsonb,
  perguntas jsonb,
  status text not null default 'novo',
  obs text not null default '',
  criado_em timestamptz not null default now()
);
create index if not exists entrevista_candidatos_dia_idx on public.entrevista_candidatos(criado_em);
alter table public.entrevista_candidatos enable row level security;
drop policy if exists ec_ver on public.entrevista_candidatos;    create policy ec_ver on public.entrevista_candidatos for select using (public.eh_dono());
drop policy if exists ec_editar on public.entrevista_candidatos; create policy ec_editar on public.entrevista_candidatos for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists ec_apagar on public.entrevista_candidatos; create policy ec_apagar on public.entrevista_candidatos for delete using (public.eh_dono());
-- ninguém grava direto: só pela função entrevista_responder

create or replace function public.entrevista_abrir()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare p text;
begin
  select valor into p from public.config where chave = 'entrevista_perguntas';
  return jsonb_build_object('perguntas', case when coalesce(p, '') = '' then null else p::jsonb end);
end $$;

create or replace function public.entrevista_responder(r jsonb, n text default '', tel text default '', ig text default '')
returns text language plpgsql volatile security definer set search_path = public as $$
declare p text; pj jsonb;
begin
  if r is null or jsonb_typeof(r) <> 'object' or length(r::text) > 12000 then return 'invalido'; end if;
  n := left(trim(coalesce(n, '')), 80); tel := left(regexp_replace(coalesce(tel, ''), '\D', '', 'g'), 15);
  ig := left(regexp_replace(trim(coalesce(ig, '')), '^.*instagram\.com/|^@|[/?].*$', '', 'g'), 40);
  if length(n) < 2 or length(tel) < 10 then return 'faltanome'; end if;
  -- trava contra repetição: o mesmo WhatsApp manda no máximo 1 ficha por dia; e no máximo 60 fichas por hora no total
  if exists(select 1 from public.entrevista_candidatos x where x.telefone = tel and x.criado_em > now() - interval '1 day') then return 'ja'; end if;
  if (select count(*) from public.entrevista_candidatos x where x.criado_em > now() - interval '1 hour') >= 60 then return 'ocupado'; end if;
  select valor into p from public.config where chave = 'entrevista_perguntas';
  pj := case when coalesce(p, '') = '' then null else p::jsonb end;
  insert into public.entrevista_candidatos(nome, telefone, instagram, respostas, perguntas) values (n, tel, ig, r, pj);
  return 'ok';
end $$;

revoke all on function public.entrevista_abrir() from public;
revoke all on function public.entrevista_responder(jsonb, text, text, text) from public;
grant execute on function public.entrevista_abrir() to anon, authenticated;
grant execute on function public.entrevista_responder(jsonb, text, text, text) to anon, authenticated;
