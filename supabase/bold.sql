-- VM Gestão · Diário do robô Bold (o que ele fez em cada rodada).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
create table if not exists public.bold_execucoes (
  id uuid primary key default gen_random_uuid(),
  inicio timestamptz not null default now(),
  fim timestamptz,
  turno text not null default '',
  status text not null default 'ok' check (status in ('ok','parcial','erro')),
  resumo text not null default '',
  itens jsonb not null default '[]'::jsonb,
  maquina text not null default '',
  criado_por uuid default auth.uid()
);
create index if not exists bold_inicio on public.bold_execucoes(inicio desc);
alter table public.bold_execucoes enable row level security;
drop policy if exists bold_ver on public.bold_execucoes;   create policy bold_ver on public.bold_execucoes for select using (public.eh_dono());
drop policy if exists bold_criar on public.bold_execucoes; create policy bold_criar on public.bold_execucoes for insert with check (public.eh_gestao());
drop policy if exists bold_apagar on public.bold_execucoes; create policy bold_apagar on public.bold_execucoes for delete using (public.eh_dono());

-- Dicas do Bold: o que o dono pediu (Quero / Não quero)
create table if not exists public.bold_pedidos (
  id uuid primary key default gen_random_uuid(),
  sugestao_id text not null unique,
  titulo text not null default '',
  escolha text not null default 'quero' check (escolha in ('quero','nao')),
  status text not null default 'pedido' check (status in ('pedido','andamento','pronto')),
  criado_em timestamptz not null default now(),
  por uuid default auth.uid()
);
alter table public.bold_pedidos enable row level security;
drop policy if exists bped_ver on public.bold_pedidos;    create policy bped_ver on public.bold_pedidos for select using (public.eh_dono());
drop policy if exists bped_criar on public.bold_pedidos;  create policy bped_criar on public.bold_pedidos for insert with check (public.eh_dono());
drop policy if exists bped_editar on public.bold_pedidos; create policy bped_editar on public.bold_pedidos for update using (public.eh_dono()) with check (public.eh_dono());

-- Notificação no celular quando o Bold termina ("Planilhas atualizadas")
create table if not exists public.push_inscricoes (
  endpoint text primary key,
  dados jsonb not null,
  usuario uuid default auth.uid(),
  aparelho text not null default '',
  criado_em timestamptz not null default now()
);
alter table public.push_inscricoes enable row level security;
drop policy if exists push_ver on public.push_inscricoes;    create policy push_ver on public.push_inscricoes for select using (public.eh_dono());
drop policy if exists push_criar on public.push_inscricoes;  create policy push_criar on public.push_inscricoes for insert with check (public.eh_dono());
drop policy if exists push_editar on public.push_inscricoes; create policy push_editar on public.push_inscricoes for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists push_apagar on public.push_inscricoes; create policy push_apagar on public.push_inscricoes for delete using (public.eh_dono());

-- Cadastro dos barbeiros da casa (criado a partir dos relatórios; o login de cada um vem depois)
create table if not exists public.barbeiros (
  nome text primary key,
  ativo boolean not null default true,
  telefone text not null default '',
  perfil_id uuid,
  criado_em timestamptz not null default now()
);
alter table public.barbeiros enable row level security;
drop policy if exists barb_ver on public.barbeiros;    create policy barb_ver on public.barbeiros for select using (public.eh_membro());
drop policy if exists barb_criar on public.barbeiros;  create policy barb_criar on public.barbeiros for insert with check (public.eh_dono());
drop policy if exists barb_editar on public.barbeiros; create policy barb_editar on public.barbeiros for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists barb_apagar on public.barbeiros; create policy barb_apagar on public.barbeiros for delete using (public.eh_dono());
