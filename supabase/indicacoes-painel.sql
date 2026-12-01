-- VM Gestão · Indicações VM Club e histórico para o dashboard
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.

-- 1) Convidados trazidos pelos assinantes (Prime: 1 por mês · Black: 2 por mês)
create table if not exists public.indicacoes (
  id uuid primary key default gen_random_uuid(),
  assinante_nome text not null default '',
  assinante_tel text not null default '',
  assinante_plano text not null default '',
  convidado_nome text not null check (char_length(convidado_nome) between 1 and 120),
  convidado_tel text not null unique,          -- o mesmo convidado não pode se repetir
  dia date not null default current_date,      -- dia em que veio
  servico text not null default '',
  status text not null default 'Veio',         -- Veio / Contatado / Fechou plano / Não quis
  plano_fechado text not null default '',
  recompensa_paga boolean not null default false,
  liberado_por_dono boolean not null default false,
  obs text not null default '',
  contatado_em timestamptz,
  fechou_em timestamptz,
  criado_por uuid default auth.uid(),
  criado_em timestamptz not null default now()
);
alter table public.indicacoes enable row level security;
drop policy if exists ind_ver on public.indicacoes;    create policy ind_ver on public.indicacoes for select using (public.eh_gestao());
drop policy if exists ind_criar on public.indicacoes;  create policy ind_criar on public.indicacoes for insert with check (public.eh_gestao());
drop policy if exists ind_editar on public.indicacoes; create policy ind_editar on public.indicacoes for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists ind_apagar on public.indicacoes; create policy ind_apagar on public.indicacoes for delete using (public.eh_dono());

-- 2) Configurações (recompensa de quem indica, oferta de entrada)
create table if not exists public.config (
  chave text primary key,
  valor text not null default ''
);
alter table public.config enable row level security;
drop policy if exists cfg_ver on public.config;    create policy cfg_ver on public.config for select using (public.eh_membro());
drop policy if exists cfg_criar on public.config;  create policy cfg_criar on public.config for insert with check (public.eh_dono());
drop policy if exists cfg_editar on public.config; create policy cfg_editar on public.config for update using (public.eh_dono()) with check (public.eh_dono());

-- 3) Foto do VM Club a cada importação de contratos (para os gráficos por mês)
create table if not exists public.club_historico (
  id uuid primary key default gen_random_uuid(),
  dia date not null default current_date,
  ativos int not null default 0,
  atrasados int not null default 0,
  start int not null default 0, prime int not null default 0, black int not null default 0, antigos int not null default 0, outros int not null default 0,
  entraram int not null default 0,
  sairam int not null default 0,
  voltaram int not null default 0,
  criado_em timestamptz not null default now()
);
alter table public.club_historico enable row level security;
drop policy if exists hist_ver on public.club_historico;   create policy hist_ver on public.club_historico for select using (public.eh_gestao());
drop policy if exists hist_criar on public.club_historico; create policy hist_criar on public.club_historico for insert with check (public.eh_dono());
