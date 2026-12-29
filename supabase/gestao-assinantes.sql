-- VM Gestão · Gestão de assinantes: histórico de cada assinante (assinou, mensagens, motivo de saída)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Só cria uma tabela nova. Não muda nem apaga nada do que já existe.
-- Só dono, admin e recepção veem e registram. Cada um desfaz só o que registrou; dono e admin desfazem qualquer um.

create table if not exists public.assin_eventos (
  id uuid primary key default gen_random_uuid(),
  chave text not null,                    -- mesma chave de cancelados (telefone, e-mail ou nome)
  nome text not null default '',
  telefone text not null default '',
  dia date not null default current_date,
  tipo text not null,                     -- assinou, saiu, voltou, reapareceu, mudou_plano, atrasou, pagou, enviada, resolvido, pediu_cancelar, ficou, vai_cancelar, motivo, reclamou, reclamacao_ok, nao_chamar, pode_chamar
  passo text not null default '',         -- qual mensagem ou tarefa da fila
  motivo text not null default '',
  detalhe text not null default '',
  por uuid default auth.uid(),
  por_nome text not null default '',
  criado_em timestamptz not null default now()
);
create index if not exists assin_eventos_chave_idx on public.assin_eventos(chave);
create index if not exists assin_eventos_dia_idx on public.assin_eventos(dia);

alter table public.assin_eventos enable row level security;
drop policy if exists assin_ev_ver on public.assin_eventos;
create policy assin_ev_ver on public.assin_eventos for select using (public.eh_gestao());
drop policy if exists assin_ev_criar on public.assin_eventos;
create policy assin_ev_criar on public.assin_eventos for insert with check (public.eh_gestao() and por = auth.uid());
drop policy if exists assin_ev_apagar on public.assin_eventos;
create policy assin_ev_apagar on public.assin_eventos for delete using (public.eh_dono() or (public.eh_gestao() and por = auth.uid()));
notify pgrst, 'reload schema';
