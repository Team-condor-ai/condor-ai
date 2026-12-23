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

/* Preguntas frecuentes (23-dic-2026). Solo lo dicho por el equipo; nada de cifras ni precios inventados. */
const FAQ = [
  ["¿Tengo que contratar los tres módulos?", "No. Puedes partir por uno, por ejemplo la publicidad, y sumar los demás cuando lo necesites. El servicio se arma según el desafío y los objetivos de tu empresa."],
  ["¿Es para cierto tipo o tamaño de empresa?", "No. Lo que importa es el desafío que enfrenta tu empresa y lo que quieres lograr, no su rubro ni su tamaño."],
  ["¿Cómo empiezo?", "Con una sesión de diagnóstico. Conversamos sobre tus redes, tus campañas y cómo vendes hoy, y desde ahí armamos el plan. Cada plan es distinto, porque cada empresa tiene otras necesidades."],
  ["¿Cuánto cuesta?", "No hay un precio fijo. Se cotiza según el tamaño y las necesidades de tu empresa: qué módulos, qué canales y volumen, y cómo vendes hoy."],
  ["¿Qué es el ARM?", "Es el CRM con agentes de inteligencia artificial de Cóndor. Ordena a cada interesado desde que llega, responde y gestiona, y le muestra a tu equipo a quién atender. Es una plataforma lista para usar que maneja Cóndor Track."],
  ["¿Cómo sé si está funcionando?", "El ARM sigue a cada interesado desde que llega hasta que se vuelve negocio. Así se calcula cuánto cuesta cada lead y cada reunión, y cuánto rinde la inversión. La pantalla que muestra qué anuncio o publicación trajo cada venta está en desarrollo."],
  ["¿Qué pasa si ya tengo página web?", "La revisamos. Si sirve, seguimos con ella y concentramos el trabajo en lo que falta."],
  ["¿Con quién hablo?", "Con una persona responsable de tu proyecto, que coordina al equipo. Puedes conocer a quienes forman Cóndor en la sección Equipo."],
];
const faqHtml = () => `<section class="faq" id="faq"><div class="env fq-g"><div><h2 class="ap">Preguntas frecuentes</h2><p class="fq-b ap">Lo que más nos preguntan antes de partir.</p></div><div class="fq ap">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}<i></i></summary><p>${esc(a)}</p></details>`).join("")}</div></section>`.replace("</div></section>", "</div></div></section>");
const faqLd = () => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) })}</script>`;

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
<meta name="twitter:card" content="summary_large_image">
${faqLd()}`;
  const html = readFileSync(aqui("./landing-one.html"), "utf8").replace("<!--META-->", meta).replace("@@BARRA@@", barra("")).replace("@@FAQ@@", faqHtml()).replace(/@@VBC@@/g, VB.css).replace(/@@VBJ@@/g, VB.js).replace(/@@V@@/g, v).replace(/@@WSP@@/g, wsp(MSG).replace(/&/g, "&amp;"));
  return conCSP(html);
}
