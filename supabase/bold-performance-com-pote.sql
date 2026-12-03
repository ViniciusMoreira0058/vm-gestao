-- VM Gestão · Bold Performance: comissão das assinaturas (pote) por barbeiro
-- Pode rodar mais de uma vez sem problema.
alter table public.bold_perf_mes add column if not exists com_pote numeric;
select 'Pronto! Coluna da comissão das assinaturas criada.' as resultado;
