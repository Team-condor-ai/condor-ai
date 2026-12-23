/* Página /soluciones/one/ de condorai.cl (23-dic-2026): la landing de Cóndor One armada por Alberto
   (Content + Ads + Track con el ARM). Reemplaza a la versión anterior generada por one() en soluciones.mjs,
   que se conserva por si hay que volver atrás (basta cambiar la línea en gen-condor.mjs).
   Plantilla: scripts/condor/landing-one.html · estilos, scripts, imágenes, fuentes y video: public/condor/one/landing/.
   El botón de WhatsApp toma el número oficial de datos.mjs. */
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { SITIO, wsp } from "./datos.mjs";
import { esc, conCSP } from "./plantilla.mjs";
import { barra, VB } from "./barra.mjs";

const aqui = (f) => new URL(f, import.meta.url);
const TITULO = "Cóndor One: contenido, publicidad y seguimiento comercial en una sola solución | Cóndor AI";
const DESC = "Cóndor One une contenido, anuncios y seguimiento comercial con el ARM de Cóndor: un solo equipo y una sola plataforma para medir cada peso hasta la venta.";
const MSG = "Hola, quiero agendar una sesión de diagnóstico de Cóndor One.";

export function landingOne() {
  const dir = aqui("../../public/condor/one/landing/");
  const h = createHash("sha1");
  for (const f of readdirSync(dir).filter((n) => /\.(css|js)$/.test(n)).sort()) h.update(readFileSync(new URL(f, dir)));
  const v = h.digest("hex").slice(0, 8);
  const url = SITIO + "/soluciones/one/";
  const meta = `<title>${esc(TITULO)}</title>
<meta name="description" content="${esc(DESC)}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta property="og:site_name" content="Cóndor AI"><meta property="og:title" content="${esc(TITULO)}"><meta property="og:description" content="${esc(DESC)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITIO}/condor/og.jpg">
<meta name="twitter:card" content="summary_large_image">`;
  const html = readFileSync(aqui("./landing-one.html"), "utf8").replace("<!--META-->", meta).replace("@@BARRA@@", barra("")).replace(/@@VBC@@/g, VB.css).replace(/@@VBJ@@/g, VB.js).replace(/@@V@@/g, v).replace(/@@WSP@@/g, wsp(MSG).replace(/&/g, "&amp;"));
  return conCSP(html);
}
