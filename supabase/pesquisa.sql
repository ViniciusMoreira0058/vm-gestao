-- VM Gestão · 08/12/2026 · Pesquisa do cliente novo (formulário em link público)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo sem problema: nada é apagado.
-- Segurança: o link público NÃO lê nenhuma tabela. Ele só chama 2 funções:
--   pesquisa_abrir  -> devolve as perguntas (e o 1º nome, se o link for o do próprio cliente)
--   pesquisa_responder -> grava UMA resposta (link pessoal responde 1 vez só)

-- 1) Convites: link pessoal de cada cliente novo (o "?c=" no fim do link)
create table if not exists public.pesquisa_convites (
  token text primary key check (token ~ '^[A-Za-z0-9]{8,32}$'),
  novo_id uuid references public.clientes_novos(id) on delete set null,
  nome text not null default '',
  telefone text not null default '',
  barbeiro text not null default '',
  primeiro_atendimento date,
  criado_por uuid default auth.uid(),
  criado_em timestamptz not null default now()
);
alter table public.pesquisa_convites enable row level security;
drop policy if exists pc_ver on public.pesquisa_convites;    create policy pc_ver on public.pesquisa_convites for select using (public.eh_gestao());
drop policy if exists pc_criar on public.pesquisa_convites;  create policy pc_criar on public.pesquisa_convites for insert with check (public.eh_gestao());
drop policy if exists pc_editar on public.pesquisa_convites; create policy pc_editar on public.pesquisa_convites for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists pc_apagar on public.pesquisa_convites; create policy pc_apagar on public.pesquisa_convites for delete using (public.eh_dono());

-- 2) Respostas (guardam também as perguntas daquele momento, para as regras continuarem certas se você mudar as perguntas depois)
create table if not exists public.pesquisa_respostas (
  id uuid primary key default gen_random_uuid(),
  token text unique references public.pesquisa_convites(token) on delete set null,
  nome text not null default '',
  telefone text not null default '',
  barbeiro text not null default '',
  respostas jsonb not null default '{}'::jsonb,
  perguntas jsonb,
  feito boolean not null default false,
  feito_em timestamptz,
  obs text not null default '',
  criado_em timestamptz not null default now()
);
create index if not exists pesquisa_respostas_dia_idx on public.pesquisa_respostas(criado_em);
alter table public.pesquisa_respostas enable row level security;
drop policy if exists pr_ver on public.pesquisa_respostas;    create policy pr_ver on public.pesquisa_respostas for select using (public.eh_gestao());
drop policy if exists pr_editar on public.pesquisa_respostas; create policy pr_editar on public.pesquisa_respostas for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists pr_apagar on public.pesquisa_respostas; create policy pr_apagar on public.pesquisa_respostas for delete using (public.eh_dono());
-- ninguém grava direto: só pela função pesquisa_responder

-- 3) Abrir o formulário (público)
create or replace function public.pesquisa_abrir(t text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c record; p text;
begin
  select valor into p from public.config where chave = 'pesquisa_perguntas';
  if t is not null and t <> '' then
    select * into c from public.pesquisa_convites where token = t;
    if found then
      return jsonb_build_object(
        'perguntas', case when coalesce(p, '') = '' then null else p::jsonb end,
        'nome', initcap(split_part(trim(c.nome), ' ', 1)),
        'pessoal', true,
        'respondido', exists(select 1 from public.pesquisa_respostas r where r.token = t));
    end if;
  end if;
  return jsonb_build_object('perguntas', case when coalesce(p, '') = '' then null else p::jsonb end, 'nome', null, 'pessoal', false, 'respondido', false);
end $$;

-- 4) Responder (público)
create or replace function public.pesquisa_responder(t text, r jsonb, n text default '', tel text default '')
returns text language plpgsql volatile security definer set search_path = public as $$
declare c record; p text; pj jsonb;
begin
  if r is null or jsonb_typeof(r) <> 'object' or length(r::text) > 6000 then return 'invalido'; end if;
  select valor into p from public.config where chave = 'pesquisa_perguntas';
  pj := case when coalesce(p, '') = '' then null else p::jsonb end;
  if t is not null and t <> '' then
    select * into c from public.pesquisa_convites where token = t;
    if found then
      if exists(select 1 from public.pesquisa_respostas x where x.token = t) then return 'ja'; end if;
      insert into public.pesquisa_respostas(token, nome, telefone, barbeiro, respostas, perguntas)
      values (t, c.nome, c.telefone, c.barbeiro, r, pj);
      return 'ok';
    end if;
  end if;
  -- link geral: precisa de nome e WhatsApp
  n := left(trim(coalesce(n, '')), 80); tel := left(regexp_replace(coalesce(tel, ''), '\D', '', 'g'), 15);
  if length(n) < 2 or length(tel) < 10 then return 'faltanome'; end if;
  -- trava simples contra repetição: o mesmo WhatsApp responde no máximo 1 vez por dia
  if exists(select 1 from public.pesquisa_respostas x where x.telefone = tel and x.criado_em > now() - interval '1 day') then return 'ja'; end if;
  insert into public.pesquisa_respostas(nome, telefone, respostas, perguntas) values (n, tel, r, pj);
  return 'ok';
end $$;

revoke all on function public.pesquisa_abrir(text) from public;
revoke all on function public.pesquisa_responder(text, jsonb, text, text) from public;
grant execute on function public.pesquisa_abrir(text) to anon, authenticated;
grant execute on function public.pesquisa_responder(text, jsonb, text, text) to anon, authenticated;
