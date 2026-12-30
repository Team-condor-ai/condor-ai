// condor.ai · Edge Function "cerebro-token"
//
// Da a cada persona del equipo sus tokens para conectar SU Claude al Cerebro
// (`mcp-cerebro`), uno por PC. Es la ÚNICA forma de conseguirlos: valida el JWT real
// de la sesión del portal y que el correo esté en `admins`. Cada token se muestra UNA
// sola vez (se guarda su hash). Conectar un PC nuevo no toca los demás.
//
// GET  -> { tiene, creado_en, ultimo_uso, equipos: [{ id, nombre, creado_en, ultimo_uso }] }   (nunca devuelve tokens)
// GET ?equipo=1 -> { equipo: [{ email, nombre, tiene, pcs, ultimo_uso }] }  quién del equipo ya conectó su Claude (sin tokens)
// POST { nombre } -> crea el token de otro PC y lo devuelve esta única vez
// DELETE ?id=…    -> desconecta un PC propio
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { FALTA_2FA, nivelSesion } from "../_shared/acceso.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
};
const json = (d: unknown, status = 200) =>
  new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json", ...cors } });

const hex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  const sbUser = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: req.headers.get("Authorization") || "" } } });
  const { data: { user } } = await sbUser.auth.getUser();
  if (!user?.email) return json({ error: "sin sesión" }, 401);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: admin } = await sb.from("admins").select("email").eq("email", user.email).maybeSingle();
  if (!admin) return json({ error: "solo el equipo" }, 403);
  if (nivelSesion(req.headers.get("Authorization") || "") !== "aal2") return json({ error: FALTA_2FA }, 403);

  const url = new URL(req.url);
  type Fila = { email: string; id: string; nombre: string; creado_en: string; ultimo_uso: string | null };
  const masReciente = (xs: Fila[]) => xs.map((x) => x.ultimo_uso ?? "").sort().pop() || null;

  if (req.method === "GET" && url.searchParams.get("equipo") === "1") {
    const [{ data: admins }, { data: toks }] = await Promise.all([
      sb.from("admins").select("email, nombre").order("nombre"),
      sb.from("cerebro_tokens").select("email, id, nombre, creado_en, ultimo_uso"),
    ]);
    return json({ equipo: (admins ?? []).map((a: { email: string; nombre: string | null }) => {
      const k = ((toks ?? []) as Fila[]).filter((x) => x.email === a.email);
      return { email: a.email, nombre: a.nombre ?? a.email.split("@")[0], tiene: k.length > 0, pcs: k.filter((x) => x.ultimo_uso).length, ultimo_uso: masReciente(k) };
    }) });
  }

  const { data: propios, error: eLista } = await sb.from("cerebro_tokens").select("email, id, nombre, creado_en, ultimo_uso").eq("email", user.email).order("creado_en");
  if (eLista) return json({ error: eLista.message }, 500);
  const mios = (propios ?? []) as Fila[];

  if (req.method === "GET") {
    return json({ tiene: mios.length > 0, creado_en: mios[0]?.creado_en ?? null, ultimo_uso: masReciente(mios),
      equipos: mios.map(({ id, nombre, creado_en, ultimo_uso }) => ({ id, nombre, creado_en, ultimo_uso })) });
  }
  if (req.method === "DELETE") {
    const id = url.searchParams.get("id") ?? "";
    if (!mios.some((x) => x.id === id)) return json({ error: "ese PC no está en tu lista" }, 404);
    const { error } = await sb.from("cerebro_tokens").delete().eq("id", id).eq("email", user.email);
    return error ? json({ error: error.message }, 500) : json({ ok: true });
  }
  if (req.method !== "POST") return json({ error: "método no permitido" }, 405);

  // Comandos preparados y nunca usados: se limpian a la semana para que la lista no se llene.
  const viejo = Date.now() - 7 * 864e5;
  const sobran = mios.filter((x) => !x.ultimo_uso && Date.parse(x.creado_en) < viejo).map((x) => x.id);
  if (sobran.length) await sb.from("cerebro_tokens").delete().in("id", sobran);
  if (mios.length - sobran.length >= 10) return json({ error: "Ya tienes 10 PC: desconecta uno que no uses." }, 409);

  const cuerpo = await req.json().catch(() => ({}));
  const nombre = String(cuerpo?.nombre ?? "").trim().slice(0, 40) || `PC ${mios.length - sobran.length + 1}`;
  const token = "cc_" + hex(crypto.getRandomValues(new Uint8Array(24)));
  const hash = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));
  const { error } = await sb.from("cerebro_tokens").insert({ hash, email: user.email, nombre });
  if (error) return json({ error: error.message }, 500);
  return json({ token, nombre });
});
