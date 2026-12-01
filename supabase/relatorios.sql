-- VM Gestão · Histórico de mensagens e Relatórios em PDF (dia, semana, quinzena, mês, trimestre, semestre, ano)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.

-- 1) Cada mensagem pronta enviada pelo app (quem, para quem, tipo, hora)
create table if not exists public.contatos (
  id uuid primary key default gen_random_uuid(),
  por uuid default auth.uid(),
  por_nome text not null default '',
  em timestamptz not null default now(),
  dia date not null default current_date,
  origem text not null default '',      -- Cliente / Assinante / Cancelado / Convidado / Lista de espera
  tipo text not null default '',        -- nome da mensagem pronta ou ação
  alvo_nome text not null default '',
  alvo_tel text not null default ''
);
create index if not exists contatos_dia_idx on public.contatos(dia);
create index if not exists contatos_tel_idx on public.contatos(alvo_tel);
alter table public.contatos enable row level security;
drop policy if exists cont_ver on public.contatos;    create policy cont_ver on public.contatos for select using (public.eh_gestao() or por = auth.uid());
drop policy if exists cont_criar on public.contatos;  create policy cont_criar on public.contatos for insert with check (public.eh_membro() and por = auth.uid());
drop policy if exists cont_apagar on public.contatos; create policy cont_apagar on public.contatos for delete using (public.eh_dono());

-- 2) Cópias dos PDFs gerados
create table if not exists public.relatorios (
  id uuid primary key default gen_random_uuid(),
  periodo text not null,                -- Dia / Semana / Quinzena / Mês / Trimestre / Semestre / Ano
  ini date not null,
  fim date not null,
  pessoa uuid,                          -- vazio = equipe toda
  pessoa_nome text not null default '',
  path text not null,
  gerado_por uuid default auth.uid(),
  gerado_nome text not null default '',
  criado_em timestamptz not null default now()
);
alter table public.relatorios enable row level security;
drop policy if exists rel_ver on public.relatorios;    create policy rel_ver on public.relatorios for select using (public.eh_dono() or gerado_por = auth.uid());
drop policy if exists rel_criar on public.relatorios;  create policy rel_criar on public.relatorios for insert with check (public.eh_gestao());
drop policy if exists rel_apagar on public.relatorios; create policy rel_apagar on public.relatorios for delete using (public.eh_dono());

insert into storage.buckets (id, name, public) values ('relatorios', 'relatorios', false) on conflict (id) do nothing;
drop policy if exists rel_arq_ver on storage.objects;    create policy rel_arq_ver on storage.objects for select using (bucket_id = 'relatorios' and public.eh_gestao());
drop policy if exists rel_arq_enviar on storage.objects; create policy rel_arq_enviar on storage.objects for insert with check (bucket_id = 'relatorios' and public.eh_gestao());
drop policy if exists rel_arq_apagar on storage.objects; create policy rel_arq_apagar on storage.objects for delete using (bucket_id = 'relatorios' and public.eh_dono());
