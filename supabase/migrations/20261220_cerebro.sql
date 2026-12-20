-- Cerebro de Cóndor dentro de la base (20-dic-2026).
--
-- POR QUÉ: hasta hoy el cerebro vivía en un vault de Obsidian sincronizado por
-- GitHub cada 5 minutos: cada quien tenía su copia y los conflictos se
-- resolvían a mano. Acá la base es la ÚNICA fuente: todos leen y escriben la
-- misma nota en el acto, el MCP y el portal ven lo mismo, y cada cambio deja
-- su versión en el historial (se puede volver atrás).
--
-- QUIÉN ENTRA: solo el equipo (`es_admin()`). Un cliente del portal no ve ni
-- una nota. El MCP usa un token personal que sale del portal (ver
-- `cerebro-token`); el token se guarda hasheado.

create table if not exists public.cerebro_notas (
  ruta            text primary key,                       -- 'carpeta/nota.md', igual que en el vault
  nombre          text not null,                          -- igual al nombre del archivo, sin .md
  descripcion     text not null,                          -- una línea: qué dice y cuándo usarla
  tipo            text not null check (tipo in ('feedback','project','reference','user')),
  fecha           date not null,                          -- última vez que se verificó el dato
  fuente          text not null default 'no registrada',
  estado          text not null default 'vigente' check (estado in ('vigente','historial')),
  etiquetas       text[] not null default '{}',
  cuerpo          text not null,
  version         integer not null default 1,             -- control de concurrencia: nadie pisa a otro sin saberlo
  creado_por      text,
  creado_en       timestamptz not null default now(),
  actualizado_por text,
  actualizado_en  timestamptz not null default now(),
  buscable        tsvector generated always as (
    setweight(to_tsvector('spanish', coalesce(nombre, '')),      'A') ||
    setweight(to_tsvector('spanish', coalesce(descripcion, '')), 'B') ||
    setweight(to_tsvector('spanish', coalesce(cuerpo, '')),      'C')
  ) stored,
  constraint cerebro_ruta_valida check (
    ruta like '%.md' and ruta !~ '(^/|\.\.|\\|^_personal/|^_privado/)' and length(ruta) <= 300
  ),
  constraint cerebro_cuerpo_tope check (length(cuerpo) <= 250000)
);

create index if not exists cerebro_notas_buscable on public.cerebro_notas using gin (buscable);
create index if not exists cerebro_notas_tipo on public.cerebro_notas (tipo);

-- Cada versión anterior queda guardada (al editar o al borrar).
create table if not exists public.cerebro_historial (
  id        bigint generated always as identity primary key,
  ruta      text not null,
  version   integer not null,
  accion    text not null check (accion in ('editada','borrada')),
  nota      jsonb not null,                               -- la fila completa tal como estaba
  por       text,
  en        timestamptz not null default now()
);
create index if not exists cerebro_historial_ruta on public.cerebro_historial (ruta, version desc);

-- Un token por persona. Se guarda el hash: ni la base lo puede leer.
create table if not exists public.cerebro_tokens (
  hash       text primary key,
  email      text not null unique,
  creado_en  timestamptz not null default now(),
  ultimo_uso timestamptz
);

-- Versión, autoría y fecha las pone la base, nunca el cliente.
create or replace function public.cerebro_antes_de_guardar() returns trigger
  language plpgsql set search_path = public as $$
declare quien text := auth.jwt() ->> 'email';
begin
  if tg_op = 'INSERT' then
    new.version := 1;
    new.creado_en := now();
    if quien is not null then new.creado_por := quien; end if;
  else
    new.version := old.version + 1;
    new.creado_por := old.creado_por;
    new.creado_en := old.creado_en;
  end if;
  new.actualizado_en := now();
  if quien is not null then new.actualizado_por := quien; end if;
  return new;
end $$;

create or replace function public.cerebro_despues_de_guardar() returns trigger
  language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    insert into public.cerebro_historial (ruta, version, accion, nota, por)
      values (old.ruta, old.version, 'editada', to_jsonb(old) - 'buscable', new.actualizado_por);
    return new;
  else
    insert into public.cerebro_historial (ruta, version, accion, nota, por)
      values (old.ruta, old.version, 'borrada', to_jsonb(old) - 'buscable', coalesce(auth.jwt() ->> 'email', old.actualizado_por));
    return old;
  end if;
end $$;

drop trigger if exists cerebro_antes on public.cerebro_notas;
create trigger cerebro_antes before insert or update on public.cerebro_notas
  for each row execute function public.cerebro_antes_de_guardar();
drop trigger if exists cerebro_despues on public.cerebro_notas;
create trigger cerebro_despues after update or delete on public.cerebro_notas
  for each row execute function public.cerebro_despues_de_guardar();

-- Búsqueda: palabras sueltas o frases entre comillas, con fragmento resaltado.
create or replace function public.cerebro_buscar(consulta text, tipo_f text default null, prefijo text default null, lim integer default 10)
  returns table (ruta text, nombre text, descripcion text, tipo text, fecha date, estado text, rank real, fragmento text)
  language sql stable set search_path = public as $$
  select n.ruta, n.nombre, n.descripcion, n.tipo, n.fecha, n.estado,
         ts_rank(n.buscable, q) as rank,
         ts_headline('spanish', n.cuerpo, q, 'MaxWords=28, MinWords=12, MaxFragments=1, StartSel=«, StopSel=»')
  from public.cerebro_notas n, websearch_to_tsquery('spanish', consulta) q
  where n.buscable @@ q
    and (tipo_f is null or n.tipo = tipo_f)
    and (prefijo is null or n.ruta like replace(replace(prefijo, '%', ''), '_', '\_') || '%')
  order by rank desc, n.fecha desc
  limit least(greatest(coalesce(lim, 10), 1), 50);
$$;

-- RLS: solo el equipo. Los tokens y el historial no se tocan desde el navegador.
alter table public.cerebro_notas     enable row level security;
alter table public.cerebro_historial enable row level security;
alter table public.cerebro_tokens    enable row level security;

drop policy if exists cerebro_equipo_todo on public.cerebro_notas;
create policy cerebro_equipo_todo on public.cerebro_notas
  for all using (public.es_admin()) with check (public.es_admin());
drop policy if exists cerebro_equipo_lee_historial on public.cerebro_historial;
create policy cerebro_equipo_lee_historial on public.cerebro_historial
  for select using (public.es_admin());
-- cerebro_tokens: sin políticas a propósito → solo la service_role (las funciones) entra.

revoke all on public.cerebro_notas, public.cerebro_historial, public.cerebro_tokens from anon;
grant select, insert, update, delete on public.cerebro_notas to authenticated;
grant select on public.cerebro_historial to authenticated;
-- Los tokens y el historial no se escriben desde el navegador: solo las funciones (service_role) y los triggers.
revoke all on public.cerebro_tokens from authenticated;
revoke insert, update, delete, truncate on public.cerebro_historial from authenticated;
revoke all on function public.cerebro_buscar(text, text, text, integer) from anon;
grant execute on function public.cerebro_buscar(text, text, text, integer) to authenticated;

-- Tiempo real: el portal de cada persona se refresca cuando otra edita.
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'cerebro_notas') then
    alter publication supabase_realtime add table public.cerebro_notas;
  end if;
end $$;
