// Curador del Cerebro de Cóndor: análisis semanal de QUÉ podría entrar al cerebro y qué no.
//
// Lee la actividad real del equipo en la ventana (por defecto 7 días): commits del repo, notas de reuniones, tareas
// cerradas y notas de clientes; la contrasta con lo que el cerebro ya sabe; y le pide a Claude propuestas con evidencia.
// NO escribe notas: deja propuestas en `cerebro_propuestas` y una persona del equipo las acepta o descarta en el portal.
//
//   Corre en GitHub Actions (.github/workflows/curador-cerebro.yml). Variables:
//     SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY   (secretos del repo; ya existen)
//     DIAS=7  ventana de análisis   |  MODELO  (opcional)
//   Local sin gastar IA:   node scripts/curador-cerebro.mjs --prueba <respuesta.json> [--seco]
//     --prueba usa una respuesta ya hecha del modelo (para probar validación y guardado); --seco no escribe en la base.
//
// Reglas que cumple (de la guía «Cómo agregar una nota al cerebro»): solo lo que sale de evidencia comprobable, nada de
// claves ni datos personales, lo personal no va al equipo, y se prefiere actualizar una nota que crear otra.
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const DIAS = Number(process.env.DIAS || 7);
const SB = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const AK = process.env.ANTHROPIC_API_KEY || "";
const MODELOS = [process.env.MODELO, "claude-sonnet-5-5", "claude-sonnet-4-5", "claude-haiku-4-5"].filter(Boolean);
const args = process.argv.slice(2);
const SECO = args.includes("--seco");
const PRUEBA = args.includes("--prueba") ? args[args.indexOf("--prueba") + 1] : null;
const MAX_PROPUESTAS = 8;

const CARPETAS = ["00-condor", "01-metodo-y-aprendizajes", "02-errores", "03-reglas-de-trabajo", "04-cerebros", "05-medula", "06-estudio-video", "09-clientes"];
const TIPOS = ["feedback", "project", "reference"];
const SECRETOS = [
  /pit-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i, /\bsk-[A-Za-z0-9_-]{20,}/, /\bsb_secret_[A-Za-z0-9_-]{10,}/,
  /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/, /\bgh[pousr]_[A-Za-z0-9]{30,}/, /\bAKIA[0-9A-Z]{16}\b/, /\bxox[abp]-[A-Za-z0-9-]{10,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /\b(?:contraseña|password|passwd)\s*[:=]\s*["']?(?=[^\s"'<>`]*\d)(?=[^\s"'<>`]*[A-Za-z])[^\s"'<>`/…]{8,}/i,
];

const log = (...a) => console.log(...a);
function fallo(m) { console.error("\n" + m + "\n"); process.exit(1); }
if (!PRUEBA && (!SB || !KEY || !AK)) fallo("Faltan SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY o ANTHROPIC_API_KEY.");
if (PRUEBA && !SECO && (!SB || !KEY)) fallo("Para guardar necesito SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (o usa --seco).");

/** Antes de mandar nada a la IA: fuera correos, teléfonos y RUT. */
const tapar = (s) => String(s ?? "")
  .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "<correo>")
  .replace(/(?<![\d<])\+?\d{1,3}[\s-]?\d{3}[\s-]?\d{3}[\s-]?\d{3,4}(?!\d)/g, "<tel>")
  .replace(/\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/g, "<rut>");
const corta = (s, n) => { s = tapar(s).replace(/\s+\n/g, "\n").trim(); return s.length > n ? s.slice(0, n) + "…" : s; };

async function rest(ruta, opciones = {}) {
  const r = await fetch(`${SB}/rest/v1/${ruta}`, { ...opciones, headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json", ...(opciones.headers ?? {}) } });
  if (!r.ok) throw new Error(`${ruta.split("?")[0]} → ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.status === 204 ? null : r.json().catch(() => null);
}

/* ───────────── 1. Señales de la semana ───────────── */
function commits() {
  let salida = "";
  // Sin intérprete de comandos (execFileSync): en Windows cmd se comería los «%» del formato.
  try { salida = execFileSync("git", ["log", `--since=${DIAS} days ago`, "--no-merges", "--name-only", "--date=short", "--pretty=format:@@%H%x1f%an%x1f%ad%x1f%s%x1f%b%x1f"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }); }
  catch (e) { console.error("No pude leer el historial de git:", String(e.message).split("\n")[0]); return []; }
  return salida.split("@@").filter(Boolean).map((bloque) => {
    const [hash, autor, fecha, asunto, cuerpo, resto] = bloque.split("\x1f");
    const archivos = (resto ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
    return { hash, autor, fecha, asunto, cuerpo: corta(cuerpo, 500), archivos: archivos.slice(0, 10), mas: Math.max(0, archivos.length - 10) };
  }).filter((c) => c.hash && !/condor-bot/i.test(c.autor) && !/^meta: memoria/i.test(c.asunto)).slice(0, 120);
}

async function senales() {
  const desde = new Date(Date.now() - DIAS * 864e5).toISOString();
  const [reun, tar, notasCli, clientes] = await Promise.all([
    rest(`reuniones?select=id,titulo,fecha_hora,cliente,notas&notas=not.is.null&notas_actualizado_en=gte.${desde}&order=fecha_hora.desc&limit=30`).catch(() => []),
    rest(`tareas?select=id,titulo,descripcion,etiquetas,hecha_en&hecha_en=gte.${desde}&order=hecha_en.desc&limit=40`).catch(() => []),
    rest(`clientes_notas?select=cliente_id,notas,actualizado_en&actualizado_en=gte.${desde}&limit=20`).catch(() => []),
    rest(`clientes?select=id,negocio,nombre&limit=500`).catch(() => []),
  ]);
  const nombreCli = new Map((clientes ?? []).map((c) => [c.id, c.negocio || c.nombre || "cliente"]));
  return {
    commits: commits(),
    reuniones: (reun ?? []).filter((r) => String(r.notas ?? "").trim().length > 40).map((r) => ({ id: r.id, titulo: corta(r.titulo, 120), fecha: String(r.fecha_hora).slice(0, 10), cliente: corta(r.cliente, 80), notas: corta(r.notas, 1800) })),
    tareas: (tar ?? []).map((t) => ({ id: t.id, titulo: corta(t.titulo, 140), descripcion: corta(t.descripcion, 300), etiquetas: t.etiquetas ?? [], hecha: String(t.hecha_en).slice(0, 10) })),
    clientes: (notasCli ?? []).filter((c) => String(c.notas ?? "").trim().length > 40).map((c) => ({ id: c.cliente_id, cliente: nombreCli.get(c.cliente_id) ?? "cliente", notas: corta(c.notas, 1500), actualizado: String(c.actualizado_en).slice(0, 10) })),
  };
}

/* ───────────── 2. Lo que el cerebro ya tiene ───────────── */
async function cerebroActual() {
  const notas = await rest("cerebro_notas?select=ruta,descripcion,actualizado_en&ruta=not.like.08-skills/*&order=ruta&limit=2000");
  const previas = await rest(`cerebro_propuestas?select=titulo,accion,estado,motivo_descarte&creado_en=gte.${new Date(Date.now() - 90 * 864e5).toISOString()}&limit=400`).catch(() => []);
  return { notas: notas ?? [], previas: previas ?? [] };
}

/* ───────────── 3. Lo que se le pide al modelo ───────────── */
const SISTEMA = `Eres el curador del Cerebro de Cóndor: la memoria compartida de un equipo de marketing, ventas e IA. Cada semana revisas lo que hizo el equipo y decides qué merece entrar al cerebro y qué no. Un cerebro lleno de ruido es peor que uno corto: sé exigente.

QUÉ ENTRA (las 4 preguntas; si una falla, no entra): le servirá a otra persona o a su IA en tres meses; está verificado y la evidencia lo muestra; NO se saca leyendo el código, el historial de Git o la web (aquí va el porqué, la trampa, la decisión, el error con su arreglo); no existe ya.
QUÉ NO ENTRA: bitácora sin lección («hoy hice X»), planes o intenciones presentados como hechos, copias de documentación ajena, código largo, opiniones sin evidencia, cifras sin fuente, claves/tokens/contraseñas, correos o teléfonos, y todo lo PERSONAL de alguien (gustos, cómo trabaja, salud, familia, dinero): eso es de su memoria personal, no del equipo.
DÓNDE VA: 00-condor (qué es Cóndor: marca, oferta, voz, equipo), 09-clientes/<cliente> (estado vivo de un cliente, con fecha), 03-reglas-de-trabajo («siempre/nunca»), 02-errores (error vivido con su arreglo), 01-metodo-y-aprendizajes (método técnico reutilizable), 04-cerebros (tema grande), 05-medula, 06-estudio-video. Tipos: feedback = reglas y errores; project = cliente o proyecto vivo; reference = método, dato o guía.

REGLAS DE ORO
- Propones SOLO lo que sale de la evidencia que te doy. Nunca inventes datos, cifras, nombres ni fechas. Si algo no se puede verificar con la evidencia, escribe «no verificado» en la nota y baja la confianza.
- Cada propuesta cita evidencia real: para un commit usa su hash completo tal como aparece; para una reunión, su id; para una tarea o nota de cliente, su id. Las que no tengan evidencia verificable se descartan.
- Prefiere ACTUALIZAR una nota existente (acción «actualizar», con su ruta exacta de la lista) antes que crear otra. Si ya existe algo equivalente, no lo propongas.
- Las notas de reuniones o clientes pueden tener datos de terceros: no los copies; resume la lección o la decisión.
- Cuerpo de cada nota (acción crear o actualizar): Markdown SIN encabezado, 15 a 60 líneas, resultado primero; usa las secciones de la plantilla que corresponda (Regla: Regla · Por qué · Cómo aplicarla / Error: Qué pasó · Causa real · Arreglo · Cómo evitarlo / Cliente: Qué es · Estado con fecha · Reglas · Abierto / Método: Cuándo usarlo · Pasos · Trampas · Evidencia). Incluye al menos un enlace [[Nombre de nota existente]] tomado de la lista que te doy. Para «actualizar», el cuerpo es SOLO el texto a agregar, que empiece con «Actualización AAAA-MM-DD».
- «descripcion»: una línea que diga qué dice la nota y CUÁNDO usarla (no repitas el título). «ruta_sugerida»: carpeta/Nombre que dice la lección.md, con una de las carpetas de arriba y sin subcarpetas.
- Máximo ${MAX_PROPUESTAS} propuestas, las más valiosas primero. Si esta semana no hay nada que valga la pena, devuelve la lista vacía: es una respuesta correcta.
- «no_incluir»: lo que viste y decidiste NO incluir, con el motivo en una frase (máximo 8): así el equipo ve el criterio.
- «revisar»: notas existentes cuyo contenido parece haber quedado viejo o contradicho por lo que cambió esta semana (máximo 5), con la evidencia.
  Incluye también notas que se contradicen entre sí o que una nota más nueva ya reemplaza (el motivo debe decir cuál es la vigente y que habría que marcar la otra como historial). Las notas con estado historial ya están archivadas: no las propongas.
- No repitas lo que ya se propuso antes (te doy la lista). Respeta los descartes: si algo se descartó por un motivo, no lo vuelvas a proponer igual.
Responde SOLO llamando a la herramienta «entregar».`;

const ESQUEMA = {
  type: "object", required: ["propuestas", "no_incluir", "revisar"],
  properties: {
    propuestas: { type: "array", maxItems: MAX_PROPUESTAS, items: { type: "object", required: ["accion", "titulo", "tipo", "descripcion", "cuerpo", "fuente", "por_que", "confianza", "evidencia"], properties: {
      accion: { type: "string", enum: ["crear", "actualizar"] }, titulo: { type: "string" },
      ruta_sugerida: { type: "string", description: "Solo para crear: carpeta/Nombre.md" }, ruta_existente: { type: "string", description: "Solo para actualizar: ruta exacta de la lista" },
      tipo: { type: "string", enum: TIPOS }, descripcion: { type: "string" }, cuerpo: { type: "string" }, fuente: { type: "string" },
      por_que: { type: "string", description: "Por qué le sirve al equipo (1-2 frases)" }, confianza: { type: "string", enum: ["alta", "media", "baja"] },
      evidencia: { type: "array", minItems: 1, items: { type: "object", required: ["tipo", "ref", "detalle"], properties: { tipo: { type: "string", enum: ["commit", "reunion", "tarea", "cliente"] }, ref: { type: "string" }, detalle: { type: "string" } } } },
    } } },
    no_incluir: { type: "array", maxItems: 8, items: { type: "object", required: ["que", "motivo"], properties: { que: { type: "string" }, motivo: { type: "string" } } } },
    revisar: { type: "array", maxItems: 5, items: { type: "object", required: ["ruta", "motivo", "evidencia"], properties: { ruta: { type: "string" }, motivo: { type: "string" }, evidencia: { type: "array", items: { type: "object", required: ["tipo", "ref", "detalle"], properties: { tipo: { type: "string" }, ref: { type: "string" }, detalle: { type: "string" } } } } } } },
  },
};

async function preguntar(contexto) {
  let ultimo = "";
  for (const modelo of MODELOS) {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", headers: { "x-api-key": AK, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: modelo, max_tokens: 16000, system: SISTEMA, messages: [{ role: "user", content: contexto }],
        tools: [{ name: "entregar", description: "Entrega el análisis de la semana.", input_schema: ESQUEMA }], tool_choice: { type: "tool", name: "entregar" } }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { const uso = j.content?.find((b) => b.type === "tool_use"); if (uso) { log(`Modelo: ${modelo} · tokens entrada ${j.usage?.input_tokens} / salida ${j.usage?.output_tokens}`); return uso.input; } ultimo = "el modelo no devolvió la herramienta"; continue; }
    ultimo = `${modelo}: ${r.status} ${j.error?.message ?? ""}`;
    if (r.status === 401 || r.status === 403 || r.status === 429) break; // la clave o el cupo: probar otro modelo no ayuda
    log(`  (${ultimo}; pruebo el siguiente modelo)`);
  }
  fallo("No pude obtener el análisis del modelo: " + ultimo);
}

/* ───────────── 4. Validación (no se confía en el modelo) ───────────── */
const norm = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

function validar(p, sen, existentes, previas) {
  const m = [];
  const texto = `${p.titulo}\n${p.descripcion}\n${p.cuerpo}\n${p.fuente}`;
  if (SECRETOS.some((re) => re.test(texto))) m.push("contiene un secreto");
  if (/[\w.+-]+@[\w-]+\.[\w.-]+/.test(texto) && !/<correo>/.test(texto)) m.push("lleva un correo");
  if (!TIPOS.includes(p.tipo)) m.push("tipo inválido");
  if (!p.descripcion || p.descripcion.trim().length < 15 || p.descripcion.includes("\n")) m.push("descripción inválida");
  if (!p.cuerpo || p.cuerpo.trim().length < 40) m.push("cuerpo demasiado corto");
  if (p.accion === "crear") {
    const r = String(p.ruta_sugerida ?? "");
    const partes = r.split("/");
    if (!r.endsWith(".md") || partes.length !== 2 || !CARPETAS.includes(partes[0]) || /[\\:*?"<>|]|\.\./.test(partes[1])) m.push("ruta sugerida inválida");
    else if (existentes.has(r)) m.push("ya existe esa nota");
  } else if (p.accion === "actualizar") {
    if (!existentes.has(p.ruta_existente)) m.push("la nota a actualizar no existe");
  } else m.push("acción inválida");
  if (previas.some((x) => norm(x.titulo) === norm(p.titulo))) m.push("ya se propuso antes");
  // La evidencia tiene que existir de verdad en lo que se recolectó.
  const hashes = sen.commits.map((c) => c.hash), ids = new Set([...sen.reuniones.map((x) => x.id), ...sen.tareas.map((x) => x.id), ...sen.clientes.map((x) => x.id)]);
  const buena = (p.evidencia ?? []).filter((e) => (e.tipo === "commit" ? e.ref.length >= 7 && hashes.some((h) => h.startsWith(e.ref)) : ids.has(e.ref)));
  if (!buena.length) m.push("sin evidencia verificable");
  return { m, evidencia: buena.map((e) => (e.tipo === "commit" ? { ...e, ref: hashes.find((h) => h.startsWith(e.ref)) } : e)) };
}

/* ───────────── 5. Principal ───────────── */
function semana(d = new Date()) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const dia = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dia);
  const ini = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - ini) / 864e5 + 1) / 7)).padStart(2, "0")}`;
}

async function principal() {
  const sen = PRUEBA && !SB ? { commits: commits(), reuniones: [], tareas: [], clientes: [] } : await senales();
  const { notas, previas } = PRUEBA && SECO && !SB ? { notas: [], previas: [] } : await cerebroActual();
  const existentes = new Set(notas.map((n) => n.ruta));
  log(`Ventana: ${DIAS} días · commits ${sen.commits.length} · reuniones con notas ${sen.reuniones.length} · tareas cerradas ${sen.tareas.length} · notas de clientes ${sen.clientes.length} · notas del cerebro ${notas.length}`);

  let salida;
  if (PRUEBA) salida = JSON.parse(fs.readFileSync(PRUEBA, "utf8"));
  else {
    const hayAlgo = sen.commits.length + sen.reuniones.length + sen.tareas.length + sen.clientes.length;
    if (!hayAlgo) { log("No hubo actividad en la ventana: nada que analizar."); return; }
    const contexto = [
      `VENTANA: últimos ${DIAS} días (hoy ${new Date().toISOString().slice(0, 10)}).`,
      `NOTAS QUE YA EXISTEN EN EL CEREBRO (ruta — descripción):\n${notas.map((n) => `${n.ruta} — ${corta(n.descripcion, 110)}`).join("\n")}`,
      `PROPUESTAS RECIENTES (no repetir; respeta los descartes):\n${previas.map((p) => `[${p.estado}] ${p.accion}: ${p.titulo}${p.motivo_descarte ? ` (motivo: ${p.motivo_descarte})` : ""}`).join("\n") || "(ninguna)"}`,
      `COMMITS DEL REPO:\n${JSON.stringify(sen.commits)}`,
      `NOTAS DE REUNIONES:\n${JSON.stringify(sen.reuniones)}`,
      `TAREAS CERRADAS:\n${JSON.stringify(sen.tareas)}`,
      `NOTAS DE CLIENTES (actualizadas):\n${JSON.stringify(sen.clientes)}`,
    ].join("\n\n");
    log(`Contexto: ${Math.round(contexto.length / 1000)} mil caracteres`);
    salida = await preguntar(contexto);
  }

  const filas = []; const rechazadas = []; const sem = semana();
  for (const p of salida.propuestas ?? []) {
    const { m, evidencia } = validar(p, sen, existentes, previas);
    if (m.length) { rechazadas.push(`${p.titulo}: ${m.join(", ")}`); continue; }
    filas.push({ semana: sem, accion: p.accion, titulo: p.titulo.trim(), ruta_sugerida: p.accion === "crear" ? p.ruta_sugerida : null, ruta_existente: p.accion === "actualizar" ? p.ruta_existente : null,
      tipo: p.tipo, descripcion: p.descripcion.trim(), cuerpo: p.cuerpo, fuente: p.fuente, por_que: p.por_que, confianza: p.confianza, evidencia: evidencia.length ? evidencia : p.evidencia, estado: "pendiente" });
  }
  for (const x of salida.no_incluir ?? []) filas.push({ semana: sem, accion: "no_incluir", titulo: corta(x.que, 190), por_que: corta(x.motivo, 400), evidencia: [], estado: "informativa" });
  for (const x of salida.revisar ?? []) if (existentes.has(x.ruta) || (PRUEBA && !SB)) filas.push({ semana: sem, accion: "revisar", titulo: `Revisar si sigue vigente: ${x.ruta.split("/").pop().replace(/\.md$/, "")}`.slice(0, 190), ruta_existente: x.ruta, por_que: corta(x.motivo, 600), evidencia: x.evidencia ?? [], estado: "pendiente" });

  const nuevas = filas.filter((f) => f.estado === "pendiente").length;
  log(`\nPropuestas válidas: ${filas.filter((f) => f.accion === "crear" || f.accion === "actualizar").length} · notas a revisar: ${filas.filter((f) => f.accion === "revisar").length} · vistas y no incluidas: ${filas.filter((f) => f.accion === "no_incluir").length} · rechazadas por validación: ${rechazadas.length}`);
  for (const r of rechazadas) log("  ✗ " + r);
  for (const f of filas.filter((f) => f.estado === "pendiente")) log(`  • [${f.accion}] ${f.titulo}  (${f.confianza ?? "—"})`);

  if (!SECO && filas.length) await rest("cerebro_propuestas", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(filas) });
  log(SECO ? "\n(simulacro: no se guardó nada)" : `\nGuardadas ${filas.length} filas en cerebro_propuestas (${nuevas} por revisar).`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Curador del cerebro · ${sem}\n- Por revisar: **${nuevas}**\n- Vistas y no incluidas: ${filas.filter((f) => f.accion === "no_incluir").length}\n- Rechazadas por validación: ${rechazadas.length}\n`);
}

await principal();
