-- VERIFICACIÓN (termina en rollback: no queda ninguna tarea, canal, mensaje, foto ni nota).
-- Actúa como tres personas del equipo y como un cliente, pasando por los mismos permisos que la web.
-- Todas las filas deben decir ok = true. Requiere las migraciones `20261223_equipo_canales_tareas_documento.sql` y `20261224_equipo_reacciones_archivado.sql`.
begin;
create temp table _sim (n serial, letra text, prueba text, esperado text, obtenido text) on commit drop;

-- Ejecuta una consulta como esa persona y devuelve el resultado o el código de error.
create function pg_temp.como(correo text, q text, topico text default '') returns text language plpgsql as $f$
declare r text; antes text := current_user;
begin
  perform set_config('request.jwt.claims', json_build_object('email', correo, 'role', 'authenticated')::text, true);
  perform set_config('realtime.topic', topico, true);
  begin
    set local role authenticated;
    execute q into r;
    execute format('set local role %I', antes);
  exception when others then r := 'ERROR ' || sqlstate; end;
  perform set_config('request.jwt.claims', '', true);
  perform set_config('realtime.topic', '', true);
  return coalesce(r, 'vacío');
end $f$;
create function pg_temp.anota(letra text, prueba text, esperado text, obtenido text) returns void language sql as
$f$ insert into _sim (letra, prueba, esperado, obtenido) values (letra, prueba, esperado, obtenido) $f$;

do $sim$
declare
  cli text := 'cliente-simulado@example.invalid'; a text; b text; c text; nb text; nc text;
  t uuid; t1 uuid; k uuid; man uuid; gen uuid; m uuid; it uuid; tema1 text; tema2 text; foto text; n1 int; n2 int; r text;
  re text; ar text; huella text; antes text; paso text;
  no42 constant text := 'ERROR 42501';
begin
  -- Tres personas del equipo cuyo nombre de pila no se repite.
  select array_agg(x.email) into strict r from (
    select email from public.admins z where (select count(*) from public.equipo_resolver_asignados(array[split_part(btrim(z.nombre), ' ', 1)])) = 1
      and email = lower(email) order by email limit 3) x;
  a := (r::text[])[1]; b := (r::text[])[2]; c := (r::text[])[3];
  if c is null then raise exception 'Hacen falta tres personas del equipo con nombres distintos.'; end if;
  nb := public.equipo_nombre_de(b); nc := public.equipo_nombre_de(c);
  select id into gen from public.equipo_canales where es_base;

  -- (a) Crear una tarea: canal solo con el creador y los internos asignados. El cliente se ignora.
  t := pg_temp.como(a, format('insert into public.tareas (titulo, asignados, cliente_id) values (''SIMULACIÓN: Año nuevo (canal)'', array[%L, ''Cliente Simulado'', %L], (select id from public.clientes limit 1)) returning id::text', nb, cli))::uuid;
  select id into k from public.equipo_canales where tarea_id = t;
  perform pg_temp.anota('a', 'Crear la tarea genera un canal privado y automático', 'privado/true/SIMULACIÓN: Año nuevo (canal)',
    (select visibilidad || '/' || es_automatico || '/' || titulo from public.equipo_canales where id = k));
  perform pg_temp.anota('a', 'Miembros: solo creador y asignado internos', (select array_agg(x order by x)::text from unnest(array[a, b]) x),
    (select array_agg(email order by email)::text from public.equipo_canal_miembros where canal_id = k));
  t1 := pg_temp.como(a, 'insert into public.tareas (titulo, asignados) values (''SIMULACIÓN: una persona'', ''{}'') returning id::text')::uuid;
  perform pg_temp.anota('a', 'Tarea con una sola persona no crea canal', '0', (select count(*)::text from public.equipo_canales where tarea_id = t1));

  -- Contenido para probar los accesos.
  m := gen_random_uuid(); foto := k || '/' || m || '-prueba.png';
  perform pg_temp.anota('a', 'Un miembro sube una foto', foto, pg_temp.como(b, format('insert into storage.objects (bucket_id, name) values (''equipo-chat'', %L) returning name', foto)));
  perform pg_temp.anota('a', 'Un miembro escribe con foto y @todos: avisa solo a los miembros', '{' || a || '}',
    pg_temp.como(b, format('select menciones::text from public.equipo_enviar(%L, ''Decisión de prueba <@todos> <@%s>'', %L, null, %L, ''prueba.png'', ''image/png'', 10)', k, c, m, foto)));
  it := pg_temp.como(b, format('select public.equipo_doc_agregar(%L, ''por_hacer'', ''Pendiente de prueba'', %L)::text', k, m))::uuid;
  tema1 := public.equipo_topico(k);

  -- (c) y (j) Alguien del equipo sin asignar no ve ni toca nada.
  perform pg_temp.anota('c', 'No asignado: el canal no sale en su lista', '0', pg_temp.como(c, format('select count(*)::text from public.equipo_canales_lista() where id = %L', k)));
  perform pg_temp.anota('c', 'No asignado: leer mensajes', no42, pg_temp.como(c, format('select count(*)::text from public.equipo_mensajes_de(%L)', k)));
  perform pg_temp.anota('c', 'No asignado: enviar', no42, pg_temp.como(c, format('select id::text from public.equipo_enviar(%L, ''hola'')', k)));
  perform pg_temp.anota('c', 'No asignado: ver la foto en Storage', '0', pg_temp.como(c, format('select count(*)::text from storage.objects where name = %L', foto)));
  perform pg_temp.anota('c', 'No asignado: subir una foto', no42, pg_temp.como(c, format('insert into storage.objects (bucket_id, name) values (''equipo-chat'', %L) returning name', k || '/x.png')));
  perform pg_temp.anota('c', 'No asignado: tiempo real', '0', pg_temp.como(c, format('select count(*)::text from realtime.messages where topic = %L', tema1), tema1));
  perform pg_temp.anota('c', 'Miembro: tiempo real sí', 'true', pg_temp.como(a, format('select (count(*) > 0)::text from realtime.messages where topic = %L', tema1), tema1));
  perform pg_temp.anota('j', 'No asignado: leer el documento', no42, pg_temp.como(c, format('select public.equipo_doc(%L)::text', k)));
  perform pg_temp.anota('j', 'No asignado: agregar un ítem', no42, pg_temp.como(c, format('select public.equipo_doc_agregar(%L, ''corregir'', ''x'')::text', k)));
  perform pg_temp.anota('j', 'No asignado: marcar un ítem', no42, pg_temp.como(c, format('select public.equipo_doc_marcar(%L, true)::text', it)));
  perform pg_temp.anota('j', 'No asignado: tabla de ítems directo', no42, pg_temp.como(c, 'select count(*)::text from public.equipo_documento_items'));
  perform pg_temp.anota('j', 'No asignado: escribir directo en la tabla', no42, pg_temp.como(c, format('insert into public.equipo_documento_items (canal_id, lista, texto, autor_email) values (%L, ''corregir'', ''x'', ''x'') returning id::text', k)));
  perform pg_temp.anota('j', 'No asignado: meterse en la tabla de miembros', no42, pg_temp.como(c, format('insert into public.equipo_canal_miembros (canal_id, email) values (%L, %L) returning email', k, c)));
  perform pg_temp.anota('i', 'No asignado: galería', no42, pg_temp.como(c, format('select count(*)::text from public.equipo_fotos_de(%L)', k)));

  -- (i) Un miembro usa el documento completo.
  perform pg_temp.anota('i', 'Miembro: galería', foto, pg_temp.como(a, format('select ruta from public.equipo_fotos_de(%L)', k)));
  perform pg_temp.anota('i', 'Miembro: editar', '', pg_temp.como(a, format('select public.equipo_doc_editar(%L, ''Texto nuevo'', 1)::text', it)));
  perform pg_temp.anota('i', 'Editar sobre una versión vieja se rechaza', 'ERROR 22023', pg_temp.como(b, format('select public.equipo_doc_editar(%L, ''Pisar'', 1)::text', it)));
  perform pg_temp.como(a, format('select public.equipo_doc_marcar(%L, true)::text', it));
  perform pg_temp.como(a, format('select public.equipo_doc_mover(%L, ''enfoques'')::text', it));
  perform pg_temp.anota('i', 'Miembro: marcar y mover de lista', 'enfoques/true/Texto nuevo',
    pg_temp.como(b, format('select (d->>''lista'') || ''/'' || (d->>''hecho'') || ''/'' || (d->>''texto'') from jsonb_array_elements(public.equipo_doc(%L)->''items'') d', k)));

  -- (g) Cerebro: solo un miembro, con confirmación, sin duplicados y sin nombrar el canal.
  r := 'select public.equipo_al_cerebro(%L, %L, ''02-errores'', ''SIMULACIÓN rollback'', ''Descripción de prueba suficiente'', ''feedback'', ''{}'', %L, %L)->>''estado''';
  perform pg_temp.anota('g', 'No miembro registra en el cerebro', no42, pg_temp.como(c, format(r, k, m, 'Contenido de prueba suficientemente largo', true)));
  perform pg_temp.anota('g', 'Miembro sin confirmar', 'ERROR 22023', pg_temp.como(a, format(r, k, m, 'Contenido de prueba suficientemente largo', false)));
  perform pg_temp.anota('g', 'Con una contraseña en el texto', 'ERROR 22023', pg_temp.como(a, format(r, k, m, 'La contraseña: Prueba1234 del panel de prueba', true)));
  perform pg_temp.anota('g', 'Miembro confirma', 'creada', pg_temp.como(a, format(r, k, m, 'Contenido de prueba suficientemente largo', true)));
  perform pg_temp.anota('g', 'Registrar el mismo mensaje otra vez', 'existente', pg_temp.como(b, format(r, k, m, 'Contenido de prueba suficientemente largo', true)));
  perform pg_temp.anota('g', 'Queda una sola nota', '1', (select count(*)::text from public.cerebro_origenes where mensaje_id = m));
  perform pg_temp.anota('g', 'A quien no es miembro la nota no le dice de qué canal viene', 'true/vacío',
    pg_temp.como(c, 'select (o->>''privado'') || ''/'' || coalesce(o->>''canal'', ''vacío'') from public.equipo_origen_nota(''02-errores/SIMULACIÓN rollback.md'') o'));
  perform pg_temp.anota('g', 'La fuente no nombra el canal privado', 'true', (select (fuente not like '%SIMUL%')::text from public.cerebro_notas where ruta = '02-errores/SIMULACIÓN rollback.md'));

  -- Mensajes propios: editar y eliminar. El ítem y la nota sobreviven.
  perform pg_temp.anota('i', 'Editar un mensaje ajeno', no42, pg_temp.como(a, format('select public.equipo_editar_mensaje(%L, ''x'')::text', m)));
  perform pg_temp.como(b, format('select public.equipo_eliminar_mensaje(%L)::text', m));
  perform pg_temp.anota('i', 'Mensaje eliminado: el ítem sigue y lo dice', 'eliminado', pg_temp.como(a, format('select public.equipo_doc(%L)->''items''->0->>''origen''', k)));
  perform pg_temp.anota('g', 'Mensaje eliminado: la nota sigue y lo dice', 'eliminado', pg_temp.como(a, 'select public.equipo_origen_nota(''02-errores/SIMULACIÓN rollback.md'')->>''estado'''));
  perform pg_temp.anota('i', 'Su foto solo la puede borrar quien la eliminó', 'true/false',
    pg_temp.como(b, format('select public.equipo_foto_permiso(%L, ''borrar'')::text', foto)) || '/' || pg_temp.como(a, format('select public.equipo_foto_permiso(%L, ''borrar'')::text', foto)));

  -- (b) Cambiar participantes.
  perform pg_temp.como(a, format('update public.tareas set asignados = array[%L] where id = %L returning id::text', nc, t));
  tema2 := public.equipo_topico(k);
  perform pg_temp.anota('b', 'El nuevo participante entra a canal y documento', 'true', pg_temp.como(c, format('select (public.equipo_doc(%L) is not null)::text', k)));
  perform pg_temp.anota('b', 'El que salió pierde el canal', no42, pg_temp.como(b, format('select count(*)::text from public.equipo_mensajes_de(%L)', k)));
  perform pg_temp.anota('b', 'El que salió pierde el documento', no42, pg_temp.como(b, format('select public.equipo_doc(%L)::text', k)));
  perform pg_temp.anota('b', 'Al salir alguien cambia el tópico de tiempo real', 'true', (tema1 <> tema2)::text);
  select count(*) into n1 from realtime.messages where topic = tema1;
  perform pg_temp.como(a, format('select id::text from public.equipo_enviar(%L, ''después de salir'')', k));
  select count(*) into n2 from realtime.messages where topic = tema1;
  perform pg_temp.anota('b', 'Lo nuevo ya no llega al tópico anterior', n1::text, n2::text);
  perform pg_temp.anota('b', 'El tópico nuevo rechaza al que salió', 'false', pg_temp.como(b, format('select public.puede_canal_equipo(%L)::text', tema2)));
  perform pg_temp.anota('b', 'El canal avisa quién entró', 'true', (select bool_or(texto like '%entró al canal%')::text from public.equipo_mensajes where canal_id = k and autor_email = 'sistema'));

  -- (d) La carga inicial dos veces no duplica.
  for r in select id::text from public.tareas where estado <> 'hecha' loop perform public.equipo_sincronizar_tarea(r::uuid, true); end loop;
  select count(*) into n1 from public.equipo_canales; select n1 * 100000 + count(*) into n1 from public.equipo_canal_miembros;
  for r in select id::text from public.tareas where estado <> 'hecha' loop perform public.equipo_sincronizar_tarea(r::uuid, true); end loop;
  select count(*) into n2 from public.equipo_canales; select n2 * 100000 + count(*) into n2 from public.equipo_canal_miembros;
  perform pg_temp.anota('d', 'Carga inicial dos veces: mismos canales y membresías', n1::text, n2::text);
  for n1 in 1..2 loop
    insert into public.cerebro_notas (ruta, nombre, descripcion, tipo, fecha, cuerpo)
    values ('00-condor/Portal · Canales por tarea y documento vivo.md', 'Portal · Canales por tarea y documento vivo', 'simulación', 'reference', current_date, 'x') on conflict (ruta) do nothing;
  end loop;
  perform pg_temp.anota('d', 'Registro de mejoras dos veces: una nota', '1', (select count(*)::text from public.cerebro_notas where ruta = '00-condor/Portal · Canales por tarea y documento vivo.md'));

  -- (e) Renombrar y borrar.
  man := pg_temp.como(a, format('select public.equipo_crear_canal(''simulacion-manual'', null, ''privado'', array[%L])::text', b))::uuid;
  perform pg_temp.anota('e', 'Canal manual con alguien que no es del equipo', no42, pg_temp.como(a, format('select public.equipo_crear_canal(''simulacion-cliente'', null, ''privado'', array[%L])::text', cli)));
  perform pg_temp.anota('e', 'Otro miembro no lo renombra', no42, pg_temp.como(b, format('select public.equipo_renombrar_canal(%L, ''otro-nombre'')', man)));
  perform pg_temp.anota('e', 'Otro miembro no lo borra', no42, pg_temp.como(b, format('select public.equipo_borrar_canal(%L)::text', man)));
  perform pg_temp.anota('e', 'El creador lo renombra', 'simulacion-renombrado', pg_temp.como(a, format('select public.equipo_renombrar_canal(%L, '' Simulacion-Renombrado '')', man)));
  perform pg_temp.anota('e', 'Nombre vacío', 'ERROR 22023', pg_temp.como(a, format('select public.equipo_renombrar_canal(%L, ''   '')', man)));
  perform pg_temp.anota('e', '#general no se renombra', no42, pg_temp.como(a, format('select public.equipo_renombrar_canal(%L, ''x'')', gen)));
  perform pg_temp.anota('e', '#general no se borra', no42, pg_temp.como(a, format('select public.equipo_borrar_canal(%L)::text', gen)));
  perform pg_temp.anota('e', 'Un canal de tarea no se renombra desde el chat', no42, pg_temp.como(a, format('select public.equipo_renombrar_canal(%L, ''x'')', k)));
  begin update public.equipo_canales set visibilidad = 'equipo' where id = man; r := 'permitido'; exception when others then r := 'ERROR ' || sqlstate; end;
  perform pg_temp.anota('e', 'Ni la propia base deja cambiar la visibilidad', no42, r);
  begin delete from public.equipo_canales where es_base; r := 'permitido'; exception when others then r := 'ERROR ' || sqlstate; end;
  perform pg_temp.anota('e', 'Ni la propia base deja borrar #general', no42, r);
  foto := man || '/' || gen_random_uuid() || '-x.png';
  perform pg_temp.como(b, format('insert into storage.objects (bucket_id, name) values (''equipo-chat'', %L) returning name', foto));
  perform pg_temp.anota('e', 'El creador lo borra y su foto queda anotada para eliminarse', '1/' || foto,
    pg_temp.como(a, format('select public.equipo_borrar_canal(%L)::text', man)) || '/' || pg_temp.como(a, format('select p from public.equipo_fotos_pendientes() p where p = %L', foto)));

  -- (f) y (h) Cliente.
  perform pg_temp.anota('f', 'Cliente: lista de canales', no42, pg_temp.como(cli, 'select count(*)::text from public.equipo_canales_lista()'));
  perform pg_temp.anota('f', 'Cliente: canal de la tarea', no42, pg_temp.como(cli, format('select count(*)::text from public.equipo_mensajes_de(%L)', k)));
  perform pg_temp.anota('f', 'Cliente: documento', no42, pg_temp.como(cli, format('select public.equipo_doc(%L)::text', k)));
  foreach r in array array['equipo_canales', 'equipo_mensajes', 'equipo_canal_miembros', 'equipo_documento_items', 'cerebro_origenes', 'equipo_fotos_por_borrar'] loop
    perform pg_temp.anota('f', 'Cliente: tabla ' || r, no42, pg_temp.como(cli, format('select count(*)::text from public.%I', r)));
  end loop;
  perform pg_temp.anota('f', 'Cliente: fotos en Storage', '0', pg_temp.como(cli, 'select count(*)::text from storage.objects where bucket_id = ''equipo-chat'''));
  perform pg_temp.anota('f', 'Cliente: subir una foto', no42, pg_temp.como(cli, format('insert into storage.objects (bucket_id, name) values (''equipo-chat'', %L) returning name', k || '/c.png')));
  perform pg_temp.anota('f', 'Cliente: tiempo real del canal y de los avisos', '0/0',
    pg_temp.como(cli, 'select count(*)::text from realtime.messages', tema2) || '/' || pg_temp.como(cli, 'select count(*)::text from realtime.messages', 'equipo:avisos'));
  perform pg_temp.anota('h', 'Cliente: leer el cerebro', '0', pg_temp.como(cli, 'select count(*)::text from public.cerebro_notas'));
  perform pg_temp.anota('h', 'Cliente: escribir en el cerebro', no42, pg_temp.como(cli, 'insert into public.cerebro_notas (ruta, nombre, descripcion, tipo, fecha, cuerpo) values (''02-errores/x.md'', ''x'', ''x'', ''user'', current_date, ''x'') returning ruta'));
  perform pg_temp.anota('h', 'Cliente: registrar desde el chat', no42, pg_temp.como(cli, format('select public.equipo_al_cerebro(%L, null, ''02-errores'', ''x'', ''x'', ''user'', ''{}'', ''x'', true)::text', k)));
  perform pg_temp.anota('h', 'Cliente: buscar en el cerebro', '0', pg_temp.como(cli, 'select count(*)::text from public.cerebro_buscar(''condor'')'));

  -- (k) y (l) Reacciones. En este punto son miembros a y c; b ya salió.
  m := gen_random_uuid();
  perform pg_temp.como(a, format('select id::text from public.equipo_enviar(%L, ''Para reaccionar'', %L)', k, m));
  re := 'select public.equipo_reaccionar(%L, %L, %L)::text';
  select count(*) into n1 from realtime.messages where topic = 'equipo:avisos';
  perform pg_temp.anota('k', 'Un miembro reacciona', '1/' || c, pg_temp.como(c, format('select jsonb_array_length(r) || ''/'' || (r->0->''personas''->>0) from public.equipo_reaccionar(%L, ''🔥'', true) r', m)));
  perform pg_temp.como(c, format(re, m, '🔥', true));
  perform pg_temp.anota('k', 'Repetir la misma reacción no la duplica', '1', (select count(*)::text from public.equipo_mensaje_reacciones where mensaje_id = m));
  perform pg_temp.anota('k', 'Otro miembro suma la suya al mismo emoji', '2', pg_temp.como(a, format('select jsonb_array_length(r->0->''personas'')::text from public.equipo_reaccionar(%L, ''🔥'', true) r', m)));
  perform pg_temp.como(a, format(re, m, '🔥', false));
  perform pg_temp.anota('k', 'Quitar la mía no quita la de otra persona', c, (select string_agg(email, ',') from public.equipo_mensaje_reacciones where mensaje_id = m));
  perform pg_temp.anota('k', 'Tocar la tabla para quitar la ajena', no42, pg_temp.como(a, format('delete from public.equipo_mensaje_reacciones where mensaje_id = %L returning email', m)));
  perform pg_temp.anota('k', 'Las reacciones llegan con los mensajes', '🔥', pg_temp.como(a, format('select reacciones->0->>''emoji'' from public.equipo_mensajes_de(%L) where id = %L', k, m)));
  perform pg_temp.anota('k', 'Llegan en tiempo real por el tópico del canal', 'true', (select (count(*) > 0)::text from realtime.messages where topic = tema2 and event = 'reaccion'));
  select count(*) into n2 from realtime.messages where topic = 'equipo:avisos';
  perform pg_temp.anota('k', 'Reaccionar no avisa ni cuenta como no leído', n1::text, n2::text);
  foreach r in array array['hola', '', '1', '🔥🔥', '<b>', '🔥 '] loop
    perform pg_temp.anota('k', 'No es un emoji: «' || r || '»', 'ERROR 22023', pg_temp.como(a, format(re, m, r, true)));
  end loop;
  foreach r in array array['👍🏽', '❤️', '✅', '1️⃣', '🇨🇱', '👨‍👩‍👧‍👦', '🏳️‍🌈', '🤷‍♀️'] loop
    perform pg_temp.anota('k', 'Es un emoji: ' || r, 'true', public.equipo_emoji_valido(r)::text);
  end loop;
  perform pg_temp.anota('k', 'Quitar la propia', '[]', pg_temp.como(c, format(re, m, '🔥', false)));

  perform pg_temp.como(c, format(re, m, '👀', true));
  perform pg_temp.anota('l', 'No miembro: reaccionar', no42, pg_temp.como(b, format(re, m, '🔥', true)));
  perform pg_temp.anota('l', 'No miembro: quitar', no42, pg_temp.como(b, format(re, m, '👀', false)));
  perform pg_temp.anota('l', 'No miembro: leer la tabla', no42, pg_temp.como(b, 'select count(*)::text from public.equipo_mensaje_reacciones'));
  perform pg_temp.anota('l', 'Un mensaje que no existe responde igual que uno ajeno', no42, pg_temp.como(b, format(re, gen_random_uuid(), '🔥', true)));
  perform pg_temp.anota('l', 'Cliente: reaccionar', no42, pg_temp.como(cli, format(re, m, '🔥', true)));
  perform pg_temp.anota('l', 'Cliente: leer la tabla', no42, pg_temp.como(cli, 'select count(*)::text from public.equipo_mensaje_reacciones'));
  perform pg_temp.anota('l', 'Cliente: escribir en la tabla', no42, pg_temp.como(cli, format('insert into public.equipo_mensaje_reacciones (mensaje_id, email, emoji) values (%L, %L, ''🔥'') returning email', m, cli)));

  perform pg_temp.como(a, format('select public.equipo_eliminar_mensaje(%L)::text', m));
  perform pg_temp.anota('k', 'Mensaje eliminado: no admite reacciones', 'ERROR 22023', pg_temp.como(c, format(re, m, '🔥', true)));
  perform pg_temp.anota('k', 'Mensaje eliminado: se va con sus reacciones', '0', (select count(*)::text from public.equipo_mensaje_reacciones where mensaje_id = m));

  -- Cierre de la tarea.
  perform pg_temp.como(a, format('update public.tareas set titulo = ''SIMULACIÓN: otro título'', estado = ''hecha'' where id = %L returning id::text', t));
  perform pg_temp.anota('b', 'Cambiar el título cambia el canal', 'SIMULACIÓN: otro título', (select titulo from public.equipo_canales where id = k));
  perform pg_temp.anota('b', 'Tarea hecha: no se puede escribir', 'ERROR 22023', pg_temp.como(a, format('select id::text from public.equipo_enviar(%L, ''x'')', k)));
  perform pg_temp.anota('b', 'Tarea hecha: se puede leer', 'true', pg_temp.como(a, format('select (count(*) > 0)::text from public.equipo_mensajes_de(%L)', k)));
  perform pg_temp.como(a, format('update public.tareas set estado = ''en_curso'' where id = %L returning id::text', t));
  perform pg_temp.anota('b', 'Tarea reabierta: el canal vuelve', 'true', (select (archivado_en is null)::text from public.equipo_canales where id = k));
  perform pg_temp.como(a, format('delete from public.tareas where id = %L returning id::text', t));
  perform pg_temp.anota('b', 'Tarea eliminada: el canal queda archivado con su historial', 'eliminada/true',
    (select archivo_motivo || '/' || (tarea_id is null) from public.equipo_canales where id = k));

  -- (m) Una tarea que termina, se reabre y se elimina: el canal se archiva y no se pierde nada.
  t := pg_temp.como(a, format('insert into public.tareas (titulo, asignados) values (''SIMULACIÓN: archivar'', array[%L]) returning id::text', nb))::uuid;
  select id into k from public.equipo_canales where tarea_id = t;
  m := gen_random_uuid(); foto := k || '/' || m || '-arch.png';
  perform pg_temp.como(a, format('insert into storage.objects (bucket_id, name) values (''equipo-chat'', %L) returning name', foto));
  perform pg_temp.como(a, format('select id::text from public.equipo_enviar(%L, ''Con historia'', %L, null, %L, ''arch.png'', ''image/png'', 10)', k, m, foto));
  it := pg_temp.como(a, format('select public.equipo_doc_agregar(%L, ''por_hacer'', ''Ítem con historia'', %L)::text', k, m))::uuid;
  perform pg_temp.como(b, format(re, m, '👍', true));
  huella := format('select (select count(*) from public.equipo_mensajes where canal_id = %1$L) || ''/'' || (select count(*) from public.equipo_documento_items where canal_id = %1$L) || ''/''
    || (select count(*) from public.equipo_mensaje_reacciones where mensaje_id = %2$L) || ''/'' || (select count(*) from storage.objects where name = %3$L) || ''/'' || (select count(*) from public.equipo_canal_miembros where canal_id = %1$L)', k, m, foto);
  execute huella into antes;
  foreach paso in array array['hecha', 'eliminada'] loop
    if paso = 'hecha' then perform pg_temp.como(b, format('update public.tareas set estado = ''hecha'' where id = %L returning id::text', t));
    else perform pg_temp.como(a, format('delete from public.tareas where id = %L returning id::text', t)); end if;
    execute huella into r;
    perform pg_temp.anota('m', 'Tarea ' || paso || ': archivado y con todo su contenido', paso || ' ' || antes, (select coalesce(archivo_motivo, 'abierto') from public.equipo_canales where id = k) || ' ' || r);
    perform pg_temp.anota('m', 'Tarea ' || paso || ': enviar', 'ERROR 22023', pg_temp.como(a, format('select id::text from public.equipo_enviar(%L, ''x'')', k)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': editar un mensaje', 'ERROR 22023', pg_temp.como(a, format('select public.equipo_editar_mensaje(%L, ''x'')::text', m)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': eliminar un mensaje', 'ERROR 22023', pg_temp.como(a, format('select public.equipo_eliminar_mensaje(%L)::text', m)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': reaccionar', 'ERROR 22023', pg_temp.como(a, format(re, m, '🔥', true)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': quitar una reacción', 'ERROR 22023', pg_temp.como(b, format(re, m, '👍', false)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': agregar un ítem', 'ERROR 22023', pg_temp.como(a, format('select public.equipo_doc_agregar(%L, ''corregir'', ''x'')::text', k)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': editar un ítem', 'ERROR 22023', pg_temp.como(a, format('select public.equipo_doc_editar(%L, ''x'', 1)::text', it)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': marcar un ítem', 'ERROR 22023', pg_temp.como(a, format('select public.equipo_doc_marcar(%L, true)::text', it)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': borrar un ítem', 'ERROR 22023', pg_temp.como(a, format('select public.equipo_doc_borrar(%L)::text', it)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': subir una foto', no42, pg_temp.como(a, format('insert into storage.objects (bucket_id, name) values (''equipo-chat'', %L) returning name', k || '/tarde.png')));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': leer mensajes, reacciones y galería', '👍/' || foto,
      pg_temp.como(b, format('select reacciones->0->>''emoji'' from public.equipo_mensajes_de(%L) where id = %L', k, m)) || '/' || pg_temp.como(b, format('select ruta from public.equipo_fotos_de(%L)', k)));
    perform pg_temp.anota('m', 'Tarea ' || paso || ': quien no era miembro sigue sin ver', no42, pg_temp.como(c, format('select count(*)::text from public.equipo_mensajes_de(%L)', k)));
    if paso = 'hecha' then
      perform pg_temp.anota('m', 'Un canal de tarea no se desarchiva a mano', no42, pg_temp.como(a, format('select public.equipo_archivar_canal(%L, false)::text', k)));
      perform pg_temp.como(b, format('update public.tareas set estado = ''en_curso'' where id = %L returning id::text', t));
      perform pg_temp.anota('m', 'Tarea reabierta: se puede volver a reaccionar', '2', pg_temp.como(a, format('select jsonb_array_length(public.equipo_reaccionar(%L, ''🔥'', true))::text', m)));
      perform pg_temp.como(a, format(re, m, '🔥', false));
      perform pg_temp.anota('m', 'Tarea reabierta: se puede volver a escribir en el documento', '', pg_temp.como(a, format('select public.equipo_doc_marcar(%L, true)::text', it)));
    end if;
  end loop;
  perform pg_temp.anota('m', 'Archivado: se puede guardar en el cerebro', 'creada', pg_temp.como(b, format(
    'select public.equipo_al_cerebro(%L, %L, ''02-errores'', ''SIMULACIÓN archivado'', ''Descripción de prueba suficiente'', ''feedback'', ''{}'', ''Contenido de prueba suficientemente largo'', true)->>''estado''', k, m)));

  -- Archivar a mano: solo quien creó el canal.
  man := pg_temp.como(a, format('select public.equipo_crear_canal(''simulacion-archivo'', null, ''privado'', array[%L])::text', b))::uuid;
  ar := 'select public.equipo_archivar_canal(%L, %L)::text';
  m := gen_random_uuid();
  perform pg_temp.como(b, format('select id::text from public.equipo_enviar(%L, ''Mensaje del grupo'', %L)', man, m));
  perform pg_temp.anota('m', 'Otro miembro no archiva el grupo', no42, pg_temp.como(b, format(ar, man, true)));
  perform pg_temp.anota('m', 'Un cliente no archiva el grupo', no42, pg_temp.como(cli, format(ar, man, true)));
  perform pg_temp.anota('m', '#general no se archiva', no42, pg_temp.como(a, format(ar, gen, true)));
  begin update public.equipo_canales set archivado_en = now(), archivo_motivo = 'manual' where id = gen; r := 'permitido'; exception when others then r := 'ERROR ' || sqlstate; end;
  perform pg_temp.anota('m', 'Ni la propia base deja archivar #general', no42, r);
  perform pg_temp.como(a, format(ar, man, true));
  perform pg_temp.anota('m', 'El creador archiva: queda en la lista de cada miembro', 'manual', pg_temp.como(b, format('select archivo_motivo from public.equipo_canales_lista() where id = %L', man)));
  perform pg_temp.anota('m', 'Grupo archivado: enviar, reaccionar y renombrar', 'ERROR 22023/ERROR 22023/ERROR 22023',
    pg_temp.como(b, format('select id::text from public.equipo_enviar(%L, ''x'')', man)) || '/' || pg_temp.como(b, format(re, m, '🔥', true)) || '/' || pg_temp.como(a, format('select public.equipo_renombrar_canal(%L, ''otro'')', man)));
  perform pg_temp.anota('m', 'Otro miembro no lo desarchiva', no42, pg_temp.como(b, format(ar, man, false)));
  perform pg_temp.como(a, format(ar, man, false));
  perform pg_temp.anota('m', 'Desarchivado: vuelve a funcionar', '1', pg_temp.como(b, format('select jsonb_array_length(public.equipo_reaccionar(%L, ''🔥'', true))::text', m)));

  -- (n) Eliminar para siempre: solo quien lo creó, también si está archivado. El cerebro se conserva.
  foto := man || '/' || m || '-n.png';
  perform pg_temp.como(b, format('insert into storage.objects (bucket_id, name) values (''equipo-chat'', %L) returning name', foto));
  perform pg_temp.como(b, format('select public.equipo_doc_agregar(%L, ''enfoques'', ''Ítem del grupo'', %L)::text', man, m));
  perform pg_temp.como(b, format('select public.equipo_al_cerebro(%L, %L, ''02-errores'', ''SIMULACIÓN grupo'', ''Descripción de prueba suficiente'', ''feedback'', ''{}'', ''Contenido de prueba suficientemente largo'', true)->>''estado''', man, m));
  perform pg_temp.como(a, format(ar, man, true));
  perform pg_temp.anota('n', 'Otro miembro no lo elimina', no42, pg_temp.como(b, format('select public.equipo_borrar_canal(%L)::text', man)));
  perform pg_temp.anota('n', 'Alguien de fuera no lo elimina', no42, pg_temp.como(c, format('select public.equipo_borrar_canal(%L)::text', man)));
  perform pg_temp.anota('n', 'Un cliente no lo elimina', no42, pg_temp.como(cli, format('select public.equipo_borrar_canal(%L)::text', man)));
  perform pg_temp.anota('n', '#general no se elimina', no42, pg_temp.como(a, format('select public.equipo_borrar_canal(%L)::text', gen)));
  perform pg_temp.anota('n', 'Un canal de tarea archivado no se elimina', no42, pg_temp.como(a, format('select public.equipo_borrar_canal(%L)::text', k)));
  perform pg_temp.anota('n', 'Quien lo creó lo elimina, con su foto en la cola', '1', pg_temp.como(a, format('select public.equipo_borrar_canal(%L)::text', man)));
  perform pg_temp.anota('n', 'No queda nada suelto', '0/0/0/0/0', (select (select count(*) from public.equipo_mensajes where canal_id = man) || '/' || (select count(*) from public.equipo_mensaje_reacciones where mensaje_id = m)
    || '/' || (select count(*) from public.equipo_documento_items where canal_id = man) || '/' || (select count(*) from public.equipo_canal_miembros where canal_id = man) || '/' || (select count(*) from public.equipo_lecturas where canal_id = man)));
  perform pg_temp.anota('n', 'Su foto la puede borrar quien lo eliminó', 'true', pg_temp.como(a, format('select public.equipo_foto_permiso(%L, ''borrar'')::text', foto)));
  perform pg_temp.anota('n', 'Lo guardado en el cerebro se conserva', '1/eliminado', (select count(*)::text from public.cerebro_notas where ruta = '02-errores/SIMULACIÓN grupo.md') || '/'
    || pg_temp.como(b, 'select public.equipo_origen_nota(''02-errores/SIMULACIÓN grupo.md'')->>''estado'''));
end $sim$;

select n, coalesce(esperado = obtenido, false) as ok, letra, prueba, esperado, obtenido from _sim order by ok, n;
rollback;
