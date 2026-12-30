-- VM Gestão · Painel da Gestão de assinantes: quem abriu o link de boas-vindas e a pesquisa
-- Cole TUDO no SQL Editor do projeto vm-barbearia e clique em Run. Pode rodar de novo.
-- Só cria duas tabelas e uma função novas. Não muda nem apaga nada do que já existe.
-- Vale para os links enviados daqui para a frente.

-- 1) Link pessoal de boas-vindas de cada assinante (o "c=" no fim do link é só um código, sem telefone)
create table if not exists public.club_links (
  token text primary key check (token ~ '^[A-Za-z0-9]{8,32}$'),
  nome text not null default '' check (char_length(nome) <= 120),
  telefone text not null default '' check (char_length(telefone) <= 20),
  pagina text not null default '' check (char_length(pagina) <= 40),
  por uuid default auth.uid(),
  criado_em timestamptz not null default now()
);
alter table public.club_links enable row level security;
drop policy if exists clk_ver on public.club_links;   create policy clk_ver on public.club_links for select using (public.eh_gestao());
drop policy if exists clk_criar on public.club_links; create policy clk_criar on public.club_links for insert with check (public.eh_gestao() and por = auth.uid());

-- 2) O que cada um fez na página: uma linha por ação, com a 1ª e a última vez. Só dono e admin veem
create table if not exists public.club_vistos (
  token text not null,
  tipo text not null,
  detalhe text not null default '',
  primeira timestamptz not null default now(),
  ultima timestamptz not null default now(),
  vezes int not null default 1,
  segundos int not null default 0,
  primary key (token, tipo, detalhe)
);
alter table public.club_vistos enable row level security;
revoke all on public.club_vistos from anon, authenticated;
grant select on public.club_vistos to authenticated;
drop policy if exists cvi_ver on public.club_vistos; create policy cvi_ver on public.club_vistos for select using (public.eh_dono());

-- 3) A página avisa que foi aberta ou que um botão foi tocado. Só funciona com um código que o app criou, e não devolve nada
create or replace function public.club_visto(c text, t text, d text default '')
returns void language plpgsql volatile security definer set search_path = public as $$
declare ok boolean; s int := 0;
begin
  if c is null or c !~ '^[A-Za-z0-9]{8,32}$' then return; end if;
  if t is null or t not in ('visita','tempo','agendar','extras','whatsapp','contrato','historia','instagram','avaliacoes','contato','mapa','duvida','respondeu') then return; end if;
  select exists(select 1 from public.club_links l where l.token = c) into ok;
  if not ok and to_regclass('public.nps_convites') is not null then -- link pessoal da pesquisa do assinante
    select exists(select 1 from public.nps_convites n where n.token = c and n.grupo = 'assinante') into ok;
  end if;
  if not ok then return; end if;
  d := left(regexp_replace(coalesce(d, ''), '[^A-Za-z0-9_ .:-]', '', 'g'), 40);
  if t = 'tempo' then
    if d !~ '^[0-9]{1,4}$' then return; end if;
    s := least(d::int, 3600); d := '';
  end if;
  if (select count(*) from public.club_vistos v where v.token = c) >= 40
     and not exists(select 1 from public.club_vistos v where v.token = c and v.tipo = t and v.detalhe = d) then return; end if;
  insert into public.club_vistos(token, tipo, detalhe, segundos) values (c, t, d, s)
  on conflict (token, tipo, detalhe) do update set ultima = now(), vezes = least(club_vistos.vezes + 1, 9999), segundos = least(club_vistos.segundos + excluded.segundos, 86400);
end $$;
revoke all on function public.club_visto(text, text, text) from public;
grant execute on function public.club_visto(text, text, text) to anon, authenticated;

-- 4) Desde quando o app consegue saber quem abriu
insert into public.config(chave, valor) values ('club_painel_desde', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')) on conflict (chave) do nothing;
notify pgrst, 'reload schema';
