-- VM Gestão · Cancelados do VM Club (para tentar recuperar)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Só o dono e a recepção veem e atualizam. Só o dono apaga.

create table if not exists public.cancelados (
  id uuid primary key default gen_random_uuid(),
  chave text not null unique,          -- telefone, e-mail ou nome (para achar a mesma pessoa)
  nome text not null default '',
  email text not null default '',
  telefone text not null default '',
  plano text not null default '',
  valor numeric(10,2) not null default 0,
  cancelado_em timestamptz not null default now(),
  status text not null default 'A contatar',   -- A contatar / Contatado / Voltou / Não quer
  obs text not null default '',
  contatado_em timestamptz,
  voltou_em timestamptz
);

alter table public.cancelados enable row level security;
drop policy if exists canc_ver on public.cancelados;
create policy canc_ver on public.cancelados for select using (public.eh_gestao());
drop policy if exists canc_criar on public.cancelados;
create policy canc_criar on public.cancelados for insert with check (public.eh_gestao());
drop policy if exists canc_editar on public.cancelados;
create policy canc_editar on public.cancelados for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists canc_apagar on public.cancelados;
create policy canc_apagar on public.cancelados for delete using (public.eh_dono());
