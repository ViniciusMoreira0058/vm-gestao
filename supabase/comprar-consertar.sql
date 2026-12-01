-- VM Gestão · Comprar e consertar (a equipe anota, o dono resolve)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.

create table if not exists public.compras (
  id uuid primary key default gen_random_uuid(),
  tipo text not null default 'Comprar',          -- Comprar / Consertar / Estragado
  descricao text not null check (char_length(descricao) between 1 and 500),
  urgencia text not null default 'Importante',   -- Urgente / Importante / Pode esperar
  foto text,                                     -- caminho da foto no armazenamento "fotos"
  status text not null default 'Aberto',         -- Aberto / Resolvido
  obs_dono text not null default '',
  criado_por uuid default auth.uid(),
  criado_nome text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  resolvido_em timestamptz
);
alter table public.compras enable row level security;
drop policy if exists comp_ver on public.compras;    create policy comp_ver on public.compras for select using (public.eh_membro());
drop policy if exists comp_criar on public.compras;  create policy comp_criar on public.compras for insert with check (public.eh_membro());
drop policy if exists comp_editar on public.compras; create policy comp_editar on public.compras for update using (public.eh_dono() or criado_por = auth.uid()) with check (public.eh_dono() or criado_por = auth.uid());
drop policy if exists comp_apagar on public.compras; create policy comp_apagar on public.compras for delete using (public.eh_dono());

-- Fotos (privadas: só quem tem login aprovado vê)
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', false) on conflict (id) do nothing;
drop policy if exists fotos_ver on storage.objects;    create policy fotos_ver on storage.objects for select using (bucket_id = 'fotos' and public.eh_membro());
drop policy if exists fotos_enviar on storage.objects; create policy fotos_enviar on storage.objects for insert with check (bucket_id = 'fotos' and public.eh_membro());
drop policy if exists fotos_apagar on storage.objects; create policy fotos_apagar on storage.objects for delete using (bucket_id = 'fotos' and public.eh_dono());
