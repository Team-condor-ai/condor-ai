// condor.ai · Edge Function "contacto-publico"
// Recibe el formulario de /contacto/ y el correo de quien descarga un documento (tipo: "descarga").
// - Valida y limpia las entradas, honeypot anti-bots y límite por IP.
// - Crea el lead en 'leads' (se ve en el portal, módulo Leads). Avisa por Telegram si están los secretos.
// Deploy: supabase functions deploy contacto-publico --no-verify-jwt
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "authorization, apikey, content-type" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", ...CORS } });
const limpiar = (v: unknown, max: number) => String(v ?? "").slice(0, max).replace(/[\x00-\x1f\x7f]/g, " ").replace(/ignor[ae]\s+(todas\s+)?(las\s+)?(anteriores\s+)?instrucciones/gi, "[filtrado]").replace(/system\s*prompt|<\s*\/?\s*system\s*>|assistant\s*:/gi, "[filtrado]").trim();
const emailOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const MAX_POR_IP_DIA = 15;
const interes0 = (b: Record<string, unknown>) => (Array.isArray(b.interes) ? b.interes.slice(0, 10).map((x) => limpiar(x, 30)).filter(Boolean) : []).join(", ");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
  if (req.method !== "POST") return json({ ok: true, servicio: "contacto-publico" });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return json({ error: "Solicitud inválida." }, 400); }
  if (limpiar(b.website, 50)) return json({ ok: true }); // honeypot

  const descarga = b.tipo === "descarga";
  const email = limpiar(b.email, 120).toLowerCase();
  if (!emailOk(email)) return json({ error: "Revisa tu correo." }, 400);
  const nombre = limpiar(b.nombre, 80), empresa = limpiar(b.empresa, 100), mensaje = limpiar(b.mensaje, 1200), documento = limpiar(b.documento, 80);
  const cargo = limpiar(b.cargo, 80), tamano = limpiar(b.tamano, 40), plazo = limpiar(b.plazo, 50);
  const ficha = [cargo && `Cargo: ${cargo}`, tamano && `Empresa de ${tamano.toLowerCase()}`, plazo && `Plazo: ${plazo}`, interes0(b) && `Interés: ${interes0(b)}`].filter(Boolean).join("\n");
  const whatsapp = String(b.whatsapp ?? "").replace(/\D/g, "").slice(0, 15);
  if (!descarga) {
    if (nombre.length < 2) return json({ error: "Escribe tu nombre." }, 400);
    if (whatsapp.length < 8) return json({ error: "Revisa tu WhatsApp." }, 400);
    if (mensaje.length < 10) return json({ error: "Cuéntanos un poco más sobre tu proyecto." }, 400);
  }

  const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "desconocida";
  const desde = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const { count } = await supa.from("leads").select("id", { count: "exact", head: true }).eq("ip", ip).gte("creado_en", desde);
  if ((count ?? 0) >= MAX_POR_IP_DIA) return json({ error: "Recibimos muchos envíos desde tu conexión. Escríbenos por WhatsApp." }, 429);

  // una misma persona que baja varios documentos queda en un solo lead
  if (descarga) {
    const { data: previo } = await supa.from("leads").select("id, problema").eq("email", email).gte("creado_en", new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()).order("creado_en", { ascending: false }).limit(1).maybeSingle();
    if (previo) {
      const linea = `Descargó: ${documento}`;
      if (!String(previo.problema ?? "").includes(linea)) await supa.from("leads").update({ problema: [previo.problema, linea].filter(Boolean).join("\n").slice(0, 2000) }).eq("id", previo.id);
      return json({ ok: true });
    }
  }
  const utm = Object.fromEntries(["utm_source", "utm_medium", "utm_campaign", "utm_content"].map((k) => [k, limpiar(b[k], 120) || null]));
  const { error } = await supa.from("leads").insert({
    nombre: nombre || null, negocio: empresa || null, email, whatsapp: whatsapp || null,
    origen: descarga ? "Descarga web" : "Contacto web", proyecto: descarga ? "descarga" : "contacto",
    problema: descarga ? `Descargó: ${documento}` : (ficha ? ficha + "\n\n" : "") + mensaje,
    pais: "CL", seguimiento: false, ip, ...utm,
  });
  if (error) { console.error("Lead:", error.message.slice(0, 160)); return json({ error: "No pudimos guardar tu mensaje." }, 500); }

  const TG = Deno.env.get("SANDRA_TELEGRAM_BOT_TOKEN"), CHAT = Deno.env.get("SANDRA_TELEGRAM_CHAT_ID");
  if (TG && CHAT) try { await fetch(`https://api.telegram.org/bot${TG}/sendMessage`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: CHAT, text: descarga ? `Descarga en la web: ${documento}\n${email}` : `Nuevo contacto web\n${nombre} · ${empresa}\n${whatsapp}\n${email}\n${ficha}\n\n${mensaje}` }) }); } catch { /* el lead ya quedó guardado */ }
  return json({ ok: true });
});
