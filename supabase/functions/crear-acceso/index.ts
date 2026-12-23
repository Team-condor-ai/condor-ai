// condor.ai · Edge Function "crear-acceso" (24-oct-2026, endurecida 22-dic-2026)
// Le da acceso al portal a una persona NUEVA o se lo restablece, con una CLAVE TEMPORAL ALEATORIA
// generada aquí, distinta para cada cuenta y cada vez. Se devuelve una sola vez a quien la pidió y no
// se guarda en ningún lado. La persona entra con su correo + esa clave y el portal le pide elegir la
// suya al tiro (marca `cambiar_clave`) y activar el 2FA. No depende del correo: sirve aunque Resend
// no esté verificado.
//
// Ya NO existe una clave inicial común: antes había una escrita en este archivo (repo público) que
// servía para cualquier cuenta que no la hubiera cambiado.
//
// Solo lo puede llamar el equipo (el correo del JWT tiene que estar en `admins`) y con la sesión
// verificada por 2FA (aal2): una contraseña robada sola no alcanza para crear accesos.
// Crear, restablecer y reiniciar el 2FA piden además un código verificado recién por quien lo hace
// (25-dic-2026, _shared/permiso.ts): una sesión abierta y desatendida tampoco alcanza.
// Body: { email, rol: "equipo" | "cliente", nombre?, accion?: "crear" | "restablecer" | "reiniciar_2fa" | "quitar",
//         cliente_id?, cargo?, puede_ver_pagos? }   (los tres últimos, solo para rol "cliente")
// CLIENTES (25-dic-2026): varias personas por empresa y una persona en varias. «crear» con cliente_id suma a la
// persona a esa empresa; si ya entraba a otra NO se le toca la clave (devuelve clave: null). Sin cliente_id (portal
// anterior) se usa la empresa cuya ficha tiene ese correo. Nadie más puede crear cuentas ni membresías.
// «reiniciar_2fa» borra los factores de 2FA de la persona (cambió de teléfono): al entrar lo vuelve a activar.
// «quitar» borra el usuario de acceso de quien ya no pertenece a ninguna empresa (nunca el de alguien del equipo).
// Deploy: supabase functions deploy crear-acceso --project-ref <ref> --use-api   (verify_jwt = true)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { nivelSesion } from "../_shared/acceso.ts";
import { emitirPermiso } from "../_shared/permiso.ts";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...CORS } });

// Sin letras ni números que se confundan al dictarla (0/O, 1/l/I).
const MAYUS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const MINUS = "abcdefghijkmnopqrstuvwxyz";
const DIGITOS = "23456789";
const ALFABETO = MAYUS + MINUS + DIGITOS;

/** Índice uniforme en [0, n) sin sesgo de módulo. */
function azar(n: number): number {
  const limite = Math.floor(0x100000000 / n) * n;
  const b = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(b);
    if (b[0] < limite) return b[0] % n;
  }
}

/** 4 grupos de 4 (≈ 93 bits), con mayúscula, minúscula y dígito garantizados. Ej: «Kq7m-Xa2P-…». */
function claveTemporal(): string {
  for (;;) {
    const g = Array.from({ length: 16 }, () => ALFABETO[azar(ALFABETO.length)]).join("");
    if (/[A-Z]/.test(g) && /[a-z]/.test(g) && /[0-9]/.test(g)) return g.match(/.{4}/g)!.join("-");
  }
}

// deno-lint-ignore no-explicit-any
async function buscarUsuario(sb: any, email: string): Promise<{ id: string; user_metadata?: Record<string, unknown> } | null> {
  for (let pag = 1; pag <= 10; pag++) {
    const { data } = await sb.auth.admin.listUsers({ page: pag, perPage: 200 });
    // deno-lint-ignore no-explicit-any
    const u = (data?.users ?? []).find((x: any) => (x.email || "").toLowerCase() === email);
    if (u) return u;
    if (!data?.users?.length || data.users.length < 200) break;
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ error: "método no permitido" }, 405);

  const authorization = req.headers.get("Authorization") || "";
  const yo = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await yo.auth.getUser();
  if (!user?.email) return json({ error: "no autenticado" }, 401);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: admin } = await sb.from("admins").select("email").ilike("email", user.email).maybeSingle();
  if (!admin) return json({ error: "solo el equipo puede dar accesos" }, 403);
  if (nivelSesion(authorization) !== "aal2") return json({ error: "Verifica tu código de 2 pasos antes de gestionar accesos." }, 403);

  let b: { email?: string; rol?: string; nombre?: string; accion?: string; cliente_id?: string; cargo?: string; puede_ver_pagos?: boolean } = {};
  try { b = await req.json(); } catch { /* */ }

  // Acción desconocida (p. ej. «ver_clave» de un portal viejo en caché) → error, nunca un restablecimiento silencioso.
  if (b.accion !== undefined && !["crear", "restablecer", "reiniciar_2fa", "quitar"].includes(String(b.accion)))
    return json({ error: "acción no válida" }, 400);

  const email = String(b.email || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "correo inválido" }, 400);

  if (b.accion === "quitar") {
    const { data: esEquipo } = await sb.from("admins").select("email").ilike("email", email).limit(1).maybeSingle();
    if (esEquipo) return json({ error: "Ese correo es del equipo; se quita desde Personas." }, 400);
    const u = await buscarUsuario(sb, email);
    if (u) {
      const { data: otra, error: e0 } = await sb.from("cliente_usuarios").select("id").eq("user_id", u.id).limit(1).maybeSingle();
      if (e0) return json({ error: e0.message }, 500);
      if (otra) return json({ ok: true, quitado: false }); // sigue en otra empresa: conserva su cuenta
      const { error: e3 } = await sb.auth.admin.deleteUser(u.id);
      if (e3) return json({ error: e3.message }, 500);
    }
    console.log(`[crear-acceso] ${user.email} quitó el acceso de ${email}`);
    return json({ ok: true, quitado: Boolean(u) });
  }

  if (b.accion === "reiniciar_2fa") {
    const u = await buscarUsuario(sb, email);
    if (!u) return json({ error: "Esa persona todavía no tiene acceso al portal." }, 404);
    const { data: f, error: e1 } = await sb.auth.admin.mfa.listFactors({ userId: u.id });
    if (e1) return json({ error: e1.message }, 500);
    const p = await emitirPermiso(sb, authorization, user.id, "reiniciar_2fa", u.id);
    if ("error" in p) return json(p, 403);
    let borrados = 0;
    for (const factor of f?.factors ?? []) {
      const { error: e2 } = await sb.auth.admin.mfa.deleteFactor({ userId: u.id, id: factor.id });
      if (e2) return json({ error: e2.message }, 500);
      borrados++;
    }
    console.log(`[crear-acceso] ${user.email} reinició el 2FA de ${email} (${borrados} factores)`);
    return json({ ok: true, borrados });
  }

  const rol = b.rol === "cliente" ? "cliente" : "equipo";
  const existente = await buscarUsuario(sb, email);
  let empresa = "", yaMiembro = false, otraEmpresa = false;

  if (rol === "equipo") {
    if (existente) {
      const { data: m } = await sb.from("cliente_usuarios").select("id").eq("user_id", existente.id).limit(1).maybeSingle();
      if (m) return json({ error: "Esa persona entra como cliente. Quítala de su empresa antes de sumarla al equipo." }, 400);
    }
  } else {
    const { data: esEquipo } = await sb.from("admins").select("email").ilike("email", email).limit(1).maybeSingle();
    if (esEquipo) return json({ error: "Ese correo es del equipo; no puede entrar también como cliente." }, 400);
    if (b.cliente_id && !/^[0-9a-f-]{36}$/i.test(b.cliente_id)) return json({ error: "empresa no válida" }, 400);
    const busca = sb.from("clientes").select("id").eq("archivado", false);
    const { data: c } = await (b.cliente_id ? busca.eq("id", b.cliente_id) : busca.ilike("email", email)).limit(1).maybeSingle();
    if (!c) return json({ error: "Esa empresa no existe o está archivada." }, 404);
    empresa = c.id;
    if (existente) {
      const { data: ms, error } = await sb.from("cliente_usuarios").select("cliente_id").eq("user_id", existente.id);
      if (error) return json({ error: error.message }, 500);
      yaMiembro = (ms ?? []).some((m: { cliente_id: string }) => m.cliente_id === empresa);
      otraEmpresa = (ms ?? []).some((m: { cliente_id: string }) => m.cliente_id !== empresa);
    }
    if (b.accion === "restablecer" && !yaMiembro) return json({ error: "Esa persona no tiene acceso a esta empresa." }, 404);
    if (b.accion !== "restablecer" && b.cliente_id && yaMiembro) return json({ error: "Esa persona ya tiene acceso a esta empresa." }, 409);
  }

  // Todo lo anterior solo lee. Desde aquí se escribe: hace falta el código recién verificado.
  const soloSumar = rol === "cliente" && Boolean(existente) && otraEmpresa && !yaMiembro;
  const cambiaClave = Boolean(existente) && !soloSumar;
  const p = await emitirPermiso(sb, authorization, user.id, cambiaClave ? "cambiar_clave" : "crear_acceso", existente?.id ?? null);
  if ("error" in p) return json(p, 403);

  if (rol === "equipo") {
    const { data: ya } = await sb.from("admins").select("email").ilike("email", email).limit(1).maybeSingle();
    if (!ya) {
      const { error } = await sb.from("admins").insert({ email, nombre: String(b.nombre || "").trim() || null });
      if (error) return json({ error: "no se pudo agregar al equipo: " + error.message }, 500);
    }
  }

  const texto = (v: unknown) => String(v || "").trim().slice(0, 120) || null;
  const sumar = (userId: string) => sb.from("cliente_usuarios").insert({
    user_id: userId, cliente_id: empresa, nombre: texto(b.nombre), cargo: texto(b.cargo), creado_por: user.email,
    // Sin permiso salvo que se pida. El portal anterior no lo manda: ahí la persona es la de la ficha, que ya los veía.
    puede_ver_pagos: b.cliente_id ? b.puede_ver_pagos === true : true,
  });

  // Ya entra a otra empresa: solo se le suma esta. Cambiarle la clave la dejaría fuera de la otra sin aviso.
  if (soloSumar && existente) {
    const { error } = await sumar(existente.id);
    if (error) return json({ error: error.message }, 500);
    console.log(`[crear-acceso] ${user.email} sumó a ${email} a la empresa ${empresa}`);
    return json({ ok: true, clave: null, nuevo: false });
  }

  // Clave nueva para esta persona y esta vez; no se guarda en ningún lado.
  const clave = claveTemporal();
  const meta = { ...(existente?.user_metadata ?? {}), password_set: true, cambiar_clave: true };
  if (existente) {
    const { error } = await sb.auth.admin.updateUserById(existente.id, {
      password: clave, email_confirm: true, user_metadata: meta, app_metadata: { permiso_clave: p.permiso }, // lo exige la base (20261225h)
    });
    if (error) return json({ error: error.message }, 500);
    if (rol === "cliente" && !yaMiembro) {
      const { error: e4 } = await sumar(existente.id);
      if (e4) return json({ error: e4.message }, 500);
    }
  } else {
    const { data: creado, error } = await sb.auth.admin.createUser({ email, password: clave, email_confirm: true, user_metadata: meta });
    if (error || !creado?.user) return json({ error: error?.message ?? "no se pudo crear la cuenta" }, 500);
    if (rol === "cliente") {
      const { error: e4 } = await sumar(creado.user.id);
      if (e4) { // no dejar una cuenta suelta, sin empresa
        await sb.auth.admin.deleteUser(creado.user.id);
        return json({ error: e4.message }, 500);
      }
    }
  }
  console.log(`[crear-acceso] ${user.email} ${existente ? "restableció" : "creó"} el acceso de ${email} (${rol})`);
  return json({ ok: true, clave, nuevo: !existente });
});
