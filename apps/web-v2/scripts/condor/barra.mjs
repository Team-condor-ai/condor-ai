/* Barra de navegación única de condorai.cl, íconos y lista de soluciones.
   La usan la portada y Soluciones (one.mjs) y las páginas del sitio anterior (plantilla.mjs). */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const publico = (f) => new URL("../../public/" + f, import.meta.url);
const ver = (f) => createHash("sha1").update(readFileSync(publico(f))).digest("hex").slice(0, 8);
export const VB = { css: ver("condor/one/barra.css"), js: ver("condor/one/barra.js") };
const R = "/condor/one";

/* ── íconos (trazo, estilo Lucide) ── */
export const I = {
  sites: '<rect x="2.5" y="4" width="19" height="14" rx="2.5"/><path d="M2.5 8h19M8 21h8M12 18v3"/>',
  content: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',
  ads: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z"/><path d="M15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  track: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.5"/>',
  software: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  one: '<path d="M12 2.5 3 7l9 4.5L21 7z"/><path d="m3 12 9 4.5 9-4.5M3 17l9 4.5 9-4.5"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pantalla: '<path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5Zm5 14.5h8"/><path d="M3 8.5h18"/>',
  servidor: '<rect x="3" y="4" width="18" height="6" rx="1.5"/><rect x="3" y="14" width="18" height="6" rx="1.5"/><path d="M7 7h.01M7 17h.01"/>',
  ajuste: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4Z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.3A8 8 0 1 1 21 12Z"/>',
  mundo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  etiqueta: '<path d="M3 12V4h8l10 10-8 8Z"/><path d="M7.5 8h.01"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  embudo: '<path d="M3 5h18l-7 8v6l-4-2v-4Z"/>',
  repetir: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
  grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  video: '<rect x="2.5" y="6" width="14" height="12" rx="2.5"/><path d="m16.5 10 5-3v10l-5-3"/>',
  capas: '<rect x="3" y="3" width="13" height="13" rx="2.5"/><path d="M8 21h11a2 2 0 0 0 2-2V8"/>',
  imagen: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  circulo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  voz: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  diana: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  lapiz: '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  documento: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  bot: '<rect x="4" y="6" width="16" height="12" rx="5"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M12 3v3"/>',
  movil: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18h2"/>',
  cubo: '<path d="m3 7 9-4 9 4v10l-9 4-9-4Z"/><path d="m3 7 9 4 9-4M12 11v10"/>',
  usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
};
export const ic = (n, cls = "ic") => `<span class="${cls}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg></span>`;
export const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
/* ── Las cinco soluciones (el orden es el recorrido del cliente) ── */
export const SOLUCIONES = [
  { clave: "sites", nombre: "Sites", fase: "Que te encuentren", corto: "Tu web, diseñada, publicada y mantenida.", icono: "sites", img: `${R}/sites/neisstech.jpg` },
  { clave: "content", nombre: "Content", fase: "Que quieran seguirte", corto: "Reels, carruseles y posts con la voz de tu marca.", icono: "content", img: `${R}/img/lumina/c2-03.jpg` },
  { clave: "ads", nombre: "Ads", fase: "Que te escriban", corto: "Campañas en Meta y Google que traen interesados.", icono: "ads", img: `${R}/img/ads/tecnobox-E3-v2.jpg` },
  { clave: "track", nombre: "Track", fase: "Que compren", corto: "Cada interesado, seguido hasta la venta.", icono: "track", img: `${R}/img/arm/ipad-03-pipeline.jpg` },
  { clave: "software", nombre: "Software", fase: "A tu medida", corto: "Apps, cotizadores y plataformas para tu operación.", icono: "software", img: `${R}/soft/gv-3d.jpg` },
];
export const ruta = (c) => `/soluciones/${c}/`;

/* ── Barra única (todas las páginas) ── */
const menuSol = () => `<div class="cb-menu" role="menu">
  <a class="one" href="/soluciones/one/" role="menuitem">${ic("one")}<span><b>Cóndor One</b><small>Los cuatro servicios en un solo sistema, con un solo equipo.</small></span></a>
  ${SOLUCIONES.map((s) => `<a href="${ruta(s.clave)}" role="menuitem">${ic(s.icono)}<span><b>Cóndor ${s.nombre}</b><small>${s.corto}</small></span></a>`).join("")}
  <a href="/soluciones/" role="menuitem">${ic("capas")}<span><b>Ver todas</b><small>Las soluciones, una al lado de la otra.</small></span></a>
</div>`;

export const barra = (actual = "") => `<div id="cb-progreso" aria-hidden="true"></div>
<header class="cb-barra">
  <a class="lg" href="/" aria-label="Cóndor AI, inicio"><img src="/condor/marca/condor-logo-horizontal.svg" alt="condor.ai" width="98" height="21"></a>
  <nav aria-label="Principal">
    <div class="cb-desp"><button type="button" aria-expanded="false" aria-haspopup="true">Soluciones<svg viewBox="0 0 12 12"><path d="m2 4 4 4 4-4"/></svg></button>${menuSol()}</div>
    <a href="/#trabajo">Trabajos</a>
    <a href="/equipo/"${actual === "equipo" ? ' aria-current="page"' : ""}>Equipo</a>
    <a href="/blog/"${actual === "blog" ? ' aria-current="page"' : ""}>Recursos</a>
    <a href="/contacto/"${actual === "contacto" ? ' aria-current="page"' : ""}>Contacto</a>
  </nav>
  <div class="der">
    <a class="acc" href="/acceso">Clientes</a>
    <a class="cta" href="/agendar/">Agendar</a>
    <button class="cb-burger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="cb-cajon"><span></span></button>
  </div>
</header>
<nav class="cb-cajon" id="cb-cajon" aria-label="Menú">
  <a href="/">Inicio</a>
  <a href="/soluciones/">Soluciones</a>
  <a class="sub" href="/soluciones/one/">Cóndor One</a>
  ${SOLUCIONES.map((s) => `<a class="sub" href="${ruta(s.clave)}">Cóndor ${s.nombre}</a>`).join("")}
  <a href="/#trabajo">Trabajos</a>
  <a href="/equipo/">Equipo</a>
  <a href="/blog/">Recursos</a>
  <a href="/contacto/">Contacto</a>
  <a href="/acceso">Acceso clientes</a>
  <a class="cb-btn" href="/agendar/">Agendar una reunión</a>
</nav>`;

