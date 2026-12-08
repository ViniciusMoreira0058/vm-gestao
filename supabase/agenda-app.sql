-- VM Gestão · Agenda: horários marcados direto no app (só aparecem no app, não vão para o Cash Barber).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo: nada é apagado.
create table if not exists public.agenda_app (
  id uuid primary key default gen_random_uuid(),
  dia date not null,
  hora text not null,
  barbeiro text not null,
  cliente text not null,
  telefone text not null default '',
  servico text not null default '',
  obs text not null default '',
  status text not null default 'Agendado',
  criado_por uuid default auth.uid(),
  criado_nome text not null default '',
  criado_em timestamptz not null default now()
);
create index if not exists agenda_app_dia on public.agenda_app(dia);
alter table public.agenda_app enable row level security;
drop policy if exists aga_ver on public.agenda_app;    create policy aga_ver on public.agenda_app for select using (public.eh_gestao());
drop policy if exists aga_criar on public.agenda_app;  create policy aga_criar on public.agenda_app for insert with check (public.eh_gestao());
drop policy if exists aga_editar on public.agenda_app; create policy aga_editar on public.agenda_app for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists aga_apagar on public.agenda_app; create policy aga_apagar on public.agenda_app for delete using (public.eh_gestao());
