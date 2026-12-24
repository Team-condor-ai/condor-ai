import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { CABECERAS_SEGURIDAD } from "../cloudflare/cabeceras.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(raiz, "dist");
const LIMITE = 25 * 1024 * 1024;
const MAX_ARCHIVOS = 20_000; // plan gratuito de Workers

function archivos(carpeta) {
  return readdirSync(carpeta, { withFileTypes: true }).flatMap((entrada) => {
    const ruta = join(carpeta, entrada.name);
    return entrada.isDirectory() ? archivos(ruta) : [ruta];
  });
}

const lista = archivos(dist);
const grandes = lista
  .map((ruta) => ({ ruta, bytes: statSync(ruta).size }))
  .filter((archivo) => archivo.bytes > LIMITE);

if (grandes.length) {
  console.error("Cloudflare rechazaría estos archivos por superar 25 MiB:");
  for (const archivo of grandes) {
    console.error(
      `  ${relative(dist, archivo.ruta)} · ${(archivo.bytes / 1024 / 1024).toFixed(2)} MiB`,
    );
  }
  process.exit(1);
}

if (lista.length > MAX_ARCHIVOS) {
  throw new Error(`dist tiene ${lista.length} archivos; el plan gratuito admite ${MAX_ARCHIVOS}`);
}

// El Worker solo entrega por tramos los .mp4; otro formato no se vería en Safari.
const sinTramos = lista.filter((ruta) => /\.(webm|mov|m4v|ogv)$/i.test(ruta));
if (sinTramos.length) {
  throw new Error(`Videos en un formato que el Worker no entrega por tramos: ${sinTramos.map((r) => relative(dist, r)).join(", ")}`);
}

const portada = readFileSync(join(dist, "index.html"), "utf8");
const shell = readFileSync(join(dist, "404.html"), "utf8");

if (!portada.includes("condor/one/v3.css")) {
  throw new Error("dist/index.html no es la portada corporativa estática");
}
if (!shell.includes('id="root"')) {
  throw new Error("dist/404.html no contiene la cáscara React del portal");
}

// Las mismas comprobaciones que hace deploy-web.yml antes de publicar en GitHub Pages.
const PAGINAS = [
  "acceso", "cotizacion", "soluciones", "soluciones/one", "soluciones/sites", "recursos",
  "productos/sites", "productos/ecommerce", "productos/crm", "equipo", "contacto", "agendar",
  "blog", "legal/privacidad", "legal/terminos", "legal/cancelacion",
];
const faltan = PAGINAS.filter((ruta) => !existsSync(join(dist, ruta, "index.html")));
if (faltan.length) throw new Error(`Faltan páginas en dist: ${faltan.join(", ")}`);

const colombia = readFileSync(join(dist, "colombia", "index.html"), "utf8");
if (
  !colombia.includes("noindex,follow") ||
  !colombia.includes("window.location.replace") ||
  colombia.includes("390.000")
) {
  throw new Error("dist/colombia/index.html no es la redirección de la campaña retirada");
}

// El portal lo responde el Worker y el resto lo responde `_headers`: deben coincidir.
const enArchivo = Object.fromEntries(
  readFileSync(join(dist, "_headers"), "utf8")
    .split(/\r?\n/)
    .filter((linea) => /^\s+\S+:/.test(linea))
    .map((linea) => {
      const corte = linea.indexOf(":");
      return [linea.slice(0, corte).trim(), linea.slice(corte + 1).trim()];
    }),
);
const nombres = new Set([...Object.keys(enArchivo), ...Object.keys(CABECERAS_SEGURIDAD)]);
const distintas = [...nombres].filter((n) => enArchivo[n] !== CABECERAS_SEGURIDAD[n]);
if (distintas.length) {
  throw new Error(`Cabeceras distintas entre _headers y el Worker: ${distintas.join(", ")}`);
}

const total = lista.reduce((suma, ruta) => suma + statSync(ruta).size, 0);
console.log(
  `Cloudflare listo: ${lista.length} archivos · ${(total / 1024 / 1024).toFixed(2)} MiB · máximo individual bajo 25 MiB.`,
);
