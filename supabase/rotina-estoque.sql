-- VM Gestão · Rotina da recepção (tarefas + feedback do dia) e Estoque e recompra
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Só o dono e a recepção veem e usam. Só o dono muda a lista de tarefas e apaga itens.

-- 1) Tarefas da recepção (o dono edita a lista)
create table if not exists public.tarefas (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) between 1 and 200),
  turno text not null default 'Durante o dia',   -- Abertura / Durante o dia / Fechamento
  dia_semana int check (dia_semana between 0 and 6),  -- vazio = todo dia; 4 = só quinta
  ordem int not null default 0,
  ativa boolean not null default true,
  criado_em timestamptz not null default now()
);
-- 2) O que foi feito em cada dia
create table if not exists public.tarefas_feitas (
  id uuid primary key default gen_random_uuid(),
  tarefa_id uuid not null references public.tarefas(id) on delete cascade,
  dia date not null,
  feito boolean not null default true,
  por uuid default auth.uid(),
  por_nome text not null default '',
  em timestamptz not null default now(),
  unique (tarefa_id, dia)
);
-- 3) Feedback do dia
create table if not exists public.feedbacks (
  id uuid primary key default gen_random_uuid(),
  dia date not null unique,
  autor uuid default auth.uid(),
  autor_nome text not null default '',
  nota int check (nota between 1 and 5),
  atendimentos int, faltas int, encaixes int, planos int, produtos int,
  caixa text not null default '',          -- Bateu / Não bateu
  caixa_dif text not null default '',
  deu_certo text not null default '',
  deu_errado text not null default '',
  clientes text not null default '',       -- reclamações e elogios
  faltou text not null default '',
  precisa_dono text not null default '',
  ideia text not null default '',
  tarefas_feitas int, tarefas_total int,
  enviado_em timestamptz not null default now(),
  lido_em timestamptz
);
-- 4) Estoque e recompra
create table if not exists public.estoque (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 120),
  categoria text not null default 'Uso na barbearia',   -- Venda / Uso na barbearia
  unidade text not null default 'un',
  qtd numeric(10,2) not null default 0,       -- quantidade na última contagem
  contado_em date not null default current_date,
  consumo_semana numeric(10,2) not null default 0,
  aviso_dias int not null default 7,           -- avisar quantos dias antes de acabar
  pedido_qtd numeric(10,2),                    -- quanto costuma comprar
  fornecedor text not null default '',
  contato text not null default '',            -- WhatsApp ou link do fornecedor
  preco numeric(10,2),
  ultima_compra date,
  obs text not null default '',
  atualizado_em timestamptz not null default now()
);

alter table public.tarefas enable row level security;
alter table public.tarefas_feitas enable row level security;
alter table public.feedbacks enable row level security;
alter table public.estoque enable row level security;

drop policy if exists tar_ver on public.tarefas;      create policy tar_ver on public.tarefas for select using (public.eh_gestao());
drop policy if exists tar_criar on public.tarefas;    create policy tar_criar on public.tarefas for insert with check (public.eh_dono());
drop policy if exists tar_editar on public.tarefas;   create policy tar_editar on public.tarefas for update using (public.eh_dono()) with check (public.eh_dono());
drop policy if exists tar_apagar on public.tarefas;   create policy tar_apagar on public.tarefas for delete using (public.eh_dono());

drop policy if exists tf_ver on public.tarefas_feitas;    create policy tf_ver on public.tarefas_feitas for select using (public.eh_gestao());
drop policy if exists tf_criar on public.tarefas_feitas;  create policy tf_criar on public.tarefas_feitas for insert with check (public.eh_gestao());
drop policy if exists tf_editar on public.tarefas_feitas; create policy tf_editar on public.tarefas_feitas for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists tf_apagar on public.tarefas_feitas; create policy tf_apagar on public.tarefas_feitas for delete using (public.eh_gestao());

drop policy if exists fb_ver on public.feedbacks;    create policy fb_ver on public.feedbacks for select using (public.eh_gestao());
drop policy if exists fb_criar on public.feedbacks;  create policy fb_criar on public.feedbacks for insert with check (public.eh_gestao());
drop policy if exists fb_editar on public.feedbacks; create policy fb_editar on public.feedbacks for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists fb_apagar on public.feedbacks; create policy fb_apagar on public.feedbacks for delete using (public.eh_dono());

drop policy if exists est_ver on public.estoque;    create policy est_ver on public.estoque for select using (public.eh_gestao());
drop policy if exists est_criar on public.estoque;  create policy est_criar on public.estoque for insert with check (public.eh_gestao());
drop policy if exists est_editar on public.estoque; create policy est_editar on public.estoque for update using (public.eh_gestao()) with check (public.eh_gestao());
drop policy if exists est_apagar on public.estoque; create policy est_apagar on public.estoque for delete using (public.eh_dono());

-- Lista inicial de tarefas (do manual de gestão). Só entra se a lista estiver vazia.
insert into public.tarefas (titulo, turno, dia_semana, ordem)
select t.titulo, t.turno, t.dia, t.ordem from (values
  ('Ligar luzes, ar, som e máquina de café', 'Abertura', null::int, 1),
  ('Conferir a agenda do dia e confirmar quem ainda não confirmou', 'Abertura', null, 2),
  ('Abrir o caixa com o troco', 'Abertura', null, 3),
  ('Conferir toalhas limpas e produtos no balcão', 'Abertura', null, 4),
  ('Responder as mensagens que chegaram durante a noite', 'Abertura', null, 5),
  ('Responder o WhatsApp rápido, sempre com o nome do cliente', 'Durante o dia', null, 10),
  ('Preencher buracos da agenda com a lista Aguardando horário', 'Durante o dia', null, 11),
  ('Registrar faltas de clientes', 'Durante o dia', null, 12),
  ('Marcar na agenda cada visita de assinante', 'Durante o dia', null, 13),
  ('Chamar no mesmo dia assinante com cobrança atrasada', 'Durante o dia', null, 14),
  ('Chamar os cancelados do VM Club marcados como "A contatar"', 'Durante o dia', null, 15),
  ('Pedir avaliação no Google na saída do cliente', 'Durante o dia', null, 16),
  ('Banheiro limpo, com papel e sabonete', 'Durante o dia', null, 17),
  ('Fechar o caixa e conferir dinheiro, Pix e cartão', 'Fechamento', null, 20),
  ('Registrar a diferença de caixa, se houver', 'Fechamento', null, 21),
  ('Lançar as visitas de assinantes do dia', 'Fechamento', null, 22),
  ('Confirmar os clientes de amanhã', 'Fechamento', null, 23),
  ('Desligar equipamentos e trancar', 'Fechamento', null, 24),
  ('Contar o estoque no app (Estoque e recompra)', 'Durante o dia', 4, 30),
  ('Lançar a aba Semana da planilha', 'Fechamento', 4, 31)
) as t(titulo, turno, dia, ordem)
where not exists (select 1 from public.tarefas);
