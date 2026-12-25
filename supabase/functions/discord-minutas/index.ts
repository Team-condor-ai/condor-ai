// condor.ai · Edge Function "discord-minutas"
// Bot de Discord para anotar la minuta de una reunión del portal. Usa comandos «/» por webhook
// (Interactions Endpoint): no hay proceso encendido ni se leen los mensajes del servidor.
//
//   /minuta iniciar reunion:…   abre en este canal la minuta de una reunión
//   /anotar texto:… tipo:…      agrega una línea (nota, acuerdo o tarea)
//   /minuta ver                 muestra lo anotado (solo a quien lo pide)
//   /minuta cerrar              deja de anotar en este canal
//
// Seguridad: se verifica la firma Ed25519 de Discord, y solo responde en NUESTRO servidor a quien tenga
// el rol del equipo. Sin esos secretos configurados no hace nada (falla cerrado).
//
// Secrets: DISCORD_PUBLIC_KEY, DISCORD_GUILD_ID, DISCORD_ROL_ID
// Deploy:  supabase functions deploy discord-minutas --no-verify-jwt

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const env = (n: string) => Deno.env.get(n) ?? "";
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));

const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
/** Respuesta a un comando. `privado` = solo la ve quien lo escribió. Nunca menciona a nadie. */
const decir = (content: string, privado = false) =>
  json({ type: 4, data: { content: content.slice(0, 2000), flags: privado ? 64 : 0, allowed_mentions: { parse: [] } } });

const hex = (s: string) => new Uint8Array((s.match(/.{2}/g) ?? []).map((b) => parseInt(b, 16)));

async function firmaValida(req: Request, cuerpo: string): Promise<boolean> {
  const firma = req.headers.get("x-signature-ed25519") ?? "";
  const momento = req.headers.get("x-signature-timestamp") ?? "";
  const publica = env("DISCORD_PUBLIC_KEY");
  if (!firma || !momento || !publica) return false;
  try {
    const clave = await crypto.subtle.importKey("raw", hex(publica), { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify("Ed25519", clave, hex(firma), new TextEncoder().encode(momento + cuerpo));
  } catch {
    return false;
  }
}

const cuando = (iso: string) =>
  new Date(iso).toLocaleString("es-CL", { timeZone: "America/Santiago", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Sugerencias para «reunion»: las de la última semana y las próximas dos, la más cercana primero. */
async function sugerir(buscado: string) {
  const dia = 86400000;
  const { data } = await db.from("reuniones").select("id,titulo,fecha_hora")
    .gte("fecha_hora", new Date(Date.now() - 7 * dia).toISOString())
    .lte("fecha_hora", new Date(Date.now() + 14 * dia).toISOString())
    .limit(200);
  const q = buscado.toLowerCase();
  const lejos = (iso: string) => Math.abs(new Date(iso).getTime() - Date.now());
  return (data ?? [])
    .filter((r) => r.titulo.toLowerCase().includes(q))
    .sort((a, b) => lejos(a.fecha_hora) - lejos(b.fecha_hora))
    .slice(0, 25)
    .map((r) => ({ name: `${cuando(r.fecha_hora)} · ${r.titulo}`.slice(0, 100), value: r.id }));
}

type Opcion = { name: string; value?: string; options?: Opcion[]; focused?: boolean };
const valor = (ops: Opcion[] | undefined, nombre: string) => ops?.find((o) => o.name === nombre)?.value ?? "";

async function abierta(canal: string) {
  const { data } = await db.from("discord_minutas").select("reunion_id, reuniones(titulo, notas)").eq("canal_id", canal).maybeSingle();
  if (!data) return null;
  const r = data.reuniones as unknown as { titulo: string; notas: string | null };
  return { reunion: data.reunion_id as string, titulo: r.titulo, notas: r.notas ?? "" };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Método no permitido", { status: 405 });
  const cuerpo = await req.text();
  if (!(await firmaValida(req, cuerpo))) return new Response("Firma inválida", { status: 401 });

  const i = JSON.parse(cuerpo);
  if (i.type === 1) return json({ type: 1 }); // PING de Discord

  const permitido = !!env("DISCORD_GUILD_ID") && i.guild_id === env("DISCORD_GUILD_ID") &&
    !!env("DISCORD_ROL_ID") && (i.member?.roles ?? []).includes(env("DISCORD_ROL_ID"));

  if (i.type === 4) { // autocompletar
    const escrito = (i.data.options?.[0]?.options as Opcion[] | undefined)?.find((o) => o.focused)?.value ?? "";
    return json({ type: 8, data: { choices: permitido ? await sugerir(escrito) : [] } });
  }
  if (i.type !== 2) return new Response("No soportado", { status: 400 });
  if (!permitido) return decir("Este bot es solo para el equipo de Cóndor.", true);

  const autor: string = i.member.nick || i.member.user.global_name || i.member.user.username;
  const canal: string = i.channel_id;

  try {
    if (i.data.name === "anotar") {
      const m = await abierta(canal);
      if (!m) return decir("No hay una minuta abierta en este canal. Usa `/minuta iniciar`.", true);
      const texto = valor(i.data.options, "texto");
      const tipo = valor(i.data.options, "tipo") || "nota";
      const { error } = await db.rpc("reunion_minuta_anotar", { p_reunion: m.reunion, p_texto: texto, p_tipo: tipo, p_autor: autor });
      if (error) throw error;
      const marca = tipo === "acuerdo" ? "**Acuerdo** · " : tipo === "tarea" ? "**Tarea** · " : "";
      return decir(`${marca}${texto}\n-# Anotado por ${autor} en «${m.titulo}»`);
    }

    const sub: Opcion = i.data.options[0];
    if (sub.name === "iniciar") {
      const id = valor(sub.options, "reunion");
      if (!/^[0-9a-f-]{36}$/i.test(id)) return decir("Elige la reunión de la lista de sugerencias.", true);
      const { data: r } = await db.from("reuniones").select("titulo,fecha_hora").eq("id", id).maybeSingle();
      if (!r) return decir("No encontré esa reunión.", true);
      const { error } = await db.from("discord_minutas").upsert({ canal_id: canal, reunion_id: id, abierta_por: autor, abierta_en: new Date().toISOString() });
      if (error) throw error;
      return decir(`Minuta abierta: **${r.titulo}** (${cuando(r.fecha_hora)}).\nAnota con \`/anotar\`. Al terminar, \`/minuta cerrar\`.`);
    }

    const m = await abierta(canal);
    if (!m) return decir("No hay una minuta abierta en este canal.", true);
    if (sub.name === "ver") {
      const todo = m.notas || "Todavía no hay nada anotado.";
      // Discord corta en 2000 caracteres: se muestra el final, y el resto está en el portal.
      const recorte = todo.length > 1800 ? "… (completa en el portal)\n" + todo.slice(-1800) : todo;
      return decir(`**${m.titulo}**\n${recorte}`, true);
    }
    const { error } = await db.from("discord_minutas").delete().eq("canal_id", canal);
    if (error) throw error;
    const lineas = m.notas ? m.notas.split("\n").length : 0;
    return decir(`Minuta cerrada: **${m.titulo}** (${lineas} línea${lineas === 1 ? "" : "s"}). Queda en el portal, en «Próximas reuniones».`);
  } catch (e) {
    console.error("discord-minutas", e);
    return decir("No pude hacerlo. Inténtalo de nuevo.", true);
  }
});
