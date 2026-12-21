// condor.ai · Edge Function "lead-whatsapp"
// La llama el funnel (diagnostico-regalo) cuando un lead TOCA el botón de WhatsApp.
// 1) marca el lead como fue_whatsapp = true (para separarlo de los "abandonados")
// 2) Sandra avisa al grupo de Telegram con la chuleta de cómo cerrarlo
//
// Protección (22-dic-2026): es pública (sin login), así que antes cualquiera podía recorrer ids y
// llenar el grupo de Telegram. Ahora:
//   · validación estricta: solo POST JSON chico, `lead_id` entero positivo, lead creado hace < 24 h;
//   · campo trampa `website_url` (honeypot): si viene lleno es un bot → responde OK sin hacer nada;
//   · límites en Postgres (`rate_limits`): por IP, por lead y por teléfono/correo del lead → 429.
//
// Secrets en Supabase: SANDRA_TELEGRAM_BOT_TOKEN, SANDRA_TELEGRAM_CHAT_ID
// (SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY los inyecta Supabase solo)
// Deploy:  supabase functions deploy lead-whatsapp --no-verify-jwt --project-ref <ref> --use-api

import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
};
const json = (o: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", ...CORS, ...extra } });

const MAX_CUERPO = 2048;          // bytes: el botón manda solo { lead_id, website_url }
const VIGENCIA_LEAD_H = 24;       // un lead viejo no "acaba de tocar" WhatsApp
// [prefijo, máximo, ventana en minutos]
const POR_IP: [string, number, number] = ["wsp-ip:", 10, 15];
const POR_LEAD: [string, number, number] = ["wsp-lead:", 3, 15];
const POR_CONTACTO: [string, number, number] = ["wsp-contacto:", 3, 60];

/** Suma un intento a `clave`; true si ya pasó el máximo de la ventana. Mismo esquema que `solicitar-acceso`. */
async function excedido(sb: SupabaseClient, [prefijo, maximo, minutos]: [string, number, number], valor: string): Promise<boolean> {
  const clave = prefijo + valor, ahora = new Date();
  const { data: rl } = await sb.from("rate_limits").select("conteo, reinicia_en").eq("clave", clave).maybeSingle();
  if (rl?.reinicia_en && new Date(rl.reinicia_en) > ahora) {
    if ((rl.conteo ?? 0) >= maximo) return true;
    await sb.from("rate_limits").update({ conteo: (rl.conteo ?? 0) + 1 }).eq("clave", clave);
    return false;
  }
  await sb.from("rate_limits").upsert({ clave, conteo: 1, reinicia_en: new Date(ahora.getTime() + minutos * 60000).toISOString() });
  return false;
}

const demasiados = () => json({ error: "Demasiados intentos. Espera unos minutos." }, 429, { "Retry-After": "900" });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ error: "método no permitido" }, 405);
  if (!(req.headers.get("content-type") || "").toLowerCase().includes("application/json"))
    return json({ error: "se espera JSON" }, 415);

  const crudo = await req.text();
  if (crudo.length > MAX_CUERPO) return json({ error: "solicitud demasiado grande" }, 413);
  let b: Record<string, unknown>;
  try { b = JSON.parse(crudo); } catch { return json({ error: "JSON inválido" }, 400); }
  if (!b || typeof b !== "object" || Array.isArray(b)) return json({ error: "JSON inválido" }, 400);

  // Honeypot: un humano nunca ve ni llena este campo. Respuesta igual a la normal para no avisarle al bot.
  if (String(b.website_url ?? "").trim() !== "") return json({ ok: true });

  const idTxt = String(b.lead_id ?? "");
  if (!/^[1-9]\d{0,17}$/.test(idTxt)) return json({ error: "lead_id inválido" }, 400);
  const leadId = Number(idTxt);

  const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "desconocida";
  if (await excedido(supa, POR_IP, ip)) return demasiados();
  if (await excedido(supa, POR_LEAD, idTxt)) return demasiados();

  const desde = new Date(Date.now() - VIGENCIA_LEAD_H * 3600_000).toISOString();
  const { data: previo } = await supa.from("leads")
    .select("id, whatsapp, email, fue_whatsapp")
    .eq("id", leadId).gte("creado_en", desde).maybeSingle();
  // Mismo mensaje exista o no: no se confirma qué ids existen.
  if (!previo || previo.fue_whatsapp) return json({ ok: true, nota: "ya estaba marcado o no existe" });

  const contacto = String(previo.whatsapp || "").replace(/\D/g, "") || String(previo.email || "").trim().toLowerCase();
  if (contacto && (await excedido(supa, POR_CONTACTO, contacto))) return demasiados();

  // Marca solo si NO estaba ya marcado (evita avisar dos veces si hace doble click)
  const { data: lead } = await supa.from("leads")
    .update({ fue_whatsapp: true, whatsapp_en: new Date().toISOString() })
    .eq("id", leadId).eq("fue_whatsapp", false)
    .select("*").single();

  if (!lead) return json({ ok: true, nota: "ya estaba marcado o no existe" });

  // Sandra avisa al grupo
  const TG = Deno.env.get("SANDRA_TELEGRAM_BOT_TOKEN");
  const CHAT = Deno.env.get("SANDRA_TELEGRAM_CHAT_ID");
  if (TG && CHAT) {
    const msg = `🔥 *Lead caliente — probablemente te escriba*\n\n` +
      `*${lead.negocio || lead.tipo || "Lead"}*${lead.tipo ? ` · ${lead.tipo}` : ""}\n` +
      `📱 ${lead.whatsapp || "—"}   ✉️ ${lead.email || "—"}\n` +
      (lead.categoria ? `🌡️ ${lead.categoria}${lead.prioridad ? ` · prioridad ${lead.prioridad}` : ""}\n` : "") +
      (lead.problema ? `\n📝 Su problema: ${lead.problema}\n` : "") +
      `\n🎯 *Cómo cerrarlo:* ${lead.como_cerrar || "—"}\n\n` +
      `_Completó el diagnóstico y tocó WhatsApp. Respóndele rápido._ 🦅`;
    try {
      await fetch(`https://api.telegram.org/bot${TG}/sendMessage`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT, text: msg, parse_mode: "Markdown" }),
      });
    } catch (e) { console.error("Sandra falló:", String(e).slice(0, 100)); }
  }

  return json({ ok: true });
});
