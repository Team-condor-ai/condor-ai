#!/usr/bin/env node
// Importa el vault de Obsidian (Cerebro Cóndor) a la base, vía la función `mcp-cerebro`.
//
//   node scripts/importar-cerebro.mjs "<carpeta del vault>" --seco      (solo cuenta, no sube)
//   ... --solo=08-skills/ --solo="00-condor/Nota.md"                   (solo las rutas que empiecen así)
//   CEREBRO_TOKEN=cc_... node scripts/importar-cerebro.mjs "<carpeta del vault>"
//
// El token sale del portal (Biblioteca → Cerebro → Conectar mi Claude). Se pasa por entorno,
// nunca por argumento, para que no quede en el historial de la terminal.
// Se puede repetir sin riesgo: sube por ruta (si ya existe, la actualiza y guarda la versión anterior).
// No sube: 08-skills, _personal, _privado, .obsidian, .git, ni archivos sueltos de la raíz.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { Buffer } from "node:buffer";
import { join, relative, sep } from "node:path";

const raiz = process.argv[2];
const seco = process.argv.includes("--seco");
const solo = process.argv.filter((a) => a.startsWith("--solo=")).map((a) => a.slice(7)); // p. ej. --solo=08-skills/ (así no se re-sube todo)
const URL_FN = process.env.CEREBRO_URL || "https://rqpmtczyzjlpecurlekb.supabase.co/functions/v1/mcp-cerebro/importar";
const TOKEN = process.env.CEREBRO_TOKEN;
if (!raiz) { console.error("Uso: node importar-cerebro.mjs <carpeta del vault> [--seco]"); process.exit(1); }
if (!seco && !TOKEN) { console.error("Falta CEREBRO_TOKEN (sácalo del portal: Biblioteca → Cerebro → Conectar mi Claude)."); process.exit(1); }

const CARPETAS = ["00-condor", "01-metodo-y-aprendizajes", "02-errores", "03-reglas-de-trabajo", "04-cerebros", "05-medula", "06-estudio-video", "07-optimizo-marca", "08-skills", "09-clientes"];
const SALTAR = ["06-estudio-video/01 Max y la marca/", "06-estudio-video/09 Referentes/Referencias de Max/"]; // lo que el .gitignore del vault también deja fuera
const TIPOS = ["feedback", "project", "reference", "user"];

function* archivos(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (![".git", ".obsidian", "_personal", "_privado", "node_modules"].includes(e.name)) yield* archivos(p); }
    else if (e.name.endsWith(".md")) yield p;
  }
}
const valor = (v) => { v = v.trim(); if (v.startsWith('"')) { try { return JSON.parse(v); } catch { /* sigue */ } } return v.replace(/^['"]|['"]$/g, ""); };

function leer(ruta, rel) {
  const t = readFileSync(ruta, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const m = t.match(/^---\n([\s\S]*?)\n---\n?/);
  const fm = {};
  if (m) for (const l of m[1].split("\n")) { const k = l.match(/^([A-Za-z_]+):\s*(.*)$/); if (k) fm[k[1]] = k[2]; }
  const cuerpo = (m ? t.slice(m[0].length) : t).replace(/^\n+/, "");
  // Las skills (08-skills) son copias de manuales instalados: casi ninguna trae type/fecha/fuente, se completan aquí.
  if (rel.startsWith("08-skills/") && !/^type:/m.test(m?.[1] ?? "")) {
    const skill = rel.split("/")[1];
    const titulo = cuerpo.match(/^#\s+(.+)$/m)?.[1]?.replace(/[*`]/g, "").trim() ?? rel.split("/").pop().replace(/\.md$/, "");
    const d = valor(fm.description ?? "").replace(/\s+/g, " ").trim();
    const descripcion = d.length >= 15 ? d.slice(0, 400) : `Manual de la skill ${skill}: ${titulo}`.slice(0, 300);
    return { ruta: rel, descripcion, tipo: "reference", fecha: new Date(statSync(ruta).mtime).toISOString().slice(0, 10),
      fuente: `skill instalada: ${skill}`, estado: "vigente", etiquetas: ["skill", skill], cuerpo_b64: Buffer.from(cuerpo, "utf8").toString("base64"), _largo: cuerpo.length };
  }
  if (!m) return { error: "sin encabezado" };
  const tags = (fm.tags ?? "").match(/^\[(.*)\]$/)?.[1].split(",").map((x) => x.trim()).filter(Boolean) ?? [];
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(fm.date ?? "") ? fm.date : new Date().toISOString().slice(0, 10);
  const tipo = TIPOS.includes(fm.type) ? fm.type : null;
  if (!tipo) return { error: `type inválido (${fm.type})` };
  return { ruta: rel, descripcion: valor(fm.description ?? ""), tipo, fecha, fuente: valor(fm.fuente ?? "no registrada") || "no registrada",
    estado: fm.estado === "historial" ? "historial" : "vigente", etiquetas: tags, cuerpo_b64: Buffer.from(cuerpo, "utf8").toString("base64"), _largo: cuerpo.length };
}

const notas = [], saltadas = [];
for (const c of CARPETAS) {
  let dir; try { dir = join(raiz, c); statSync(dir); } catch { continue; }
  for (const f of archivos(dir)) {
    const rel = relative(raiz, f).split(sep).join("/");
    if (SALTAR.some((s) => rel.startsWith(s))) continue;
    if (solo.length && !solo.some((s) => rel.startsWith(s))) continue;
    const n = leer(f, rel);
    if (n.error) saltadas.push(`${rel}: ${n.error}`); else notas.push(n);
  }
}
console.log(`${notas.length} notas listas · ${saltadas.length} saltadas`);
saltadas.slice(0, 15).forEach((s) => console.log("  -", s));
if (seco) process.exit(0);

let subidas = 0; const rechazadas = [];
let lote = [], peso = 0;
// Si un lote falla, se parte en mitades hasta dar con la nota exacta que lo rompe (así el resto sí entra).
async function subir(grupo) {
  const r = await fetch(URL_FN, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify({ notas: grupo.map(({ _largo, ...n }) => n) }) });
  const j = await r.json().catch(() => ({}));
  if (r.ok) { subidas += j.importadas; rechazadas.push(...(j.rechazadas ?? [])); process.stdout.write(`\r${subidas}/${notas.length}`); return; }
  if (r.status === 401) { console.error("\nToken inválido o rotado."); process.exit(1); }
  if (grupo.length === 1) { rechazadas.push(`${grupo[0].ruta}: el servidor respondió ${r.status} ${j.error ?? ""}`); return; }
  const m = grupo.length >> 1; await subir(grupo.slice(0, m)); await subir(grupo.slice(m));
}
async function enviar() { if (lote.length) { const g = lote; lote = []; peso = 0; await subir(g); } }
for (const n of notas) {
  const p = Math.ceil((n._largo ?? 0) * 1.4) + 500;
  if (lote.length >= 40 || peso + p > 1_200_000) await enviar();
  lote.push(n); peso += p;
}
await enviar();
console.log(`\nSubidas: ${subidas}. Rechazadas: ${rechazadas.length}`);
rechazadas.forEach((r) => console.log("  -", r));
