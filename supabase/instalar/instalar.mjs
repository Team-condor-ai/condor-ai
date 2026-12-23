/**
 * Instala el dashboard de clientes en Supabase. Primero en el proyecto de pruebas; si algo falla ahí, no sigue.
 *
 *   node instalar.mjs antes   <ref-de-pruebas>    migraciones a–e y g, y las funciones. Compatible con la web publicada.
 *   node instalar.mjs despues <ref-de-pruebas>    migraciones f y h. SOLO con la web nueva ya publicada.
 *   Con `solo-produccion` en vez del ref se salta el proyecto de pruebas: solo si estos mismos archivos ya se probaron ahí.
 *
 * Antes de tocar producción guarda las definiciones actuales (políticas, funciones y permisos; no datos) y pide
 * escribir PRODUCCION. Cada migración es una transacción: si falla, se deshace completa y el proceso se detiene.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PRODUCCION, conectar, pedirToken, preguntar, salir } from "./comun.mjs";

const RAIZ = fileURLToPath(new URL("..", import.meta.url));
const [fase, pruebas] = process.argv.slice(2);
const directo = pruebas === "solo-produccion";
const FASES = { antes: "abcdeg", despues: "fh" };
if (!FASES[fase] || (!directo && !/^[a-z]{20}$/.test(pruebas ?? "")) || pruebas === PRODUCCION) salir("Uso: node instalar.mjs antes|despues <ref-de-pruebas>|solo-produccion");
const MIGRACIONES = fs.readdirSync(path.join(RAIZ, "migrations")).filter((f) => new RegExp(`^20261225[${FASES[fase]}]_`).test(f)).sort();
const FUNCIONES = fase === "antes" ? ["cambiar-clave", "crear-acceso", "crear-pago", "verificar-pago", "gestionar-suscripcion", "crear-plan-suscripcion", "revelar-credencial", "cerebro-token", "enviar-correos"] : [];
if (MIGRACIONES.length !== FASES[fase].length) salir("Faltan migraciones en esta copia del repositorio.");

/** El archivo de la función y lo que importa de `_shared`. */
function archivos(slug) {
  const vistos = new Set(), ver = (f) => {
    if (vistos.has(f)) return; vistos.add(f);
    for (const [, r] of fs.readFileSync(path.join(RAIZ, f), "utf8").matchAll(/from "(\.[^"]+)"/g)) ver(path.posix.join(path.posix.dirname(f), r));
  };
  ver(`functions/${slug}/index.ts`); return [...vistos];
}
const FOTO = `select jsonb_build_object(
  'politicas', (select jsonb_agg(to_jsonb(p)) from pg_policies p where schemaname in ('public', 'storage', 'realtime')),
  'funciones', (select jsonb_agg(jsonb_build_object('def', pg_get_functiondef(p.oid), 'acl', p.proacl::text)) from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')),
  'tablas', (select jsonb_agg(jsonb_build_object('tabla', relname, 'acl', relacl::text)) from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'v'))) foto`;

async function instalar(ref, token) {
  const { api, sql } = conectar(ref, token);
  const { name } = await api("GET", "").catch((e) => salir(`Este token no puede abrir el proyecto ${ref === PRODUCCION ? "de PRODUCCIÓN" : "de PRUEBAS"}. No se cambió nada ahí.\n  ${e.message}`)); const real = ref === PRODUCCION;
  if (!real && !/prueba/i.test(name)) salir(`«${name}» no parece un proyecto de pruebas.`);
  console.log(`\n── ${real ? "PRODUCCIÓN" : "Pruebas"}: ${name}`);
  const actuales = await api("GET", "/functions");

  if (real) {
    const [c] = await sql("select (select count(*)::int from public.admins) equipo, (select count(distinct a.email)::int from public.admins a join auth.users u on lower(u.email) = lower(a.email) join auth.mfa_factors f on f.user_id = u.id and f.status = 'verified') con_2fa, to_regclass('public.cliente_usuarios') is not null previos, to_regclass('public.permisos_sensibles') is not null permisos");
    console.log(`Equipo: ${c.equipo} personas, ${c.con_2fa} con 2FA. Quien no lo tenga lo activa al entrar.`);
    if (fase === "despues") {
      if (!c.previos || !c.permisos || !actuales.some((f) => f.slug === "cambiar-clave")) salir("Falta la fase «antes».");
      const html = await (await fetch("https://condorai.cl/acceso/")).text();
      const js = (await Promise.all([...html.matchAll(/(?:src|href)="([^"]+\.js)"/g)].map(async ([, u]) => (await fetch(new URL(u, "https://condorai.cl/"))).text()))).join("");
      const trozos = [...new Set([...js.matchAll(/assets\/[\w.-]+\.js/g)].map((m) => m[0]))];
      const todo = js + (await Promise.all(trozos.map(async (t) => (await fetch("https://condorai.cl/" + t)).text()))).join("");
      if (!todo.includes("pedir_confirmacion_2fa")) salir("La web nueva todavía no está publicada en condorai.cl.");
    }
    const carpeta = path.join(RAIZ, "..", "..", "respaldo-produccion"); fs.mkdirSync(carpeta, { recursive: true });
    const f = path.join(carpeta, `${fase}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
    fs.writeFileSync(f, JSON.stringify({ definiciones: (await sql(FOTO))[0].foto, funciones: actuales }, null, 1));
    for (const slug of FUNCIONES.filter((s) => actuales.some((x) => x.slug === s))) {
      const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/functions/${slug}/body`, { headers: { Authorization: `Bearer ${token}` } });
      if (r.ok) fs.writeFileSync(path.join(carpeta, `${slug}.${path.basename(f, ".json")}.eszip`), Buffer.from(await r.arrayBuffer())); else console.log(`  (no se pudo copiar la versión actual de ${slug}: ${r.status})`);
    }
    console.log(`Definiciones actuales guardadas en ${path.resolve(f)}`);
    if (await preguntar(`Se aplicarán ${MIGRACIONES.length} migraciones y ${FUNCIONES.length} funciones. Escribe PRODUCCION para seguir: `) !== "PRODUCCION") salir("Cancelado: producción no se tocó.");
  }

  for (const m of MIGRACIONES) { await sql(`begin;\n${fs.readFileSync(path.join(RAIZ, "migrations", m), "utf8")}\ncommit;`); console.log(`  ✔ ${m}`); }
  for (const slug of FUNCIONES) {
    const f = new FormData(), antes = actuales.find((x) => x.slug === slug);
    f.append("metadata", JSON.stringify({ name: antes?.name ?? slug, entrypoint_path: `functions/${slug}/index.ts`, verify_jwt: antes?.verify_jwt ?? true }));
    for (const a of archivos(slug)) f.append("file", new Blob([fs.readFileSync(path.join(RAIZ, a))], { type: "application/typescript" }), a);
    await api("POST", `/functions/deploy?slug=${slug}`, f);
    const r = await fetch(`https://${ref}.supabase.co/functions/v1/${slug}`, { method: "OPTIONS" });
    if (r.status >= 500) salir(`${slug} se instaló pero no arranca (${r.status}).`);
    console.log(`  ✔ función ${slug}`);
  }
  const [v] = await sql("select (select string_agg(distinct p.proname::text, ', ' order by p.proname::text) from pg_proc p where p.pronamespace = 'public'::regnamespace and has_function_privilege('anon', p.oid, 'execute') and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')) abiertas, (select count(*)::int from public.cliente_usuarios) personas, (select count(*)::int from pg_trigger where tgname in ('exigir_permiso_clave', 'cuidar_factores_2fa')) bloqueos");
  console.log(`  Funciones públicas: ${v.abiertas}\n  Personas con acceso de cliente: ${v.personas} · bloqueo de claves: ${v.bloqueos === 2 ? "activo" : "todavía no"}`);
}

const token = await pedirToken();
try { if (!directo) await instalar(pruebas, token); await instalar(PRODUCCION, token); console.log(`\n✔ Fase «${fase}» lista en ${directo ? "" : "pruebas y en "}producción.`); }
catch (e) { salir(`${e.message}\n  Se detuvo ahí. Lo anterior a este error sí quedó aplicado; se puede repetir sin daño.`); }
