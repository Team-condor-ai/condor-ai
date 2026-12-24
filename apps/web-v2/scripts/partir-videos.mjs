/**
 * Divide los videos de `dist` en partes para que el Worker de Cloudflare pueda
 * entregar un tramo leyendo solo lo necesario (ver cloudflare/videos.mjs).
 *
 * Corre dentro de `npm run cf:check`, no en `npm run build`: GitHub Pages no las usa.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { PARTE, rutaParte } from "../cloudflare/videos.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(raiz, "dist");
rmSync(join(dist, "tramos"), { recursive: true, force: true });

const tamanos = {};
let partes = 0;
for (const e of readdirSync(dist, { recursive: true, withFileTypes: true })) {
  if (!e.isFile() || !e.name.toLowerCase().endsWith(".mp4")) continue;
  const archivo = join(e.parentPath, e.name);
  const ruta = "/" + relative(dist, archivo).replaceAll("\\", "/");
  const datos = readFileSync(archivo);
  tamanos[encodeURI(ruta)] = datos.length;
  if (datos.length <= PARTE) continue; // cabe en una parte: se usa el original
  mkdirSync(join(dist, "tramos", ruta), { recursive: true });
  for (let i = 0; i * PARTE < datos.length; i++, partes++) {
    writeFileSync(join(dist, rutaParte(ruta, i)), datos.subarray(i * PARTE, (i + 1) * PARTE));
  }
}

writeFileSync(join(raiz, "cloudflare", "videos.generado.json"), JSON.stringify(tamanos, null, 2) + "\n");
console.log(`Videos: ${Object.keys(tamanos).length}, divididos en ${partes} partes.`);
