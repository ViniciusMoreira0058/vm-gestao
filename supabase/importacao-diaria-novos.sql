-- VM Gestão · Importação diária (recepção) + Clientes novos
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run.
-- Pode rodar de novo sem problema: nada é apagado.

-- 1) A recepção passa a poder importar os contratos do Cel Cash todo dia
drop policy if exists assin_criar on public.assinaturas;
create policy assin_criar on public.assinaturas for insert with check (public.eh_gestao());
drop policy if exists assin_editar on public.assinaturas;
create policy assin_editar on public.assinaturas for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists assin_apagar on public.assinaturas;
create policy assin_apagar on public.assinaturas for delete using (public.eh_gestao());

-- foto do dia do VM Club: uma por dia (importar de novo no mesmo dia só atualiza)
drop policy if exists hist_criar on public.club_historico;
create policy hist_criar on public.club_historico for insert with check (public.eh_gestao());
drop policy if exists hist_editar on public.club_historico;
create policy hist_editar on public.club_historico for update using (public.eh_gestao()) with check (public.eh_gestao());

-- quem "sumiu" só por um dia no relatório não vira cancelado de verdade
drop policy if exists canc_apagar on public.cancelados;
create policy canc_apagar on public.cancelados for delete using (public.eh_gestao());

-- 2) Clientes novos
create table if not exists public.clientes_novos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique,               -- mesmo código da tabela clientes
  nome text not null default '',
  telefone text not null default '',
  primeiro_atendimento date not null default current_date,
  barbeiro text not null default '',
  obs text not null default '',
  criado_por uuid default auth.uid(),
  criado_em timestamptz not null default now()
);
create index if not exists clientes_novos_dia_idx on public.clientes_novos(primeiro_atendimento);
alter table public.clientes_novos enable row level security;
drop policy if exists cn_ver on public.clientes_novos;     create policy cn_ver on public.clientes_novos for select using (public.eh_gestao());
drop policy if exists cn_criar on public.clientes_novos;   create policy cn_criar on public.clientes_novos for insert with check (public.eh_gestao());
drop policy if exists cn_editar on public.clientes_novos;  create policy cn_editar on public.clientes_novos for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists cn_apagar on public.clientes_novos;  create policy cn_apagar on public.clientes_novos for delete using (public.eh_dono());

-- 3) Tarefas novas da recepção
insert into public.tarefas (titulo, turno, dia_semana, ordem)
select 'Importar o relatório de contratos do Cel Cash', 'Abertura', null, 6
where not exists (select 1 from public.tarefas where titulo = 'Importar o relatório de contratos do Cel Cash');
insert into public.tarefas (titulo, turno, dia_semana, ordem)
select 'Importar a planilha de clientes e conferir os Clientes novos', 'Abertura', 1, 7
where not exists (select 1 from public.tarefas where titulo = 'Importar a planilha de clientes e conferir os Clientes novos');
update public.tarefas set titulo = 'Chamar no mesmo dia os clientes inadimplentes do VM Club'
where titulo = 'Chamar no mesmo dia assinante com cobrança atrasada';
