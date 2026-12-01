-- VM Gestão · banco de dados (Supabase)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run.
-- Pode rodar de novo sem problema: nada é apagado.

-- 1) Perfis da equipe (um por conta de login)
create table if not exists public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '',
  papel text not null default 'equipe' check (papel in ('dono','equipe')),
  aprovado boolean not null default false,
  criado_em timestamptz not null default now()
);

-- 2) Itens das 6 seções
create table if not exists public.itens (
  id uuid primary key default gen_random_uuid(),
  secao text not null check (secao in ('ideias','estrategias','mensagens','pendencias','reunioes','melhorias')),
  titulo text not null check (char_length(titulo) between 1 and 160),
  detalhe text not null default '',
  status text not null,
  resp text not null default '',
  data date,
  hora text not null default '',
  levar boolean not null default false,
  resultado text not null default '',
  decisoes text not null default '',
  origem text,
  criado_por uuid default auth.uid() references public.perfis(id) on delete set null,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists itens_secao_idx on public.itens(secao);

-- 3) Funções de permissão
create or replace function public.eh_membro() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfis where id = auth.uid() and aprovado);
$$;
create or replace function public.eh_dono() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.perfis where id = auth.uid() and aprovado and papel = 'dono');
$$;

-- 4) Ao criar conta: a PRIMEIRA conta vira dono (aprovada). As outras esperam aprovação do dono.
create or replace function public.novo_usuario() returns trigger
language plpgsql security definer set search_path = public as $$
declare primeiro boolean;
begin
  select not exists(select 1 from public.perfis) into primeiro;
  insert into public.perfis(id, nome, papel, aprovado)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'nome'),''), split_part(new.email,'@',1)),
          case when primeiro then 'dono' else 'equipe' end, primeiro)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario after insert on auth.users
  for each row execute function public.novo_usuario();

-- 5) Data de atualização automática
create or replace function public.marca_atualizado() returns trigger
language plpgsql as $$ begin new.atualizado_em = now(); return new; end $$;
drop trigger if exists itens_atualizado on public.itens;
create trigger itens_atualizado before update on public.itens
  for each row execute function public.marca_atualizado();

-- 6) Segurança: só a equipe aprovada vê e mexe nos dados
alter table public.perfis enable row level security;
alter table public.itens enable row level security;

drop policy if exists perfis_ver on public.perfis;
create policy perfis_ver on public.perfis for select
  using (id = auth.uid() or public.eh_membro());
drop policy if exists perfis_dono_edita on public.perfis;
create policy perfis_dono_edita on public.perfis for update
  using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists perfis_dono_remove on public.perfis;
create policy perfis_dono_remove on public.perfis for delete
  using (public.eh_dono() and id <> auth.uid());

drop policy if exists itens_ver on public.itens;
create policy itens_ver on public.itens for select using (public.eh_membro());
drop policy if exists itens_criar on public.itens;
create policy itens_criar on public.itens for insert
  with check (public.eh_membro() and criado_por = auth.uid());
drop policy if exists itens_editar on public.itens;
create policy itens_editar on public.itens for update
  using (public.eh_membro()) with check (public.eh_membro());
drop policy if exists itens_apagar on public.itens;
create policy itens_apagar on public.itens for delete
  using (public.eh_dono() or criado_por = auth.uid());

-- 7) Atualização ao vivo entre os celulares
do $$ begin
  alter publication supabase_realtime add table public.itens;
exception when duplicate_object then null; end $$;
