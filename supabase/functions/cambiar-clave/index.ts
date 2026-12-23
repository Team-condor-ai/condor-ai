// condor.ai · Edge Function "cambiar-clave" (25-dic-2026)
// Cambia la contraseña de quien llama (cliente o equipo). Es la única forma: `PUT /auth/v1/user` con una clave
// la rechaza la base (20261225h), también con la sesión en aal2 o entrando por un enlace de recuperación.
// Exige sesión con 2FA Y un código verificado recién (ver _shared/permiso.ts).
// Al terminar, Auth cierra TODAS las sesiones de la persona; el portal vuelve a entrar solo con la clave nueva.
// Body: { clave }   ·   La clave no se guarda ni se escribe en ningún log.
// Deploy: supabase functions deploy cambiar-clave --project-ref <ref> --use-api   (verify_jwt = true)

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { FALTA_2FA, nivelSesion } from "../_shared/acceso.ts";
import { emitirPermiso } from "../_shared/permiso.ts";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...CORS } });
const URL_SB = Deno.env.get("SUPABASE_URL")!, ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const SIN_SESION = { auth: { persistSession: false, autoRefreshToken: false } };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ error: "método no permitido" }, 405);

  const authorization = req.headers.get("Authorization") || "";
  const yo = createClient(URL_SB, ANON, { ...SIN_SESION, global: { headers: { Authorization: authorization } } });
  const { data: { user } } = await yo.auth.getUser();
  if (!user?.email) return json({ error: "no autenticado" }, 401);
  if (nivelSesion(authorization) !== "aal2") return json({ error: FALTA_2FA }, 403);

  let clave = "";
  try { clave = String((await req.json())?.clave ?? ""); } catch { /* */ }
  if (clave.length < 8) return json({ error: "Necesita al menos 8 caracteres." }, 400);
  if (new TextEncoder().encode(clave).length > 72) return json({ error: "Es demasiado larga: usa hasta 72 caracteres." }, 400);
  if (/^condor-inicio/i.test(clave)) return json({ error: "Esa clave es conocida públicamente. Elige otra." }, 400);

  const sb = createClient(URL_SB, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, SIN_SESION);
  const p = await emitirPermiso(sb, authorization, user.id, "cambiar_clave", user.id);
  if ("error" in p) return json(p, 403);

  // La API de administración no compara con la clave actual, y quien trae una temporal no puede quedarse con ella.
  // Va después del permiso para que no sirva de adivinador de contraseñas.
  const prueba = createClient(URL_SB, ANON, SIN_SESION);
  const { data: igual } = await prueba.auth.signInWithPassword({ email: user.email, password: clave });
  if (igual?.session) {
    await prueba.auth.signOut({ scope: "local" });
    return json({ error: "La nueva contraseña tiene que ser distinta de la actual." }, 400);
  }

  const { error } = await sb.auth.admin.updateUserById(user.id, {
    password: clave,
    app_metadata: { permiso_clave: p.permiso },
    user_metadata: { password_set: true, cambiar_clave: false },
  });
  if (error) {
    console.error("[cambiar-clave] Auth no aceptó el cambio:", error.code ?? error.status);
    if (error.code === "weak_password") return json({ error: "Esa contraseña es muy débil o apareció en filtraciones. Elige otra más larga." }, 400);
    return json({ error: "No se pudo cambiar la contraseña. Vuelve a intentar." }, 500);
  }
  return json({ ok: true });
});
