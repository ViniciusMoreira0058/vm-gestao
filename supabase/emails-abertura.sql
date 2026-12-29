-- VM Gestão · Quem abriu e quem clicou nos e-mails
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Precisa ter rodado antes o schema-emails-e-whatsapp.sql. Não muda nem apaga nada do que já existe.
-- Vale para os e-mails enviados daqui para a frente. Só dono e admin veem.

-- medido: o e-mail saiu com o registro de abertura e cliques
alter table public.email_envios add column if not exists medido boolean not null default false;

-- uma linha por pessoa e por ação: qual = -1 abriu; 0 clicou no botão principal; 1 em diante, nos outros botões
create table if not exists public.email_vistos (
  envio uuid not null references public.email_envios(id) on delete cascade,
  campanha uuid not null references public.email_campanhas(id) on delete cascade,
  qual smallint not null,
  primeira timestamptz not null default now(), ultima timestamptz not null default now(), vezes int not null default 1,
  primary key (envio, qual)
);
create index if not exists email_vistos_camp_idx on public.email_vistos(campanha);
alter table public.email_vistos enable row level security;
revoke all on public.email_vistos from anon, authenticated;
grant select on public.email_vistos to authenticated;
drop policy if exists ev_ver on public.email_vistos; create policy ev_ver on public.email_vistos for select using (public.eh_dono());

-- o servidor avisa que o lote saiu com registro
create or replace function public.email_medir(l uuid, s text default '') returns void language sql volatile security definer set search_path = public as $$
  update public.email_envios set medido = true where lote = l and status = 'enviado';
$$;
-- o cliente abriu ou clicou: só funciona com o código que veio no e-mail dele, e não devolve nada
create or replace function public.email_visto(t uuid, q int default -1) returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if q is null or q < -1 or q > 9 then return; end if;
  insert into public.email_vistos(envio, campanha, qual) select id, campanha, q from public.email_envios where token = t and status in ('enviando', 'enviado', 'conferir')
  on conflict (envio, qual) do update set ultima = now(), vezes = least(public.email_vistos.vezes + 1, 999);
end $$;
-- totais de cada e-mail enviado (quem clicou conta como quem abriu)
create or replace function public.email_painel() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if public.eh_dono() is not true then raise exception 'sem permissão'; end if;
  return coalesce((select jsonb_object_agg(e.campanha, jsonb_build_object('medidos', e.n, 'abriu', coalesce(v.a, 0), 'clicou', coalesce(v.c, 0)))
    from (select campanha, count(*) filter (where medido) n from public.email_envios group by 1) e
    left join (select campanha, count(distinct envio) a, count(distinct envio) filter (where qual >= 0) c from public.email_vistos group by 1) v on v.campanha = e.campanha), '{}'::jsonb);
end $$;
revoke execute on function public.email_medir(uuid, text), public.email_visto(uuid, int), public.email_painel() from public, anon, authenticated;
grant execute on function public.email_medir(uuid, text), public.email_visto(uuid, int) to anon, authenticated;
grant execute on function public.email_painel() to authenticated;
notify pgrst, 'reload schema';
