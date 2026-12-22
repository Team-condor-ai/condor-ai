-- 25-dic-2026 · Dashboard de clientes, paso 5 de 6: lo que el cliente puede ver, columna por columna.
--
-- RLS filtra filas, no columnas, y el equipo y los clientes comparten el rol `authenticated`. Por eso el cliente no
-- consulta las tablas: llama a estas funciones, que nombran cada columna. Agregar un campo interno a `clientes`,
-- `cobros` o `pagos` no lo publica. Todas reciben la empresa y revisan la membresía; ninguna la adivina.

-- 1 ── Avance del proyecto: hitos escritos para el cliente (las tareas internas no se comparten) ───
create table if not exists public.cliente_hitos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 160),
  detalle text check (char_length(detalle) <= 1000),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'en_curso', 'listo')),
  fecha date,
  orden integer not null default 0,
  creado_por text default (auth.jwt() ->> 'email'),
  creado_en timestamptz not null default now()
);
create index if not exists cliente_hitos_empresa on public.cliente_hitos (cliente_id, orden, creado_en);
comment on table public.cliente_hitos is 'Avance que el cliente VE en su portal. No escribir notas internas acá.';
alter table public.cliente_hitos enable row level security;
revoke all on public.cliente_hitos from anon, authenticated;
grant select, insert, update, delete on public.cliente_hitos to authenticated;
drop policy if exists cliente_hitos_equipo on public.cliente_hitos;
create policy cliente_hitos_equipo on public.cliente_hitos for all to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));

-- 2 ── Entregables: archivos que el equipo publica para una empresa. Nunca salen de la Bóveda ──────
create table if not exists public.cliente_entregables (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 160),
  ruta text not null unique,
  archivo text not null check (char_length(archivo) between 1 and 200),
  tipo text,
  bytes bigint,
  creado_por text default (auth.jwt() ->> 'email'),
  creado_en timestamptz not null default now(),
  -- El archivo tiene que estar en la carpeta de su propia empresa.
  constraint cliente_entregables_carpeta check (split_part(ruta, '/', 1) = cliente_id::text and split_part(ruta, '/', 2) <> '')
);
create index if not exists cliente_entregables_empresa on public.cliente_entregables (cliente_id, creado_en desc);
alter table public.cliente_entregables enable row level security;
revoke all on public.cliente_entregables from anon, authenticated;
grant select, insert, update, delete on public.cliente_entregables to authenticated;
drop policy if exists cliente_entregables_equipo on public.cliente_entregables;
create policy cliente_entregables_equipo on public.cliente_entregables for all to authenticated
  using ((select public.es_admin())) with check ((select public.es_admin()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('entregables', 'entregables', false, 25 * 1024 * 1024, array[
  'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/vnd.adobe.photoshop',
  'application/postscript', 'application/illustrator', 'application/pdf', 'text/plain', 'text/csv',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip', 'application/x-zip-compressed', 'video/mp4'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Un archivo subido pero no publicado (sin fila) no lo ve el cliente aunque adivine la ruta.
create or replace function public.puede_ver_entregable(p_ruta text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from cliente_entregables e where e.ruta = p_ruta and public.es_cliente(e.cliente_id))
$$;
drop policy if exists entregables_equipo on storage.objects;
create policy entregables_equipo on storage.objects for all to authenticated
  using (bucket_id = 'entregables' and (select public.es_admin())) with check (bucket_id = 'entregables' and (select public.es_admin()));
drop policy if exists entregables_cliente_lee on storage.objects;
create policy entregables_cliente_lee on storage.objects for select to authenticated
  using (bucket_id = 'entregables' and public.puede_ver_entregable(name));

-- 3 ── Reuniones: compartir con una empresa es explícito ───────────────────────────────────────────
alter table public.reuniones add column if not exists cliente_id uuid references public.clientes(id) on delete set null;
create index if not exists reuniones_cliente_idx on public.reuniones (cliente_id, fecha_hora desc) where cliente_id is not null;
comment on column public.reuniones.cliente_id is 'Empresa que VE esta reunión en su portal (título, fecha, duración y enlace; nunca notas ni descripción). Vacío = interna.';
-- A propósito no se llena con las reuniones antiguas: `cliente` es texto libre y podría publicar una interna.

-- 4 ── Lecturas del cliente ────────────────────────────────────────────────────────────────────────
create or replace function public.cliente_exigir(c uuid, pagos boolean default false) returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not (case when pagos then public.cliente_ve_pagos(c) else public.es_cliente(c) end) then
    raise exception 'No tienes acceso a esta información.' using errcode = '42501';
  end if;
end $$;
revoke execute on function public.cliente_exigir(uuid, boolean) from public, anon, authenticated;

create or replace function public.cliente_resumen(p_cliente uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare e clientes; m cliente_usuarios; t terminos_aceptaciones; k cancelaciones; paga boolean;
begin
  perform public.cliente_exigir(p_cliente);
  select * into e from clientes where id = p_cliente;
  select * into m from cliente_usuarios where cliente_id = p_cliente and user_id = auth.uid();
  select * into t from terminos_aceptaciones where cliente_id = p_cliente order by aceptado_en desc limit 1;
  select * into k from cancelaciones where cliente_id = p_cliente and anulada_en is null order by solicitada_en desc limit 1;
  paga := public.cliente_ve_pagos(p_cliente);
  return jsonb_build_object(
    'id', e.id, 'negocio', e.negocio, 'persona', coalesce(m.nombre, case when paga then e.nombre end), 'linea', e.linea, 'plan', e.plan, 'concepto', e.concepto,
    'moneda', e.moneda, 'web_url', e.web_url, 'telefono', e.telefono, 'puede_ver_pagos', paga,
    'proximo_cobro', case when paga then e.proximo_cobro end,
    'terminos', case when t.id is null then null else jsonb_build_object('version', t.version, 'servicio', t.servicio, 'pais', t.pais, 'aceptado_en', t.aceptado_en) end,
    'cancelacion', case when k.id is null then null else jsonb_build_object('solicitada_en', k.solicitada_en, 'termina_el', k.termina_el, 'entregado_en', k.entregado_en) end
  );
end $$;

create or replace function public.cliente_cobros(p_cliente uuid)
returns table (id uuid, numero integer, tipo text, titulo text, monto integer, moneda text, estado text, proximo_cobro date)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform public.cliente_exigir(p_cliente, true);
  return query select c.id, c.numero, c.tipo, c.titulo, c.monto, c.moneda, c.estado, c.proximo_cobro
    from cobros c where c.cliente_id = p_cliente and c.estado <> 'anulado' order by c.numero;
end $$;

-- `operacion` es el número de Mercado Pago que va en el comprobante. Comisión, neto y estado interno no salen.
create or replace function public.cliente_pagos(p_cliente uuid)
returns table (id uuid, cobro_id uuid, tipo text, detalle text, monto integer, moneda text, estado text, fecha date, creado_en timestamptz,
               metodo text, periodo date, operacion text, reembolsado numeric)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform public.cliente_exigir(p_cliente, true);
  return query select p.id, p.cobro_id, p.tipo, p.detalle, p.monto, coalesce(c.moneda, e.moneda, 'CLP'), p.estado, p.fecha, p.creado_en,
      p.metodo, p.periodo, p.mp_id, coalesce(p.mp_refunded_amount, 0)
    from pagos p join clientes e on e.id = p.cliente_id left join cobros c on c.id = p.cobro_id
    where p.cliente_id = p_cliente order by p.creado_en desc;
end $$;

create or replace function public.cliente_avance(p_cliente uuid)
returns table (id uuid, titulo text, detalle text, estado text, fecha date)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform public.cliente_exigir(p_cliente);
  return query select h.id, h.titulo, h.detalle, h.estado, h.fecha from cliente_hitos h where h.cliente_id = p_cliente order by h.orden, h.creado_en;
end $$;

create or replace function public.cliente_archivos(p_cliente uuid)
returns table (id uuid, titulo text, archivo text, ruta text, tipo text, bytes bigint, creado_en timestamptz)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform public.cliente_exigir(p_cliente);
  return query select a.id, a.titulo, a.archivo, a.ruta, a.tipo, a.bytes, a.creado_en from cliente_entregables a where a.cliente_id = p_cliente order by a.creado_en desc;
end $$;

create or replace function public.cliente_reuniones(p_cliente uuid)
returns table (id uuid, titulo text, fecha_hora timestamptz, duracion_min integer, meet_url text)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform public.cliente_exigir(p_cliente);
  return query select r.id, r.titulo, r.fecha_hora, r.duracion_min, case when r.fecha_hora > now() - interval '1 day' then r.meet_url end
    from reuniones r where r.cliente_id = p_cliente and r.fecha_hora > now() - interval '180 days' order by r.fecha_hora;
end $$;

-- Solo cotizaciones publicadas. Los valores y el enlace (con él se puede aceptar) son del encargado de pagos.
create or replace function public.cliente_cotizaciones(p_cliente uuid)
returns table (id uuid, numero text, estado text, servicios text[], valida_hasta date, aceptada_en timestamptz, token text)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  perform public.cliente_exigir(p_cliente);
  return query select q.id, q.numero, q.estado,
      coalesce((select array_agg(i ->> 'nombre') from jsonb_array_elements(case when jsonb_typeof(q.publicado -> 'items') = 'array' then q.publicado -> 'items' else '[]'::jsonb end) i where i ->> 'nombre' is not null), '{}'),
      nullif(q.publicado ->> 'valida_hasta', '')::date, q.aceptada_en,
      case when public.cliente_ve_pagos(p_cliente) then q.token end
    from cotizaciones q
    where q.cliente_id = p_cliente and q.version > 0 and q.publicado is not null and q.estado in ('enviada', 'cambios', 'aceptada')
    order by q.creado_en desc;
end $$;

create or replace function public.cliente_guardar_telefono(p_cliente uuid, p_telefono text) returns text
language plpgsql security definer set search_path = public as $$
declare v text := nullif(btrim(left(coalesce(p_telefono, ''), 40)), '');
begin
  perform public.cliente_exigir(p_cliente);
  if v is not null and v !~ '^[0-9+() .-]{6,40}$' then raise exception 'Escribe un teléfono válido.' using errcode = '22023'; end if;
  update clientes set telefono = v where id = p_cliente;
  return v;
end $$;

-- 5 ── Términos y cancelación, por empresa ─────────────────────────────────────────────────────────
-- `p_cliente` es opcional para que el portal publicado siga funcionando: si la persona tiene una sola empresa
-- vigente se usa esa; si tiene varias hay que decir cuál. Aceptar y cancelar comprometen a la empresa: son del
-- encargado de pagos, que es quien contrata.
create or replace function public.mi_empresa_o(p_cliente uuid) returns uuid
language plpgsql stable security definer set search_path = public as $$
declare v uuid[];
begin
  if p_cliente is not null then return p_cliente; end if;
  select array_agg(m.cliente_id) into v from cliente_usuarios m where m.user_id = auth.uid() and public.es_cliente(m.cliente_id);
  if coalesce(cardinality(v), 0) = 0 then raise exception 'No encontramos tu ficha de cliente.' using errcode = '42501'; end if;
  if cardinality(v) > 1 then raise exception 'Elige la empresa.' using errcode = '22023'; end if;
  return v[1];
end $$;
revoke execute on function public.mi_empresa_o(uuid) from public, anon, authenticated;

drop function if exists public.aceptar_terminos(text, text, text, text);
create or replace function public.aceptar_terminos(p_version text, p_servicio text, p_pais text, p_huella text, p_cliente uuid default null)
returns timestamptz
language plpgsql security definer set search_path = public
as $$
declare
  v_email text := lower(auth.jwt() ->> 'email');
  v_id uuid := public.mi_empresa_o(p_cliente);
  v_cliente public.clientes;
  v_servicio text;
  v_pais text;
  v_headers json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  v_en timestamptz;
begin
  perform public.cliente_exigir(v_id, true);
  select * into v_cliente from public.clientes where id = v_id;
  v_servicio := case when v_cliente.linea in ('ecommerce', 'crm') then v_cliente.linea else 'sites' end;
  v_pais := case upper(coalesce(v_cliente.moneda, '')) when 'PEN' then 'pe' when 'COP' then 'co' when 'MXN' then 'mx' when 'ARS' then 'ar' else 'cl' end;
  if p_servicio is distinct from v_servicio or p_pais is distinct from v_pais then
    raise exception 'Los términos que viste no son los de tu servicio. Recarga la página.';
  end if;
  insert into public.terminos_aceptaciones (cliente_id, email, version, servicio, pais, huella, ip, navegador)
  values (
    v_id, v_email, left(p_version, 20), v_servicio, v_pais, lower(p_huella),
    nullif(trim(split_part(coalesce(v_headers ->> 'cf-connecting-ip', v_headers ->> 'x-forwarded-for', v_headers ->> 'x-real-ip', ''), ',', 1)), ''),
    left(v_headers ->> 'user-agent', 300)
  )
  returning aceptado_en into v_en;
  return v_en;
end;
$$;

drop function if exists public.solicitar_cancelacion(text);
create or replace function public.solicitar_cancelacion(p_motivo text, p_cliente uuid default null)
returns public.cancelaciones
language plpgsql security definer set search_path = public
as $$
declare
  v_email text := lower(auth.jwt() ->> 'email');
  v_id uuid := public.mi_empresa_o(p_cliente);
  v_cliente public.clientes;
  v_fila public.cancelaciones;
  v_motivo text := nullif(trim(left(p_motivo, 1000)), '');
begin
  perform public.cliente_exigir(v_id, true);
  select * into v_cliente from public.clientes where id = v_id;
  select * into v_fila from public.cancelaciones where cliente_id = v_id and anulada_en is null and entregado_en is null;
  if v_fila.id is not null then return v_fila; end if;

  insert into public.cancelaciones (cliente_id, canal, motivo, termina_el, registrada_por, confirmada_en)
  values (v_id, 'portal', v_motivo, greatest(coalesce(v_cliente.proximo_cobro, current_date), current_date), v_email, now())
  returning * into v_fila;

  -- Queda también como pedido en el chat, para que el equipo lo vea en su bandeja.
  insert into public.chat_mensajes (cliente_id, de_equipo, autor, texto, pedido_estado)
  values (v_id, false, v_email,
    'Cancelé mi servicio desde el portal. Sigue activo hasta el ' || to_char(v_fila.termina_el, 'DD-MM-YYYY') || '.'
      || coalesce(E'\nMotivo: ' || v_motivo, ''),
    'nueva');
  return v_fila;
end;
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'puede_ver_entregable(text)', 'cliente_resumen(uuid)', 'cliente_cobros(uuid)', 'cliente_pagos(uuid)', 'cliente_avance(uuid)',
    'cliente_archivos(uuid)', 'cliente_reuniones(uuid)', 'cliente_cotizaciones(uuid)', 'cliente_guardar_telefono(uuid, text)',
    'aceptar_terminos(text, text, text, text, uuid)', 'solicitar_cancelacion(text, uuid)'] loop
    execute 'revoke execute on function public.' || f || ' from public, anon';
    execute 'grant execute on function public.' || f || ' to authenticated, service_role';
  end loop;
end $$;

notify pgrst, 'reload schema';
