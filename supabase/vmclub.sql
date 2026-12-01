-- VM Gestão · Assinantes VM Club e papel "recepção"
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Assinaturas têm valores: só o dono e a recepção veem. Só o dono importa.

-- Papel "recepção" na equipe
alter table public.perfis drop constraint if exists perfis_papel_check;
alter table public.perfis add constraint perfis_papel_check check (papel in ('dono','recepcao','equipe'));

create or replace function public.eh_gestao() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfis where id = auth.uid() and aprovado and papel in ('dono','recepcao'));
$$;

create table if not exists public.assinaturas (
  id uuid primary key default gen_random_uuid(),
  nome text not null default '',
  email text not null default '',
  telefone text not null default '',   -- só números, com 55
  plano text not null default '',
  cobranca text not null default '',
  vencimento date,
  valor numeric(10,2) not null default 0,
  status text not null default '',     -- Regular / Atrasado
  importado_em timestamptz not null default now()
);
create index if not exists assinaturas_telefone_idx on public.assinaturas(telefone);

alter table public.assinaturas enable row level security;
drop policy if exists assin_ver on public.assinaturas;
create policy assin_ver on public.assinaturas for select using (public.eh_gestao());
drop policy if exists assin_criar on public.assinaturas;
create policy assin_criar on public.assinaturas for insert with check (public.eh_dono());
drop policy if exists assin_editar on public.assinaturas;
create policy assin_editar on public.assinaturas for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists assin_apagar on public.assinaturas;
create policy assin_apagar on public.assinaturas for delete using (public.eh_dono());
