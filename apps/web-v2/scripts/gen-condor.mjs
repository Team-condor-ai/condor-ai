/**
 * Genera el sitio público de condorai.cl 2.0 (23-oct-2026).
 *
 * Reemplaza a scripts/gen-sitio.mjs (el sitio de Joaquín: 4 líneas, Bárbara, Track, Media).
 * Dic-2026: la portada presenta Cóndor One y /soluciones/ tiene Sites, Content, Ads, Track y Software
 * (scripts/condor/one.mjs). CRM y Ecommerce se retiraron: sus enlaces redirigen.
 *
 *   node scripts/gen-condor.mjs      (lo corre `npm run build` antes de vite)
 *
 * Contenido y datos: scripts/condor/*.mjs · estilo y scripts del navegador: public/condor/
 * La portada se escribe en public/rediseno/inicio.html porque `prerender.mjs` y `src/main.tsx`
 * ya apuntan a esa ruta.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SITIO, WSP, CORREO } from "./condor/datos.mjs";
import { EMPRESA, ACTUALIZADO } from "./condor/one.mjs";
import { redireccion } from "./condor/plantilla.mjs";
import { inicio, equipo, contacto, agendar } from "./condor/inicio.mjs";
import { indice, solucion, RUTAS_SOLUCIONES } from "./condor/soluciones.mjs";
import { landingOne } from "./condor/landing-one.mjs";
import { LINEAS, ruta } from "./condor/barra.mjs";
import { ARTICULOS, CASOS, recursos, fichas, casos, caso, articulos, articulo, rss } from "./condor/recursos.mjs";
import { cancelacion, privacidad, terminos } from "./condor/legal.mjs";

const PUB = join(dirname(fileURLToPath(import.meta.url)), "..", "public");
const escribir = (ruta, contenido) => {
  const destino = join(PUB, ruta);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, contenido, "utf8");
};

/* ── Páginas vigentes ── */
const paginas = [
  ["rediseno/inicio.html", inicio()],
  ["soluciones/one/index.html", landingOne()],
  ["soluciones/index.html", indice()],
  ...LINEAS.map((s) => [`soluciones/${s.clave}/index.html`, solucion(s.clave)]),
  ["equipo/index.html", equipo()],
  ["recursos/index.html", recursos()],
  ["recursos/brochures/index.html", fichas()],
  ["recursos/casos/index.html", casos()],
  ...CASOS.map((c) => [`recursos/casos/${c.slug}/index.html`, caso(c)]),
  ["contacto/index.html", contacto()],
  ["agendar/index.html", agendar()],
  ["legal/privacidad/index.html", privacidad()],
  ["legal/terminos/index.html", terminos()],
  ["legal/cancelacion/index.html", cancelacion()],
  ["blog/index.html", articulos()],
  ...ARTICULOS.map((a) => [`blog/${a.slug}/index.html`, articulo(a)]),
];
paginas.forEach(([r, html]) => escribir(r, html));

/* ── Páginas retiradas: se conserva el enlace, no la oferta ── */
const retiradas = {
  "productos/index.html": "/soluciones/",
  "productos/sites/index.html": "/soluciones/sites/",
  "productos/crm/index.html": "/soluciones/track/",
  "productos/ecommerce/index.html": "/soluciones/sites/",
  "productos/media/index.html": "/soluciones/content/",
  "productos/track/index.html": "/soluciones/track/",
  "productos/agentes/index.html": "/",
  "productos/barbara/index.html": "/",
  "productos/barbara/plantillas-gratis/index.html": "/",
  "blog/videos-ia/index.html": "/blog/",
  "equipo/joaquin.html": "/equipo/",
  "equipo/alejandro.html": "/equipo/",
  "equipo/maximiliano.html": "/equipo/",
};
Object.entries(retiradas).forEach(([r, destino]) => escribir(r, redireccion(destino)));

/* ── SEO ── */
const urls = ["/", ...RUTAS_SOLUCIONES, "/recursos/", "/recursos/casos/", ...CASOS.map((c) => `/recursos/casos/${c.slug}/`), "/recursos/brochures/", "/equipo/", "/blog/", "/contacto/", "/agendar/",
  ...ARTICULOS.map((a) => `/blog/${a.slug}/`), "/legal/privacidad/", "/legal/terminos/", "/legal/cancelacion/"];
escribir("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITIO}${u}</loc><lastmod>${ACTUALIZADO}</lastmod></url>`).join("\n")}\n</urlset>\n`);
escribir("blog/rss.xml", rss());
escribir("robots.txt", `User-agent: *\nAllow: /\nDisallow: /acceso\n\nSitemap: ${SITIO}/sitemap.xml\n`);

/* Resumen en texto para asistentes de IA. Google no lo usa; es un complemento, no un reemplazo del sitio. */
const enlace = (r, n, d) => `- [${n}](${SITIO}${r}): ${d}`;
escribir("llms.txt", ["# Cóndor AI", `> ${EMPRESA.description}`,
  `Oficina en Las Condes, Santiago de Chile. Clientes en siete países: Chile, Perú, Colombia, México, Argentina, Estados Unidos e Inglaterra. WhatsApp +${WSP}. Correo ${CORREO}.`,
  "## Soluciones", enlace("/soluciones/one/", "Cóndor One", "Página web, contenido, publicidad y CRM en un solo servicio.") + "\n" + LINEAS.filter((l) => l.clave !== "one").map((l) => enlace(ruta(l.clave), "Cóndor " + l.nombre, l.corto)).join("\n"),
  "## Casos de éxito", CASOS.map((c) => enlace(`/recursos/casos/${c.slug}/`, c.cliente, c.desc)).join("\n"),
  "## Artículos", ARTICULOS.map((a) => enlace(`/blog/${a.slug}/`, a.titulo, a.desc)).join("\n"),
  "## Empresa", [enlace("/equipo/", "Equipo", "Las seis áreas y sus responsables."), enlace("/contacto/", "Contacto", "Formulario, WhatsApp, correo y mapa."), enlace("/recursos/brochures/", "Brochures", "Un documento en PDF por cada línea.")].join("\n")].join("\n\n") + "\n");

console.log(`gen-condor: ${paginas.length} páginas, ${Object.keys(retiradas).length} redirecciones, sitemap y robots.`);
