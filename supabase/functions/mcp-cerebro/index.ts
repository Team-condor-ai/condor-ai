// condor.ai · Edge Function "mcp-cerebro"
//
// El Cerebro de Cóndor como servidor MCP remoto (HTTP). Cada persona del
// equipo conecta SU Claude con una línea y todos leen y escriben la misma
// base en el acto — sin clonar nada ni esperar una sincronización.
//
//   claude mcp add --transport http cerebro-condor \
//     https://<proyecto>.supabase.co/functions/v1/mcp-cerebro \
//     --header "Authorization: Bearer <tu token del portal>"
//
// AUTENTICACIÓN: token personal (sale del portal con `cerebro-token`, que sí
// valida la sesión real). Acá nunca se acepta un JWT de Supabase. El token se
// guarda hasheado y se vuelve a comprobar que la persona siga en `admins`.
// AUTORÍA: la pone esta función con el dueño del token, nunca el cliente.
// CONCURRENCIA: guardar una nota que ya existe exige `version_esperada`; si
// otra persona editó antes, se rechaza y se pide leer de nuevo (nadie pisa a nadie).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type, x-clave, mcp-session-id, mcp-protocol-version",
};
const json = (d: unknown, status = 200) =>
  new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json", ...cors } });

// Carpetas del vault que viven en la base (08-skills es documentación ajena; _personal nunca sube).
import { CARPETAS, SECRETOS, SECRETOS_BASE, MAX_BYTES_NOTA, AVISO_BYTES_NOTA, APILA_ACTUALIZACION, sinFuente, tipoCompatible, TIPOS_POR_CARPETA } from "../_shared/reglas-cerebro.ts";
const TIPOS = ["feedback", "project", "reference", "user"];
const ESTADOS = ["vigente", "historial"];

// Datos personales: se avisa (el cliente va tapado como <correo> / <tel>).
const PERSONALES: [RegExp, string][] = [
  [/[\w.+-]+@(?!condorai\.cl|teamcondorcl\.com)[\w-]+\.[\w.-]+/, "correo (se tapa como <correo>)"],
  [/(?<![\d<])\+?(?!56)\d{1,3}[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{3,4}(?!\d)/, "teléfono (se tapa como <tel>)"],
];

// Señales de que el texto es personal de alguien (no del equipo): se avisa para que vaya a la memoria personal.
const PARECE_PERSONAL: RegExp = /\b(mi esposa|mi esposo|mi pareja|mi polola|mi pololo|mis hijos|mi hijo|mi hija|mi familia|mi salud|mi sueldo|mi médico|mi diagnóstico|mi cumpleaños|mi arriendo|mi tarjeta)\b/i;
const RUT: RegExp = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/;

type Nota = {
  ruta: string; nombre?: string; descripcion: string; tipo: string; fecha?: string; fuente?: string;
  estado?: string; etiquetas?: string[]; cuerpo: string;
};

/** Reglas de la guía «Cómo agregar una nota al cerebro». errores = bloquean; avisos = se informan. */
function validar(n: Nota, nueva = false): { errores: string[]; avisos: string[] } {
  const errores: string[] = [], avisos: string[] = [];
  const ruta = String(n.ruta ?? "");
  if (!ruta.endsWith(".md")) errores.push("La ruta debe terminar en .md");
  if (/(^\/|\.\.|\\)/.test(ruta)) errores.push("Ruta inválida (sin / inicial, .. ni \\)");
  const carpeta = ruta.split("/")[0];
  if (ruta.includes("/") === false || !CARPETAS.includes(carpeta))
    errores.push(`La nota va dentro de una de estas carpetas: ${CARPETAS.join(", ")}`);
  const stem = ruta.split("/").pop()?.replace(/\.md$/, "") ?? "";
  if (/[\\/:*?"<>|]/.test(stem)) errores.push('El nombre no puede llevar \\ / : * ? " < > |');
  if (stem.length > 120) errores.push("Nombre de archivo demasiado largo (máx. 120)");
  if (n.nombre && n.nombre !== stem) errores.push(`name debe ser igual al archivo («${stem}»)`);
  if (!n.descripcion || n.descripcion.trim().length < 15) errores.push("description: una línea que diga qué dice y cuándo usarla (mín. 15 letras)");
  if (n.descripcion && n.descripcion.includes("\n")) errores.push("description debe ser una sola línea");
  if (n.descripcion && n.descripcion.trim().toLowerCase() === stem.trim().toLowerCase()) avisos.push("La description repite el título: di cuándo usar la nota");
  if (!TIPOS.includes(n.tipo)) errores.push(`type debe ser uno de: ${TIPOS.join(", ")}`);
  if (n.estado && !ESTADOS.includes(n.estado)) errores.push("estado debe ser vigente o historial");
  if (n.fecha && !/^\d{4}-\d{2}-\d{2}$/.test(n.fecha)) errores.push("date con formato AAAA-MM-DD");
  if (sinFuente(n.fuente)) {
    if (nueva && !ruta.startsWith("08-skills/")) errores.push("fuente: toda nota nueva dice de dónde sale el dato (reunión con X, prueba propia, commit, enlace)");
    else avisos.push("Sin fuente: di de dónde sale el dato");
  }
  if (nueva && CARPETAS.includes(carpeta) && !tipoCompatible(carpeta, n.tipo))
    errores.push(`En ${carpeta} el type debe ser ${TIPOS_POR_CARPETA[carpeta].join(" o ")} (recibí «${n.tipo}»). Si es otra cosa, va en otra carpeta`);
  if (!n.cuerpo || n.cuerpo.trim().length < 40) errores.push("El cuerpo está vacío o es demasiado corto");
  const todo = `${n.cuerpo ?? ""}\n${n.descripcion ?? ""}\n${n.fuente ?? ""}`;
  for (const [re, que] of (ruta.startsWith("08-skills/") ? SECRETOS_BASE : SECRETOS)) if (re.test(todo)) errores.push(`Contiene un secreto: ${que}. Las claves viven en el Portal → Biblioteca, nunca en una nota`);
  for (const [re, que] of PERSONALES) if (re.test(todo)) avisos.push(`Parece haber un dato personal: ${que}`);
  if (RUT.test(todo)) avisos.push("Parece haber un RUT: es un dato personal, no va en el cerebro del equipo (tápalo o quítalo)");
  if (PARECE_PERSONAL.test(todo)) avisos.push("Esto parece algo PERSONAL de alguien (familia, salud, sueldo…): no es del equipo. Quítalo de aquí y guárdalo en tu memoria personal");
  const bytes = new TextEncoder().encode(n.cuerpo ?? "").length;
  if (bytes > MAX_BYTES_NOTA) errores.push(`La nota pesa ${Math.round(bytes / 1000)} KB (máx. ${MAX_BYTES_NOTA / 1000} KB): divídela en varias notas enlazadas`);
  else if (bytes > AVISO_BYTES_NOTA) avisos.push(`La nota pesa ${Math.round(bytes / 1000)} KB: tapa a las demás y gasta contexto; conviene dividirla`);
  if (n.estado === "historial" && !/\[\[[^\]]+\]\]/.test((n.cuerpo ?? "").slice(0, 700))) avisos.push("Nota en historial sin «Reemplazada por [[nota vigente]]» al inicio: sin ese enlace nadie sabe cuál rige hoy");
  if (((n.cuerpo ?? "").match(new RegExp(APILA_ACTUALIZACION.source, "gi")) ?? []).length >= 2) avisos.push("La nota apila varias «Actualización AAAA-MM-DD»: reemplaza lo que cambió en vez de agregar capas (lo anterior queda en el historial de versiones)");
  const lineas = (n.cuerpo ?? "").split("\n").length;
  if (lineas > 150) avisos.push(`La nota tiene ${lineas} líneas: pasadas 150, conviene dividirla`);
  if (!/\[\[[^\]]+\]\]/.test(n.cuerpo ?? "")) avisos.push("Sin enlaces [[…]]: enlaza al menos una nota relacionada");
  return { errores, avisos };
}

const nombreDe = (s: unknown) => String(s ?? "").replace(/\s*<.*>/, "").trim();
/** «subida por X» o «importada del vault (autor original sin registrar)»; «editada por Y» solo si es otra persona. */
const autoria = (n: Record<string, unknown>) => {
  const creador = nombreDe(n.creado_por), editor = nombreDe(n.actualizado_por);
  const base = n.origen === "importada" ? "importada del vault (autor original sin registrar)" : `subida por ${creador || "—"}`;
  return base + (editor && editor !== creador ? `, editada por ${editor}` : "");
};

const BUCKET_ADJ = "cerebro-adjuntos";
const MAX_IMG = 4 * 1024 * 1024;
const NOMBRE_IMG = /^[A-Za-z0-9._ -]{1,80}\.(png|jpe?g|webp|gif)$/i;
function mimeDe(b: Uint8Array): string | null {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return "image/gif";
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return "image/webp";
  return null;
}
const aBase64 = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

async function adjuntar(sb: any, quien: string, a: any) {
  const ruta = String(a.nota ?? ""), nombre = String(a.nombre ?? "").trim(), desc = String(a.descripcion ?? "").trim();
  if (!NOMBRE_IMG.test(nombre)) return txt("nombre: letras, números, espacio, punto, guion; hasta 80 caracteres y termina en .png, .jpg, .webp o .gif", true);
  if (desc.length < 20) return txt("descripcion: di qué se ve y transcribe el texto o los datos importantes (mín. 20 letras). Es lo que hace la imagen buscable.", true);
  if (desc.length > 1500) return txt("descripcion: máximo 1.500 letras. Lo largo va en el cuerpo de la nota.", true);
  const sec = SECRETOS.find(([re]) => re.test(desc));
  if (sec) return txt(`La descripción contiene un secreto: ${sec[1]}. Las claves no van en el cerebro, ni escritas ni en una captura.`, true);
  const { data: n } = await sb.from("cerebro_notas").select("ruta,cuerpo,version").eq("ruta", ruta).maybeSingle();
  if (!n) return txt(`La nota ${ruta} no existe: crea primero la nota y luego adjunta la imagen.`, true);
  const { count } = await sb.from("cerebro_adjuntos").select("id", { count: "exact", head: true }).eq("nota_ruta", ruta);
  if ((count ?? 0) >= 30) return txt("Esa nota ya tiene 30 imágenes: usa otra nota.", true);
  let bytes: Uint8Array;
  try { bytes = Uint8Array.from(atob(String(a.datos_base64 ?? "").replace(/^data:[^,]*,/, "").replace(/\s+/g, "")), (c) => c.charCodeAt(0)); }
  catch { return txt("datos_base64 no es base64 válido.", true); }
  if (!bytes.length || bytes.length > MAX_IMG) return txt(`La imagen pesa ${(bytes.length / 1048576).toFixed(1)} MB: el máximo es 4 MB. Comprímela o redúcela.`, true);
  const mime = mimeDe(bytes);
  if (!mime) return txt("El archivo no es una imagen png, jpg, webp o gif (se revisa el contenido, no la extensión).", true);
  const sha = hex(await crypto.subtle.digest("SHA-256", bytes));
  const archivo = `${sha.slice(0, 2)}/${sha}`;
  const { data: igual } = await sb.from("cerebro_adjuntos").select("nombre").eq("nota_ruta", ruta).eq("sha256", sha).maybeSingle();
  if (igual) return txt(`Esa misma imagen ya está en la nota como «${igual.nombre}».`, true);
  const { error: eup } = await sb.storage.from(BUCKET_ADJ).upload(archivo, bytes, { contentType: mime, upsert: true });
  if (eup) return txt("No se pudo guardar el archivo: " + eup.message, true);
  const { error: ein } = await sb.from("cerebro_adjuntos").insert({ nota_ruta: ruta, nombre, archivo, mime, bytes: bytes.length, sha256: sha, descripcion: desc, creado_por: quien });
  if (ein) return txt(ein.code === "23505" ? `La nota ya tiene una imagen llamada «${nombre}»: usa otro nombre.` : "Error al registrar la imagen: " + ein.message, true);
  // La descripción queda en el cuerpo de la nota: así la búsqueda la encuentra y quien lea la nota sabe qué muestra.
  const crlf = n.cuerpo.includes("\r\n"), nl = crlf ? "\r\n" : "\n";
  let cuerpo: string = n.cuerpo.replace(/\s+$/, "");
  if (!/^##\s+Imágenes\s*$/m.test(cuerpo)) cuerpo += nl + nl + "## Imágenes";
  cuerpo += nl + `- ![${nombre}](adjunto:${nombre}) — ${desc.replace(/\s+/g, " ")}` + nl;
  const { data: upd } = await sb.from("cerebro_notas").update({ cuerpo, actualizado_por: quien, fecha: new Date().toISOString().slice(0, 10) }).eq("ruta", ruta).eq("version", n.version).select("version");
  return txt(`Imagen guardada: «${nombre}» en ${ruta} (${(bytes.length / 1024).toFixed(0)} KB, ${mime}).` + (upd?.length ? ` Nota actualizada (versión ${upd[0].version}).` : " La nota cambió mientras tanto: la imagen quedó adjunta pero su línea no se agregó al cuerpo; léela y agrégala con cerebro_editar."));
}

async function verAdjuntos(sb: any, a: any) {
  const ruta = String(a.nota ?? "");
  const { data: filas } = await sb.from("cerebro_adjuntos").select("nombre,descripcion,mime,bytes,archivo,creado_por,creado_en").eq("nota_ruta", ruta).order("creado_en");
  if (!filas?.length) return txt(`La nota ${ruta} no tiene imágenes.`);
  if (!a.nombre) return txt(`${filas.length} imagen(es) en ${ruta}:\n` + filas.map((f: any) => `- ${f.nombre} (${Math.round(f.bytes / 1024)} KB) — ${f.descripcion}`).join("\n") + "\nPide una con cerebro_ver(nota, nombre) para mirarla.");
  const f = filas.find((x: any) => x.nombre === a.nombre);
  if (!f) return txt(`No hay una imagen «${a.nombre}» en esa nota. Disponibles: ${filas.map((x: any) => x.nombre).join(", ")}`, true);
  const { data: blob, error } = await sb.storage.from(BUCKET_ADJ).download(f.archivo);
  if (error || !blob) return txt("No se pudo leer el archivo: " + (error?.message ?? "vacío"), true);
  const datos = aBase64(new Uint8Array(await blob.arrayBuffer()));
  return { content: [{ type: "image", data: datos, mimeType: f.mime }, { type: "text", text: `${f.nombre} — ${f.descripcion}` }] };
}

/** Solo para notas nuevas: nombre único (los [[enlaces]] se resuelven por nombre) y aviso de notas parecidas (para ampliar en vez de duplicar). */
async function chequeosDeNota(sb: any, n: Nota, v: { errores: string[]; avisos: string[] }) {
  const stem = n.ruta.split("/").pop()?.replace(/\.md$/, "") ?? "";
  const { data: mismas } = await sb.from("cerebro_notas").select("ruta").eq("nombre", stem).neq("ruta", n.ruta).limit(3);
  if (mismas?.length) v.errores.push(`Ya hay una nota con ese nombre: ${mismas.map((m: { ruta: string }) => m.ruta).join(", ")}. Los enlaces [[…]] se resuelven por nombre: cámbialo, o amplía la que existe`);
  const { data: parecidas } = await sb.rpc("cerebro_buscar", { consulta: stem.replace(/["']/g, " "), tipo_f: null, prefijo: null, lim: 3 });
  const ps = ((parecidas ?? []) as { ruta: string; estado: string }[]).filter((p) => p.ruta !== n.ruta && p.estado !== "historial");
  if (ps.length) v.avisos.push(`Hay notas con un título parecido: ${ps.map((p) => p.ruta).join(" · ")}. Si dicen lo mismo, amplía una en vez de crear otra`);
}

const q = (s: string) => JSON.stringify(s);
const conEncabezado = (n: Record<string, unknown>) =>
  `---\nname: ${n.nombre}\ndescription: ${q(String(n.descripcion))}\ntype: ${n.tipo}\ndate: ${n.fecha}\nfuente: ${q(String(n.fuente))}\n` +
  `estado: ${n.estado}\n${(n.etiquetas as string[])?.length ? `tags: [${(n.etiquetas as string[]).join(", ")}]\n` : ""}---\n\n${n.cuerpo}`;

async function sha256(s: string) {
  const b = new TextEncoder().encode(s);
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", b)), (x) => x.toString(16).padStart(2, "0")).join("");
}

const INSTRUCCIONES = `Cerebro de Cóndor: la memoria compartida del equipo (reglas, errores, métodos, clientes, marca).
- BUSCA antes de responder que algo no se sabe o antes de crear una nota: cerebro_buscar. Lee varias notas en UNA llamada con cerebro_leer (hasta 20 rutas).
- ¿Equipo o personal? Aquí va SOLO lo que le sirve a otra persona del equipo y está verificado con fuente (Cóndor, clientes, métodos, errores, reglas de cómo trabajamos todos). Lo que es de una persona (cómo le gusta que Claude trabaje con ella, su rol y contexto, borradores, apuntes, ideas sin probar, agenda) va a SU memoria personal, no aquí. Datos sensibles (salud, familia, dinero) y claves no van a ninguno. En duda: memoria personal primero; se sube aquí cuando esté verificado.
- Para guardar: sigue «Cómo agregar una nota al cerebro» (00-condor). Una idea por nota; si ya existe, léela y amplíala (pasa version_esperada), no dupliques.
- Nunca guardes claves, tokens ni datos personales de clientes (van en el Portal → Biblioteca). Si falta un dato, no lo inventes: pregunta o márcalo «no verificado».
- Para cambiar una nota que ya existe usa cerebro_editar (reemplazos o agregar texto) en vez de reescribirla entera; antes de cambiar o reorganizar una nota, mira cerebro_backlinks para saber qué otras notas la usan.
- MANTÉN LA NOTA VIGENTE, no una bitácora: al actualizar, REEMPLAZA lo que cambió (reemplazos) en vez de agregar capas con fecha debajo; lo viejo ya queda en el historial de versiones (cerebro_historial). Cada edición deja la fecha de la nota en hoy.
- Si una nota quedó superada por otra, márcala con estado="historial" en cerebro_editar y pon al inicio «Reemplazada por [[nota vigente]]». La búsqueda manda las notas históricas al final.
- IMÁGENES: cerebro_adjuntar guarda una captura, diagrama o foto en una nota (con una descripción que transcribe lo importante: es lo que la búsqueda encuentra) y cerebro_ver la lista o te la muestra. Nunca subas imágenes con claves ni datos de personas del cliente: el servidor no puede revisar el contenido de una imagen.
- Si cerebro_guardar o cerebro_editar responden conflicto, otra persona editó antes: vuelve a leer la nota y reaplica tu cambio.`;

const HERRAMIENTAS = [
  { name: "cerebro_buscar", description: "Busca en el cerebro por palabras o frase entre comillas. Devuelve ruta, descripción y un fragmento. Úsala ANTES de decir que algo no se sabe. Por defecto NO incluye las skills (08-skills: manuales de herramientas y skills instaladas): para buscar ahí pasa carpeta=\"08-skills\" (o carpeta=\"08-skills/cloudflare\").",
    inputSchema: { type: "object", properties: { consulta: { type: "string" }, tipo: { type: "string", enum: TIPOS }, carpeta: { type: "string", description: "Prefijo de ruta, p. ej. 09-clientes/delta-force" }, limite: { type: "integer", minimum: 1, maximum: 50 } }, required: ["consulta"] } },
  { name: "cerebro_leer", description: "Lee hasta 20 notas completas por ruta, con su versión (necesaria para editar).",
    inputSchema: { type: "object", properties: { rutas: { type: "array", items: { type: "string" }, maxItems: 20 } }, required: ["rutas"] } },
  { name: "cerebro_listar", description: "Lista las notas (ruta, descripción, tipo, fecha), opcionalmente dentro de una carpeta.",
    inputSchema: { type: "object", properties: { carpeta: { type: "string" }, limite: { type: "integer", minimum: 1, maximum: 500 } } } },
  { name: "cerebro_guardar", description: "Crea o actualiza una nota. Para actualizar, pasa version_esperada (la que devolvió cerebro_leer). Rechaza secretos y notas nuevas de tipo «user» (esas son personales: van a la memoria personal) y avisa de datos personales o de textos que parecen personales. No borra.",
    inputSchema: { type: "object", properties: {
      ruta: { type: "string", description: "carpeta/nombre.md, p. ej. 02-errores/Incidentes/El bot inventó un precio.md" },
      descripcion: { type: "string" }, tipo: { type: "string", enum: TIPOS }, fuente: { type: "string" }, cuerpo: { type: "string", description: "Markdown SIN encabezado" },
      fecha: { type: "string" }, estado: { type: "string", enum: ESTADOS }, etiquetas: { type: "array", items: { type: "string" } },
      version_esperada: { type: "integer", description: "Obligatoria si la nota ya existe" } },
      required: ["ruta", "descripcion", "tipo", "fuente", "cuerpo"] } },
  { name: "cerebro_editar", description: "Edita una nota SIN reescribirla entera: reemplaza fragmentos exactos y/o agrega texto al final o al inicio. Exige version_esperada (la de cerebro_leer). Cada fragmento a buscar debe aparecer UNA sola vez (o pasa todas=true). Si algo falla, no se cambia nada. Mismas protecciones que cerebro_guardar.",
    inputSchema: { type: "object", properties: {
      ruta: { type: "string" }, version_esperada: { type: "integer" },
      reemplazos: { type: "array", description: "Se aplican en orden", items: { type: "object", properties: { buscar: { type: "string" }, por: { type: "string", description: "Texto nuevo (vacío = borrar el fragmento)" }, todas: { type: "boolean" } }, required: ["buscar", "por"] } },
      agregar: { type: "string", description: "Texto que se añade al final de la nota" }, agregar_al_inicio: { type: "string", description: "Texto que se añade al inicio del cuerpo" },
      estado: { type: "string", enum: ESTADOS, description: "Cambia el estado de la nota: historial = superada por otra (la búsqueda la manda al final); vigente = rige hoy" },
      descripcion: { type: "string", description: "Opcional: nueva descripción" } },
      required: ["ruta", "version_esperada"] } },
  { name: "cerebro_backlinks", description: "Qué notas enlazan a esta (entrantes) y a cuáles enlaza ella (salientes), según los [[enlaces]]. Sirve para saber qué se afecta antes de cambiar una nota y para encontrar notas relacionadas.",
    inputSchema: { type: "object", properties: { ruta: { type: "string" }, direccion: { type: "string", enum: ["entrantes", "salientes", "ambas"], description: "Por defecto: ambas" } }, required: ["ruta"] } },
  { name: "cerebro_skills", description: "Lista las skills instalables del cerebro (nombre, qué hace, versión) y dice cómo instalarlas en este PC. Para LEER una skill sin instalarla usa cerebro_leer sobre 08-skills/<skill>/SKILL.md.",
    inputSchema: { type: "object", properties: {} } },
  { name: "cerebro_historial", description: "Versiones anteriores de una nota (quién y cuándo), para entender un cambio o recuperar texto.",
    inputSchema: { type: "object", properties: { ruta: { type: "string" }, limite: { type: "integer", minimum: 1, maximum: 30 } }, required: ["ruta"] } },,
  { name: "cerebro_adjuntar", description: "Guarda una IMAGEN (png, jpg, webp o gif, hasta 4 MB) en una nota existente. Exige una descripción de al menos 20 letras: di qué se ve y TRANSCRIBE el texto o los datos importantes de la imagen; esa descripción se agrega a la nota y es lo que la búsqueda encuentra. Nunca subas capturas con claves, tokens ni datos de personas del cliente. No hay forma de borrar desde el MCP.",
    inputSchema: { type: "object", required: ["nota", "nombre", "descripcion", "datos_base64"], properties: {
      nota: { type: "string", description: "Ruta de la nota que la lleva (debe existir)" }, nombre: { type: "string", description: "Nombre del archivo, p. ej. panel-comerciales.png" },
      descripcion: { type: "string" }, datos_base64: { type: "string", description: "Contenido de la imagen en base64, sin el prefijo data:" } } } },
  { name: "cerebro_ver", description: "Ver las imágenes de una nota. Sin «nombre» lista las imágenes de la nota con su descripción; con «nombre» te devuelve la imagen para que la mires.",
    inputSchema: { type: "object", required: ["nota"], properties: { nota: { type: "string" }, nombre: { type: "string" } } } }
];

// ───────── Skills instalables ─────────
// Cada skill se guarda completa (todos sus archivos, en base64 para esquivar el firewall) y se instala con
// scripts/skills-cerebro.mjs (o la línea del portal). Los .md además quedan como notas de 08-skills.
const SKILL_MAX_BYTES = 8 * 1024 * 1024;
const TEXTO_EXT = /\.(md|py|json|txt|css|html|sql|js|mjs|ts|tsx|yml|yaml|toml|csv|svg|sh|ps1)$/i;
const IGNORAR = /(^|\/)(__pycache__|node_modules|\.git|\.trash|\.respaldo[^/]*)(\/|$)|\.pyc$|(^|\/)\.env/i;

function dec(b64: string): Uint8Array { return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); }

function descripcionDeSkill(md: string): string {
  const fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const bloque = fm ? fm[1] : "";
  const m = bloque.match(/^description:\s*(.*)$/m);
  let d = (m?.[1] ?? "").trim();
  if (/^[>|][+-]?$/.test(d)) { // YAML en varias líneas
    const resto = bloque.slice((m!.index ?? 0) + m![0].length).split(/\r?\n/).slice(1);
    const lineas: string[] = []; for (const l of resto) { if (/^\s+\S/.test(l)) lineas.push(l.trim()); else break; }
    d = lineas.join(" ");
  }
  d = d.replace(/^["']|["']$/g, "");
  return d || (md.match(/^#\s+(.+)$/m)?.[1] ?? "").trim();
}

function notaDeSkill(skill: string, ruta: string, texto: string) {
  const sinEnc = texto.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, "");
  const stem = ruta.split("/").pop()!.replace(/\.md$/, "");
  const esSkill = ruta === "SKILL.md";
  let desc = esSkill ? descripcionDeSkill(texto) : (texto.match(/^description:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? (sinEnc.match(/^#\s+(.+)$/m)?.[1] ?? "").trim());
  if (desc.replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ]/g, "").length < 15) desc = `Archivo «${stem}» de la skill ${skill}: referencia que se carga cuando la skill lo necesita`;
  return { ruta: `08-skills/${skill}/${ruta}`, nombre: stem, descripcion: desc.slice(0, 600), tipo: "reference", fecha: new Date().toISOString().slice(0, 10),
    fuente: `skill ${skill}, instalada desde el cerebro`, estado: "vigente", etiquetas: ["skill", skill], cuerpo: sinEnc };
}

// deno-lint-ignore no-explicit-any
async function rutaSkills(sb: any, quien: string, req: Request, nombre?: string) {
  if (req.method === "GET" && !nombre) {
    const { data, error } = await sb.from("cerebro_skills").select("skill,descripcion,version,n_archivos,bytes,actualizado_por,actualizado_en").order("skill");
    if (error) return json({ error: error.message }, 500);
    return json({ skills: data });
  }
  if (!nombre) return json({ error: "falta el nombre de la skill" }, 400);
  if (req.method === "GET") {
    const { data, error } = await sb.from("cerebro_skills").select("*").eq("skill", nombre).maybeSingle();
    if (error) return json({ error: error.message }, 500);
    if (!data) return json({ error: "esa skill no existe en el cerebro" }, 404);
    return json(data);
  }
  if (req.method !== "POST") return json({ error: "método no permitido" }, 405);
  // Subir o actualizar una skill completa: { archivos: [{ruta, b64}], version_esperada? }
  let cuerpo: any; try { cuerpo = await req.json(); } catch { return json({ error: "JSON inválido" }, 400); }
  const archivos: { ruta: string; b64: string }[] = cuerpo?.archivos ?? [];
  if (!/^[a-z0-9][a-z0-9._-]{1,60}$/.test(nombre)) return json({ error: "nombre de skill inválido (minúsculas, números y guiones)" }, 400);
  const errores: string[] = []; let bytes = 0; const vistos = new Set<string>(); const limpios: { ruta: string; b64: string }[] = []; const notas: any[] = [];
  for (const f of archivos) {
    const ruta = String(f?.ruta ?? "").replace(/\\/g, "/");
    if (!ruta || ruta.startsWith("/") || /(^|\/)\.\.(\/|$)|^[A-Za-z]:/.test(ruta)) { errores.push(`ruta no permitida: ${ruta}`); continue; }
    if (IGNORAR.test(ruta)) continue;
    if (vistos.has(ruta)) { errores.push(`archivo repetido: ${ruta}`); continue; }
    vistos.add(ruta);
    let b: Uint8Array; try { b = dec(String(f.b64 ?? "")); } catch { errores.push(`${ruta}: contenido inválido`); continue; }
    bytes += b.length;
    if (TEXTO_EXT.test(ruta)) {
      const texto = new TextDecoder().decode(b);
      const sec = SECRETOS_BASE.find(([re]) => re.test(texto));
      if (sec) { errores.push(`${ruta}: contiene un secreto (${sec[1]}). Las claves van en variables de entorno o en el Portal → Biblioteca`); continue; }
      if (/\.md$/i.test(ruta)) notas.push(notaDeSkill(nombre, ruta, texto));
    }
    limpios.push({ ruta, b64: f.b64 });
  }
  if (!vistos.has("SKILL.md")) errores.push("falta SKILL.md en la raíz de la skill");
  if (bytes > SKILL_MAX_BYTES) errores.push(`la skill pesa ${(bytes / 1048576).toFixed(1)} MB y el máximo es 8 MB`);
  if (errores.length) return json({ error: "No se subió:\n- " + errores.join("\n- ") }, 422);
  const skillMd = limpios.find((f) => f.ruta === "SKILL.md")!;
  const descripcion = descripcionDeSkill(new TextDecoder().decode(dec(skillMd.b64)));
  if (descripcion.length < 15) return json({ error: "SKILL.md necesita un encabezado con `description:` que diga qué hace y cuándo usarla" }, 422);

  const { data: ya } = await sb.from("cerebro_skills").select("version,actualizado_por").eq("skill", nombre).maybeSingle();
  const fila = { skill: nombre, descripcion, archivos: limpios, n_archivos: limpios.length, bytes, actualizado_por: quien };
  let version = 1;
  if (!ya) {
    const { error } = await sb.from("cerebro_skills").insert({ ...fila, creado_por: quien });
    if (error) return json({ error: error.message }, 500);
  } else {
    if (cuerpo.version_esperada == null) return json({ error: `La skill ya existe (versión ${ya.version}, subida por ${ya.actualizado_por ?? "—"}). Instálala primero y sube con version_esperada=${ya.version}.` }, 409);
    const { data: upd, error } = await sb.from("cerebro_skills").update(fila).eq("skill", nombre).eq("version", cuerpo.version_esperada).select("version");
    if (error) return json({ error: error.message }, 500);
    if (!upd?.length) return json({ error: `CONFLICTO: ${ya.actualizado_por ?? "otra persona"} actualizó esta skill (ahora versión ${ya.version}, tú tenías la ${cuerpo.version_esperada}). Instálala de nuevo y reaplica tu cambio.` }, 409);
    version = upd[0].version;
  }
  // Las notas de lectura se mantienen al día con la skill
  const buenas = notas.filter((n) => !validar(n).errores.some((e) => e.startsWith("Contiene un secreto") || e.startsWith("Ruta") || e.startsWith("La nota va")))
    .map((n) => ({ ...n, actualizado_por: quien, creado_por: quien }));
  if (buenas.length) await sb.from("cerebro_notas").upsert(buenas, { onConflict: "ruta" });
  return json({ ok: true, skill: nombre, version, archivos: limpios.length, bytes, notas_actualizadas: buenas.length });
}

const txt = (t: string, isError = false) => ({ content: [{ type: "text", text: t }], ...(isError ? { isError: true } : {}) });

// deno-lint-ignore no-explicit-any
async function herramienta(sb: any, quien: string, nombre: string, a: any) {
  const hoy = new Date().toISOString().slice(0, 10);
  if (nombre === "cerebro_buscar") {
    const { data, error } = await sb.rpc("cerebro_buscar", { consulta: String(a.consulta ?? ""), tipo_f: a.tipo ?? null, prefijo: a.carpeta ?? null, lim: a.limite ?? 10 });
    if (error) return txt("Error al buscar: " + error.message, true);
    if (!data?.length) return txt("Sin resultados. Prueba con otras palabras o lista la carpeta con cerebro_listar.");
    return txt(data.map((r: any, i: number) => `${i + 1}. ${r.ruta}\n   ${r.descripcion} [${r.tipo}${r.estado === "historial" ? ", historial" : ""}, ${r.fecha}]\n   …${String(r.fragmento).replace(/\s+/g, " ")}…`).join("\n"));
  }
  if (nombre === "cerebro_leer") {
    const rutas: string[] = (a.rutas ?? []).slice(0, 20);
    if (!rutas.length) return txt("Pasa al menos una ruta.", true);
    const { data, error } = await sb.from("cerebro_notas").select("*").in("ruta", rutas);
    if (error) return txt("Error al leer: " + error.message, true);
    const por = new Map((data ?? []).map((n: any) => [n.ruta, n]));
    return txt(rutas.map((r) => { const n: any = por.get(r);
      return n ? `=== ${n.ruta} · versión ${n.version} · ${autoria(n)} · última edición ${String(n.actualizado_en).slice(0, 10)} por ${nombreDe(n.actualizado_por) || "—"}\n${conEncabezado(n)}` : `=== ${r}\n(no existe)`; }).join("\n\n"));
  }
  if (nombre === "cerebro_listar") {
    let c = sb.from("cerebro_notas").select("ruta,descripcion,tipo,fecha,estado,creado_por,actualizado_por,origen").order("ruta").limit(a.limite ?? 200);
    if (a.carpeta) c = c.like("ruta", String(a.carpeta).replace(/[%_]/g, "") + "%");
    const { data, error } = await c;
    if (error) return txt("Error al listar: " + error.message, true);
    return txt(`${data.length} notas\n` + data.map((n: any) => `- ${n.ruta} — ${n.descripcion} [${n.tipo}, ${n.fecha}${n.estado === "historial" ? ", historial" : ""}] · ${autoria(n)}`).join("\n"));
  }
  if (nombre === "cerebro_historial") {
    const { data, error } = await sb.from("cerebro_historial").select("version,accion,por,en,nota").eq("ruta", a.ruta).order("version", { ascending: false }).limit(a.limite ?? 10);
    if (error) return txt("Error: " + error.message, true);
    if (!data.length) return txt("Sin versiones anteriores.");
    return txt(data.map((h: any) => `v${h.version} · ${h.accion} por ${h.por ?? "—"} · ${String(h.en).slice(0, 16).replace("T", " ")}\n   ${String(h.nota?.cuerpo ?? "").slice(0, 160).replace(/\s+/g, " ")}…`).join("\n"));
  }
  if (nombre === "cerebro_skills") {
    const { data, error } = await sb.from("cerebro_skills").select("skill,descripcion,version,n_archivos,actualizado_por").order("skill");
    if (error) return txt("Error: " + error.message, true);
    return txt(`${data.length} skills en el cerebro\n` + data.map((s: any) => `- ${s.skill} (v${s.version}, ${s.n_archivos} archivos) — ${String(s.descripcion).slice(0, 140)}`).join("\n") +
      "\n\nInstalarlas en este PC (necesita Node):\n  PowerShell:  irm https://condorai.cl/instalar-skills.mjs | node - instalar\n  bash/mac:    curl -s https://condorai.cl/instalar-skills.mjs | node - instalar\n(agrega nombres al final para instalar solo algunas). Se activan al abrir una sesión nueva de Claude.");
  }
  if (nombre === "cerebro_backlinks") {
    const ruta = String(a.ruta ?? ""); const dir = a.direccion ?? "ambas";
    const { data: ex } = await sb.from("cerebro_notas").select("ruta").eq("ruta", ruta).maybeSingle();
    if (!ex) return txt(`La nota ${ruta} no existe.`, true);
    const { data, error } = await sb.rpc("cerebro_enlaces");
    if (error) return txt("Error al leer los enlaces: " + error.message, true);
    const ent = [...new Set<string>((data ?? []).filter((e: any) => e.destino === ruta).map((e: any) => e.origen))].sort();
    const sal = [...new Set<string>((data ?? []).filter((e: any) => e.origen === ruta).map((e: any) => e.destino))].sort();
    const out: string[] = [];
    if (dir !== "salientes") out.push(`Entrantes (${ent.length}) — notas que enlazan a esta:\n` + (ent.map((r) => "- " + r).join("\n") || "(ninguna)"));
    if (dir !== "entrantes") out.push(`Salientes (${sal.length}) — notas a las que esta enlaza:\n` + (sal.map((r) => "- " + r).join("\n") || "(ninguna)"));
    return txt(out.join("\n\n"));
  }
  if (nombre === "cerebro_editar") {
    const ruta = String(a.ruta ?? "");
    if (a.version_esperada == null) return txt("Falta version_esperada (la versión que devolvió cerebro_leer).", true);
    const reemplazos: { buscar: string; por: string; todas?: boolean }[] = a.reemplazos ?? [];
    if (!reemplazos.length && !a.agregar && !a.agregar_al_inicio && !a.descripcion && !a.estado) return txt("No pediste ningún cambio: pasa reemplazos, agregar, agregar_al_inicio, descripcion o estado.", true);
    const { data: n } = await sb.from("cerebro_notas").select("*").eq("ruta", ruta).maybeSingle();
    if (!n) return txt(`La nota ${ruta} no existe. Para crearla usa cerebro_guardar.`, true);
    if (n.version !== a.version_esperada) return txt(`CONFLICTO: ${n.actualizado_por ?? "otra persona"} editó esta nota (ahora versión ${n.version}, tú tenías la ${a.version_esperada}). Vuelve a leerla y reaplica tu cambio sobre esa versión.`, true);
    const crlf = n.cuerpo.includes("\r\n"); // las notas con saltos de línea de Windows se editan respetándolos
    const aj = (s: string) => (crlf ? String(s).replace(/\r?\n/g, "\r\n") : String(s).replace(/\r\n/g, "\n"));
    let cuerpo: string = n.cuerpo;
    for (const [i, r] of reemplazos.entries()) {
      const buscar = aj(r.buscar ?? "");
      if (!buscar) return txt(`Reemplazo ${i + 1}: «buscar» está vacío.`, true);
      const veces = cuerpo.split(buscar).length - 1;
      if (veces === 0) return txt(`Reemplazo ${i + 1}: no encontré ese texto (debe ser exacto, con mayúsculas, tildes y espacios). No se cambió nada.`, true);
      if (veces > 1 && !r.todas) return txt(`Reemplazo ${i + 1}: ese texto aparece ${veces} veces. Agrega más contexto alrededor o pasa todas=true. No se cambió nada.`, true);
      cuerpo = cuerpo.split(buscar).join(aj(r.por ?? ""));
    }
    if (a.agregar_al_inicio) cuerpo = aj(a.agregar_al_inicio).replace(/\s+$/, "") + (crlf ? "\r\n\r\n" : "\n\n") + cuerpo;
    if (a.agregar) cuerpo = cuerpo.replace(/\s+$/, "") + (crlf ? "\r\n\r\n" : "\n\n") + aj(a.agregar).replace(/^\s+/, "") + (crlf ? "\r\n" : "\n");
    const nueva: Nota = { ruta, nombre: n.nombre, descripcion: a.descripcion ? String(a.descripcion).trim() : n.descripcion, tipo: n.tipo, fecha: n.fecha, fuente: n.fuente, estado: a.estado ?? n.estado, etiquetas: n.etiquetas ?? [], cuerpo };
    const v = validar(nueva);
    if (a.agregar && APILA_ACTUALIZACION.test(String(a.agregar)) && !v.avisos.some((x) => x.includes("apila"))) v.avisos.push("Agregaste una «Actualización AAAA-MM-DD» al final: mejor reemplaza lo que cambió (reemplazos) para que la nota diga el estado de hoy; lo anterior queda en el historial");
    if (v.errores.length) return txt("No se guardó:\n- " + v.errores.join("\n- "), true);
    const { data: upd, error } = await sb.from("cerebro_notas").update({ cuerpo, descripcion: nueva.descripcion, estado: nueva.estado, fecha: new Date().toISOString().slice(0, 10), actualizado_por: quien }).eq("ruta", ruta).eq("version", a.version_esperada).select("version");
    if (error) return txt("Error al editar: " + error.message, true);
    if (!upd?.length) return txt("CONFLICTO: alguien guardó justo antes. Vuelve a leer la nota y reaplica el cambio.", true);
    return txt(`Nota editada: ${ruta} (versión ${upd[0].version}). Cambios: ${reemplazos.length} reemplazo(s)${a.agregar ? ", texto agregado al final" : ""}${a.agregar_al_inicio ? ", texto agregado al inicio" : ""}${a.descripcion ? ", descripción nueva" : ""}${a.estado ? `, estado ${a.estado}` : ""}.` + (v.avisos.length ? "\nAvisos:\n- " + v.avisos.join("\n- ") : ""));
  }
  if (nombre === "cerebro_adjuntar") return await adjuntar(sb, quien, a);
  if (nombre === "cerebro_ver") return await verAdjuntos(sb, a);
  if (nombre === "cerebro_guardar") {
    const stem = String(a.ruta ?? "").split("/").pop()?.replace(/\.md$/, "") ?? "";
    const n: Nota = { ruta: a.ruta, nombre: stem, descripcion: String(a.descripcion ?? "").trim(), tipo: a.tipo, fecha: a.fecha ?? hoy,
      fuente: a.fuente, estado: a.estado ?? "vigente", etiquetas: a.etiquetas ?? [], cuerpo: String(a.cuerpo ?? "").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, "") };
    const { data: ya } = await sb.from("cerebro_notas").select("version,actualizado_por,actualizado_en").eq("ruta", n.ruta).maybeSingle();
    const v = validar(n, !ya);
    if (!ya && v.errores.length === 0) await chequeosDeNota(sb, n, v);
    if (n.tipo === "user" && !ya) v.errores.push("type «user» describe a UNA persona (sus gustos, su forma de trabajar): eso va en tu memoria personal, no en el cerebro del equipo. Si es una regla que vale para todos, guárdala como «feedback» escrita como regla de Cóndor, no como gusto de alguien");
    if (v.errores.length) return txt("No se guardó:\n- " + v.errores.join("\n- "), true);
    const fila = { ...n, actualizado_por: quien };
    let res = "";
    if (!ya) {
      const { error } = await sb.from("cerebro_notas").insert({ ...fila, creado_por: quien });
      if (error) return txt("Error al crear: " + error.message, true);
      res = `Nota creada: ${n.ruta} (versión 1)`;
    } else {
      if (a.version_esperada == null) return txt(`La nota ya existe (versión ${ya.version}, editada por ${ya.actualizado_por ?? "—"}). Léela con cerebro_leer, amplía en vez de duplicar y guarda con version_esperada=${ya.version}.`, true);
      const { data: upd, error } = await sb.from("cerebro_notas").update(fila).eq("ruta", n.ruta).eq("version", a.version_esperada).select("version");
      if (error) return txt("Error al actualizar: " + error.message, true);
      if (!upd?.length) return txt(`CONFLICTO: ${ya.actualizado_por ?? "otra persona"} editó esta nota (ahora versión ${ya.version}, tú tenías la ${a.version_esperada}). Vuelve a leerla y reaplica tu cambio sobre esa versión.`, true);
      res = `Nota actualizada: ${n.ruta} (versión ${upd[0].version})`;
    }
    return txt(res + (v.avisos.length ? "\nAvisos:\n- " + v.avisos.join("\n- ") : ""));
  }
  return txt("Herramienta desconocida: " + nombre, true);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url);
  if (url.pathname.endsWith("/salud")) return json({ ok: true });
  const esSkills = /\/skills(\/[^/]+)?$/.test(url.pathname);
  if (req.method === "GET" && !esSkills) return new Response("Cerebro de Cóndor (MCP). Usa POST.", { status: 405, headers: cors });
  if (req.method !== "POST" && !(req.method === "GET" && esSkills)) return json({ error: "método no permitido" }, 405);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const tok = (req.headers.get("x-clave") || (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "")).trim();
  if (!tok.startsWith("cc_")) return json({ error: "token faltante o inválido" }, 401);
  const huella = await sha256(tok);
  const { data: t } = await sb.from("cerebro_tokens").select("email").eq("hash", huella).maybeSingle();
  if (!t) return json({ error: "token inválido o rotado" }, 401);
  const { data: admin } = await sb.from("admins").select("email, nombre").eq("email", t.email).maybeSingle();
  if (!admin) return json({ error: "esta persona ya no está en el equipo" }, 403);
  const quien = admin.nombre ? `${admin.nombre} <${admin.email}>` : admin.email;
  sb.from("cerebro_tokens").update({ ultimo_uso: new Date().toISOString() }).eq("hash", huella).then(() => {});

  if (esSkills) return await rutaSkills(sb, quien, req, url.pathname.match(/\/skills\/([^/]+)$/)?.[1]);

  let cuerpo: any;
  try { cuerpo = await req.json(); } catch { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON inválido" } }, 400); }

  // Carga masiva (importar el vault): POST /importar { notas: [...] }
  if (url.pathname.endsWith("/importar")) {
    const lote: Nota[] = (cuerpo?.notas ?? []).slice(0, 40);
    const malas: string[] = []; const buenas: any[] = [];
    for (const n of lote as (Nota & { cuerpo_b64?: string })[]) {
      // El importador manda el texto en base64 para que el firewall no bloquee notas con código (.exec(, <script, etc.).
      if (n.cuerpo_b64) { n.cuerpo = new TextDecoder().decode(Uint8Array.from(atob(n.cuerpo_b64), (c) => c.charCodeAt(0))); delete n.cuerpo_b64; }
      const stem = String(n.ruta ?? "").split("/").pop()?.replace(/\.md$/, "") ?? "";
      const fila = { ...n, nombre: stem, fecha: n.fecha ?? new Date().toISOString().slice(0, 10), fuente: n.fuente ?? "no registrada", estado: n.estado ?? "vigente", etiquetas: n.etiquetas ?? [], origen: "importada" };
      const v = validar(fila);
      const duros = v.errores.filter((e) => e.startsWith("Contiene un secreto") || e.startsWith("Ruta") || e.startsWith("La nota va"));
      if (duros.length) malas.push(`${n.ruta}: ${duros.join("; ")}`); else buenas.push({ ...fila, actualizado_por: quien, creado_por: quien });
    }
    if (buenas.length) {
      const { error } = await sb.from("cerebro_notas").upsert(buenas, { onConflict: "ruta" });
      if (error) return json({ error: error.message }, 500);
    }
    return json({ importadas: buenas.length, rechazadas: malas });
  }

  const responder = (id: unknown, result: unknown) => json({ jsonrpc: "2.0", id, result });
  const { id, method, params } = cuerpo;
  if (id === undefined) return new Response(null, { status: 202, headers: cors }); // notificación
  if (method === "initialize")
    return responder(id, { protocolVersion: params?.protocolVersion ?? "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "cerebro-condor", version: "1.5.0" }, instructions: INSTRUCCIONES });
  if (method === "ping") return responder(id, {});
  if (method === "tools/list") return responder(id, { tools: HERRAMIENTAS });
  if (method === "tools/call") {
    try { return responder(id, await herramienta(sb, quien, params?.name, params?.arguments ?? {})); }
    catch (e) { return responder(id, txt("Error interno: " + (e as Error).message, true)); }
  }
  return json({ jsonrpc: "2.0", id, error: { code: -32601, message: "método no soportado: " + method } });
});
