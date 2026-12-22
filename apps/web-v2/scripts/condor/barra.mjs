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
  cora: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
  envia: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  descarga: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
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
  { clave: "sites", nombre: "Sites", fase: "Que te encuentren", corto: "Páginas web para empresas.", icono: "sites", img: `${R}/sites/neisstech.jpg` },
  { clave: "content", nombre: "Content", fase: "Que quieran seguirte", corto: "Contenido para redes sociales.", icono: "content", img: `${R}/img/lumina/c2-03.jpg` },
  { clave: "ads", nombre: "Ads", fase: "Que te escriban", corto: "Publicidad en Meta y Google.", icono: "ads", img: `${R}/img/ads/tecnobox-E3-v2.jpg` },
  { clave: "track", nombre: "Track", fase: "Ventas", corto: "Atención y seguimiento por WhatsApp.", icono: "track", img: `${R}/img/arm/ipad-03-pipeline.jpg` },
  { clave: "arm", nombre: "ARM", fase: "Ventas", corto: "CRM con inteligencia artificial.", icono: "bot", img: `${R}/app/ipad-03-pipeline.jpg` },
  { clave: "software", nombre: "Software", fase: "A tu medida", corto: "Desarrollo de software a medida.", icono: "software", img: `${R}/soft/gv-3d.jpg` },
];
export const ruta = (c) => `/soluciones/${c}/`;

/* Soluciones físicas (Max, 21-dic-2026): servidores, computadores y tecnología para oficinas */
export const FISICAS = [
  { clave: "servers", nombre: "Servers", corto: "Servidores para empresas.", icono: "servidor" },
  { clave: "computers", nombre: "Computers", corto: "Computadores para empresas.", icono: "pantalla" },
  { clave: "office", nombre: "Office", corto: "Tecnología para oficinas.", icono: "mundo" },
];
/* Las tres líneas digitales (Max, 21-dic-2026: divididas visualmente) */
const de = (...k) => k.map((c) => SOLUCIONES.find((s) => s.clave === c));
export const DIGITALES = [
  { id: "marketing", nombre: "Marketing", desc: "Para que te conozcan y te contacten.", l: de("sites", "content", "ads") },
  { id: "ventas", nombre: "Ventas", desc: "Para atender y dar seguimiento a tus clientes.", l: de("track", "arm") },
  { id: "tecnologia", nombre: "Tecnología", desc: "Para desarrollar las herramientas que necesitas.", l: de("software") },
];
export const LINEAS = [...SOLUCIONES, ...FISICAS];

/* ── Barra única (todas las páginas) ── */
export const logoProd = (clave) => `/condor/marca/producto-${clave}.svg`;
const yo = (actual, k) => (actual === k ? ' aria-current="page"' : "");
const flechaSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const caret = '<svg class="caret" viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>';

/* Menú de Soluciones: Cóndor One destacado a la izquierda y las cinco líneas con su logo de producto. */
const linea = (s) => `<a href="${ruta(s.clave)}" role="menuitem"><img src="${logoProd(s.clave)}" alt="" width="40" height="40"><span><b>Cóndor ${s.nombre}</b><small>${s.corto}</small></span></a>`;
const menuSol = () => `<div class="cb-menu cb-menu-sol" role="menu">
  <a class="cb-one" href="/soluciones/one/" role="menuitem">
    <img src="${logoProd("one")}" alt="" width="52" height="52">
    <span class="cb-mono">Solución integral</span>
    <b>Cóndor One</b>
    <small>Varios servicios en un solo proyecto, a mejor precio que por separado.</small>
    <span class="cb-ir">Conocer Cóndor One ${flechaSvg}</span>
  </a>
  <div class="cb-lineas">
    <div><span class="cb-mono">Marketing</span>${DIGITALES[0].l.map(linea).join("")}</div>
    <div><span class="cb-mono">Ventas</span>${DIGITALES[1].l.map(linea).join("")}<span class="cb-mono">Tecnología</span>${DIGITALES[2].l.map(linea).join("")}</div>
    <div><span class="cb-mono">Soluciones físicas</span>${FISICAS.map(linea).join("")}</div>
  </div>
  <a class="cb-pie" href="/soluciones/" role="menuitem">Ver todas las soluciones ${flechaSvg}</a>
</div>`;

const persona = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg>';

export const barra = (actual = "") => `<div id="cb-progreso" aria-hidden="true"></div>
<header class="cb-barra">
  <div class="cb-in">
    <a class="lg" href="/" aria-label="Cóndor AI, inicio"><img class="lg-n" src="/condor/marca/condor-logo-horizontal.svg" alt="condor.ai" width="112" height="24"><img class="lg-b" src="/condor/marca/condor-logo-horizontal-blanco.svg" alt="" width="112" height="24"></a>
    <nav aria-label="Principal">
      <div class="cb-desp"><a class="cb-sol" href="/soluciones/"${yo(actual, "soluciones")}>Soluciones</a><button type="button" aria-expanded="false" aria-haspopup="true" aria-label="Ver soluciones">${caret}</button>${menuSol()}</div>
      <a href="/recursos/"${yo(actual, "recursos")}>Recursos</a>
      <a href="/equipo/"${yo(actual, "equipo")}>Equipo</a>
      <a href="/contacto/"${yo(actual, "contacto")}>Contacto</a>
    </nav>
    <div class="der">
      <a class="cb-icono" href="/acceso" aria-label="Acceso clientes" title="Acceso clientes">${persona}</a>
      <a class="cta" href="/agendar/">Agendar reunión</a>
      <button class="cb-burger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="cb-cajon"><span></span></button>
    </div>
  </div>
</header>
<nav class="cb-cajon" id="cb-cajon" aria-label="Menú">
  <a class="cb-fila" href="/soluciones/one/"><img src="${logoProd("one")}" alt="" width="34" height="34">Cóndor One</a>
  ${DIGITALES.map((d) => `<span class="cb-mono">${d.nombre}</span>${d.l.map((s) => `<a class="cb-fila" href="${ruta(s.clave)}"><img src="${logoProd(s.clave)}" alt="" width="34" height="34">Cóndor ${s.nombre}</a>`).join("")}`).join("")}
  <span class="cb-mono">Soluciones físicas</span>
  ${FISICAS.map((s) => `<a class="cb-fila" href="${ruta(s.clave)}"><img src="${logoProd(s.clave)}" alt="" width="34" height="34">Cóndor ${s.nombre}</a>`).join("")}
  <a class="cb-mono" href="/recursos/">Recursos</a>
  <a class="cb-fila" href="/recursos/casos/">Casos de éxito</a>
  <a class="cb-fila" href="/recursos/fichas/">Fichas y brochures</a>
  <a class="cb-fila" href="/blog/">Artículos</a>
  <span class="cb-mono">Cóndor</span>
  <a class="cb-fila" href="/equipo/">Equipo</a>
  <a class="cb-fila" href="/contacto/">Contacto</a>
  <a class="cb-fila" href="/acceso">${persona}Acceso clientes</a>
  <a class="cb-btn" href="/agendar/">Agendar reunión</a>
</nav>`;
