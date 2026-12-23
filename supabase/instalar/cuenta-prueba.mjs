/**
 * Deja dos cuentas permanentes en el proyecto DE PRUEBAS, con una empresa inventada, para recorrer el portal con Supabase real.
 *   node cuenta-prueba.mjs <ref-de-pruebas>
 * Las claves se generan aquí al azar, se muestran una sola vez en esta terminal y no se guardan. Repetirlo borra las dos
 * cuentas y las crea de nuevo, con claves y 2FA nuevos.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { PRODUCCION, conectar, pedirToken, salir } from "./comun.mjs";

const ref = process.argv[2];
if (!/^[a-z]{20}$/.test(ref ?? "") || ref === PRODUCCION) salir("Falta el ref del proyecto de pruebas.");
const { api, sql } = conectar(ref, await pedirToken());
const { name } = await api("GET", ""); if (!/prueba/i.test(name)) salir(`«${name}» no parece un proyecto de pruebas.`);
const llaves = await api("GET", "/api-keys?reveal=true"), llave = (n) => llaves.find((k) => k.name === n)?.api_key ?? salir(`Falta la llave «${n}».`);
const ANON = llave("anon"), SERVICIO = llave("service_role"), URL_SB = `https://${ref}.supabase.co`;
const auth = async (m, r, c) => {
  const x = await fetch(`${URL_SB}/auth/v1/admin${r}`, { method: m, headers: { apikey: SERVICIO, Authorization: `Bearer ${SERVICIO}`, "Content-Type": "application/json" }, body: c && JSON.stringify(c) });
  const j = await x.json().catch(() => ({})); if (!x.ok) throw new Error(`Auth ${x.status} ${j.msg ?? j.message ?? ""}`); return j;
};
const CLIENTE = "cliente@condor-pruebas.test", EQUIPO = "equipo@condor-pruebas.test";
for (const u of await sql(`select id from auth.users where email in ('${CLIENTE}', '${EQUIPO}')`)) await auth("DELETE", `/users/${u.id}`);
const crear = async (email) => {
  const clave = crypto.randomBytes(18).toString("base64url").replace(/[-_]/g, "x") + "-Aa7"; // 144 bits al azar
  const { id } = await auth("POST", "/users", { email, password: clave, email_confirm: true, user_metadata: { password_set: true } });
  return { id, email, clave };
};
const c = await crear(CLIENTE), e = await crear(EQUIPO);
await sql(`
  insert into public.admins (email, nombre) select '${EQUIPO}', 'Equipo de prueba' where not exists (select 1 from public.admins where email = '${EQUIPO}');
  insert into public.clientes (email, negocio, nombre, plan, concepto, moneda, linea, archivado, mensual_monto, proximo_cobro)
    select '${CLIENTE}', 'Empresa de Prueba', 'Persona de Prueba', 'Sites', 'Sitio web', 'CLP', 'sites', false, 36990, current_date + 20 where not exists (select 1 from public.clientes where email = '${CLIENTE}');
  insert into public.cliente_usuarios (user_id, cliente_id, nombre, puede_ver_pagos) select '${c.id}', id, 'Persona de Prueba', true from public.clientes where email = '${CLIENTE}' on conflict (user_id, cliente_id) do nothing;
  insert into public.cliente_hitos (cliente_id, titulo) select x.id, h from public.clientes x, unnest(array['Diseño aprobado', 'Desarrollo del sitio', 'Publicación']) h where x.email = '${CLIENTE}' and not exists (select 1 from public.cliente_hitos where cliente_id = x.id);
  insert into public.cobros (cliente_id, numero, tipo, titulo, monto, moneda, estado) select id, 1, 'unico', 'Cobro de prueba', 1000, 'CLP', 'pendiente' from public.clientes x where email = '${CLIENTE}' and not exists (select 1 from public.cobros where cliente_id = x.id);`);
fs.writeFileSync(fileURLToPath(new URL("../../apps/web-v2/.env.pruebas.local", import.meta.url)), `VITE_SUPABASE_URL=${URL_SB}\nVITE_SUPABASE_ANON=${ANON}\n`); // la llave anon es pública; git ignora este archivo
console.log(`\nGuárdalas ahora en tu gestor de contraseñas: no se vuelven a mostrar.\n\n  CLIENTE  ${c.email}\n           ${c.clave}\n\n  EQUIPO   ${e.email}\n           ${e.clave}\n\nAl entrar, cada una activa su 2FA con tu app.`);
process.exit(0);
