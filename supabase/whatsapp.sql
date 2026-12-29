-- VM Gestão · Disparo pelo WhatsApp (lista, fila e quem não quer receber)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Só cria tabelas novas. Não muda nem apaga nada do que já existe. Só dono e admin veem e enviam.
create table if not exists public.zap_campanhas (
  id uuid primary key default gen_random_uuid(),
  nome text not null default '', texto text not null, link text not null default '',
  por uuid default auth.uid(), por_nome text not null default '',
  criado_em timestamptz not null default now()
);
create table if not exists public.zap_envios (
  id uuid primary key default gen_random_uuid(),
  campanha uuid not null references public.zap_campanhas(id) on delete cascade,
  tel text not null, nome text not null default '', plano text not null default '',
  status text not null default 'pendente' check (status in ('pendente','enviado','pulado','saiu','cancelado')),
  enviado_em timestamptz,
  unique (campanha, tel)
);
create index if not exists zap_envios_status_idx on public.zap_envios(status);
create table if not exists public.zap_saidas (
  id uuid primary key default gen_random_uuid(),
  tel text not null unique, nome text not null default '',
  criado_em timestamptz not null default now()
);
alter table public.zap_campanhas enable row level security;
alter table public.zap_envios enable row level security;
alter table public.zap_saidas enable row level security;
drop policy if exists zc_ver on public.zap_campanhas;   create policy zc_ver on public.zap_campanhas for select using (public.eh_dono());
drop policy if exists zc_criar on public.zap_campanhas; create policy zc_criar on public.zap_campanhas for insert with check (public.eh_dono() and por = auth.uid());
drop policy if exists ze_ver on public.zap_envios;      create policy ze_ver on public.zap_envios for select using (public.eh_dono());
drop policy if exists ze_criar on public.zap_envios;    create policy ze_criar on public.zap_envios for insert with check (public.eh_dono() and status = 'pendente');
drop policy if exists ze_mudar on public.zap_envios;    create policy ze_mudar on public.zap_envios for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists zs_ver on public.zap_saidas;      create policy zs_ver on public.zap_saidas for select using (public.eh_dono());
drop policy if exists zs_criar on public.zap_saidas;    create policy zs_criar on public.zap_saidas for insert with check (public.eh_dono());
drop policy if exists zs_apagar on public.zap_saidas;   create policy zs_apagar on public.zap_saidas for delete using (public.eh_dono());
notify pgrst, 'reload schema';
