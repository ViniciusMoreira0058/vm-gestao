-- VM Gestão · Feedback do dia novo (novos clientes, cancelamentos com motivo, caixa e observação)
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Só acrescenta uma coluna. Os feedbacks antigos continuam iguais e quem vê continua igual (dono, admin e recepção).
alter table public.feedbacks add column if not exists dados jsonb;
notify pgrst, 'reload schema';
