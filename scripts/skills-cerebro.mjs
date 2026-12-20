// Skills del Cerebro de Cóndor: instalar en este PC y subir las tuyas.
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

function token() {
  if (process.env.CEREBRO_TOKEN) return process.env.CEREBRO_TOKEN.trim();
  try {
    const j = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".claude.json"), "utf8"));
    const rev = (m) => (m?.["cerebro-condor"]?.headers?.Authorization ?? "").replace(/^Bearer\s+/i, "").trim();
    let t = rev(j.mcpServers);
    if (!t) for (const p of Object.values(j.projects ?? {})) { t = rev(p?.mcpServers); if (t) break; }
    if (t) return t;
  } catch { /* sigue */ }
  return fallo("No encontré tu token del cerebro.\nConecta tu Claude desde el portal (Biblioteca → Cerebro → Conectar mi Claude) o define CEREBRO_TOKEN.");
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

async function instalar() {
  const { skills } = await api("/skills");
  const elegidas = nombres.length ? nombres : skills.map((s) => s.skill);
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

if (cmd === "listar") await listar();
else if (cmd === "instalar") await instalar();
else if (cmd === "subir") await subir();
else fallo("Uso: instalar [nombres…] | listar | subir <nombre|--todas>   (opciones: --dir <carpeta>, --seco)");
