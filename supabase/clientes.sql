-- VM Gestão · Clientes e lista de espera
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run.
-- Pode rodar de novo sem problema: nada é apagado.
-- LGPD: guardamos só o necessário para contato (sem CPF e sem endereço).

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,               -- ID do sistema da barbearia (ou gerado pelo app)
  nome text not null default '',
  telefone text not null default '',         -- só números, com 55 na frente (ex.: 5511999998888)
  email text not null default '',
  nascimento date,
  cadastro date,
  ultima_visita date,
  obs text not null default '',
  aguardando boolean not null default false, -- está na lista de espera?
  preferencia text not null default '',      -- dia, horário ou barbeiro que prefere
  aguardando_desde timestamptz,
  ultimo_contato timestamptz,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists clientes_aguardando_idx on public.clientes(aguardando) where aguardando;
create index if not exists clientes_telefone_idx on public.clientes(telefone);

drop trigger if exists clientes_atualizado on public.clientes;
create trigger clientes_atualizado before update on public.clientes
  for each row execute function public.marca_atualizado();

alter table public.clientes enable row level security;
drop policy if exists clientes_ver on public.clientes;
create policy clientes_ver on public.clientes for select using (public.eh_membro());
drop policy if exists clientes_criar on public.clientes;
create policy clientes_criar on public.clientes for insert with check (public.eh_membro());
drop policy if exists clientes_editar on public.clientes;
create policy clientes_editar on public.clientes for update using (public.eh_membro()) with check (public.eh_membro());
drop policy if exists clientes_apagar on public.clientes;
create policy clientes_apagar on public.clientes for delete using (public.eh_dono());

do $$ begin
  alter publication supabase_realtime add table public.clientes;
exception when duplicate_object then null; end $$;

-- Anotações por cliente e VM Club (pode rodar de novo)
alter table public.clientes add column if not exists corte text not null default '';
alter table public.clientes add column if not exists barbeiro text not null default '';
alter table public.clientes add column if not exists vm_club text not null default '';   -- '', 'convidado', 'assinante', 'nao_quer'
alter table public.clientes add column if not exists convidado_em timestamptz;
