-- VM Gestão · Botão "Atualizar planilhas agora" (o app pede, o Bold no Mac roda e manda o progresso).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
create table if not exists public.bold_comandos (
  id uuid primary key default gen_random_uuid(),
  pedido_em timestamptz not null default now(),
  pedido_por uuid default auth.uid(),
  status text not null default 'pendente' check (status in ('pendente','rodando','ok','parcial','erro','cancelado')),
  progresso int not null default 0 check (progresso between 0 and 100),
  etapa text not null default '',
  iniciado_em timestamptz,
  fim timestamptz
);
create index if not exists bold_cmd_pedido on public.bold_comandos(pedido_em desc);
alter table public.bold_comandos enable row level security;
drop policy if exists bcmd_ver on public.bold_comandos;    create policy bcmd_ver on public.bold_comandos for select using (public.eh_gestao());
drop policy if exists bcmd_criar on public.bold_comandos;  create policy bcmd_criar on public.bold_comandos for insert with check (public.eh_dono());
drop policy if exists bcmd_editar on public.bold_comandos; create policy bcmd_editar on public.bold_comandos for update using (public.eh_gestao()) with check (public.eh_gestao());
