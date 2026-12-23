import { test, before, describe } from "node:test";
import assert from "node:assert/strict";
import { PASOS, aplicar, baseComoProduccion, datosAntes, datosDespues, llenarVacias, como, E, P } from "./base.mjs";

let db;
const n = (persona, sql, o) => como(db, persona, async (q) => (await q(sql)).length, o);
const filas = (persona, sql, o) => como(db, persona, (q) => q(sql), o);
const falla = (persona, sql, patron = /./, o) => assert.rejects(() => como(db, persona, (q) => q(sql), o), (e) => patron.test(e.message) || assert.fail(`Falló por otra cosa: ${e.message}`));
const SIN_ACCESO = /No tienes acceso|sin acceso|solo el equipo|forbidden|permission denied|row-level security|código de 2 pasos|Solo el equipo|no autorizado/i;
const conv = async (empresa) => (await db.query("select id from chat_conversaciones where cliente_id = $1", [empresa])).rows[0].id;

const LECTURAS_PAGO = (c) => [`select * from cliente_cobros('${c}')`, `select * from cliente_pagos('${c}')`];
const LECTURAS = (c) => [`select cliente_resumen('${c}')`, `select * from cliente_avance('${c}')`, `select * from cliente_archivos('${c}')`,
  `select * from cliente_reuniones('${c}')`, `select * from cliente_cotizaciones('${c}')`, `select chat_conversacion_activa('${c}')`];

before(async () => {
  db = await baseComoProduccion();
  await datosAntes(db);
});

describe("0 · punto de partida (si esto no parte abierto, lo demás no prueba nada)", () => {
  test("una tabla interna parte legible", async () => assert.equal(await n(P.nadie, "select 1 from ingresos_clientes", { aal: "aal1" }), 1));
  test("una función interna parte ejecutable", async () => assert.equal(await n(null, "select correo_autorizado('ana@prueba.test')"), 1));
  test("la ficha parte con todas sus columnas", async () => assert.equal((await filas(P.ana, "select irresponsable from clientes"))[0].irresponsable, true));
});

describe("1 · migraciones", () => {
  test("los pasos a–e se aplican en orden, y dos veces sin error", async () => {
    const hastaE = PASOS.filter((f) => f < "20261225f");
    assert.equal(hastaE.length, 5);
    for (const f of hastaE) await aplicar(db, f);
    for (const f of hastaE) await aplicar(db, f);
    await datosDespues(db);
  });
  test("quien entraba con el correo de la ficha conserva el acceso y los pagos", async () => {
    const r = await filas(P.ana, "select * from mis_empresas()");
    assert.deepEqual(r.map((x) => [x.id, x.estado, x.puede_ver_pagos]), [[E.A, "activa", true]]);
  });
  test("los mensajes antiguos quedaron en la conversación de su empresa", async () => {
    assert.equal((await db.query("select 1 from chat_mensajes m join chat_conversaciones v on v.id = m.conversacion_id where v.cliente_id <> m.cliente_id or m.conversacion_id is null")).rows.length, 0);
  });
  test("portal publicado (antes del paso f): el encargado sigue viendo su ficha y sus cobros, y puede chatear", async () => {
    assert.equal(await n(P.ana, "select * from clientes"), 1);
    assert.equal(await n(P.ana, "select * from cobros"), 1);
    assert.equal(await n(P.ana, "update clientes set telefono = '+56 9 1111 1111', plan = 'gratis' where true returning id"), 1);
    assert.equal((await filas(P.ana, "with x as (update clientes set telefono = '1', plan = 'gratis', creado_por = 'yo', acceso_pausado = true returning *) select telefono, plan, creado_por, acceso_pausado from x"))[0].plan, "Sites");
    assert.equal(await n(P.ana, `insert into chat_mensajes (cliente_id, de_equipo, autor, texto) values ('${E.A}', false, '${P.ana.email}', 'hola') returning id`), 1);
    assert.equal(await n(P.ana, `select chat_marcar_leido('${E.A}')`), 1);
  });
  test("portal publicado (antes del paso f): quien no ve pagos no los obtiene por la tabla", async () => {
    for (const t of ["clientes", "cobros", "pagos"]) assert.equal(await n(P.beto, `select 1 from ${t}`), 0, t);
  });
  test("el paso f se aplica al final, y dos veces sin error", async () => {
    const f = PASOS.find((x) => x.includes("225f"));
    await aplicar(db, f); await aplicar(db, f);
  });
  test("los pasos g y h (confirmar con 2FA) se aplican después, y dos veces sin error", async () => {
    const gh = PASOS.filter((f) => f > "20261225g"); assert.equal(gh.length, 2);
    for (const f of [...gh, ...gh]) await aplicar(db, f);
  });
});

describe("2 · usuario que NO es encargado de pagos", () => {
  test("no obtiene pagos ni cobros por función", async () => { for (const s of LECTURAS_PAGO(E.A)) await falla(P.beto, s, SIN_ACCESO); });
  test("no obtiene pagos ni cobros por tabla (ni con select * ni columna por columna)", async () => {
    for (const s of ["select * from pagos", "select monto from pagos", "select * from cobros", "select link from cobros", "select mensual_monto, proximo_cobro from clientes"]) assert.equal(await n(P.beto, s), 0, s);
  });
  test("el resumen no trae el próximo cobro y dice que no puede ver pagos", async () => {
    const r = (await filas(P.beto, `select cliente_resumen('${E.A}') r`))[0].r;
    assert.equal(r.proximo_cobro, null); assert.equal(r.puede_ver_pagos, false);
  });
  test("ve la cotización pero no su enlace; no puede cancelar el servicio", async () => {
    const r = await filas(P.beto, `select * from cliente_cotizaciones('${E.A}')`);
    assert.equal(r.length, 1); assert.equal(r[0].token, null);
    await falla(P.beto, `select solicitar_cancelacion('x', '${E.A}')`, SIN_ACCESO);
  });
  test("no puede darse el permiso a sí mismo ni invitar a otra persona", async () => {
    assert.equal(await n(P.beto, "update cliente_usuarios set puede_ver_pagos = true returning id"), 0);
    await falla(P.beto, `insert into cliente_usuarios (user_id, cliente_id, puede_ver_pagos) values ('${P.nadie.id}', '${E.A}', true)`, SIN_ACCESO);
    assert.equal(await n(P.beto, "select 1 from cliente_usuarios"), 0);
  });
  test("sí usa el resto del portal", async () => { for (const s of LECTURAS(E.A)) await filas(P.beto, s); });
});

describe("3 · encargado de pagos: solo su empresa y solo columnas permitidas", () => {
  test("ve sus cobros y pagos", async () => { for (const s of LECTURAS_PAGO(E.A)) assert.equal(await n(P.ana, s), 1); });
  test("no ve los de otra empresa", async () => { for (const s of [...LECTURAS_PAGO(E.B), ...LECTURAS(E.B)]) await falla(P.ana, s, SIN_ACCESO); });
  test("ninguna respuesta trae campos internos", async () => {
    const prohibido = /irresponsable|dias_sin_pagar|creado_por|fee|net_received|alerta|recordatorio|preapproval|cuenta_id|notas|descripcion|huella|"ip"|setup_monto|mensual_monto|borrador/;
    for (const s of [...LECTURAS(E.A), ...LECTURAS_PAGO(E.A)]) {
      const r = JSON.stringify(await filas(P.ana, s));
      assert.doesNotMatch(r, prohibido, s);
      assert.doesNotMatch(r, /54321|98765/, "la comisión o el neto de Mercado Pago, aunque venga con otro nombre");
    }
  });
  test("las tablas ya no le responden directo", async () => { for (const t of ["clientes", "cobros", "pagos", "cancelaciones", "terminos_aceptaciones", "reuniones", "cotizaciones", "cliente_hitos", "cliente_entregables"]) assert.equal(await n(P.ana, `select 1 from ${t}`), 0, t); });
  test("no puede escribir cobros, pagos ni su ficha; solo el teléfono, por función", async () => {
    assert.equal(await n(P.ana, "update cobros set monto = 1 returning id"), 0);
    assert.equal(await n(P.ana, "update clientes set acceso_pausado = false returning id"), 0);
    await falla(P.ana, `insert into pagos (cliente_id, tipo, monto, estado) values ('${E.A}', 'unico', 1, 'pagado')`, SIN_ACCESO);
    assert.equal((await filas(P.ana, `select cliente_guardar_telefono('${E.A}', '+56 9 2222 3333') t`))[0].t, "+56 9 2222 3333");
    await falla(P.ana, `select cliente_guardar_telefono('${E.B}', '+56 9 2222 3333')`, SIN_ACCESO);
  });
  test("solo ve cotizaciones publicadas y reuniones compartidas a propósito", async () => {
    assert.deepEqual((await filas(P.ana, `select servicios from cliente_cotizaciones('${E.A}')`)).map((r) => r.servicios), [["Sitio"]]);
    assert.deepEqual((await filas(P.ana, `select titulo from cliente_reuniones('${E.A}')`)).map((r) => r.titulo), ["Reunión A"]);
  });
});

describe("4 · persona en dos empresas", () => {
  test("ve las dos, con el permiso de cada una", async () => {
    const r = await filas(P.carla, "select negocio, puede_ver_pagos from mis_empresas()");
    assert.deepEqual(r, [{ negocio: "Empresa A", puede_ver_pagos: false }, { negocio: "Empresa B", puede_ver_pagos: true }]);
  });
  test("pagos: sí en B, no en A", async () => {
    for (const s of LECTURAS_PAGO(E.B)) assert.equal(await n(P.carla, s), 1);
    for (const s of LECTURAS_PAGO(E.A)) await falla(P.carla, s, SIN_ACCESO);
  });
  test("términos y cancelación exigen decir la empresa", async () => {
    await falla(P.carla, "select solicitar_cancelacion('x')", /Elige la empresa/);
    await falla(P.carla, `select solicitar_cancelacion('x', '${E.A}')`, SIN_ACCESO);
    assert.equal(await n(P.carla, `select solicitar_cancelacion('x', '${E.B}')`), 1);
    await falla(P.carla, `select aceptar_terminos('1', 'crm', 'cl', '${"a".repeat(64)}')`, /Elige la empresa/);
    await falla(P.beto, `select aceptar_terminos('1', 'sites', 'cl', '${"a".repeat(64)}', '${E.A}')`, SIN_ACCESO);
    assert.equal(await n(P.carla, `select aceptar_terminos('1', 'crm', 'cl', '${"a".repeat(64)}', '${E.B}')`), 1);
  });
  test("membresía desactivada: sin acceso", async () => {
    assert.equal(await n(P.fede, "select * from mis_empresas()"), 0);
    for (const s of [...LECTURAS(E.A), ...LECTURAS_PAGO(E.A)]) await falla(P.fede, s, SIN_ACCESO);
  });
});

describe("5 · sin 2FA (aal1)", () => {
  const o = { aal: "aal1" };
  test("el cliente no obtiene nada", async () => {
    for (const s of [...LECTURAS(E.A), ...LECTURAS_PAGO(E.A), "select * from mis_empresas()"]) await falla(P.ana, s, SIN_ACCESO, o);
    for (const t of ["chat_mensajes", "chat_conversaciones", "storage.objects"]) assert.equal(await n(P.ana, `select 1 from ${t}`, o), 0, t);
    await falla(P.ana, `insert into chat_mensajes (cliente_id, de_equipo, autor, texto) values ('${E.A}', false, '${P.ana.email}', 'x')`, SIN_ACCESO, o);
  });
  test("solo puede saber su propio rol, para elegir qué pantalla cargar", async () => {
    assert.equal((await filas(P.ana, "select mi_rol() r", o))[0].r, "cliente");
    assert.equal((await filas(P.equipo, "select mi_rol() r", o))[0].r, "equipo");
    assert.equal((await filas(P.nadie, "select mi_rol() r", o))[0].r, "ninguno");
  });
  test("el equipo tampoco, y con 2FA conserva todo", async () => {
    for (const t of ["clientes", "pagos", "leads", "claves", "admins", "ingresos_clientes"]) assert.equal(await n(P.equipo, `select 1 from ${t}`, o), 0, t);
    await falla(P.equipo, "select * from equipo_canales_lista()", SIN_ACCESO, o);
    assert.equal(await n(P.equipo, "select 1 from clientes"), 4);
    assert.equal(await n(P.equipo, "select 1 from pagos"), 3);
    assert.equal(await n(P.equipo, "select 1 from ingresos_clientes"), 1);
    await filas(P.equipo, "select * from equipo_canales_lista()");
    assert.equal(await n(P.equipo, "select * from chat_bandeja()"), 3);
  });
});

describe("6 · empresa en pausa o archivada", () => {
  for (const [quien, empresa] of [["dani", "PAUSADA"], ["eva", "ARCHIVADA"]]) {
    test(`${empresa}: solo sabe que está en pausa`, async () => {
      const r = await filas(P[quien], "select * from mis_empresas()");
      assert.equal(r.length, 1); assert.equal(r[0].estado, "pausada"); assert.equal(r[0].puede_ver_pagos, false);
    });
    test(`${empresa}: ni datos, ni chat, ni archivos, ni tiempo real`, async () => {
      for (const s of [...LECTURAS(E[empresa]), ...LECTURAS_PAGO(E[empresa])]) await falla(P[quien], s, SIN_ACCESO);
      for (const t of ["clientes", "cobros", "pagos", "chat_mensajes", "chat_conversaciones", "storage.objects"]) assert.equal(await n(P[quien], `select 1 from ${t}`), 0, t);
      await falla(P[quien], `insert into storage.objects (bucket_id, name) values ('chat', '${E[empresa]}/x.pdf')`, SIN_ACCESO);
      await falla(P[quien], `insert into chat_mensajes (cliente_id, de_equipo, autor, texto) values ('${E[empresa]}', false, '${P[quien].email}', 'x')`, SIN_ACCESO);
      assert.equal((await filas(P[quien], `select puede_canal_chat('chat:${E[empresa]}') r`))[0].r, false);
    });
  }
  test("al reactivarla vuelve todo", async () => {
    await db.exec(`update clientes set acceso_pausado = false where id = '${E.PAUSADA}'`);
    try { for (const s of LECTURAS_PAGO(E.PAUSADA)) assert.equal(await n(P.dani, s), 1); }
    finally { await db.exec(`update clientes set acceso_pausado = true where id = '${E.PAUSADA}'`); }
  });
});

describe("7 · nada interno al alcance de un cliente", () => {
  // Lo único que un cliente puede leer directo: su propio chat (lo necesita el tiempo real).
  const PERMITIDAS = new Set(["chat_mensajes", "chat_conversaciones"]);
  test("recorre TODAS las tablas y vistas públicas, con una fila en cada una", async () => {
    const tablas = (await db.query("select relname::text t from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r','v','m','p') order by 1")).rows.map((r) => r.t);
    assert.ok(tablas.length > 70);
    const vacias = await llenarVacias(db);
    // Las que no se pudieron llenar se nombran: ahí esta prueba no dice nada y responde la siguiente (políticas).
    assert.ok(vacias.length <= 6, `sin fila de prueba: ${vacias.join(", ")}`);
    const visibles = [];
    for (const t of tablas) for (const p of [P.ana, P.beto, P.carla, P.nadie]) {
      let c = 0; try { c = await n(p, `select 1 from public."${t}"`); } catch (e) { assert.match(e.message, SIN_ACCESO, t); }
      if (c && !PERMITIDAS.has(t)) visibles.push(`${t} (${p.email})`);
    }
    assert.deepEqual(visibles, []);
  });
  test("toda tabla pública tiene RLS y toda política para clientes pasa por una función conocida", async () => {
    assert.deepEqual((await db.query("select relname::text from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity")).rows, []);
    const abiertas = (await db.query(`select tablename, policyname from pg_policies where schemaname in ('public','storage','realtime') and permissive = 'PERMISSIVE'
      and coalesce(qual,'') || coalesce(with_check,'') !~ 'es_admin|es_cliente|cliente_ve_|puede_canal|equipo_foto_permiso|carpeta_de_mi_empresa|puede_ver_entregable'`)).rows.map((r) => `${r.tablename}.${r.policyname}`).sort();
    // Lo propio de cada persona (pide 2FA por política restrictiva) y dos altas sin sesión que ya existían.
    assert.deepEqual(abiertas, ["curso_avance.avance_propio", "curso_progreso.progreso_propio", "ingresos_ratia.worker_inserta_ingreso", "ratia_leads.cualquiera_deja_su_correo_si_consintio", "suscriptores.suscriptor_ve_lo_suyo"]);
  });
  test("el chat interno del equipo está cerrado: funciones, tablas, canal y fotos", async () => {
    const c = (await db.query("select id from equipo_canales limit 1")).rows[0]?.id ?? E.A;
    for (const s of ["select * from equipo_canales_lista()", `select equipo_mensajes_de('${c}')`, "select equipo_no_leidos()", `select equipo_enviar('${c}', 'hola')`, `select equipo_doc('${c}')`, `select equipo_crear_canal('x','y','todos',null)`]) await falla(P.ana, s, /./);
    for (const t of [`equipo:${c}`, "equipo:avisos", "cursos-equipo"]) {
      assert.equal(await n(P.ana, "select 1 from realtime.messages", { topico: t }), 0);
      if (t !== "equipo:avisos") assert.ok(await n(P.equipo, "select 1 from realtime.messages", { topico: t }) > 0, `el equipo sí lee ${t}`);
      await falla(P.ana, "insert into realtime.messages (topic, extension) values ('x', 'broadcast')", SIN_ACCESO, { topico: t });
    }
    assert.equal(await n(P.ana, "select 1 from storage.objects where bucket_id in ('equipo-chat', 'boveda')"), 0);
  });
  test("funciones del equipo: rechazan a un cliente", async () => {
    for (const s of ["select * from chat_bandeja()", "select * from ranking_equipo()", "select * from insignias_equipo()", `select revelar_clave('${E.A}')`, `select * from cliente_personas('${E.A}')`, `select cotizacion_mover('${E.A}', 'anular', '')`, "select cambiar_mi_apodo('x')"]) await falla(P.ana, s, SIN_ACCESO);
  });
  test("funciones internas: ni sin sesión, ni un cliente, ni el equipo desde el navegador", async () => {
    for (const quien of [null, P.ana, P.equipo]) for (const s of ["select encolar_mensaje(1, null, 'email', 'x', 'a@b.test', now(), '{}')", "select correo_autorizado('ana@prueba.test')", `select contabilizar_pago('${E.A}')`, "select contabilizar_comision_cliente('x','2026-12',1,'{}','CLP')"]) await falla(quien, s, SIN_ACCESO);
  });
  test("sin sesión solo quedan ejecutables las funciones públicas a propósito", async () => {
    const r = (await db.query("select distinct proname::text p from pg_proc p where pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute') and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e') order by 1")).rows.map((x) => x.p);
    assert.deepEqual(r, ["cotizacion_responder", "cotizacion_ver", "es_admin"]);
  });
  test("no puede crear reuniones ni volverse invitado del equipo", async () => {
    await falla(P.ana, `insert into reuniones (titulo, fecha_hora, creado_por, email) values ('x', now(), '${P.ana.id}', 'v@prueba.test')`, SIN_ACCESO);
    await falla(P.ana, `insert into admin_profiles (id, email, nombre) values ('${P.ana.id}', 'x', 'x')`, SIN_ACCESO);
  });
  test("el equipo sí crea reuniones y personas edita permisos, pero no inventa accesos desde el navegador", async () => {
    assert.equal(await n(P.equipo, `insert into reuniones (titulo, fecha_hora, creado_por) values ('x', now(), '${P.equipo.id}') returning id`), 1);
    assert.equal(await n(P.equipo, `update cliente_usuarios set puede_ver_pagos = true where user_id = '${P.beto.id}' returning id`), 1);
    assert.equal(await n(P.equipo, `select * from cliente_personas('${E.A}')`), 4);
    await falla(P.equipo, `insert into cliente_usuarios (user_id, cliente_id) values ('${P.nadie.id}', '${E.A}')`, SIN_ACCESO);
    await falla(P.equipo, `update cliente_usuarios set user_id = '${P.nadie.id}' where user_id = '${P.beto.id}'`, SIN_ACCESO);
  });
});

describe("8 · «Hablar con una persona del equipo»", () => {
  const manda = (persona, empresa, extra = "", vals = "") => `insert into chat_mensajes (cliente_id, de_equipo, autor, texto${extra}) values ('${empresa}', false, '${persona.email}', 'hola'${vals}) returning id, creado_en, conversacion_id`;
  test("todos los miembros activos leen y escriben en el hilo de su empresa", async () => {
    for (const p of [P.ana, P.beto, P.carla]) { assert.ok(await n(p, `select 1 from chat_mensajes where cliente_id = '${E.A}'`) >= 1); assert.equal((await filas(p, manda(p, E.A)))[0].conversacion_id, await conv(E.A)); }
  });
  test("aislado por empresa: no lee, no escribe, no marca leído, no abre el hilo ajeno", async () => {
    const b = await conv(E.B);
    assert.equal(await n(P.ana, `select 1 from chat_mensajes where cliente_id = '${E.B}' or conversacion_id = '${b}'`), 0);
    await falla(P.ana, manda(P.ana, E.B), SIN_ACCESO);
    await falla(P.ana, manda(P.ana, E.A, ", conversacion_id", `, '${b}'`), /ya no está abierta/);
    await falla(P.ana, `select chat_marcar_leida('${b}')`, SIN_ACCESO);
    await falla(P.ana, `select chat_conversacion_activa('${E.B}')`, SIN_ACCESO);
    await assert.rejects(() => db.query(`insert into chat_mensajes (cliente_id, de_equipo, autor, texto, conversacion_id) values ('${E.A}', true, 'x', 'x', '${b}')`), /foreign key/);
  });
  test("no se puede hacer pasar por el equipo ni por otra persona, ni cambiar la fecha", async () => {
    await falla(P.ana, `insert into chat_mensajes (cliente_id, de_equipo, autor, texto) values ('${E.A}', true, 'Equipo', 'x')`, SIN_ACCESO);
    await falla(P.ana, manda(P.beto, E.A), SIN_ACCESO);
    const r = await filas(P.ana, manda(P.ana, E.A, ", creado_en, autor_nombre", ", '2020-01-01', 'Equipo Cóndor'").replace("returning id", "returning autor_nombre, id"));
    assert.ok(new Date(r[0].creado_en).getFullYear() > 2020);
    assert.notEqual(r[0].autor_nombre, "Equipo Cóndor");
    assert.equal(await n(P.ana, "update chat_mensajes set texto = 'x' returning id"), 0);
    assert.equal(await n(P.ana, "delete from chat_mensajes returning id"), 0);
  });
  test("límites: largo del mensaje y envíos por minuto", async () => {
    await falla(P.ana, `insert into chat_mensajes (cliente_id, de_equipo, autor, texto) values ('${E.A}', false, '${P.ana.email}', repeat('x', 4001))`, /muy largo/);
    await assert.rejects(() => como(db, P.ana, async (q) => { for (let i = 0; i < 21; i++) await q(manda(P.ana, E.A)); }), /muy rápido/);
  });
  test("adjuntos: solo su carpeta, privados y sin tipos ejecutables", async () => {
    assert.deepEqual((await filas(P.ana, "select name from storage.objects where bucket_id = 'chat'")).map((r) => r.name), [`${E.A}/a.pdf`]);
    assert.equal(await n(P.ana, `insert into storage.objects (bucket_id, name) values ('chat', '${E.A}/nuevo.pdf') returning id`), 1);
    for (const r of [`${E.B}/x.pdf`, "x.pdf", `../${E.A}/x.pdf`]) await falla(P.ana, `insert into storage.objects (bucket_id, name) values ('chat', '${r}')`, SIN_ACCESO);
    await falla(P.ana, `insert into chat_mensajes (cliente_id, de_equipo, autor, adjunto_ruta) values ('${E.A}', false, '${P.ana.email}', '${E.B}/b.pdf')`, /no es de esta conversación/);
    const b = (await db.query("select public, allowed_mime_types m from storage.buckets where id in ('chat', 'entregables')")).rows;
    for (const x of b) { assert.equal(x.public, false); assert.ok(!x.m.some((t) => /html|javascript|executable|octet-stream/.test(t))); }
  });
  test("tiempo real: solo el canal de su conversación", async () => {
    const a = await conv(E.A), b = await conv(E.B);
    const puede = async (p, t) => (await filas(p, `select puede_canal_chat('${t}') r`))[0].r;
    assert.equal(await puede(P.ana, `chat:${a}`), true); assert.equal(await puede(P.ana, `chat:${b}`), false);
    assert.equal(await puede(P.ana, `chat:${E.B}`), false); assert.equal(await puede(P.ana, "chat:x"), false);
    assert.equal(await puede(P.equipo, `chat:${b}`), true);
  });
  test("un solo hilo abierto por empresa; varios al quitar el índice, sin tocar nada más", async () => {
    await assert.rejects(() => db.query(`insert into chat_conversaciones (cliente_id) values ('${E.A}')`), /chat_una_abierta_por_empresa/);
    await db.exec("begin; drop index chat_una_abierta_por_empresa");
    const dos = (await db.query(`insert into chat_conversaciones (cliente_id, asunto) values ('${E.A}', 'Facturación') returning id`)).rows[0].id;
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: P.ana.id, email: P.ana.email, role: "authenticated", aal: "aal2" })]);
    await db.exec("set local role authenticated");
    assert.equal((await db.query("select 1 from chat_conversaciones")).rows.length, 2);
    assert.equal((await db.query(`insert into chat_mensajes (cliente_id, conversacion_id, de_equipo, autor, texto) values ('${E.A}', '${dos}', false, '${P.ana.email}', 'x') returning id`)).rows.length, 1);
    assert.equal((await db.query(`select puede_canal_chat('chat:${dos}') r`)).rows[0].r, true);
    await db.exec("rollback");
  });
});

describe("9 · archivos entregados y reversibilidad", () => {
  test("solo los publicados de su empresa", async () => {
    assert.deepEqual((await filas(P.ana, "select name from storage.objects where bucket_id = 'entregables'")).map((r) => r.name), [`${E.A}/a.pdf`]);
    await falla(P.ana, `insert into storage.objects (bucket_id, name) values ('entregables', '${E.A}/x.pdf')`, SIN_ACCESO);
    await assert.rejects(() => db.query(`insert into cliente_entregables (cliente_id, titulo, ruta, archivo) values ('${E.A}', 'x', '${E.B}/x.pdf', 'x')`), /carpeta/);
  });
  test("una empresa por persona: falla si alguien tiene dos, y después convive con las mismas políticas", async () => {
    await assert.rejects(() => db.exec("alter table cliente_usuarios add constraint una unique (user_id)"), /could not create unique index/);
    await db.exec(`begin; delete from cliente_usuarios where user_id = '${P.carla.id}' and cliente_id = '${E.A}'; alter table cliente_usuarios add constraint una unique (user_id); commit`);
    for (const s of LECTURAS_PAGO(E.B)) assert.equal(await n(P.carla, s), 1);
    await db.exec("alter table cliente_usuarios drop constraint una");
  });
  test("los servicios (service_role) pueden actualizar la ficha: el trigger ya no los revierte", async () => {
    await db.exec("begin");
    await db.query("select set_config('request.jwt.claims', '{\"role\":\"service_role\"}', true)"); await db.exec("set local role service_role");
    const r = (await db.query(`update clientes set setup_estado = 'pagado' where id = '${E.A}' returning setup_estado`)).rows[0];
    await db.exec("rollback");
    assert.equal(r.setup_estado, "pagado");
  });
  test("código por correo: solo cuentas creadas por el equipo", async () => {
    const r = async (e) => (await db.query("select correo_autorizado($1) r", [e])).rows[0].r;
    assert.equal(await r(P.beto.email), true); assert.equal(await r(P.fede.email), false); assert.equal(await r(P.nadie.email), false); assert.equal(await r(P.equipo.email), true);
  });
});
