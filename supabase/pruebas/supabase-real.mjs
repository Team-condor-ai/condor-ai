/**
 * Prueba el cambio de contraseña con 2FA contra un Supabase DE PRUEBAS (Auth, base y Edge Functions reales).
 *
 *   node supabase-real.mjs <ref-del-proyecto>       pide el token sbp_ sin mostrarlo
 *   node supabase-real.mjs --ensayo                 solo arma la carga y la prueba en un Postgres local
 *
 * Se niega a correr contra producción o contra un proyecto que no se llame «…pruebas…». El token y las llaves viven solo
 * en la memoria de este proceso. Las cuentas son inventadas, con claves al azar, y se borran al terminar.
 */
import fs from "node:fs";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { PASOS, baseComoProduccion, leer, orden } from "./base.mjs";

const PRODUCCION = "rqpmtczyzjlpecurlekb";
const ref = process.argv[2], ensayo = ref === "--ensayo";
const salir = (m) => { console.error("\n✖ " + m); process.exit(1); };
if (!ensayo && !/^[a-z]{20}$/.test(ref ?? "")) salir("Falta el ref del proyecto de pruebas.");
if (ref === PRODUCCION) salir("Ese es el proyecto de producción.");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/* ── Carga ────────────────────────────────────────────────────────────────────────────────────── */
// Tareas programadas y llamadas HTTP de mentira: el proyecto de pruebas no debe llamar a nadie.
const PREPARAR = `
do $$ begin
  if exists (select 1 from pg_extension where extname in ('pg_cron', 'pg_net')) then raise exception 'pg_cron o pg_net están activas: desactívalas en este proyecto de pruebas'; end if;
end $$;
create schema if not exists cron; create schema if not exists net;
create table if not exists cron.job (jobid bigint generated always as identity, jobname text, schedule text, command text);
create or replace function cron.schedule(a text, b text, c text) returns bigint language sql as $$ insert into cron.job(jobname, schedule, command) values (a, b, c) returning jobid $$;
create or replace function cron.unschedule(a text) returns boolean language sql as $$ delete from cron.job where jobname = a; select true $$;
create or replace function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 1000) returns bigint language sql as $$ select 1::bigint $$;
create schema if not exists pruebas;
create table if not exists pruebas.carga (archivo text primary key, error text);`;
/** Cada archivo en su propio bloque: si uno falla se deshace solo ese y queda anotado. */
const bloque = (f) => `do $carga_x$ begin
  if not exists (select 1 from pruebas.carga where archivo = '${f}' and error is null) then
    execute $carga_y$${leer(f)}$carga_y$;
    insert into pruebas.carga values ('${f}', null) on conflict (archivo) do update set error = null;
  end if;
exception when others then insert into pruebas.carga values ('${f}', sqlerrm) on conflict (archivo) do update set error = excluded.error; end $carga_x$;`;
function lotes(archivos) {
  const r = [""];
  for (const f of archivos) { const b = bloque(f); if (r.at(-1).length + b.length > 90_000) r.push(""); r[r.length - 1] += "\nset search_path = public, extensions;\n" + b; }
  return r.filter(Boolean);
}
async function cargar(sql) {
  console.log("Calculando el orden de las migraciones…");
  await (await baseComoProduccion()).close();
  await sql(PREPARAR);
  const l = lotes([...orden, ...PASOS]);
  for (const [i, x] of l.entries()) { process.stdout.write(`\rCargando estructura ${i + 1}/${l.length}`); await sql(x); }
  await sql("notify pgrst, 'reload schema';");
  const malas = await sql("select archivo, error from pruebas.carga where error is not null order by 1");
  console.log(`\nMigraciones cargadas: ${orden.length + PASOS.length - malas.length} de ${orden.length + PASOS.length}`);
  for (const m of malas) console.log(`  · ${m.archivo}: ${m.error.slice(0, 160)}`);
  if (malas.some((m) => m.archivo.startsWith("20261225"))) salir("Falló una migración del dashboard de clientes.");
}

if (ensayo) {
  const { PGlite } = await import("@electric-sql/pglite");
  const { vector } = await import("@electric-sql/pglite/vector");
  const ext = await Promise.all(["pgcrypto", "pg_trgm", "unaccent"].map(async (n) => [n, (await import(`@electric-sql/pglite/contrib/${n}`))[n]]));
  const db = await PGlite.create({ extensions: { vector, ...Object.fromEntries(ext) } });
  await db.exec(fs.readFileSync(fileURLToPath(new URL("./supabase-minimo.sql", import.meta.url)), "utf8") + "create extension if not exists pgcrypto with schema extensions; drop schema cron cascade; drop schema net cascade;");
  await cargar(async (x) => (await db.exec(x)).at(-1)?.rows ?? []);
  console.log("Ensayo listo."); process.exit(0);
}

/* ── Conexión ─────────────────────────────────────────────────────────────────────────────────── */
function pedirToken() {
  if (!process.stdin.isTTY) salir("Córrelo en una terminal: el token se escribe ahí.");
  return new Promise((ok) => {
    process.stdout.write("Pega tu token sbp_ (no se muestra) y presiona Enter: ");
    let t = ""; process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding("utf8");
    const oir = (d) => { for (const c of d.replace(/\x1b\[20[01]~/g, "")) {
      if (c === "\u0003") process.exit(1);
      if (c === "\r" || c === "\n") { process.stdin.setRawMode(false); process.stdin.pause(); process.stdin.off("data", oir); console.log(""); return ok(t.trim()); }
      t = c === "\u007f" || c === "\b" ? t.slice(0, -1) : t + c;
    } };
    process.stdin.on("data", oir);
  });
}
const TOKEN = await pedirToken();
if (!TOKEN.startsWith("sbp_")) salir("El token personal empieza con sbp_.");
async function gestion(metodo, ruta, cuerpo) {
  const forma = cuerpo instanceof FormData;
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}${ruta}`, { method: metodo, headers: { Authorization: `Bearer ${TOKEN}`, ...(cuerpo && !forma ? { "Content-Type": "application/json" } : {}) }, body: forma ? cuerpo : cuerpo && JSON.stringify(cuerpo) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  if (!r.ok) throw new Error(`${metodo} ${ruta.split("?")[0]} → ${r.status} ${String(j?.message ?? t).slice(0, 300)}`);
  return j;
}
const sql = (query) => gestion("POST", "/database/query", { query });
const proyecto = await gestion("GET", "");
if (!/prueba/i.test(proyecto.name)) salir(`«${proyecto.name}» no parece un proyecto de pruebas.`);
console.log(`Proyecto: ${proyecto.name}`);
await cargar(sql);

for (const slug of ["cambiar-clave", "crear-acceso"]) {
  const f = new FormData();
  f.append("metadata", JSON.stringify({ name: slug, entrypoint_path: `functions/${slug}/index.ts`, verify_jwt: true }));
  for (const a of [`${slug}/index.ts`, "_shared/acceso.ts", "_shared/permiso.ts"]) f.append("file", new Blob([fs.readFileSync(fileURLToPath(new URL(`../functions/${a}`, import.meta.url)))], { type: "application/typescript" }), `functions/${a}`);
  await gestion("POST", `/functions/deploy?slug=${slug}`, f);
  console.log(`Función instalada: ${slug}`);
}
await gestion("PATCH", "/config/auth", { disable_signup: true, mfa_totp_enroll_enabled: true, mfa_totp_verify_enabled: true });
const llaves = await gestion("GET", "/api-keys?reveal=true");
const llave = (n) => llaves.find((k) => k.name === n)?.api_key ?? salir(`El proyecto no tiene la llave «${n}».`);
const ANON = llave("anon"), SERVICIO = llave("service_role"), BASE = `https://${ref}.supabase.co`;

/* ── Lo que hace una persona ──────────────────────────────────────────────────────────────────── */
async function api(metodo, ruta, cuerpo, token = ANON, apikey = ANON) {
  const r = await fetch(BASE + ruta, { method: metodo, headers: { apikey, Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: cuerpo && JSON.stringify(cuerpo) });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; }
  return { s: r.status, j };
}
const admin = (m, r, c) => api(m, "/auth/v1/admin" + r, c, SERVICIO, SERVICIO);
const nuevaClave = () => crypto.randomBytes(15).toString("base64url") + "aA1";
function totp(secreto) {
  const bits = [...secreto.replace(/=+$/, "")].map((c) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c).toString(2).padStart(5, "0")).join("");
  const k = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2))), n = Buffer.alloc(8);
  n.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = crypto.createHmac("sha1", k).update(n).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, "0");
}
const exigir = (r, que) => { if (r.s >= 300) throw new Error(`${que}: ${r.s} ${r.j?.error_code ?? r.j?.code ?? ""} ${r.j?.msg ?? r.j?.message ?? r.j?.error ?? ""}`); return r.j; };
const tieneClave = async (p, clave) => (await api("POST", "/auth/v1/token?grant_type=password", { email: p.email, password: clave })).s === 200;
const entrar = async (p) => ({ t: exigir(await api("POST", "/auth/v1/token?grant_type=password", { email: p.email, password: p.clave }), "entrar").access_token });
async function verificar(p, s, codigo) {
  const c = exigir(await api("POST", `/auth/v1/factors/${p.factor}/challenge`, {}, s.t), "desafío");
  const r = await api("POST", `/auth/v1/factors/${p.factor}/verify`, { challenge_id: c.id, code: codigo ?? totp(p.secreto) }, s.t);
  if (r.s < 300) s.t = r.j.access_token;
  await espera(4500); // límite de Auth: 15 verificaciones por minuto
  return r;
}
async function inscribir(p, s) {
  const f = exigir(await api("POST", "/auth/v1/factors", { factor_type: "totp", friendly_name: "prueba " + crypto.randomUUID() }, s.t), "inscribir 2FA");
  p.factor = f.id; p.secreto = f.totp.secret; exigir(await verificar(p, s), "activar 2FA");
}
const abierta = async (p) => { const s = await entrar(p); exigir(await verificar(p, s), "código al entrar"); return s; };
const pedir = async (s) => api("POST", "/rest/v1/rpc/pedir_confirmacion_2fa", {}, s.t);
const confirmar = async (p, s, codigo) => { const r = exigir(await pedir(s), "pedir confirmación"); if (r !== "ok") throw new Error("pedir confirmación: " + r); return verificar(p, s, codigo); };
const directo = (s, clave) => api("PUT", "/auth/v1/user", { password: clave }, s.t);
const funcion = (n, s, c) => api("POST", `/functions/v1/${n}`, c, s.t);
/** Entra con el token del correo de recuperación, sin mandar ningún correo. */
async function recuperar(p) {
  const l = exigir(await admin("POST", "/generate_link", { type: "recovery", email: p.email }), "enlace");
  return { t: exigir(await api("POST", "/auth/v1/verify", { type: "recovery", token_hash: l.hashed_token ?? l.properties?.hashed_token }), "abrir enlace").access_token };
}

/* ── Casos ────────────────────────────────────────────────────────────────────────────────────── */
const marca = crypto.randomBytes(4).toString("hex"), creadas = []; let mal = 0, clienteId;
async function persona(n) {
  const p = { email: `${n}-${marca}@prueba.test`, clave: nuevaClave() };
  p.id = exigir(await admin("POST", "/users", { email: p.email, password: p.clave, email_confirm: true, user_metadata: { password_set: true } }), "crear cuenta").id;
  creadas.push(p.id); return p;
}
async function caso(n, f) { try { await f(); console.log("  ✔ " + n); } catch (e) { mal++; console.log(`  ✖ ${n}\n      ${e.message}`); } }
const es = (a, b, que) => { if (a !== b) throw new Error(`${que}: esperaba ${b} y llegó ${a}`); };
const sigue = async (p) => es(await tieneClave(p, p.clave), true, "la clave anterior sigue sirviendo");
const bloqueado = (r, que) => { if (r.s < 400) throw new Error(que + " NO se bloqueó"); };

try {
  const ana = await persona("cliente"), eq = await persona("equipo"), sin = await persona("sin2fa"), beto = await persona("otro");
  await sql(`insert into public.admins (email, nombre) values ('${eq.email}', 'Equipo de prueba')`);
  clienteId = (await sql(`insert into public.clientes (email, negocio, nombre) values ('${beto.email}', 'Empresa de prueba', 'Prueba') returning id`))[0].id;
  await sql(`insert into public.cliente_usuarios (user_id, cliente_id) values ('${beto.id}', '${clienteId}') on conflict do nothing`);
  console.log("\nCasos con Supabase Auth real (unos 3 minutos):");

  await caso("activar el 2FA funciona con los controles puestos", async () => { for (const p of [ana, eq, beto]) await inscribir(p, await entrar(p)); });
  await caso("1 · sin 2FA (aal1): bloqueado por la función y por Auth", async () => {
    const s = await entrar(ana), n = nuevaClave();
    es((await funcion("cambiar-clave", s, { clave: n })).s, 403, "función"); bloqueado(await directo(s, n), "llamada directa"); bloqueado(await pedir(s), "pedir confirmación"); await sigue(ana);
  });
  await caso("2 · sesión abierta sin confirmar: bloqueado por la función y por llamada directa", async () => {
    const s = await abierta(ana), n = nuevaClave();
    const r = await funcion("cambiar-clave", s, { clave: n }); es(r.j.motivo, "falta_confirmacion", "función"); bloqueado(await directo(s, n), "llamada directa"); await sigue(ana);
  });
  await caso("código incorrecto: no cambia", async () => {
    const s = await abierta(ana); const malo = totp(ana.secreto) === "000000" ? "111111" : "000000";
    es((await confirmar(ana, s, malo)).s, 422, "Auth"); es((await funcion("cambiar-clave", s, { clave: nuevaClave() })).s, 403, "función"); await sigue(ana);
  });
  await caso("3 · código válido: cambia, cierra las sesiones y deja reingresar con el mismo código", async () => {
    const s = await abierta(ana), n = nuevaClave(); exigir(await confirmar(ana, s), "confirmar");
    exigir(await funcion("cambiar-clave", s, { clave: n }), "cambiar"); es(await tieneClave(ana, ana.clave), false, "la clave anterior"); ana.clave = n;
    bloqueado(await api("GET", "/auth/v1/user", undefined, s.t), "la sesión anterior"); await abierta(ana);
  });
  await caso("4 · recuperación con 2FA activo: bloqueada, también tras pasar el código al entrar", async () => {
    const s = await recuperar(ana), n = nuevaClave(); bloqueado(await directo(s, n), "enlace");
    exigir(await verificar(ana, s), "código"); bloqueado(await directo(s, n), "enlace + código sin confirmar"); await sigue(ana);
  });
  await caso("4 · recuperación en una cuenta sin 2FA: bloqueada", async () => { bloqueado(await directo(await recuperar(sin), nuevaClave()), "enlace"); await sigue(sin); });
  await caso("no se puede borrar el 2FA activo ni agregar otro desde la sesión", async () => {
    const s = await abierta(ana); bloqueado(await api("DELETE", `/auth/v1/factors/${ana.factor}`, undefined, s.t), "borrar 2FA");
    const otro = { ...ana }; let paso = true; try { await inscribir(otro, s); } catch { paso = false; } es(paso, false, "agregar otro 2FA");
  });
  await caso("equipo: restablecer sin confirmar se bloquea; con su código funciona", async () => {
    const s = await abierta(eq), b = { email: beto.email, rol: "cliente", accion: "restablecer", cliente_id: clienteId };
    es((await funcion("crear-acceso", s, b)).j.motivo, "falta_confirmacion", "sin confirmar"); await sigue(beto);
    exigir(await confirmar(eq, s), "confirmar"); const r = exigir(await funcion("crear-acceso", s, b), "restablecer");
    beto.clave = r.clave; await sigue(beto);
  });
  await caso("equipo: reiniciar el 2FA de otra persona con su código", async () => {
    const s = await abierta(eq); exigir(await confirmar(eq, s), "confirmar");
    es(exigir(await funcion("crear-acceso", s, { email: beto.email, accion: "reiniciar_2fa" }), "reiniciar").borrados, 1, "2FA borrados");
  });
  await caso("la API de administración sin permiso: bloqueada", async () => { bloqueado(await admin("PUT", `/users/${ana.id}`, { password: nuevaClave() }), "administración"); await sigue(ana); });
  await caso("cinco códigos incorrectos: hay que esperar", async () => {
    const s = await abierta(eq); const malo = totp(eq.secreto) === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) await verificar(eq, s, malo); es((await pedir(s)).j, "demasiados_intentos", "sexto intento");
  });
} catch (e) { mal++; console.log("✖ " + e.message); } finally {
  for (const id of creadas) { const r = await admin("DELETE", `/users/${id}`); if (r.s >= 300) { mal++; console.log("  ✖ no se pudo borrar una cuenta de prueba: " + r.s); } }
  await sql(`delete from public.admins where email like '%-${marca}@prueba.test'; ${clienteId ? `delete from public.clientes where id = '${clienteId}';` : ""}`).catch((e) => console.log("  limpieza: " + e.message));
}
console.log(mal ? `\n✖ ${mal} con problemas` : "\n✔ Todo pasó con Supabase Auth real");
process.exit(mal ? 1 : 0);
