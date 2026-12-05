-- VM Gestão · Contas a pagar. Só o dono vê (nem admin).
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
create table if not exists public.contas_pagar (
  id uuid primary key default gen_random_uuid(),
  descricao text not null,
  categoria text not null default 'outros',
  valor numeric(12,2) not null default 0,
  vencimento date not null,
  repeticao text not null default 'unica' check (repeticao in ('unica','mensal','anual')),
  serie uuid,
  obs text not null default '',
  pago_em date,
  valor_pago numeric(12,2),
  chave text unique,                       -- folha do Bold: folha-AAAA-MM-10 / -25
  criado_em timestamptz not null default now(),
  criado_por uuid default auth.uid()
);
create index if not exists contas_pagar_venc on public.contas_pagar(vencimento);
alter table public.contas_pagar enable row level security;
drop policy if exists cp_ver on public.contas_pagar;    create policy cp_ver on public.contas_pagar for select using (public.eh_dono_real());
drop policy if exists cp_criar on public.contas_pagar;  create policy cp_criar on public.contas_pagar for insert with check (public.eh_dono_real());
drop policy if exists cp_editar on public.contas_pagar; create policy cp_editar on public.contas_pagar for update using (public.eh_dono_real()) with check (public.eh_dono_real());
drop policy if exists cp_apagar on public.contas_pagar; create policy cp_apagar on public.contas_pagar for delete using (public.eh_dono_real());

-- (o lembrete no celular foi retirado a pedido dele em 05/12)
drop function if exists public.contas_lembrete(text);
drop table if exists public.lembrete_cfg;

select 'Pronto! Contas a pagar instalado.' as resultado;
