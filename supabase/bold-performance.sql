-- VM Gestão · Bold Performance (níveis, comissão e Nota Bold dos barbeiros).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo: nada é apagado.
-- Precisa do schema-bold.sql (tabela barbeiros) rodado antes.

-- 1) Configuração por barbeiro (só o dono mexe)
alter table public.barbeiros add column if not exists perf_aparece boolean not null default true;
alter table public.barbeiros add column if not exists comissao_min numeric(5,2) not null default 35;
alter table public.barbeiros add column if not exists desde date;

-- 2) Números do mês por barbeiro (o robô Bold importa do Cash Barber e do Pump)
create table if not exists public.bold_perf_mes (
  mes text not null,                       -- 2026-12
  barbeiro text not null,                  -- igual ao nome em barbeiros
  fat_avulso numeric(12,2) not null default 0,     -- serviços avulsos (Rel.02)
  fat_produtos numeric(12,2) not null default 0,   -- produtos sem bar (Rel.13)
  pote numeric(12,2) not null default 0,           -- parte das assinaturas (Rel.24 x Rel.20)
  atendimentos int not null default 0,             -- finalizados (Rel.03)
  extras int,                                      -- serviços que não são corte nem barba (bar fora)
  produtos_qtd int,                                -- itens de produto vendidos
  faltas_pct numeric(5,2),                         -- % de faltas (Rel.03)
  retorno_pct numeric(5,2),                        -- taxa de retorno (Pump Rel.02)
  aval_qtd int not null default 0,                 -- avaliações recebidas (Rel.06)
  aval_media numeric(3,2),                         -- média das avaliações
  club_vendas int not null default 0,              -- vendas VM Club (Rel.30)
  app_pct numeric(5,2),                            -- % agendado pelo app
  com_servicos numeric(12,2),                      -- comissão de serviços já calculada pelo Cash Barber (Rel.02)
  com_produtos numeric(12,2),                      -- comissão de produtos (Rel.13)
  dias_trabalhados int,
  atualizado_em timestamptz not null default now(),
  primary key (mes, barbeiro)
);
-- 3) Destaques: melhor dia e maior comanda (Rel.20, sem nome de cliente)
create table if not exists public.bold_perf_destaques (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('melhor_dia','maior_comanda')),
  barbeiro text not null,
  dia date not null,
  valor numeric(12,2) not null,
  atend int,
  detalhe text not null default '',
  unique (tipo, barbeiro, dia)
);

-- Quem vê: o dono/admin vê tudo; cada barbeiro vê só a própria linha (pela conta ligada em barbeiros.perfil_id)
create or replace function public.meu_barbeiro() returns text
language sql stable security definer set search_path = public as $$
  select nome from public.barbeiros where perfil_id = auth.uid() limit 1;
$$;
alter table public.bold_perf_mes enable row level security;
drop policy if exists perf_ver on public.bold_perf_mes;    create policy perf_ver on public.bold_perf_mes for select using (public.eh_dono() or barbeiro = public.meu_barbeiro());
drop policy if exists perf_criar on public.bold_perf_mes;  create policy perf_criar on public.bold_perf_mes for insert with check (public.eh_gestao());
drop policy if exists perf_editar on public.bold_perf_mes; create policy perf_editar on public.bold_perf_mes for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists perf_apagar on public.bold_perf_mes; create policy perf_apagar on public.bold_perf_mes for delete using (public.eh_dono());
alter table public.bold_perf_destaques enable row level security;
drop policy if exists pdest_ver on public.bold_perf_destaques;    create policy pdest_ver on public.bold_perf_destaques for select using (public.eh_dono() or barbeiro = public.meu_barbeiro());
drop policy if exists pdest_criar on public.bold_perf_destaques;  create policy pdest_criar on public.bold_perf_destaques for insert with check (public.eh_gestao());
drop policy if exists pdest_editar on public.bold_perf_destaques; create policy pdest_editar on public.bold_perf_destaques for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists pdest_apagar on public.bold_perf_destaques; create policy pdest_apagar on public.bold_perf_destaques for delete using (public.eh_dono());

-- Recorde da casa (maior comanda): o barbeiro vê só o valor, sem saber de quem é
create or replace function public.recorde_casa() returns numeric
language sql stable security definer set search_path = public as $$
  select case when public.eh_membro() then (
    select max(d.valor) from public.bold_perf_destaques d join public.barbeiros b on b.nome = d.barbeiro
    where d.tipo = 'maior_comanda' and b.perf_aparece and b.ativo is not false and b.nome !~* 'vin[ií]cius') else null end;
$$;
revoke execute on function public.recorde_casa() from public, anon;
grant execute on function public.recorde_casa() to authenticated;
-- Se a tabela já existia com extras/produtos obrigatórios, deixa em branco quando o mês não tiver esse dado
alter table public.bold_perf_mes alter column extras drop not null, alter column extras drop default;
alter table public.bold_perf_mes alter column produtos_qtd drop not null, alter column produtos_qtd drop default;

-- O dono (Vinícius) não aparece no Bold Performance
update public.barbeiros set perf_aparece = false where nome ~* 'vin[ií]cius';

-- 4) Números por dia (para ver qualquer período: semana, datas escolhidas). O robô Bold grava todo dia.
create table if not exists public.bold_perf_dia (
  dia date not null,
  barbeiro text not null,                          -- nome oficial (igual a barbeiros.nome)
  fat_avulso numeric(12,2) not null default 0,
  fat_produtos numeric(12,2) not null default 0,
  atendimentos int not null default 0,             -- finalizados
  extras int,                                      -- serviços que não são corte nem barba
  produtos_qtd int,
  faltas int not null default 0,
  agendados int not null default 0,
  aval_qtd int not null default 0,
  aval_soma numeric(8,2) not null default 0,       -- soma das notas (média = aval_soma / aval_qtd)
  club_vendas int not null default 0,
  com_servicos numeric(12,2),
  com_produtos numeric(12,2),
  maior_comanda numeric(12,2),
  atualizado_em timestamptz not null default now(),
  primary key (dia, barbeiro)
);
alter table public.bold_perf_dia enable row level security;
drop policy if exists pdia_ver on public.bold_perf_dia;    create policy pdia_ver on public.bold_perf_dia for select using (public.eh_dono() or barbeiro = public.meu_barbeiro());
drop policy if exists pdia_criar on public.bold_perf_dia;  create policy pdia_criar on public.bold_perf_dia for insert with check (public.eh_gestao());
drop policy if exists pdia_editar on public.bold_perf_dia; create policy pdia_editar on public.bold_perf_dia for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists pdia_apagar on public.bold_perf_dia; create policy pdia_apagar on public.bold_perf_dia for delete using (public.eh_dono());
