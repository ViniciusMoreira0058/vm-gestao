-- VM Gestão · Contas a pagar + lembrete no celular do dono. Só dono e admin veem.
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
drop policy if exists cp_ver on public.contas_pagar;    create policy cp_ver on public.contas_pagar for select using (public.eh_dono());
drop policy if exists cp_criar on public.contas_pagar;  create policy cp_criar on public.contas_pagar for insert with check (public.eh_dono());
drop policy if exists cp_editar on public.contas_pagar; create policy cp_editar on public.contas_pagar for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists cp_apagar on public.contas_pagar; create policy cp_apagar on public.contas_pagar for delete using (public.eh_dono());

-- Lembrete das 08h: a Vercel chama /api/lembrete com uma senha própria; aqui fica só o "hash" dela.
create table if not exists public.lembrete_cfg (id int primary key default 1 check (id = 1), hash text not null);
alter table public.lembrete_cfg enable row level security;
drop policy if exists lc_ver on public.lembrete_cfg; create policy lc_ver on public.lembrete_cfg for select using (public.eh_dono());
insert into public.lembrete_cfg (id, hash) values (1, '__HASH__') on conflict (id) do update set hash = excluded.hash;

create or replace function public.contas_lembrete(segredo text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
declare h date := (now() at time zone 'America/Sao_Paulo')::date; ant text := to_char(h - interval '1 month', 'YYYY-MM'); r jsonb;
begin
  if segredo is null or encode(extensions.digest(segredo, 'sha256'), 'hex') <> (select hash from public.lembrete_cfg where id = 1) then return null; end if;
  select jsonb_build_object(
    'contas', coalesce((select jsonb_agg(jsonb_build_object('descricao', descricao, 'valor', valor, 'vencimento', vencimento) order by vencimento)
               from public.contas_pagar where pago_em is null and vencimento between h and h + 1), '[]'::jsonb),
    'folha', jsonb_build_object('dia10', (select coalesce(sum(coalesce(com_servicos, 0) + coalesce(com_produtos, 0)), 0) from public.bold_perf_mes where mes = ant),
                                'dia25', (select coalesce(sum(coalesce(com_pote, 0)), 0) from public.bold_perf_mes where mes = ant)),
    'pagas', coalesce((select jsonb_agg(chave) from public.contas_pagar where chave like 'folha-%' and pago_em is not null), '[]'::jsonb),
    'hoje', h,
    'subs', coalesce((select jsonb_agg(dados) from public.push_inscricoes), '[]'::jsonb)) into r;
  return r;
end $$;
revoke execute on function public.contas_lembrete(text) from public;
grant execute on function public.contas_lembrete(text) to anon, authenticated;
select 'Pronto! Contas a pagar instalado.' as resultado;
