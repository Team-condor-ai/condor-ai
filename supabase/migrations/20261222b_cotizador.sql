-- Cotizador (22-dic-2026). El equipo arma la cotización en el portal y el cliente la ve por un enlace con token.
--  · `doc`        = lo que el equipo está editando.
--  · `publicado`  = la foto exacta de lo que ve el cliente. Editar no cambia lo enviado hasta volver a publicar.
--  · El cliente nunca lee la tabla: entra por `cotizacion_ver` y `cotizacion_responder`, que exigen el token.
--  · Una cotización aceptada queda congelada (trigger). Para cambiarla se duplica.
-- Los precios base viven en `cotizador_servicios`, no en el código: el repositorio es público.

create table if not exists public.cotizador_servicios (
  clave text primary key,
  datos jsonb not null default '{}'::jsonb,
  precios jsonb not null default '{}'::jsonb,
  propio boolean not null default false,
  actualizado_en timestamptz not null default now()
);

create table if not exists public.cotizador_folios (anio int primary key, ultimo int not null);
insert into public.cotizador_folios values (2026, 13) on conflict do nothing; -- la última hecha a mano fue la 013

create table if not exists public.cotizaciones (
  id uuid primary key default gen_random_uuid(),
  numero text unique,
  token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  estado text not null default 'borrador' check (estado in ('borrador','lista','enviada','cambios','aceptada','anulada')),
  empresa text not null default '',
  moneda text not null default 'CLP',
  total_unico numeric not null default 0,
  total_mensual numeric not null default 0,
  valida_hasta date,
  responsable text,
  lead_id bigint references public.leads(id) on delete set null,
  cliente_id uuid references public.clientes(id) on delete set null,
  doc jsonb not null default '{}'::jsonb,
  publicado jsonb,
  version int not null default 0,
  vistas int not null default 0,
  vista_en timestamptz,
  enviada_en timestamptz,
  aceptada_en timestamptz,
  aceptacion jsonb,
  por_revisar boolean not null default false,
  creado_por text default (auth.jwt() ->> 'email'),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists cotizaciones_fecha_idx on public.cotizaciones (creado_en desc);
create index if not exists cotizaciones_lead_idx on public.cotizaciones (lead_id);

create table if not exists public.cotizacion_eventos (
  id uuid primary key default gen_random_uuid(),
  cotizacion_id uuid not null references public.cotizaciones(id) on delete cascade,
  tipo text not null check (tipo in ('publicada','enviada','vista','cambios','aceptada','anulada')),
  texto text not null default '',
  datos jsonb not null default '{}'::jsonb,
  autor text,
  creado_en timestamptz not null default now()
);
create index if not exists cotizacion_eventos_idx on public.cotizacion_eventos (cotizacion_id, creado_en desc);

alter table public.cotizador_servicios enable row level security;
alter table public.cotizador_folios enable row level security;
alter table public.cotizaciones enable row level security;
alter table public.cotizacion_eventos enable row level security;
revoke all on public.cotizador_servicios, public.cotizador_folios, public.cotizaciones, public.cotizacion_eventos from anon, authenticated;
grant select, insert, update, delete on public.cotizador_servicios, public.cotizaciones to authenticated;
grant select on public.cotizacion_eventos to authenticated;

drop policy if exists equipo_servicios on public.cotizador_servicios;
create policy equipo_servicios on public.cotizador_servicios for all to authenticated using (public.es_admin()) with check (public.es_admin());
drop policy if exists equipo_cotizaciones_ve on public.cotizaciones;
create policy equipo_cotizaciones_ve on public.cotizaciones for select to authenticated using (public.es_admin());
drop policy if exists equipo_cotizaciones_crea on public.cotizaciones;
create policy equipo_cotizaciones_crea on public.cotizaciones for insert to authenticated with check (public.es_admin());
drop policy if exists equipo_cotizaciones_edita on public.cotizaciones;
create policy equipo_cotizaciones_edita on public.cotizaciones for update to authenticated using (public.es_admin()) with check (public.es_admin());
-- Solo se borra lo que el cliente nunca pudo ver; lo demás se anula y queda en el historial.
drop policy if exists equipo_cotizaciones_borra on public.cotizaciones;
create policy equipo_cotizaciones_borra on public.cotizaciones for delete to authenticated using (public.es_admin() and version = 0);
drop policy if exists equipo_eventos_ve on public.cotizacion_eventos;
create policy equipo_eventos_ve on public.cotizacion_eventos for select to authenticated using (public.es_admin());

-- Qué puede tocar el navegador, y congelado de lo aceptado.
create or replace function public.cotizaciones_antes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    new.numero := null; -- el folio se asigna al publicar: un borrador abandonado no deja un salto en la numeración
    -- Una cotización siempre nace como borrador: publicar, enviar y aceptar tienen su propia función.
    new.estado := 'borrador'; new.publicado := null; new.version := 0; new.vistas := 0; new.vista_en := null;
    new.enviada_en := null; new.aceptada_en := null; new.aceptacion := null;
    return new;
  end if;
  new.token := old.token; new.creado_por := old.creado_por; new.creado_en := old.creado_en;
  if old.estado = 'aceptada' and (new.estado, new.doc, new.publicado, new.version, new.aceptacion, new.aceptada_en) is distinct from
     (old.estado, old.doc, old.publicado, old.version, old.aceptacion, old.aceptada_en) then
    raise exception 'La cotización ya fue aceptada. Duplícala para hacer una nueva.';
  end if;
  -- El navegador del equipo solo edita el contenido; el estado lo cambian las funciones de abajo.
  if current_setting('cotizador.interno', true) is distinct from 'si' then
    new.numero := old.numero; new.estado := old.estado; new.publicado := old.publicado; new.version := old.version; new.vistas := old.vistas; new.vista_en := old.vista_en;
    new.enviada_en := old.enviada_en; new.aceptada_en := old.aceptada_en; new.aceptacion := old.aceptacion;
  end if;
  new.actualizado_en := now();
  return new;
end $$;
drop trigger if exists cotizaciones_antes on public.cotizaciones;
create trigger cotizaciones_antes before insert or update on public.cotizaciones for each row execute function public.cotizaciones_antes();

-- ── Equipo ──────────────────────────────────────────────────────────────
create or replace function public.cotizacion_mover(p_id uuid, p_accion text, p_canal text default '') returns public.cotizaciones
language plpgsql security definer set search_path = public as $$
declare c cotizaciones; quien text := auth.jwt() ->> 'email'; a int := extract(year from (now() at time zone 'America/Santiago'))::int; n int;
begin
  if not es_admin() then raise exception 'Solo el equipo puede hacer esto.' using errcode = '42501'; end if;
  select * into c from cotizaciones where id = p_id for update;
  if not found then raise exception 'La cotización no existe.'; end if;
  if c.estado = 'aceptada' then raise exception 'La cotización ya fue aceptada. Duplícala para hacer una nueva.'; end if;
  perform set_config('cotizador.interno', 'si', true);

  if p_accion = 'publicar' then
    if coalesce(jsonb_array_length(c.doc -> 'items'), 0) = 0 or btrim(c.empresa) = '' then raise exception 'Falta la empresa o los servicios.'; end if;
    if c.valida_hasta is null or c.valida_hasta < (now() at time zone 'America/Santiago')::date then raise exception 'La fecha de validez ya pasó.'; end if;
    if c.publicado is distinct from c.doc or c.estado in ('borrador','anulada') then
      if c.numero is null then
        insert into cotizador_folios values (a, 1) on conflict (anio) do update set ultimo = cotizador_folios.ultimo + 1 returning ultimo into n;
        c.numero := 'COT-' || a || '-' || lpad(n::text, 3, '0');
      end if;
      update cotizaciones set numero = c.numero, publicado = doc, version = version + 1, estado = 'lista', por_revisar = false where id = p_id returning * into c;
      insert into cotizacion_eventos (cotizacion_id, tipo, texto, autor, datos) values (p_id, 'publicada', 'Versión ' || c.version, quien, jsonb_build_object('version', c.version, 'doc', c.doc));
    end if;
  elsif p_accion = 'enviar' then
    if c.version = 0 or c.estado = 'anulada' then raise exception 'Primero hay que publicar la cotización.'; end if;
    update cotizaciones set estado = 'enviada', enviada_en = coalesce(enviada_en, now()) where id = p_id returning * into c;
    insert into cotizacion_eventos (cotizacion_id, tipo, texto, autor) values (p_id, 'enviada', left(coalesce(p_canal, ''), 40), quien);
    if c.lead_id is not null then
      update leads set etapa = 'propuesta' where id = c.lead_id and etapa in ('nuevo','contactado','reunion','sin_respuesta');
      insert into lead_eventos (lead_id, tipo, texto, autor) values (c.lead_id, 'sistema', 'Cotización ' || c.numero || ' enviada', quien);
    end if;
  elsif p_accion = 'anular' then
    update cotizaciones set estado = 'anulada', por_revisar = false where id = p_id returning * into c;
    insert into cotizacion_eventos (cotizacion_id, tipo, autor) values (p_id, 'anulada', quien);
  else
    raise exception 'Acción desconocida.';
  end if;
  perform set_config('cotizador.interno', '', true);
  return c;
end $$;

-- ── Cliente (sin cuenta, con el token) ──────────────────────────────────
create or replace function public.cotizacion_ver(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cotizaciones; staff boolean := coalesce(es_admin(), false);
begin
  if p_token is null or length(p_token) <> 64 then return null; end if;
  select * into c from cotizaciones where token = p_token;
  if not found or c.version = 0 then return null; end if;
  if c.estado = 'anulada' then return jsonb_build_object('estado', 'anulada', 'numero', c.numero); end if;
  if not staff then
    perform set_config('cotizador.interno', 'si', true);
    -- Recargar la página no es otra visita: se cuenta una cada 30 minutos.
    if c.vista_en is null or c.vista_en < now() - interval '30 minutes' then
      update cotizaciones set vistas = vistas + 1, vista_en = now() where id = c.id;
      insert into cotizacion_eventos (cotizacion_id, tipo, texto, autor) values (c.id, 'vista', '', 'cliente');
    end if;
    perform set_config('cotizador.interno', '', true);
  end if;
  return jsonb_build_object('numero', c.numero, 'version', c.version, 'estado', c.estado, 'doc', c.publicado,
    'vencida', c.estado <> 'aceptada' and (c.publicado ->> 'valida_hasta')::date < (now() at time zone 'America/Santiago')::date,
    'aceptada_en', c.aceptada_en, 'aceptada_por', c.aceptacion ->> 'nombre');
end $$;

create or replace function public.cotizacion_responder(p_token text, p_version int, p_accion text, p_nombre text, p_cargo text default '', p_mensaje text default '') returns jsonb
language plpgsql security definer set search_path = public as $$
declare c cotizaciones; nombre text := btrim(left(coalesce(p_nombre, ''), 100)); cargo text := btrim(left(coalesce(p_cargo, ''), 100)); msj text := btrim(left(coalesce(p_mensaje, ''), 2000));
  cab json := nullif(current_setting('request.headers', true), '')::json;
begin
  if p_token is null or length(p_token) <> 64 then raise exception 'El enlace no es válido.'; end if;
  select * into c from cotizaciones where token = p_token for update;
  if not found or c.version = 0 or c.estado = 'anulada' then raise exception 'Esta cotización ya no está disponible.'; end if;
  if c.estado = 'aceptada' then raise exception 'Esta cotización ya fue aceptada.'; end if;
  if p_version is distinct from c.version then raise exception 'La cotización se actualizó. Recarga la página para ver la versión nueva.'; end if;
  if length(nombre) < 3 then raise exception 'Escribe tu nombre y apellido.'; end if;
  perform set_config('cotizador.interno', 'si', true);

  if p_accion = 'aceptar' then
    if (c.publicado ->> 'valida_hasta')::date < (now() at time zone 'America/Santiago')::date then raise exception 'La cotización venció. Escríbenos y la actualizamos.'; end if;
    update cotizaciones set estado = 'aceptada', aceptada_en = now(), por_revisar = true,
      aceptacion = jsonb_build_object('nombre', nombre, 'cargo', cargo, 'version', c.version, 'ip', split_part(coalesce(cab ->> 'x-forwarded-for', ''), ',', 1), 'navegador', left(coalesce(cab ->> 'user-agent', ''), 300))
      where id = c.id;
    insert into cotizacion_eventos (cotizacion_id, tipo, texto, autor) values (c.id, 'aceptada', nombre || case when cargo <> '' then ', ' || cargo else '' end, 'cliente');
    if c.lead_id is not null then
      update leads set etapa = 'ganado' where id = c.lead_id;
      insert into lead_eventos (lead_id, tipo, texto, autor) values (c.lead_id, 'sistema', nombre || ' aceptó la cotización ' || c.numero, 'cliente');
    end if;
  elsif p_accion = 'cambios' then
    if length(msj) < 5 then raise exception 'Cuéntanos qué te gustaría cambiar.'; end if;
    if (select count(*) from cotizacion_eventos where cotizacion_id = c.id and tipo = 'cambios' and creado_en > now() - interval '1 day') >= 10 then raise exception 'Ya recibimos tus mensajes. Te responderemos pronto.'; end if;
    update cotizaciones set estado = 'cambios', por_revisar = true where id = c.id;
    insert into cotizacion_eventos (cotizacion_id, tipo, texto, autor) values (c.id, 'cambios', msj, nombre);
    if c.lead_id is not null then
      update leads set requiere_humano = true where id = c.lead_id;
      insert into lead_eventos (lead_id, tipo, texto, autor) values (c.lead_id, 'sistema', nombre || ' pidió cambios en ' || c.numero || ': ' || msj, 'cliente');
    end if;
  else
    raise exception 'Acción desconocida.';
  end if;
  perform set_config('cotizador.interno', '', true);
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.cotizaciones_antes() from public, anon, authenticated;
revoke all on function public.cotizacion_mover(uuid, text, text) from public, anon;
grant execute on function public.cotizacion_mover(uuid, text, text) to authenticated;
revoke all on function public.cotizacion_ver(text) from public;
grant execute on function public.cotizacion_ver(text) to anon, authenticated;
revoke all on function public.cotizacion_responder(text, int, text, text, text, text) from public;
grant execute on function public.cotizacion_responder(text, int, text, text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
