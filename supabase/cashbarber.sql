-- VM Gestão · Relatórios do Cash Barber (agendamentos/faltas, ausentes, cancelados com motivo, vendas do Club,
-- pré-cancelados, aniversariantes, frequência, sem preferência, captação, recompras).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo: nada é apagado.
create table if not exists public.cb_registros (
  chave text primary key,
  tipo text not null,
  dia date,
  dados jsonb not null default '{}'::jsonb,
  importado_em timestamptz not null default now()
);
create index if not exists cb_tipo_dia on public.cb_registros(tipo, dia);
alter table public.cb_registros enable row level security;
drop policy if exists cb_ver on public.cb_registros;    create policy cb_ver on public.cb_registros for select using (public.eh_gestao());
drop policy if exists cb_criar on public.cb_registros;  create policy cb_criar on public.cb_registros for insert with check (public.eh_gestao());
drop policy if exists cb_editar on public.cb_registros; create policy cb_editar on public.cb_registros for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists cb_apagar on public.cb_registros; create policy cb_apagar on public.cb_registros for delete using (public.eh_gestao());

-- Motivo do cancelamento na lista de Cancelados do VM Club
alter table public.cancelados add column if not exists motivo text not null default '';
