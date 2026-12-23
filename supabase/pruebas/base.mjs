/**
 * Levanta un Postgres 17 en memoria, corre TODAS las migraciones del repo y carga datos inventados.
 * No se conecta a ninguna parte: no usa claves, ni staging, ni producción.
 */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite/vector";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import { unaccent } from "@electric-sql/pglite/contrib/unaccent";

const aqui = (r) => fileURLToPath(new URL(r, import.meta.url));
const DIR = aqui("../migrations/");
export const PASOS = fs.readdirSync(DIR).filter((f) => f.startsWith("20261225")).sort();

// Las migraciones antiguas no se pueden repetir desde cero (nombres sin fecha, tablas que luego se borraron). Estas
// fallan siempre y no tocan nada de lo que se prueba; cualquier otra que falle rompe la prueba.
const FALLAN_SIEMPRE = new Set([
  "barbara_pilares.sql", "20260817_biblioteca_carpetas.sql", "20260817_mesa_de_trabajo.sql",
  "20260824_barbara_prompts_y_credenciales.sql", "20260825_barbara_crear_canal.sql", "20261024j_quitar_clientes_menos_demo.sql",
]);

export const leer = (f) => fs.readFileSync(DIR + f, "utf8")
  .replace(/^\s*(begin|commit);\s*$/gim, "")
  .replace(/create extension if not exists (pg_cron|pg_net)[^;]*;/gi, "");

export async function aplicar(db, archivo) {
  await db.exec("begin");
  try { await db.exec(leer(archivo)); await db.exec("commit"); }
  catch (e) { await db.exec("rollback"); throw new Error(`${archivo}: ${e.message}`); }
}

/** Orden en que corrieron las migraciones anteriores: lo reutiliza `supabase-real.mjs`. */
export const orden = [];

export async function baseComoProduccion() {
  const db = await PGlite.create({ extensions: { vector, pgcrypto, pg_trgm, unaccent } });
  await db.exec(fs.readFileSync(aqui("./supabase-minimo.sql"), "utf8"));
  await db.exec("create extension if not exists pgcrypto with schema extensions; set search_path = public, extensions");

  const todas = fs.readdirSync(DIR).filter((f) => f.endsWith(".sql") && !PASOS.includes(f)).sort();
  const primero = ["schema.sql", "portal_schema.sql", "portal_admin.sql"];
  let pendientes = [...primero, ...todas.filter((f) => !/^\d/.test(f) && !primero.includes(f)), ...todas.filter((f) => /^\d/.test(f))];
  const error = {};
  for (let vuelta = 0; vuelta < 4 && pendientes.length; vuelta++) {
    const quedan = [];
    for (const f of pendientes) { try { await aplicar(db, f); orden.push(f); } catch (e) { quedan.push(f); error[f] = e.message; } }
    if (quedan.length === pendientes.length) break;
    pendientes = quedan;
  }
  const raras = pendientes.filter((f) => !FALLAN_SIEMPRE.has(f));
  if (raras.length) throw new Error("Migraciones que no corren:\n" + raras.map((f) => error[f]).join("\n"));

  // Peor punto de partida posible: con los permisos por defecto de Supabase repuestos. Los pasos a–f tienen que cerrarlo igual.
  await db.exec(`
    alter table public.reuniones add column if not exists meet_url text;
    alter table public.pagos add column if not exists abonado integer;
    do $$ declare f record; begin
      for f in select p.oid::regprocedure as firma from pg_proc p where p.pronamespace = 'public'::regnamespace
        and p.proname not like 'equipo\\_%' and p.proname not in ('puede_canal_equipo', 'cotizacion_mover', 'cotizaciones_antes')
        and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
      loop execute format('grant execute on function %s to anon, authenticated', f.firma); end loop; end $$;`);
  return db;
}

/* ── Datos inventados ─────────────────────────────────────────────────────────────────────────── */
const u = (n) => `00000000-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`;
export const E = { A: u(11), B: u(12), PAUSADA: u(13), ARCHIVADA: u(14) };
export const P = {
  equipo: { id: u(1), email: "equipo@prueba.test" },
  ana: { id: u(2), email: "ana@prueba.test" },       // A, encargada de pagos (viene de la ficha: prueba la migración)
  beto: { id: u(3), email: "beto@prueba.test" },     // A, sin pagos
  carla: { id: u(4), email: "carla@prueba.test" },   // A sin pagos + B con pagos
  dani: { id: u(5), email: "dani@prueba.test" },     // empresa en pausa
  eva: { id: u(6), email: "eva@prueba.test" },       // empresa archivada
  fede: { id: u(7), email: "fede@prueba.test" },     // A, membresía desactivada
  nadie: { id: u(8), email: "nadie@prueba.test" },   // cuenta sin empresa ni equipo
};
export const COBRO = { A: u(21), B: u(22), PAUSADA: u(23) };

export async function datosAntes(db) {
  await db.exec(`
    insert into auth.users (id, email) values ${Object.values(P).map((p) => `('${p.id}', '${p.email}')`).join(", ")};
    delete from public.admins; insert into public.admins (email, nombre) values ('${P.equipo.email}', 'Equipo Prueba');
    delete from public.clientes;
    insert into public.clientes (id, email, negocio, nombre, plan, concepto, moneda, linea, archivado, irresponsable, dias_sin_pagar, creado_por, proximo_cobro, mensual_monto) values
      ('${E.A}', '${P.ana.email}', 'Empresa A', 'Ana', 'Sites', 'Sitio web', 'CLP', 'sites', false, true, 9, 'interno', '2027-01-10', 100),
      ('${E.B}', null, 'Empresa B', 'B', 'CRM', 'CRM', 'CLP', 'crm', false, false, 0, 'interno', '2027-01-11', 200),
      ('${E.PAUSADA}', '${P.dani.email}', 'Empresa Pausada', 'Dani', 'Sites', 'x', 'CLP', 'sites', false, false, 40, 'interno', null, 300),
      ('${E.ARCHIVADA}', '${P.eva.email}', 'Empresa Archivada', 'Eva', 'Sites', 'x', 'CLP', 'sites', true, false, 99, 'interno', null, 400);
    insert into public.cobros (id, cliente_id, numero, tipo, titulo, monto, moneda, estado, creado_por) values
      ('${COBRO.A}', '${E.A}', 1, 'unico', 'Cobro A', 1000, 'CLP', 'pendiente', 'interno'),
      ('${COBRO.B}', '${E.B}', 1, 'unico', 'Cobro B', 2000, 'CLP', 'pendiente', 'interno'),
      ('${COBRO.PAUSADA}', '${E.PAUSADA}', 1, 'unico', 'Cobro P', 3000, 'CLP', 'pendiente', 'interno');
    insert into public.pagos (cliente_id, cobro_id, tipo, monto, estado, mp_fee_amount, mp_net_received) values
      ('${E.A}', '${COBRO.A}', 'unico', 500, 'pendiente', 54321, 98765), ('${E.B}', '${COBRO.B}', 'unico', 700, 'pendiente', 70, 630),
      ('${E.PAUSADA}', '${COBRO.PAUSADA}', 'unico', 900, 'pendiente', 90, 810);
    insert into public.chat_mensajes (cliente_id, de_equipo, autor, texto) values
      ('${E.A}', true, 'Equipo Prueba', 'hola A'), ('${E.B}', true, 'Equipo Prueba', 'hola B'), ('${E.PAUSADA}', true, 'Equipo Prueba', 'hola P');
    insert into public.ingresos_clientes (cliente, mes, venta_neta_mes, comision_calculada, aplico_piso, borrador) values ('x', '2026-12', 1, 1, false, false);
    insert into storage.objects (bucket_id, name) values ('chat', '${E.A}/a.pdf'), ('chat', '${E.B}/b.pdf'), ('chat', '${E.PAUSADA}/p.pdf'), ('boveda', 'secreto.pdf'), ('equipo-chat', 'interno.png');
  `);
}

export async function datosDespues(db) {
  await db.exec(`
    insert into realtime.messages (topic, extension) values ('x', 'broadcast');
    insert into public.cliente_usuarios (user_id, cliente_id, activo, puede_ver_pagos) values
      ('${P.beto.id}', '${E.A}', true, false), ('${P.carla.id}', '${E.A}', true, false), ('${P.carla.id}', '${E.B}', true, true), ('${P.fede.id}', '${E.A}', false, true);
    update public.clientes set acceso_pausado = true where id = '${E.PAUSADA}';
    insert into public.cliente_hitos (cliente_id, titulo) values ('${E.A}', 'Hito A'), ('${E.B}', 'Hito B'), ('${E.PAUSADA}', 'Hito P');
    insert into public.cliente_entregables (cliente_id, titulo, ruta, archivo) values
      ('${E.A}', 'Archivo A', '${E.A}/a.pdf', 'a.pdf'), ('${E.B}', 'Archivo B', '${E.B}/b.pdf', 'b.pdf'), ('${E.PAUSADA}', 'Archivo P', '${E.PAUSADA}/p.pdf', 'p.pdf');
    insert into storage.objects (bucket_id, name) values ('entregables', '${E.A}/a.pdf'), ('entregables', '${E.A}/sin-publicar.pdf'), ('entregables', '${E.B}/b.pdf'), ('entregables', '${E.PAUSADA}/p.pdf');
    insert into public.reuniones (titulo, fecha_hora, notas, descripcion, cliente_id, cliente) values
      ('Reunión A', now() + interval '1 day', 'nota interna', 'interno', '${E.A}', 'Empresa A'), ('Interna sobre A', now() + interval '1 day', 'x', 'x', null, 'Empresa A');
    insert into public.cotizaciones (empresa, cliente_id, doc) values ('Empresa A', '${E.A}', '{"items":[{"nombre":"Sitio"}],"interno":"borrador"}'), ('Empresa A', '${E.A}', '{"items":[{"nombre":"Secreto"}]}');
    select set_config('cotizador.interno', 'si', false);
    update public.cotizaciones set publicado = doc, version = 1, estado = 'enviada', numero = 'COT-TEST-1' where doc ->> 'interno' = 'borrador';
    select set_config('cotizador.interno', '', false);
  `);
}

/** Pone una fila inventada en cada tabla vacía, para que «no ve nada» signifique algo. Devuelve las que no pudo llenar. */
export async function llenarVacias(db) {
  const faltan = [];
  const tablas = (await db.query("select relname::text t from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' order by 1")).rows.map((r) => r.t);
  await db.exec("set session_replication_role = replica"); // sin llaves foráneas ni triggers
  for (const t of tablas) {
    if ((await db.query(`select 1 from public."${t}" limit 1`)).rows.length) continue;
    const cols = (await db.query(`select a.attname::text c, format_type(a.atttypid, a.atttypmod) tipo,
        (select string_agg(pg_get_constraintdef(k.oid), ' ') from pg_constraint k where k.conrelid = a.attrelid and k.contype = 'c' and a.attnum = any (k.conkey)) reglas
      from pg_attribute a where a.attrelid = $1::regclass and a.attnum > 0 and not a.attisdropped and a.attnotnull and not a.atthasdef and a.attidentity = '' and a.attgenerated = ''`, [`public."${t}"`])).rows;
    const valor = ({ c, tipo, reglas }) => {
      const opcion = reglas?.match(new RegExp(`${c} = ANY \\(\\(?ARRAY\\['([^']+)'`))?.[1];
      if (opcion) return `'${opcion}'`;
      if (tipo.endsWith("[]")) return "'{}'";
      if (/^uuid/.test(tipo)) return "gen_random_uuid()";
      if (/int|numeric|double|real/.test(tipo)) return "1";
      if (/^bool/.test(tipo)) return "true";
      if (/^(timestamp|date|time)/.test(tipo)) return "now()";
      if (/^json/.test(tipo)) return "'{}'";
      return c === "email" || c === "correo" ? "'x@prueba.test'" : /mes|periodo/.test(c) ? "'2026-12'" : "'xx'";
    };
    const sql = cols.length ? `insert into public."${t}" (${cols.map((x) => `"${x.c}"`).join(", ")}) values (${cols.map(valor).join(", ")})` : `insert into public."${t}" default values`;
    try { await db.exec(sql); } catch (e) { faltan.push(`${t} (${e.message.slice(0, 90)})`); }
  }
  await db.exec("set session_replication_role = origin");
  return faltan;
}

/** Corre `fn` como lo haría el navegador de esa persona. Nada queda escrito: la transacción siempre se deshace. */
export async function como(db, persona, fn, { aal = "aal2", guardar = false, topico } = {}) {
  await db.exec("begin");
  try {
    if (persona) await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: persona.id, email: persona.email, role: "authenticated", aal })]);
    if (topico) await db.query("select set_config('realtime.topic', $1, true)", [topico]);
    await db.exec(`set local role ${persona ? "authenticated" : "anon"}`);
    const r = await fn(async (sql, p) => (await db.query(sql, p)).rows);
    await db.exec(guardar ? "commit" : "rollback");
    return r;
  } catch (e) { await db.exec("rollback"); throw e; }
}
