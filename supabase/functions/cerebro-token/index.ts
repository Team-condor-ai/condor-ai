// condor.ai · Edge Function "cerebro-token"
//
// Da a cada persona del equipo su token para conectar SU Claude al Cerebro
// (`mcp-cerebro`). Es la ÚNICA forma de conseguirlo: valida el JWT real de la
// sesión del portal y que el correo esté en `admins`. El token se muestra UNA
// sola vez (se guarda su hash); si se pierde, se rota.
//
// GET  -> { tiene: boolean, creado_en, ultimo_uso }   (nunca devuelve el token)
// GET ?equipo=1 -> { equipo: [{ email, nombre, tiene, ultimo_uso }] }  quién del equipo ya conectó su Claude (sin tokens)
// POST -> genera uno nuevo, anula el anterior y lo devuelve esta única vez
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { FALTA_2FA, nivelSesion } from "../_shared/acceso.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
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

  if (req.method === "GET" && new URL(req.url).searchParams.get("equipo") === "1") {
    const [{ data: admins }, { data: toks }] = await Promise.all([
      sb.from("admins").select("email, nombre").order("nombre"),
      sb.from("cerebro_tokens").select("email, creado_en, ultimo_uso"),
    ]);
    const por = new Map((toks ?? []).map((x: { email: string; creado_en: string; ultimo_uso: string | null }) => [x.email, x]));
    return json({ equipo: (admins ?? []).map((a: { email: string; nombre: string | null }) => {
      const k = por.get(a.email); return { email: a.email, nombre: a.nombre ?? a.email.split("@")[0], tiene: !!k, ultimo_uso: k?.ultimo_uso ?? null };
    }) });
  }
  if (req.method === "GET") {
    const { data } = await sb.from("cerebro_tokens").select("creado_en, ultimo_uso").eq("email", user.email).maybeSingle();
    return json({ tiene: !!data, creado_en: data?.creado_en ?? null, ultimo_uso: data?.ultimo_uso ?? null });
  }
  if (req.method !== "POST") return json({ error: "método no permitido" }, 405);

  const token = "cc_" + hex(crypto.getRandomValues(new Uint8Array(24)));
  const hash = hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))));
  await sb.from("cerebro_tokens").delete().eq("email", user.email);
  const { error } = await sb.from("cerebro_tokens").insert({ hash, email: user.email });
  if (error) return json({ error: error.message }, 500);
  return json({ token });
});
