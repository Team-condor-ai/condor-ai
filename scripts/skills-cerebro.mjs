// Cerebro de Cóndor: conectar tu Claude en un solo paso, instalar las skills del equipo y subir las tuyas.
//
//   CONECTAR (lo único que necesita quien aún no está conectado; el token lo da el portal):
//     PowerShell:  irm https://condorai.cl/conectar-cerebro.mjs | node - conectar cc_TU_TOKEN
//     bash / Mac:  curl -s https://condorai.cl/conectar-cerebro.mjs | node - conectar cc_TU_TOKEN
//   Hace: conecta el MCP en Claude Code, deja la instrucción en tu CLAUDE.md, instala las skills y comprueba que responde.
//   Quien YA está conectado lo corre SIN token (… | node - conectar): reutiliza su conexión y solo completa lo que falte.
//   No cambia ni rota tu token si no le pasas uno nuevo. Opciones: --sin-skills, --seco (muestra sin escribir).
//
//   Instalar todas:      irm https://condorai.cl/instalar-skills.mjs | node - instalar
//   Instalar algunas:    irm https://condorai.cl/instalar-skills.mjs | node - instalar frontend-craft debug
//   Ver cuáles hay:      irm https://condorai.cl/instalar-skills.mjs | node - listar
//   Subir una skill:     node instalar-skills.mjs subir mi-skill        (o --todas)
//   (en bash/mac: curl -s https://condorai.cl/instalar-skills.mjs | node - instalar)
//
// Opciones: --dir <carpeta>  carpeta de skills (por defecto ~/.claude/skills)
//           --seco           muestra qué haría sin escribir nada
//
// El token sale de CEREBRO_TOKEN o, si ya conectaste el MCP `cerebro-condor`, de la configuración de Claude Code.
// Al reemplazar una skill que ya tienes y es distinta, la tuya se guarda antes en <skills>/.respaldo-cerebro/.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";

const BASE = "https://rqpmtczyzjlpecurlekb.supabase.co/functions/v1/mcp-cerebro";
const IGNORAR = /(^|\/)(__pycache__|node_modules|\.git|\.trash|\.respaldo[^/]*)(\/|$)|\.pyc$|(^|\/)\.env/i;

const argv = process.argv.slice(1).filter((a) => a !== "-" && !/\.mjs$/i.test(a));
const cmd = argv[0];
const banderas = new Set(argv.filter((a) => a.startsWith("--")));
const iDir = argv.indexOf("--dir");
const dirSkills = iDir >= 0 ? path.resolve(argv[iDir + 1]) : path.join(os.homedir(), ".claude", "skills");
const nombres = argv.slice(1).filter((a, i, v) => !a.startsWith("--") && v[i - 1] !== "--dir");
const seco = banderas.has("--seco");

function fallo(m) { console.error("\n" + m + "\n"); process.exit(1); }

const ESTILO_TOKEN = /^cc_[0-9a-f]{32,}$/i;
let TOKEN_FIJO = "";

/** Token del MCP `cerebro-condor` ya registrado en Claude Code (o null si no hay). */
function tokenConfigurado() {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".claude.json"), "utf8"));
    const rev = (m) => (m?.["cerebro-condor"]?.headers?.Authorization ?? "").replace(/^Bearer\s+/i, "").trim();
    let t = rev(j.mcpServers);
    if (!t) for (const p of Object.values(j.projects ?? {})) { t = rev(p?.mcpServers); if (t) break; }
    return t || null;
  } catch { return null; }
}

function token() {
  if (TOKEN_FIJO) return TOKEN_FIJO;
  if (process.env.CEREBRO_TOKEN) return process.env.CEREBRO_TOKEN.trim();
  const t = tokenConfigurado();
  if (t) return t;
  return fallo("No encontré tu token del cerebro.\nConecta tu Claude desde el portal (Equipo → Cerebro → Conectar mi Claude) o define CEREBRO_TOKEN.");
}

async function api(ruta, opciones = {}) {
  const r = await fetch(BASE + ruta, { ...opciones, headers: { Authorization: "Bearer " + token(), "Content-Type": "application/json", ...(opciones.headers ?? {}) } });
  const texto = await r.text(); let d; try { d = JSON.parse(texto); } catch { d = { error: texto.slice(0, 200) }; }
  if (!r.ok) fallo(`${r.status}: ${d.error ?? texto.slice(0, 200)}`);
  return d;
}

const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");

function archivosDe(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name), rel = path.relative(base, abs).split(path.sep).join("/");
    if (IGNORAR.test(rel)) continue;
    if (e.isDirectory()) archivosDe(abs, base, out); else if (e.isFile()) out.push({ ruta: rel, abs });
  }
  return out;
}

async function listar() {
  const { skills } = await api("/skills");
  console.log(`${skills.length} skills en el cerebro\n`);
  for (const s of skills) console.log(`- ${s.skill} (v${s.version}, ${s.n_archivos} archivos) — ${String(s.descripcion).slice(0, 110)}`);
  return skills;
}

async function instalar(solo = nombres) {
  const { skills } = await api("/skills");
  const elegidas = solo.length ? solo : skills.map((s) => s.skill);
  const faltan = elegidas.filter((n) => !skills.some((s) => s.skill === n));
  if (faltan.length) fallo("No existe en el cerebro: " + faltan.join(", ") + "\nVe cuáles hay con: listar");
  console.log(`Instalando ${elegidas.length} skills en ${dirSkills}${seco ? " (simulacro)" : ""}\n`);
  let nuevas = 0, actualizadas = 0, alDia = 0;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  for (const nombre of elegidas) {
    const s = await api("/skills/" + encodeURIComponent(nombre));
    const destino = path.join(dirSkills, nombre);
    const archivos = s.archivos.map((f) => ({ ruta: f.ruta, datos: Buffer.from(f.b64, "base64") }));
    const existe = fs.existsSync(destino);
    const igual = existe && archivos.every((f) => { const p = path.join(destino, f.ruta); return fs.existsSync(p) && sha(fs.readFileSync(p)) === sha(f.datos); });
    if (igual) { alDia++; console.log(`  = ${nombre} (al día, v${s.version})`); continue; }
    if (seco) { console.log(`  ${existe ? "~" : "+"} ${nombre} (v${s.version}, ${archivos.length} archivos)`); continue; }
    if (existe) {
      const resp = path.join(dirSkills, ".respaldo-cerebro"); fs.mkdirSync(resp, { recursive: true });
      fs.renameSync(destino, path.join(resp, `${nombre}-${stamp}`));
    }
    for (const f of archivos) {
      const p = path.join(destino, ...f.ruta.split("/"));
      if (!path.resolve(p).startsWith(path.resolve(destino) + path.sep)) fallo("Ruta sospechosa en la skill " + nombre + ": " + f.ruta);
      fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, f.datos);
    }
    if (existe) { actualizadas++; console.log(`  ~ ${nombre} actualizada a v${s.version} (la anterior quedó en .respaldo-cerebro)`); }
    else { nuevas++; console.log(`  + ${nombre} instalada (v${s.version}, ${archivos.length} archivos)`); }
  }
  console.log(`\nListo: ${nuevas} nuevas, ${actualizadas} actualizadas, ${alDia} al día.`);
  if (nuevas + actualizadas) console.log("Abre una sesión nueva de Claude para que las use.");
}

// ───────── conectar ─────────
const RUTA_INSTRUCCION = "00-condor/Instrucción para el CLAUDE.md.md";
const MARCA_INI = "<!-- cerebro-condor:inicio (lo mantiene el comando conectar; no lo edites a mano) -->";
const MARCA_FIN = "<!-- cerebro-condor:fin -->";

async function rpc(tok, method, params) {
  const r = await fetch(BASE, { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  if (r.status === 401 || r.status === 403) return { sinAcceso: true };
  try { return await r.json(); } catch { return { error: { message: "respuesta ilegible (" + r.status + ")" } }; }
}
const herramienta = async (tok, name, args) => (await rpc(tok, "tools/call", { name, arguments: args })).result?.content?.[0]?.text ?? "";

function tieneClaude() { try { execSync("claude --version", { stdio: "ignore" }); return true; } catch { return false; } }

/** Registra el MCP a nivel de usuario con la propia CLI de Claude Code (no se edita ~/.claude.json a mano: Claude puede estar escribiéndolo). */
function registrarMcp(tok, existente) {
  if (existente) { try { execSync("claude mcp remove cerebro-condor --scope user", { stdio: "ignore" }); } catch { /* no estaba a nivel usuario */ } }
  execSync(`claude mcp add --scope user --transport http cerebro-condor ${BASE} --header "Authorization: Bearer ${tok}"`, { stdio: "ignore" });
}

/** La instrucción vive en el cerebro (una sola fuente, se cambia sin que nadie vuelva a pegar nada). */
async function leerInstruccion(tok) {
  const t = await herramienta(tok, "cerebro_leer", { rutas: [RUTA_INSTRUCCION] });
  const m = t.match(/<!-- inicio-instruccion -->\r?\n([\s\S]*?)\r?\n<!-- fin-instruccion -->/);
  return m ? m[1].trim() : null;
}

function aplicarInstruccion(texto) {
  const archivo = path.join(os.homedir(), ".claude", "CLAUDE.md");
  const previo = fs.existsSync(archivo) ? fs.readFileSync(archivo, "utf8") : "";
  const eol = previo.includes("\r\n") ? "\r\n" : "\n";
  const bloque = [MARCA_INI, ...texto.split(/\r?\n/), MARCA_FIN].join(eol);
  let nuevo, que;
  if (previo.includes(MARCA_INI) && previo.includes(MARCA_FIN)) {
    const i = previo.indexOf(MARCA_INI), f = previo.indexOf(MARCA_FIN) + MARCA_FIN.length;
    if (previo.slice(i, f) === bloque) return { que: "ya estaba al día", cambio: false };
    nuevo = previo.slice(0, i) + bloque + previo.slice(f); que = "actualizada";
  } else if (/cerebro-condor/i.test(previo)) {
    return { que: "ya tenías instrucciones del cerebro en tu CLAUDE.md (no se tocó)", cambio: false };
  } else {
    nuevo = previo + (previo && !previo.endsWith("\n") ? eol : "") + (previo ? eol : "") + bloque + eol; que = previo ? "agregada al final" : "creada";
  }
  if (seco) return { que: `se ${que.replace("actualizada", "actualizaría").replace("agregada al final", "agregaría al final").replace("creada", "crearía")}`, cambio: false };
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  if (previo) fs.copyFileSync(archivo, archivo + ".respaldo-cerebro");
  fs.writeFileSync(archivo, nuevo);
  return { que, cambio: true };
}

async function conectar() {
  const dado = nombres.find((n) => ESTILO_TOKEN.test(n));
  if (nombres.some((n) => n.startsWith("cc_") && !ESTILO_TOKEN.test(n))) fallo("Ese token no tiene el formato correcto (empieza con cc_ y sigue una cadena larga). Cópialo otra vez completo desde el portal.");
  const actual = tokenConfigurado();
  const tok = (dado || process.env.CEREBRO_TOKEN || actual || "").trim();
  if (!tok) fallo("Falta tu token.\nSácalo en el portal: Equipo → Cerebro → Conectar mi Claude, y corre:\n  irm https://condorai.cl/conectar-cerebro.mjs | node - conectar cc_TU_TOKEN");
  TOKEN_FIJO = tok;
  const pend = [];
  console.log(`Conectando tu Claude al Cerebro de Cóndor${seco ? " (simulacro: no se escribe nada)" : ""}\n`);

  // 1. ¿el token sirve?
  const prueba = await rpc(tok, "tools/list", {});
  if (prueba.sinAcceso) fallo("El cerebro no aceptó ese token: está mal copiado, fue reemplazado por uno nuevo, o ya no estás en el equipo.\nGenera uno desde el portal (Equipo → Cerebro → Conectar mi Claude).");
  if (!prueba.result) fallo("El cerebro no respondió bien: " + (prueba.error?.message ?? "sin detalle") + "\nInténtalo de nuevo en un minuto.");
  console.log("[ok] El cerebro respondió y tu token es válido.");

  // 2. MCP en Claude Code
  if (actual === tok) console.log("[=]  Tu Claude ya estaba conectado a este cerebro (no se tocó nada).");
  else if (seco) console.log(`[..] ${actual ? "Reemplazaría" : "Registraría"} el MCP «cerebro-condor» en Claude Code.`);
  else if (!tieneClaude()) { pend.push(`Conecta a mano: claude mcp add --scope user --transport http cerebro-condor ${BASE} --header "Authorization: Bearer ${tok.slice(0, 6)}…TU_TOKEN"`); console.log("[!]  No encontré el comando «claude» en este terminal: instala Claude Code y vuelve a correr este comando."); }
  else {
    try { registrarMcp(tok, !!actual); console.log(actual ? "[ok] Reemplacé tu conexión anterior por la nueva." : "[ok] Conecté el MCP «cerebro-condor» en Claude Code (a nivel de usuario)."); }
    catch (e) { pend.push("No pude registrar el MCP: " + String(e.message).split("\n")[0]); console.log("[!]  No pude registrar el MCP automáticamente."); }
  }

  // 3. instrucción en CLAUDE.md
  const texto = await leerInstruccion(tok);
  if (!texto) { console.log("[!]  No encontré la instrucción en el cerebro; sigo sin ella."); pend.push("Pide que revisen la nota «" + RUTA_INSTRUCCION + "»."); }
  else { const r = aplicarInstruccion(texto); console.log(`${r.cambio ? "[ok]" : "[=] "} Instrucción en tu CLAUDE.md: ${r.que}.`); }

  // 4. skills
  if (banderas.has("--sin-skills")) console.log("[=]  Skills: omitidas (--sin-skills).");
  else { console.log("\nSkills del equipo:"); await instalar([]); }

  // 5. aviso sobre Obsidian (solo informa; no se quita nada sin que la persona lo decida)
  try {
    const j = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".claude.json"), "utf8"));
    if (j.mcpServers?.["obsidian-cerebro"]) console.log("\n[i]  Tienes el MCP «obsidian-cerebro». Si lo usabas para el cerebro del equipo, ya no hace falta: quítalo con  claude mcp remove obsidian-cerebro  (déjalo solo si lo usas para tus notas personales).");
  } catch { /* sin ~/.claude.json todavía */ }

  // 6. prueba final: una consulta real (además deja marcado el uso, y el aviso del portal desaparece)
  if (!seco) {
    const r = await herramienta(tok, "cerebro_buscar", { consulta: "Cómo agregar una nota al cerebro", limite: 1 });
    console.log(/\d\./.test(r) ? "\n[ok] Prueba final: el cerebro respondió a una consulta real." : "\n[!]  La consulta de prueba no devolvió resultados; avisa al equipo.");
  }
  console.log(pend.length ? "\nFalta:\n- " + pend.join("\n- ") : "\nListo. Abre una sesión NUEVA de Claude Code: ya consulta el cerebro solo y tiene las skills.");
}

async function subir() {
  const { skills } = await api("/skills");
  const locales = fs.existsSync(dirSkills) ? fs.readdirSync(dirSkills, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".") && d.name !== "synced" && fs.existsSync(path.join(dirSkills, d.name, "SKILL.md"))).map((d) => d.name) : [];
  const elegidas = banderas.has("--todas") ? locales : nombres;
  if (!elegidas.length) fallo("Dime qué skill subir (por ejemplo: subir frontend-craft) o usa --todas.");
  let ok = 0;
  for (const nombre of elegidas) {
    const dir = path.join(dirSkills, nombre);
    if (!fs.existsSync(path.join(dir, "SKILL.md"))) { console.log(`  ! ${nombre}: no tiene SKILL.md en ${dir}`); continue; }
    const archivos = archivosDe(dir).map((f) => ({ ruta: f.ruta, b64: fs.readFileSync(f.abs).toString("base64") }));
    const yaEsta = skills.find((s) => s.skill === nombre);
    if (seco) { console.log(`  ${yaEsta ? "~" : "+"} ${nombre}: ${archivos.length} archivos`); continue; }
    const r = await api("/skills/" + encodeURIComponent(nombre), { method: "POST", body: JSON.stringify({ archivos, ...(yaEsta ? { version_esperada: yaEsta.version } : {}) }) });
    ok++; console.log(`  ${yaEsta ? "~" : "+"} ${nombre} subida (v${r.version}, ${r.archivos} archivos, ${r.notas_actualizadas} notas de lectura)`);
  }
  console.log(`\n${ok} skills subidas al cerebro.`);
}

if (cmd === "conectar") await conectar();
else if (cmd === "listar") await listar();
else if (cmd === "instalar") await instalar();
else if (cmd === "subir") await subir();
else fallo("Uso: conectar [cc_TOKEN] | instalar [nombres…] | listar | subir <nombre|--todas>   (opciones: --dir <carpeta>, --seco, --sin-skills)");
