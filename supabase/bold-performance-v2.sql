-- VM Gestão · Bold Performance v2 (nota 0 a 10, relógios, semanas, mapa de calor, ausentes, VM Club com vendedor).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo: nada é apagado.
-- Precisa do Bold Performance já instalado (bold_perf_mes, barbeiros, meu_barbeiro()).

-- 1) Mais números por barbeiro e mês (Rel.03)
alter table public.bold_perf_mes add column if not exists agendados int;
alter table public.bold_perf_mes add column if not exists cancelados int;          -- cancelamentos (sem contar faltas)
alter table public.bold_perf_mes add column if not exists faltas int;              -- faltas (quantidade)
alter table public.bold_perf_mes add column if not exists clientes_unicos int;     -- clientes diferentes atendidos
alter table public.bold_perf_mes add column if not exists clientes_1visita int;    -- desses, quantos vieram só 1 vez no ano
alter table public.bold_perf_mes add column if not exists novos int;
alter table public.bold_perf_mes add column if not exists recorrentes int;
alter table public.bold_perf_mes add column if not exists mediana_dias numeric(6,1); -- mediana de dias entre visitas

-- 2) Semana a semana (semana ISO, ex.: 2026-W49)
create table if not exists public.bold_perf_semana (
  semana text not null,
  barbeiro text not null,
  agendados int not null default 0,
  finalizados int not null default 0,
  faltas int not null default 0,
  cancelados int not null default 0,
  extras int,
  produtos_qtd int,
  atualizado_em timestamptz not null default now(),
  primary key (semana, barbeiro)
);
-- 3) Mapa de calor: finalizados por dia da semana (0 = domingo … 6 = sábado) e hora (0–23)
create table if not exists public.bold_perf_hora (
  mes text not null,
  barbeiro text not null,
  dia_semana smallint not null check (dia_semana between 0 and 6),
  hora smallint not null check (hora between 0 and 23),
  finalizados int not null default 0,
  atualizado_em timestamptz not null default now(),
  primary key (mes, barbeiro, dia_semana, hora)
);
-- 4) Vendas do VM Club por vendedor (vendedor = nome oficial do barbeiro, ou 'Recepção', 'App', 'Site', 'Indicação', 'Outros', '' = sem vendedor)
create table if not exists public.bold_perf_club (
  mes text not null,
  vendedor text not null default '',
  plano text not null default '',
  qtd int not null default 0,
  atualizado_em timestamptz not null default now(),
  primary key (mes, vendedor, plano)
);
-- 5) Ausentes: última visita e último barbeiro de cada cliente (codigo = clientes.codigo; nome e telefone ficam só na tabela clientes)
create table if not exists public.bold_ausentes (
  codigo text primary key,
  ultima_visita date not null,
  ultimo_barbeiro text not null default '',
  visitas int,
  atualizado_em timestamptz not null default now()
);

-- Quem vê: dono vê tudo; barbeiro só o dele. Ausentes: dono, admin e recepção (para chamar no WhatsApp) e o barbeiro só os clientes dele.
alter table public.bold_perf_semana enable row level security;
drop policy if exists psem_ver on public.bold_perf_semana;    create policy psem_ver on public.bold_perf_semana for select using (public.eh_dono() or barbeiro = public.meu_barbeiro());
drop policy if exists psem_criar on public.bold_perf_semana;  create policy psem_criar on public.bold_perf_semana for insert with check (public.eh_gestao());
drop policy if exists psem_editar on public.bold_perf_semana; create policy psem_editar on public.bold_perf_semana for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists psem_apagar on public.bold_perf_semana; create policy psem_apagar on public.bold_perf_semana for delete using (public.eh_dono());
alter table public.bold_perf_hora enable row level security;
drop policy if exists phora_ver on public.bold_perf_hora;    create policy phora_ver on public.bold_perf_hora for select using (public.eh_dono() or barbeiro = public.meu_barbeiro());
drop policy if exists phora_criar on public.bold_perf_hora;  create policy phora_criar on public.bold_perf_hora for insert with check (public.eh_gestao());
drop policy if exists phora_editar on public.bold_perf_hora; create policy phora_editar on public.bold_perf_hora for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists phora_apagar on public.bold_perf_hora; create policy phora_apagar on public.bold_perf_hora for delete using (public.eh_dono());
alter table public.bold_perf_club enable row level security;
drop policy if exists pclub_ver on public.bold_perf_club;    create policy pclub_ver on public.bold_perf_club for select using (public.eh_dono() or vendedor = public.meu_barbeiro());
drop policy if exists pclub_criar on public.bold_perf_club;  create policy pclub_criar on public.bold_perf_club for insert with check (public.eh_gestao());
drop policy if exists pclub_editar on public.bold_perf_club; create policy pclub_editar on public.bold_perf_club for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists pclub_apagar on public.bold_perf_club; create policy pclub_apagar on public.bold_perf_club for delete using (public.eh_dono());
alter table public.bold_ausentes enable row level security;
drop policy if exists aus_ver on public.bold_ausentes;    create policy aus_ver on public.bold_ausentes for select using (public.eh_gestao() or ultimo_barbeiro = public.meu_barbeiro());
drop policy if exists aus_criar on public.bold_ausentes;  create policy aus_criar on public.bold_ausentes for insert with check (public.eh_gestao());
drop policy if exists aus_editar on public.bold_ausentes; create policy aus_editar on public.bold_ausentes for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists aus_apagar on public.bold_ausentes; create policy aus_apagar on public.bold_ausentes for delete using (public.eh_dono());

select 'Pronto! Bold Performance v2 instalado.' as resultado;
