// Genera los archivos públicos del instalador a partir de scripts/skills-cerebro.mjs.
// Son idénticos y solo ASCII (para que no se rompan al pasar por la tubería «irm … | node -» de Windows).
//   apps/web-v2/public/conectar-cerebro.mjs   (el que da el portal)
//   apps/web-v2/public/instalar-skills.mjs    (se mantiene: ya está en notas y en instrucciones de quienes lo usan)
import fs from "node:fs";
const fuente = fs.readFileSync(new URL("./skills-cerebro.mjs", import.meta.url), "utf8");
const sinTildes = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x00-\x7f]/g, "");
const escapa = (s) => [...s].map((c) => (c.charCodeAt(0) < 128 ? c : [...Buffer.from(c, "utf16le")].reduce((a, _, i, b) => (i % 2 ? a : a + "\\u" + (b[i + 1] * 256 + b[i]).toString(16).padStart(4, "0")), ""))).join("");
const salida = fuente.split("\n").map((l) => (/^\s*\/\//.test(l) ? sinTildes(l) : escapa(l))).join("\n");
for (const n of ["conectar-cerebro.mjs", "instalar-skills.mjs"]) fs.writeFileSync(new URL(`../apps/web-v2/public/${n}`, import.meta.url), salida, "ascii");
console.log("generados", salida.length, "bytes, solo ASCII:", /^[\x00-\x7f]*$/.test(salida));
