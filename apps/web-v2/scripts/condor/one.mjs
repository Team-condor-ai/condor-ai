/* Sitio nuevo de condorai.cl (dic-2026): la portada presenta Cóndor One y la pestaña Soluciones
   tiene una página por servicio (Sites, Content, Ads, Track) más Software a medida.
   Base visual: el one-pager "Cóndor One - para compartir" de Max (public/condor/one/).
   Textos: los del one-pager y los ya publicados en el sitio; nada de cifras sin confirmar. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { SITIO, CORREO, WSP, WSP_VISIBLE, REDES, PAISES, PRECIOS, dinero, wsp, MARCAS, EQUIPO } from "./datos.mjs";
import { ARTICULOS } from "./blog.mjs";
import { esc } from "./plantilla.mjs";

const publico = (f) => new URL("../../public/" + f, import.meta.url);
const ver = (f) => createHash("sha1").update(readFileSync(publico(f))).digest("hex").slice(0, 8);
const V = { css: ver("condor/one/one.css"), js: ver("condor/one/one.js") };
const R = "/condor/one";

import { I, ic, svg, SOLUCIONES, ruta, barra, VB } from "./barra.mjs";
export { SOLUCIONES };
const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const OK = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';

/* ── Material real ── */
const REELS = [
  { t: "img", src: `${R}/img/ads/neisstech-hovmand-e2-grua_9x16.jpg`, cuenta: "Neisstech" },
  { t: "vid", src: `${R}/video/howden.mp4`, poster: `${R}/video/howden-portada.jpg`, cuenta: "Howden" },
  { t: "img", src: `${R}/img/ads/tecnobox-E1-v2.jpg`, cuenta: "Tecnobox" },
  { t: "img", src: `${R}/img/ads/neisstech-manip-e2-comparacion_9x16.jpg`, cuenta: "Neisstech" },
  { t: "img", src: `${R}/img/ads/neisstech-hovmand-e1-gimnasio_9x16.jpg`, cuenta: "Neisstech" },
  { t: "img", src: `${R}/img/ads/tecnobox-E3-v2.jpg`, cuenta: "Tecnobox" },
];
const VERTICALES = ["neisstech-hovmand-e1-gimnasio_9x16", "tecnobox-E2-v2", "neisstech-hovmand-e3-45kg_9x16", "tecnobox-E4-v2", "neisstech-manip-e1-gimnasio_9x16", "tecnobox-E5-v2"].map((n) => `${R}/img/ads/${n}.jpg`).concat(`${R}/video/howden-portada.jpg`);
const CARRUSELES = ["c1-01", "c1-04", "c1-07", "c2-02", "c2-03", "c2-06", "c2-07", "c3-01", "c3-04", "c3-06"].map((n) => `${R}/img/lumina/${n}.jpg`);
const FEED = [
  { src: `${R}/img/ads/tecnobox-E1-v2.jpg`, q: "Tecnobox" },
  { src: `${R}/img/ads/neisstech-hovmand-e2-grua_9x16.jpg`, q: "Neisstech" },
  { src: `${R}/img/ads/tecnobox-E3-v2.jpg`, q: "Tecnobox" },
];
/* Sitios en línea hechos por el equipo (capturas del 21-dic-2026). `largo` = captura de la página completa. */
export const WEBS = [
  { n: "Neisstech", tipo: "Soluciones industriales", url: "https://www.neisstech.com/", dom: "neisstech.com", img: "neisstech", largo: true },
  { n: "Urpa Logístico", tipo: "Logística y supply chain · Perú", url: "https://urpalogistico.com/", dom: "urpalogistico.com", img: "urpa", largo: true },
  { n: "Jakemate", tipo: "Tienda de juegos de mesa", url: "https://jakemate.cl/", dom: "jakemate.cl", img: "jakemate", largo: true },
  { n: "Delta Force", tipo: "Escuela de aviación · Colombia", url: "https://vueladeltaforce.com/", dom: "vueladeltaforce.com", img: "deltaforce", largo: true },
  { n: "Alternativos Médicos", tipo: "Equipos de salud", url: "https://alternativosmedicos.com/", dom: "alternativosmedicos.com", img: "gii", largo: true },
  { n: "Medula", tipo: "Sitio de producto", url: "https://getmedula.ai/", dom: "getmedula.ai", img: "medula" },
  { n: "Lumina", tipo: "Sitio de producto", url: "https://lumina.optimizo.ai/", dom: "lumina.optimizo.ai", img: "lumina" },
  { n: "Optimizo", tipo: "Sitio corporativo", url: "https://optimizo.ai/", dom: "optimizo.ai", img: "optimizo" },
];
const webImg = (w, largo = true) => `${R}/sites/${w.img}${largo && w.largo ? "-largo" : ""}.jpg`;

/* ── Pie y documento ── */
const pie = () => `<footer class="pie"><div class="env">
  <div class="pie-grid">
    <div class="pie-marca"><img src="/condor/marca/condor-logo-horizontal-blanco.svg" alt="condor.ai" width="122" height="26"><p>Web, contenido, anuncios y seguimiento comercial en un solo sistema. Desde Santiago, para Latinoamérica.</p></div>
    <div><h4>Soluciones</h4><ul><li><a href="/soluciones/one/">Cóndor One</a></li>${SOLUCIONES.map((s) => `<li><a href="${ruta(s.clave)}">Cóndor ${s.nombre}</a></li>`).join("")}</ul></div>
    <div><h4>Empresa</h4><ul><li><a href="/equipo/">Equipo</a></li><li><a href="/#trabajo">Trabajos</a></li><li><a href="/blog/">Recursos</a></li><li><a href="/contacto/">Contacto</a></li><li><a href="/acceso">Acceso clientes</a></li></ul></div>
    <div><h4>Escríbenos</h4><ul><li><a href="mailto:${CORREO}">${CORREO}</a></li><li><a href="https://wa.me/${WSP}" target="_blank" rel="noopener">${WSP_VISIBLE}</a></li><li><a href="/agendar/">Agendar una reunión</a></li></ul></div>
  </div>
  <div class="pie-base">
    <span>© 2026 Cóndor AI · Santiago, Chile</span>
    <span class="leg"><a href="/legal/privacidad/">Privacidad</a><a href="/legal/terminos/">Términos y condiciones</a><a href="/legal/cancelacion/">Política de cancelación</a></span>
    <span class="redes">${REDES.map(([n, u, p]) => `<a href="${u}" aria-label="${n}" title="${n}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${p}</svg></a>`).join("")}</span>
  </div>
</div></footer>
<a class="wsp" href="${wsp("Hola, quiero conversar sobre mi negocio con Cóndor.")}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M12.04 2A9.9 9.9 0 0 0 3.6 17l-1.5 5 5.1-1.4A9.9 9.9 0 1 0 12.04 2Zm5.8 14c-.25.7-1.45 1.35-2 1.4-.5.05-1.15.2-3.7-.8-3.1-1.2-5.1-4.4-5.25-4.6-.15-.2-1.25-1.65-1.25-3.15s.8-2.25 1.1-2.55c.25-.3.6-.35.8-.35h.55c.2 0 .4 0 .6.45.25.55.8 1.95.85 2.1.1.15.1.3 0 .5l-.3.45c-.15.15-.3.35-.15.65.15.25.65 1.1 1.4 1.75 1 .85 1.8 1.15 2.1 1.3.25.15.45.1.6-.1.2-.25.7-.8.9-1.1.2-.3.4-.25.65-.15l2 .95c.25.15.45.2.5.3.1.15.1.7-.15 1.4Z"/></svg></a>`;

function doc({ titulo, desc, ruta: r, cuerpo, actual = "", jsonld = "" }) {
  const url = SITIO + r;
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_CL">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITIO}/condor/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/condor/marca/condor-favicon.svg">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/condor/fuentes/InterDisplay-SemiBold.ttf" as="font" type="font/ttf" crossorigin>
<link rel="preload" href="/condor/fuentes/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}/barra.css?v=${VB.css}">
<link rel="stylesheet" href="${R}/one.css?v=${V.css}">
<script>document.documentElement.classList.add("js")</script>
${jsonld ? `<script type="application/ld+json">${jsonld}</script>\n` : ""}</head>
<body>
<a class="salto" href="#contenido">Saltar al contenido</a>
${barra(actual)}
<main id="contenido">
${cuerpo}
</main>
${pie()}
<script src="${R}/lib/gsap.min.js" defer></script>
<script src="${R}/lib/ScrollTrigger.min.js" defer></script>
<script src="${R}/barra.js?v=${VB.js}" defer></script>
<script src="${R}/one.js?v=${V.js}" defer></script>
</body>
</html>
`;
}

/* ── Piezas ── */
const telReels = (id = "", lista = REELS) => `<div class="tel"${id ? ` id="${id}"` : ""}><div class="pant"><div class="isla-din"></div><div class="reels" data-reels='${JSON.stringify(lista)}'${id ? ' id="reels-main"' : ""}></div>${id ? `<div class="feed" id="feed" style="opacity:0"><div class="cab">Publicidad</div><div class="pista" id="pista-feed">${FEED.map((p) => `<div class="post"><div class="quien"><i></i>${p.q}<small>Publicidad</small></div><img src="${p.src}" alt="" loading="lazy"><div class="btnp">Más información</div></div>`).join("")}</div></div>` : ""}</div></div>`;
const telFeed = () => `<div class="tel"><div class="pant"><div class="isla-din"></div><div class="feed"><div class="cab">Publicidad</div><div class="pista">${FEED.map((p) => `<div class="post"><div class="quien"><i></i>${p.q}<small>Publicidad</small></div><img src="${p.src}" alt="Anuncio de ${p.q}" loading="lazy"><div class="btnp">Más información</div></div>`).join("")}</div></div></div></div>`;
const telImg = (src, alt) => `<div class="tel"><div class="pant"><div class="isla-din"></div><img src="${src}" alt="${esc(alt)}" loading="lazy"></div></div>`;
const navegador = (lista, id = "") => `<div class="web" data-rota${id ? ` id="${id}"` : ""}><div class="cromo"><i></i><i></i><i></i><span><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><em style="font-style:normal">${lista[0].dom}</em></span></div><div class="vista">${lista.map((w, i) => `<img class="${i ? "" : "on"}" src="${webImg(w, false)}" data-url="${w.dom}" alt="Sitio de ${esc(w.n)}"${i ? ' loading="lazy"' : ""}>`).join("")}<div class="dots">${lista.map((_, i) => `<b${i ? "" : ' class="on"'}></b>`).join("")}</div></div></div>`;
const tablet = (src, alt, id = "") => `<div class="tablet"${id ? ` id="${id}"` : ""}><img src="${src}" alt="${esc(alt)}" loading="lazy"></div>`;
const marco = (clave, lista, pie) => `<div><div class="marco" data-marco="${clave}">${lista.map(([s, a], i) => `<img${i ? "" : ' class="on"'} src="${s}" alt="${esc(a)}" loading="lazy">`).join("")}</div><div class="pie-cap"><span>${pie}</span><div class="dots" data-dots="${clave}">${lista.map((_, i) => `<b${i ? "" : ' class="on"'}></b>`).join("")}</div></div></div>`;
const cab = (eti, titulo, bajada = "") => `<div class="eti ap">${eti}</div><h2 class="ap">${titulo}</h2>${bajada ? `<p class="bajada ap">${bajada}</p>` : ""}`;
const cinta = (cls, lista, tipo) => `<div class="cinta ${cls}">${lista.map((s) => `<div class="${tipo}"><img src="${s}" alt="" loading="lazy"></div>`).join("")}</div>`;
const cintaWebs = (lista) => `<div class="cinta c">${lista.map((w) => `<a class="pw" href="${w.url}" target="_blank" rel="noopener"><img src="${webImg(w, false)}" alt="Sitio de ${esc(w.n)}" loading="lazy"><span>${esc(w.n)}</span></a>`).join("")}</div>`;
const chipMarca = (m) => !m.logo ? "" : m.texto
  ? `<span class="mc"><img src="${m.logo}" alt="" style="height:${Math.round(m.alto * 0.8)}px" loading="lazy"><b>${esc(m.n)}</b></span>`
  : `<img src="${m.logo}" alt="${esc(m.n)}" style="height:${Math.round(m.alto * 0.8)}px" loading="lazy">`;
const franjaMarcas = (titulo = "Trabajan con nosotros") => {
  const grupo = MARCAS.filter((m) => m.logo).map(chipMarca).join("");
  // Dos grupos idénticos con el mismo espacio al final: al mover -50 % el segundo cae justo donde estaba el primero (sin salto).
  return `<div class="marcas" aria-label="Marcas que trabajan con nosotros"><span class="t">${titulo}</span><div class="mask"><div class="fila"><div class="grupo">${grupo}</div><div class="grupo" aria-hidden="true">${grupo.replace(/alt="[^"]*"/g, 'alt=""')}</div></div></div></div>`;
};
const cierre = ({ titulo = 'Despeguemos<br><span class="az">juntos.</span>', texto = "Partimos con una reunión de diagnóstico de tu web, tus redes, tus campañas y tu proceso comercial. Treinta minutos, sin compromiso.", msg = "Hola, quiero conversar sobre Cóndor One." } = {}) => `<section class="cierre" id="cierre">
  <img class="ico-fondo" src="/condor/marca/condor-isotipo.svg" alt="">
  <div class="env">
    <h2 class="ap">${titulo}</h2>
    <p class="ap">${texto}</p>
    <div class="acciones ap"><a class="btn pri" href="/agendar/">Agendar una reunión ${svg("flecha").replace("<svg", '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"')}</a><a class="btn suave" href="${wsp(msg)}" target="_blank" rel="noopener">Prefiero WhatsApp</a></div>
  </div>
</section>`;

const tarjetaSol = (s, i) => `<a class="sol${i < 2 ? " ancha" : ""}${s.clave === "software" ? " oscura" : ""}" href="${ruta(s.clave)}">
  <div class="cab">${ic(s.icono)}<span class="flecha">${svg("flecha")}</span></div>
  <h3><small>${s.fase}</small>Cóndor ${s.nombre}</h3>
  <p>${s.corto}</p>
  <div class="vis"><img src="${s.img}" alt="" loading="lazy"></div>
</a>`;
const gridSoluciones = (excepto = "") => `<div class="sol-grid">${SOLUCIONES.filter((s) => s.clave !== excepto).map((s, i, a) => tarjetaSol(s, a.length === 5 ? i : 0)).join("")}</div>`;

/* ══════════════════════════ PORTADA: CÓNDOR ONE ══════════════════════════ */
export function paginaOne() {
  const fases = [
    { n: "01", v: "Atraer", s: SOLUCIONES[0], verbo: "Que te encuentren.", pts: ["Diseño propio para tu negocio", "Hosting, soporte y ajustes cada semana", "Hecha para que te escriban"] },
    { n: "02", v: "Enamorar", s: SOLUCIONES[1], verbo: "Que quieran seguirte.", pts: ["Reels, carruseles, posts e historias", "La parrilla completa del mes", "Producida con la voz de tu marca"] },
    { n: "03", v: "Convertir", s: SOLUCIONES[2], verbo: "Que te escriban.", pts: ["Estrategia y creativos", "Meta Ads y Google Ads lanzados y optimizados", "Análisis semanal e informe mensual"] },
    { n: "04", v: "Cerrar", s: SOLUCIONES[3], verbo: "Que compren.", pts: ["Un ARM construido para tu empresa", "Cada interesado, seguido hasta la venta", "Mejora continua del sistema"] },
  ];
  const panel = (f) => `<div class="eti">${f.n} · ${f.v}</div><div class="grande">${f.s.nombre}</div><div class="verbo">${f.verbo}</div><ul>${f.pts.map((p) => `<li>${p}</li>`).join("")}</ul><a class="enlace" href="${ruta(f.s.clave)}">Ver Cóndor ${f.s.nombre} →</a>`;
  const cuerpo = `
<section class="hero" id="inicio">
  <div class="env">
    <div class="migas"><a href="/">Inicio</a><span>/</span><a href="/soluciones/">Soluciones</a><span>/</span><span>Cóndor One</span></div>
    <div class="lockup"><img src="/condor/marca/condor-isotipo.svg" alt=""><div><span>CÓNDOR</span><b>ONE</b></div></div>
    <h1><span class="l"><span>Un sistema,</span></span><span class="l"><span>todas tus <span class="az">áreas.</span></span></span></h1>
    <p class="bajada">Tu web, tu contenido, tus anuncios y tu seguimiento comercial con un mismo equipo. Deja de coordinar proveedores sueltos.</p>
    <div class="acciones"><a class="btn pri" href="/agendar/">Agendar una reunión</a><a class="btn suave" href="#problema">Ver cómo funciona</a></div>
    <div class="modulos" aria-label="Los cuatro servicios">${SOLUCIONES.slice(0, 4).map((s) => `<a href="${ruta(s.clave)}"><i>${svg(s.icono)}</i>${s.nombre}</a>`).join("")}</div>
  </div>
  <div class="desliza" aria-hidden="true">Desliza<i></i></div>
</section>

${franjaMarcas()}

<section class="pregunta oscuro"><div class="env">
  <div class="p" id="frase">¿Cuántos proveedores tienes hoy para vender, y cuántos se hablan entre sí?</div>
  <p class="sub ap">Si casi ninguno habla con los otros, tu marketing funciona en partes separadas.</p>
</div></section>

<section class="problema" id="problema"><div class="env">
  ${cab("El problema", 'Cada parte hace lo suyo.<br><span class="az">Nadie ve el recorrido.</span>', "La web con uno, las redes con otro, los anuncios con un tercero y los interesados en un WhatsApp o una planilla. Cada parte hace su trabajo, pero ninguna ve lo que hacen las otras.")}
  <div class="islas" id="islas">
    <div class="isla ap"><div class="ics"><span>${svg("sites")}</span></div><span class="num">Proveedor 1</span><h3>Sitio web</h3><p>Se publica una vez y queda igual, aunque tu negocio cambie.</p><span class="tag">No ve quién llega</span></div>
    <div class="isla ap"><div class="ics"><span><img src="${R}/img/iconos/si-instagram.svg" alt=""></span><span><img src="${R}/img/iconos/si-tiktok.svg" alt=""></span></div><span class="num">Proveedor 2</span><h3>Redes sociales</h3><p>Publica contenido, pero no sabe si trae clientes.</p><span class="tag">No ve las ventas</span></div>
    <div class="isla ap"><div class="ics"><span><img src="${R}/img/iconos/si-meta.svg" alt=""></span><span><img src="${R}/img/iconos/si-googleads.svg" alt=""></span></div><span class="num">Proveedor 3</span><h3>Anuncios</h3><p>Trae contactos, pero no ve cuáles terminan comprando.</p><span class="tag">No ve el cierre</span></div>
    <div class="isla ap"><div class="ics"><span><img src="${R}/img/iconos/si-whatsapp.svg" alt=""></span></div><span class="num">Tu equipo</span><h3>Ventas</h3><p>Responde por WhatsApp y planillas, sin saber de dónde vino cada uno.</p><span class="tag">No ve el origen</span></div>
    <div class="corte c1">${X}</div><div class="corte c2">${X}</div><div class="corte c3">${X}</div>
  </div>
  <div class="perdidas ap"><span>Datos que no se cruzan</span><span>Interesados que se pierden</span><span>Reuniones para coordinar a cada proveedor</span><span>Inversión que no se puede medir</span></div>
</div></section>

<section class="intro-sis" id="une"><div class="env">
  ${cab("La solución", 'Todo conectado.<br><span class="az">Un solo sistema.</span>')}
</div></section>

<section class="esc" id="sistema" aria-label="Los cuatro servicios de Cóndor One">
  <div class="esc-in" id="esc-in">
    <div class="sol-ov" id="sol-ov"><div><div class="eti">La solución</div><h2>Todo conectado.<br><span class="az">Un solo sistema.</span></h2></div></div>
    <div class="esc-izq">${fases.map((f) => `<div class="panel">${panel(f)}</div>`).join("")}</div>
    <div class="esc-der">
      ${navegador(WEBS.slice(0, 4), "web-main")}
      ${telReels("tel-main")}
      ${tablet(`${R}/img/arm/ipad-04-negocio.jpg`, "Captura real del ARM de Neisstech", "tablet")}
    </div>
    <div class="nav-esc" aria-hidden="true"><span id="nn">01</span><i><b></b></i><i><b></b></i><i><b></b></i><i><b></b></i></div>
  </div>
</section>
<section class="esc-movil"><div class="env">
  ${cab("La solución", 'Todo conectado.<br><span class="az">Un solo sistema.</span>')}
  ${fases.map((f, i) => `<div class="em-fase"><div class="panel">${panel(f)}</div><div class="em-vis">${[
    `<img src="${R}/sites/neisstech.jpg" alt="" loading="lazy">`,
    `<img src="${R}/img/ads/neisstech-hovmand-e1-gimnasio_9x16.jpg" alt="" loading="lazy" class="v">`,
    `<img src="${R}/img/ads/tecnobox-E1-v2.jpg" alt="" loading="lazy" class="v">`,
    `<img src="${R}/img/arm/ipad-04-negocio.jpg" alt="" loading="lazy">`][i]}</div></div>`).join("")}
</div></section>

<section class="arm oscuro" id="arm"><div class="env">
  ${cab("El corazón del sistema", 'El ARM: un CRM con<br><span class="az">un agente de IA</span> en el medio.', "Un CRM guarda datos. En el ARM, un agente de IA se pone en el flujo de interesados: los recibe, los reparte y analiza todo el proceso.")}
  <div class="flujo ap">
    <svg class="fl-svg" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
      <g fill="none" stroke="#5b8bff" stroke-width="2" stroke-dasharray="6 8" opacity=".7"><path d="M262 200 L 372 200"/><path d="M628 200 C 690 200, 690 56, 738 56"/><path d="M628 200 L 738 200"/><path d="M628 200 C 690 200, 690 344, 738 344"/></g>
      <g fill="#fff"><circle r="5"><animateMotion dur="2.6s" repeatCount="indefinite" path="M262 200 L 372 200"/></circle><circle r="5"><animateMotion dur="2.6s" begin="1.3s" repeatCount="indefinite" path="M262 200 L 372 200"/></circle><circle r="5"><animateMotion dur="2.6s" begin=".4s" repeatCount="indefinite" path="M628 200 C 690 200, 690 56, 738 56"/></circle><circle r="5"><animateMotion dur="2.6s" begin=".9s" repeatCount="indefinite" path="M628 200 L 738 200"/></circle><circle r="5"><animateMotion dur="2.6s" begin="1.6s" repeatCount="indefinite" path="M628 200 C 690 200, 690 344, 738 344"/></circle></g>
    </svg>
    <div class="fl-ent"><span class="mono">Entra</span><b>Interesados</b><small>de la web, las redes y los anuncios</small></div>
    <div class="fl-ag"><div class="pulso">${svg("bot")}</div><b>Agente de IA</b><div class="verbos"><span>Recibe</span><span>Reparte</span><span>Analiza</span></div></div>
    <div class="fl-areas">
      <div class="area"><i></i><div><b>Creativa</b><small>contenido y anuncios</small></div></div>
      <div class="area"><i></i><div><b>Organizacional</b><small>quién hace qué</small></div></div>
      <div class="area"><i></i><div><b>Ventas</b><small>seguimiento y cierre</small></div></div>
    </div>
    <div class="fl-vuelta">↺ Lo que se aprende en ventas vuelve a mejorar la web, el contenido y los anuncios</div>
  </div>
  <div class="arm-g2">
    <div class="arm-pts">
      <div class="pt ap"><b>Qué trajo cada venta</b><span>Qué publicación, qué anuncio y qué página.</span></div>
      <div class="pt ap"><b>Quién sigue a quién</b><span>Cada interesado tiene un responsable y una próxima acción.</span></div>
      <div class="pt ap"><b>Cotiza sin salir de la app</b><span>Del primer mensaje a la propuesta, en el mismo lugar.</span></div>
    </div>
    <div class="ap">${marco("arm", [[`${R}/img/arm/ipad-03-pipeline.jpg`, "Pipeline del ARM"], [`${R}/img/arm/ipad-04-negocio.jpg`, "Un negocio en el ARM"], [`${R}/img/arm/ipad-05-cotizacion.jpg`, "Cotización en el ARM"]], "Capturas reales del ARM que hoy usa el equipo comercial de Neisstech.")}</div>
  </div>
</div></section>

<section class="versus" id="versus"><div class="env">
  ${cab("La diferencia", 'La agencia entrega piezas.<br><span class="az">Nosotros, un sistema.</span>')}
  <div class="vs">
    <div class="lado trad"><h3>Lo de siempre</h3><ul>
      <li>${X}Un proveedor para la web, otro para redes, otro para anuncios y otro para el CRM</li>
      <li>${X}Piezas sueltas, aprobadas una por una</li>
      <li>${X}Reportes de alcance y likes</li>
      <li>${X}El interesado llega y se pierde en un WhatsApp</li></ul></div>
    <div class="lado one"><h3>Cóndor One</h3><ul>
      <li>${OK}Web, contenido, anuncios y seguimiento en un mismo equipo</li>
      <li>${OK}Un sistema entrenado con tu marca</li>
      <li>${OK}Resultados medidos en interesados y ventas</li>
      <li>${OK}Cada interesado entra al ARM y se sigue hasta el cierre</li></ul></div>
  </div>
</div></section>

<section class="prueba" id="trabajo">
  <div class="env">${cab("Trabajo real", 'Esto es lo que ya<br><span class="az">producimos.</span>', "Sitios, reels, anuncios y carruseles para Neisstech, Tecnobox, Howden, Lumina, Urpa, Jakemate y Delta Force.")}</div>
  <div class="rot">Sitios en línea · toca para visitarlos</div>
  ${cintaWebs(WEBS)}
  <div class="rot">Reels y anuncios · formato vertical</div>
  ${cinta("a", VERTICALES, "p9")}
  <div class="rot">Carruseles · Lumina</div>
  ${cinta("b", CARRUSELES, "p45")}
</section>

<section class="solus" id="soluciones"><div class="env">
  ${cab("Soluciones", 'Juntas son Cóndor One.<br><span class="az">También por separado.</span>', "Cada servicio tiene su propio equipo y su propia página. Y si lo que necesitas no existe, lo construimos.")}
  ${gridSoluciones()}
</div></section>

<section class="ciclo" id="ciclo"><div class="env">
  ${cab("Cómo trabajamos", 'Un ciclo que<br><span class="az">mejora cada mes.</span>')}
  <div class="pasos" id="pasos">
    <div class="linea-c"><i id="linea-c"></i></div>
    <div class="paso"><div class="pn">1</div><h3>Investigamos</h3><p>Tu empresa, tus clientes y tu competencia.</p></div>
    <div class="paso"><div class="pn">2</div><h3>Creamos y publicamos</h3><p>Web, contenido y anuncios con tu identidad, al aire todo el mes.</p></div>
    <div class="paso"><div class="pn">3</div><h3>Medimos</h3><p>Cada interesado, en el ARM, hasta la venta.</p></div>
    <div class="paso"><div class="pn">4</div><h3>Mejoramos</h3><p>Lo que funciona crece. Lo que no, se cambia.</p></div>
  </div>
  <div class="repite ap">↻ Y vuelve a empezar, con más datos</div>
</div></section>

<section class="inversion oscuro" id="inversion"><div class="env">
  <div class="eti ap">Inversión</div>
  <div class="inv-g ap">A la medida<br>de <span class="az">tu empresa.</span></div>
  <p class="inv-n ap">Cóndor One no tiene un precio fijo. Cada propuesta se cotiza según el tamaño y las necesidades de tu empresa, y queda por escrito antes de empezar.</p>
  <div class="fact">
    <div class="fa ap"><span class="mono">Alcance</span><b>Qué necesitas</b><span>Qué servicios: Sites, Content, Ads y Track.</span></div>
    <div class="fa ap"><span class="mono">Volumen</span><b>Cuánto necesitas</b><span>Qué canales y cuánto contenido y campañas.</span></div>
    <div class="fa ap"><span class="mono">Proceso</span><b>Cómo vendes hoy</b><span>El tamaño de tu equipo comercial y tu proceso actual.</span></div>
  </div>
</div></section>

${cierre()}`;
  return doc({
    titulo: "Cóndor One — Web, contenido, anuncios y ventas en un solo sistema | Cóndor AI",
    desc: "Cóndor One une tu web, tu contenido, tus anuncios y tu seguimiento comercial con un mismo equipo. Cada interesado, seguido hasta la venta.",
    ruta: "/soluciones/one/", cuerpo,
  });
}

/* ══════════════════════════ ÍNDICE DE SOLUCIONES ══════════════════════════ */
export function solucionesIndice() {
  const cuerpo = `
<section class="idx-hero"><div class="env">
  <div class="eti">Soluciones</div>
  <h1>Lo que hacemos,<br><span class="az">pieza por pieza.</span></h1>
  <p class="bajada">Cuatro servicios que juntos forman Cóndor One, y software a la medida cuando lo que necesitas no existe.</p>
</div></section>
<section class="solus" style="background:#fff;padding-top:20px"><div class="env">${gridSoluciones()}</div></section>
<section class="parte-one"><div class="env"><div class="caja ap">
  <div><div class="eti">Cóndor One</div><h2>¿Los quieres todos?<br><span class="az">Son un solo sistema.</span></h2><p>Web, contenido, anuncios y seguimiento con un mismo equipo, conectados en el ARM.</p><div class="acciones"><a class="btn pri" href="/soluciones/one/">Conocer Cóndor One</a></div></div>
  <div class="mods">${SOLUCIONES.slice(0, 4).map((s) => `<a href="${ruta(s.clave)}">${svg(s.icono)}${s.nombre}</a>`).join("")}</div>
</div></div></section>
${cierre({ titulo: '¿Por dónde<br><span class="az">partimos?</span>', texto: "Cuéntanos qué te está costando clientes y te decimos qué pieza resolvería más. Treinta minutos, sin compromiso.", msg: "Hola, quiero conversar sobre las soluciones de Cóndor." })}`;
  return doc({ titulo: "Soluciones — Cóndor Sites, Content, Ads, Track y Software | Cóndor AI", desc: "Cóndor Sites, Content, Ads y Track: juntos son Cóndor One. Y Cóndor Software para lo que necesitas a la medida.", ruta: "/soluciones/", cuerpo });
}

/* ══════════════════════════ PÁGINAS DE SOLUCIÓN ══════════════════════════ */
const incluye = (lista) => `<div class="inc">${lista.map(([i, t, d]) => `<article class="ap">${ic(i)}<h3>${t}</h3><p>${d}</p></article>`).join("")}</div>`;
const pasosHtml = (lista) => `<div class="pasos" id="pasos"><div class="linea-c"><i id="linea-c"></i></div>${lista.map(([t, d], i) => `<div class="paso"><div class="pn">${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}</div>`;
const parteOne = (clave) => `<section class="parte-one"><div class="env"><div class="caja ap">
  <div><div class="eti">Parte de Cóndor One</div><h2>Funciona solo.<br><span class="az">Rinde más conectado.</span></h2><p>Cóndor ${SOLUCIONES.find((s) => s.clave === clave).nombre} es una de las cuatro piezas de Cóndor One: web, contenido, anuncios y seguimiento con un mismo equipo.</p><div class="acciones"><a class="btn pri" href="/soluciones/one/">Ver Cóndor One</a></div></div>
  <div class="mods">${SOLUCIONES.slice(0, 4).map((s) => `<a href="${ruta(s.clave)}"${s.clave === clave ? ' class="aqui" aria-current="page"' : ""}>${svg(s.icono)}${s.nombre}</a>`).join("")}</div>
</div></div></section>`;
const heroSol = (s, { h1, bajada, vals, vis, cta2 = ["#incluye", "Qué incluye"] }) => `<section class="s-hero"><div class="env">
  <div>
    <div class="migas"><a href="/">Inicio</a><span>/</span><a href="/soluciones/">Soluciones</a><span>/</span><span>${s.nombre}</span></div>
    <div class="s-marca">${ic(s.icono)}<div><span>CÓNDOR</span><b>${s.nombre.toUpperCase()}</b></div></div>
    <h1>${h1}</h1>
    <p class="bajada">${bajada}</p>
    <div class="acciones"><a class="btn pri" href="/agendar/">Agendar una reunión</a><a class="btn suave" href="${cta2[0]}">${cta2[1]}</a></div>
    ${vals ? `<ul class="vals">${vals.map((v) => `<li>${v}</li>`).join("")}</ul>` : ""}
  </div>
  <div class="s-vis">${vis}</div>
</div></section>`;

const PAGINAS = {
  sites: (s) => ({
    titulo: "Cóndor Sites — Tu web, diseñada, publicada y mantenida | Cóndor AI",
    desc: "Sitio web propio con diseño a tu medida, hosting y soporte incluidos, sin costo de creación. Mira los sitios que ya tenemos en línea.",
    cuerpo: `${heroSol(s, {
      h1: 'Tu web,<br><span class="az">trabajando para ti.</span>',
      bajada: "Diseñamos, publicamos y mantenemos tu sitio. Tú te preocupas de tu negocio; quien te busque, te encuentra.",
      vals: ["Sin costo de creación", "Hosting y soporte incluidos", "Hasta 4 ajustes por semana"],
      cta2: ["#trabajos", "Ver sitios hechos"],
      vis: `<div class="fondo-az"></div>${navegador(WEBS.slice(0, 5))}`,
    })}
<section class="s-sec" id="trabajos"><div class="env">
  ${cab("Sitios en línea hoy", 'Lo mejor es<br><span class="az">verlos funcionando.</span>', "Pasa el mouse por encima para recorrerlos, o tócalos para visitarlos.")}
  <div class="casos-web">${WEBS.map((w, i) => `<a class="caso-web ap${i === 0 ? " grande" : ""}" href="${w.url}" target="_blank" rel="noopener">
    <div class="web"><div class="cromo"><i></i><i></i><i></i><span><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>${w.dom}</span></div><div class="vista"><img class="on${w.largo ? " largo" : ""}" src="${webImg(w)}" alt="Sitio de ${esc(w.n)}" loading="lazy"></div></div>
    <div class="txt"><div><b>${esc(w.n)}</b> <small>· ${esc(w.tipo)}</small></div><span class="ir">Visitar ↗</span></div></a>`).join("")}</div>
</div></section>
<section class="s-sec gris" id="incluye"><div class="env">
  ${cab("Qué incluye", "Lo que recibes con Cóndor Sites.")}
  ${incluye([
    ["pantalla", "Diseño a tu medida", "Una web pensada para tu negocio, que se ve bien en celular y en computador."],
    ["servidor", "Hosting y soporte", "Nosotros lo publicamos y lo mantenemos en línea. Si algo falla, nos escribes."],
    ["ajuste", "Hasta 4 ajustes por semana", "Textos, imágenes, horarios y datos de contacto. Nos pides el cambio completo y lo hacemos."],
    ["chat", "Contacto directo", "Botón de WhatsApp y formulario, para que quien te encuentra pueda escribirte en un clic."],
    ["mundo", "Dominio a tu nombre", "Si ya tienes uno, lo conectamos. Si no, te ayudamos a elegirlo. Queda a nombre de tu empresa."],
    ["etiqueta", "Sin costo de creación", "Pagas solo la mensualidad. La creación del sitio no se cobra aparte."],
  ])}
</div></section>
<section class="s-sec" id="precios"><div class="env">
  ${cab("Cuánto cuesta", 'Un precio claro,<br><span class="az">en tu moneda.</span>')}
  <div class="precios">${PAISES.map((p) => { const m = PRECIOS.sites[p.id]; return `<div class="precio ap"><span class="mono">${p.nombre}</span><b>${m ? dinero(m, p.id) : "Cotiza"}</b><small>${m ? `${p.moneda} al mes · ${p.impuesto}` : "en tu moneda"}</small></div>`; }).join("")}</div>
  <p class="nota-p ap">Plan anual con 25 % de descuento. Pagas con Mercado Pago o dLocal Go.</p>
</div></section>
${parteOne("sites")}`,
  }),

  content: (s) => ({
    titulo: "Cóndor Content — Reels, carruseles y posts con la voz de tu marca | Cóndor AI",
    desc: "La parrilla completa del mes: reels editados, carruseles, posts e historias producidos con la voz y la identidad de tu marca.",
    cuerpo: `${heroSol(s, {
      h1: 'Que quieran<br><span class="az">seguirte.</span>',
      bajada: "Reels, carruseles, posts e historias producidos con la voz de tu marca. La parrilla completa del mes, revisada por el equipo y lista para publicar.",
      vals: ["Parrilla mensual completa", "Edición con subtítulos y gráficos", "Tu identidad en cada pieza"],
      cta2: ["#trabajo", "Ver piezas reales"],
      vis: `<div class="fondo-az"></div><div class="dupla">${telReels()}${telImg(`${R}/img/lumina/c1-01.jpg`, "Carrusel de Lumina")}</div>`,
    })}
<section class="s-sec gris" id="incluye"><div class="env">
  ${cab("Qué incluye", "Una cuenta viva todo el mes.", "Bárbara, nuestro sistema de contenido, aprende la voz y la identidad de tu marca y produce la parrilla del mes. El equipo revisa, ajusta y publica.")}
  ${incluye([
    ["video", "Reels", "Editados con subtítulos y gráficos, para que se entiendan sin audio."],
    ["capas", "Carruseles", "Educan, explican tu producto y generan guardados."],
    ["imagen", "Posts", "Con el diseño de tu marca, en el formato de cada red."],
    ["circulo", "Historias", "Para mantener la cuenta viva entre publicación y publicación."],
    ["calendario", "Parrilla del mes", "Qué se publica, cuándo y dónde, aprobado antes de salir."],
    ["voz", "Tu voz", "Un sistema entrenado con cómo habla tu marca, no textos genéricos."],
  ])}
</div></section>
<section class="prueba" id="trabajo">
  <div class="env">${cab("Trabajo real", 'Piezas que ya<br><span class="az">están publicadas.</span>', "Neisstech, Tecnobox, Howden y Lumina.")}</div>
  <div class="rot">Reels y anuncios · formato vertical</div>
  ${cinta("a", VERTICALES, "p9")}
  <div class="rot">Carruseles · Lumina</div>
  ${cinta("b", CARRUSELES, "p45")}
</section>
<section class="s-sec gris"><div class="env" style="display:grid;grid-template-columns:1fr auto;gap:60px;align-items:center">
  <div>${cab("Reels con tu equipo", 'Tu gente a cámara,<br><span class="az">editada como una marca grande.</span>', "Este reel lo hicimos para Howden con una persona de su equipo. Lo mismo, con la gente de tu empresa.")}
  <ul class="vals ap" style="justify-content:flex-start;display:grid;gap:12px"><li>Subtítulos que se leen sin audio</li><li>Gráficos que muestran lo que se dice</li><li>Música, ritmo y portada diseñada</li><li>Nada tapa la cara de quien habla</li></ul></div>
  <div class="ap">${telReels("", [REELS[1]])}</div>
</div></section>
${parteOne("content")}`,
  }),

  ads: (s) => ({
    titulo: "Cóndor Ads — Campañas en Meta y Google que traen interesados | Cóndor AI",
    desc: "Estrategia, creativos, lanzamiento y optimización semanal de tus campañas en Meta Ads y Google Ads. Cada mes sabes cuánto costó cada interesado.",
    cuerpo: `${heroSol(s, {
      h1: 'Anuncios para vender,<br><span class="az">no para juntar likes.</span>',
      bajada: "Diseñamos la estrategia, producimos los creativos, lanzamos las campañas y las optimizamos cada semana. Cada mes sabes cuánto se invirtió, cuántos interesados llegaron y cuánto costó cada uno.",
      vals: ["Meta Ads y Google Ads", "Creativos incluidos", "Informe mensual"],
      vis: `<div class="fondo-az b"></div><div class="dupla">${telFeed()}${telImg(`${R}/img/ads/neisstech-manip-e2-comparacion_9x16.jpg`, "Anuncio vertical de Neisstech")}</div>`,
    })}
<section class="s-sec" id="incluye"><div class="env">
  ${cab("Qué incluye", "De la estrategia al informe.")}
  ${incluye([
    ["diana", "Estrategia", "A quién le hablamos, con qué oferta y con cuánto presupuesto, antes de gastar un peso."],
    ["lapiz", "Creativos", "Estáticos y videos hechos para cada ubicación: historias, reels y feed."],
    ["ads", "Lanzamiento", "Campañas, conjuntos y anuncios configurados y publicados por el equipo."],
    ["repetir", "Optimización semanal", "Lo que funciona recibe más presupuesto. Lo que no, se cambia."],
    ["pantalla", "Páginas de destino", "Landings hechas para convertir al que hizo clic."],
    ["grafico", "Informe mensual", "Inversión, interesados y costo por interesado, en un informe claro."],
  ])}
  <div class="plataformas ap">${[["si-meta", "Meta Ads"], ["si-instagram", "Instagram"], ["si-facebook", "Facebook"], ["si-googleads", "Google Ads"], ["si-whatsapp", "Clic a WhatsApp"]].map(([f, n]) => `<span><i><img src="${R}/img/iconos/${f}.svg" alt=""></i>${n}</span>`).join("")}</div>
</div></section>
<section class="prueba" style="background:var(--g6)">
  <div class="env">${cab("Creativos reales", 'Anuncios que ya<br><span class="az">están corriendo.</span>', "Para Neisstech y Tecnobox, en el formato de cada ubicación.")}</div>
  ${cinta("a", VERTICALES.slice(0, 6), "p9")}
</section>
${parteOne("ads")}`,
  }),

  track: (s) => ({
    titulo: "Cóndor Track — Cada interesado, seguido hasta la venta | Cóndor AI",
    desc: "Un ARM construido para tu empresa: un CRM con un agente de IA que recibe, reparte y sigue a cada interesado hasta el cierre. Con app para iPhone y iPad.",
    cuerpo: `${heroSol(s, {
      h1: 'Que cada interesado<br><span class="az">llegue a la venta.</span>',
      bajada: "Un ARM construido para tu empresa: un CRM con un agente de IA en el medio que recibe, reparte y sigue a cada interesado hasta el cierre.",
      vals: ["Todos los canales en un lugar", "App para iPhone y iPad", "Agenda y cotizaciones"],
      vis: `<div class="con-tel">${tablet(`${R}/img/arm/ipad-03-pipeline.jpg`, "Pipeline del ARM en iPad")}${telImg(`${R}/img/arm/iphone-01-inicio.jpg`, "ARM en iPhone")}</div>`,
    })}
<section class="arm oscuro"><div class="env">
  ${cab("Cómo funciona", 'Un CRM con<br><span class="az">un agente de IA</span> en el medio.', "Un CRM guarda datos. En el ARM, el agente recibe a cada interesado, lo asigna a quien corresponde y analiza todo el proceso.")}
  <div class="arm-g2" style="margin-top:60px">
    <div class="arm-pts">
      <div class="pt ap"><b>Entra por cualquier canal</b><span>WhatsApp, Instagram, Facebook, la web y los anuncios llegan al mismo lugar.</span></div>
      <div class="pt ap"><b>Nadie queda sin respuesta</b><span>El agente responde al instante y lo asigna a una persona de tu equipo.</span></div>
      <div class="pt ap"><b>Seguimiento hasta el cierre</b><span>Etapas, recordatorios y próxima acción para cada oportunidad.</span></div>
    </div>
    <div class="ap">${marco("track", [[`${R}/img/arm/ipad-03-pipeline.jpg`, "Pipeline"], [`${R}/img/arm/ipad-04-negocio.jpg`, "Negocio"], [`${R}/img/arm/ipad-05-cotizacion.jpg`, "Cotización"], [`${R}/img/arm/ipad-02-calendario.jpg`, "Calendario"], [`${R}/img/arm/ipad-06-contactos.jpg`, "Contactos"]], "Capturas reales del ARM que hoy usa el equipo comercial de Neisstech.")}</div>
  </div>
</div></section>
<section class="s-sec" id="incluye"><div class="env">
  ${cab("Qué incluye", "Lo que recibes con Cóndor Track.")}
  ${incluye([
    ["chat", "Todos los mensajes en un lugar", "WhatsApp, Instagram, Facebook, correo y formularios llegan a una sola bandeja."],
    ["reloj", "Respuesta inmediata", "Quien escribe recibe respuesta al instante, también fuera de horario."],
    ["calendario", "Agenda con recordatorios", "El cliente elige su hora y le llega el recordatorio. Tú no persigues a nadie."],
    ["embudo", "Etapas de cada oportunidad", "Ves en qué punto está cada cliente: consulta, reunión, propuesta, cierre."],
    ["documento", "Cotizaciones desde la app", "Del primer mensaje a la propuesta, sin salir del ARM."],
    ["grafico", "De dónde llegan tus ventas", "Qué canal, qué anuncio y qué publicación trajo cada cliente."],
  ])}
</div></section>
<section class="s-sec gris"><div class="env" style="display:grid;grid-template-columns:1fr auto auto;gap:24px;align-items:center">
  <div>${cab("En el bolsillo", 'Tu equipo comercial,<br><span class="az">desde el celular.</span>', "La misma información en el computador, el iPad y el iPhone.")}</div>
  <div class="ap">${telImg(`${R}/img/arm/iphone-03-pipeline.jpg`, "Pipeline en iPhone")}</div>
  <div class="ap" style="margin-top:80px">${telImg(`${R}/img/arm/iphone-05-cotizacion.jpg`, "Cotización en iPhone")}</div>
</div></section>
<section class="ciclo"><div class="env">
  ${cab("Cómo se construye", "Paso a paso, sin sorpresas.")}
  ${pasosHtml([["Levantamos tu proceso", "Cómo llega y cómo se atiende hoy un cliente."], ["Armamos el sistema", "Canales, respuestas, agenda y etapas a tu medida."], ["Probamos contigo", "Revisas el recorrido completo antes de encenderlo."], ["Mejoramos", "Ajustes y mejoras mientras tu equipo lo usa."]])}
</div></section>
${parteOne("track")}`,
  }),

  software: (s) => ({
    titulo: "Cóndor Software — Software a la medida de tu operación | Cóndor AI",
    desc: "Apps, cotizadores y plataformas a la medida: ARM, los cotizadores de Neisstech con configurador 3D, Howden Track y Tecnobox Track.",
    cuerpo: `${heroSol(s, {
      h1: 'Software a la medida<br><span class="az">de tu operación.</span>',
      bajada: "Cuando ninguna herramienta calza con cómo trabaja tu empresa, la construimos. Apps, cotizadores y plataformas que hoy usan equipos reales.",
      vals: ["Web, iPhone y iPad", "Integrado a tus sistemas", "Te acompañamos después"],
      cta2: ["#proyectos", "Ver proyectos"],
      vis: `<div class="fondo-az b"></div><div class="con-tel">${tablet(`${R}/soft/gv-3d.jpg`, "Configurador 3D de Gestión Visual de Neisstech")}${telImg(`${R}/img/arm/iphone-04-negocio.jpg`, "App del ARM en iPhone")}</div>`,
    })}
<section class="s-sec gris" id="proyectos"><div class="env">
  ${cab("Proyectos", 'Hecho por nosotros,<br><span class="az">en uso todos los días.</span>')}
  <div class="proyectos">
    <article class="proy ap"><div class="proy-txt"><span class="mono">Optimizo · en uso en Neisstech</span><h3>ARM</h3><p>El CRM comercial con un agente de IA en el medio. Pipeline, negocios, agenda, contactos y cotizaciones, en la web y en una app para iPhone y iPad.</p><ul><li>CRM</li><li>Agente de IA</li><li>App iPhone y iPad</li></ul></div><div class="proy-vis">${marco("soft-arm", [[`${R}/img/arm/ipad-01-inicio.jpg`, "Inicio del ARM"], [`${R}/img/arm/ipad-03-pipeline.jpg`, "Pipeline"], [`${R}/img/arm/ipad-05-cotizacion.jpg`, "Cotización"]], "Capturas reales")}</div></article>
    <article class="proy ap"><div class="proy-txt"><span class="mono">Neisstech</span><h3>Cotizadores Neisstech</h3><p>Gestión de Tráfico, Pintura, Gráficas, Gestión Visual y Lumina: cada cotizador arma la propuesta con los precios y las reglas de Neisstech. Gestión Visual incluye un configurador 3D donde el cliente ve su planta con su marca.</p><ul><li>Gestión de Tráfico</li><li>Pintura</li><li>Gráficas</li><li>Gestión Visual 3D</li><li>Lumina</li></ul></div><div class="proy-vis"><img src="${R}/soft/gv-3d.jpg" alt="Configurador 3D de Gestión Visual" loading="lazy"></div></article>
    <article class="proy ap"><div class="proy-txt"><span class="mono">Howden</span><h3>Howden Track</h3><p>Una plataforma hecha a la medida del equipo de Howden, de la familia Track.</p><ul><li>Plataforma web</li><li>A medida</li></ul></div><div class="proy-vis tinta"><div class="sin">Howden<br>Track<small>Familia Track</small></div></div></article>
    <article class="proy ap"><div class="proy-txt"><span class="mono">Tecnobox</span><h3>Tecnobox Track</h3><p>La app que conecta la tienda online de Tecnobox con su stock y sus ventas.</p><ul><li>Stock</li><li>Ventas</li><li>Ecommerce</li></ul></div><div class="proy-vis"><img src="${R}/soft/tbtrack-login.jpg" alt="Tecnobox Track" loading="lazy" style="max-width:420px"></div></article>
  </div>
</div></section>
<section class="ciclo"><div class="env">
  ${cab("Cómo lo construimos", "Primero entender, después programar.")}
  ${pasosHtml([["Levantamos el proceso", "Cómo trabaja hoy tu equipo y dónde se pierde tiempo."], ["Prototipo", "Ves y pruebas la herramienta antes de construirla completa."], ["Construimos", "Web, iPhone y iPad, conectado a los sistemas que ya usas."], ["Te acompañamos", "Soporte, ajustes y mejoras mientras tu equipo lo usa."]])}
</div></section>
<section class="solus"><div class="env">
  ${cab("También hacemos", 'Las piezas de<br><span class="az">Cóndor One.</span>')}
  ${gridSoluciones("software")}
</div></section>`,
  }),
};

export function solucion(clave) {
  const s = SOLUCIONES.find((x) => x.clave === clave);
  const p = PAGINAS[clave](s);
  const msg = `Hola, me interesa Cóndor ${s.nombre}.`;
  const cuerpo = p.cuerpo + "\n" + cierre({ titulo: clave === "software" ? '¿Qué necesitas<br><span class="az">construir?</span>' : 'Hablemos de<br><span class="az">tu negocio.</span>', texto: "Treinta minutos para entender qué te está costando clientes. Sin compromiso.", msg });
  return doc({ titulo: p.titulo, desc: p.desc, ruta: ruta(clave), cuerpo });
}
export const RUTAS_SOLUCIONES = ["/soluciones/", "/soluciones/one/", ...SOLUCIONES.map((s) => ruta(s.clave))];

/* ══════════════════════════ PORTADA: CÓNDOR (la empresa) ══════════════════════════
   Estructura de la portada de Neisstech 3.0 (la mejor que tenemos, según Max): banner a sangre con franja de
   cifras, marcas, por qué, desafío, soluciones con foto, cómo trabajamos en tarjetas que se apilan, trabajo
   real, equipo, cómo trabajamos de frente, ideas del blog y cierre. Cóndor One vive en /soluciones/one/. */
const CIFRAS = [["+2 años", "construyendo para negocios de la región"], ["+50 millones", "generados a nuestros clientes"], ["+15 personas", "en el equipo detrás de cada proyecto"], ["5 países", "Chile, Perú, Colombia, México y Argentina"]];
const franjaCifras = () => `<div class="cifras-franja"><div class="env">${CIFRAS.map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join("")}</div></div>`;
const fotoSol = (s, cls = "") => `<a class="fsol ${cls}" href="${ruta(s.clave)}"><img src="${s.foto || s.img}" alt="" loading="lazy"><div class="fsol-txt"><span class="mono">${s.fase}</span><h3>Cóndor ${s.nombre}</h3><p>${s.corto}</p></div><span class="fsol-ir">${svg("flecha")}</span></a>`;
const DE_FRENTE = [
  ["documento", "Precio y plazo por escrito", "Antes de empezar recibes una propuesta con alcance, plazo y valor. Nada se cobra sin que lo hayas aceptado."],
  ["mundo", "Tu dominio es tuyo", "El dominio y sus accesos quedan a nombre de tu empresa. Nosotros lo conectamos, no te lo quedamos."],
  ["capas", "Si dejas de pagar", "Te entregamos la carpeta del proyecto y las credenciales de todo lo que usamos, para que lo vuelvas a publicar con quien quieras."],
  ["etiqueta", "Lo que se cotiza aparte", "Los ajustes menores van incluidos. Funciones nuevas e integraciones se cotizan antes de trabajar, nunca después."],
];
const PASOS_EMPRESA = [
  { t: "Conversamos", d: "Treinta minutos, por videollamada o en nuestra oficina en Santiago. Nos cuentas qué te está costando tiempo o clientes.", img: "/assets/oficina/equipo.webp", alt: "El equipo de Cóndor trabajando" },
  { t: "Propuesta por escrito", d: "Alcance, plazo y valor, sin letra chica. Si no somos la empresa indicada, te lo decimos en esa misma reunión.", img: `${R}/img/arm/ipad-05-cotizacion.jpg`, alt: "Una cotización en el ARM" },
  { t: "Construimos y publicamos", d: "Web, contenido, anuncios o sistema: ves un borrador antes de que salga al aire.", img: `${R}/sites/neisstech.jpg`, alt: "Sitio de Neisstech" },
  { t: "Medimos y mejoramos", d: "Cada interesado se sigue hasta la venta. Lo que funciona crece; lo que no, se cambia.", img: `${R}/img/arm/ipad-03-pipeline.jpg`, alt: "Pipeline del ARM" },
];

export function inicioCondor() {
  const sols = SOLUCIONES.map((s) => ({ ...s, foto: { sites: `${R}/sites/urpa.jpg`, content: `${R}/img/lumina/c1-01.jpg`, ads: `${R}/img/ads/tecnobox-E1-v2.jpg`, track: `${R}/img/arm/ipad-04-negocio.jpg`, software: `${R}/soft/gv-3d.jpg` }[s.clave] }));
  const ideas = ARTICULOS.filter((a) => !/[«»]/.test(a.titulo)).slice(0, 3);
  const cuerpo = `
<section class="banner">
  <picture class="banner-fondo" aria-hidden="true"><source media="(max-width: 760px)" srcset="/assets/hero/hero-office-mobile.webp"><img src="/assets/hero/hero-office-panorama.webp" alt="" width="1983" height="793" fetchpriority="high"></picture>
  <div class="env banner-txt">
    <div class="eti">Cóndor AI · Santiago, Chile</div>
    <h1>Marketing, ventas y software para empresas que quieren <span class="az">crecer.</span></h1>
    <p class="bajada">Hacemos tu web, tu contenido, tus anuncios y el sistema que sigue a cada cliente hasta la venta. Y si lo que necesitas no existe, lo construimos.</p>
    <div class="acciones"><a class="btn blanco" href="/agendar/">Agendar una reunión</a><a class="btn vidrio" href="#soluciones">Ver soluciones ${svg("flecha")}</a></div>
  </div>
  ${franjaCifras()}
</section>

${franjaMarcas("Confían en Cóndor")}

<section class="porque"><div class="env">
  <div>
    <div class="eti ap">Por qué Cóndor</div>
    <h2 class="enciende" id="frase">Primero entendemos cómo vendes. Después construimos lo que falta.</h2>
  </div>
  <div class="ap">
    <p>Partimos de tu negocio real: cómo te encuentran, cómo te escriben y cómo cierras. Con eso armamos solo lo que hace falta, con un mismo equipo y por escrito antes de empezar.</p>
    <a class="btn tin" href="/equipo/">Conocer al equipo ${svg("flecha")}</a>
  </div>
</div></section>

<section class="desafio"><div class="env">
  <div class="cab-centro">${cab("El desafío", "Cuando cada proveedor hace lo suyo, nadie ve el recorrido.", "La web con uno, las redes con otro, los anuncios con un tercero y los clientes en un WhatsApp. Cada parte trabaja, pero ninguna sabe qué hacen las otras.")}</div>
  <div class="islas" id="islas">
    <div class="isla ap"><div class="ics"><span>${svg("sites")}</span></div><span class="num">Sitio web</span><h3>Queda igual</h3><p>Se publica una vez y no cambia, aunque tu negocio sí.</p><span class="tag">No ve quién llega</span></div>
    <div class="isla ap"><div class="ics"><span><img src="${R}/img/iconos/si-instagram.svg" alt=""></span></div><span class="num">Redes sociales</span><h3>Publica a ciegas</h3><p>Hay contenido, pero nadie sabe si trae clientes.</p><span class="tag">No ve las ventas</span></div>
    <div class="isla ap"><div class="ics"><span><img src="${R}/img/iconos/si-meta.svg" alt=""></span></div><span class="num">Anuncios</span><h3>Trae contactos</h3><p>Llegan mensajes, pero no se sabe cuáles terminan comprando.</p><span class="tag">No ve el cierre</span></div>
    <div class="isla ap"><div class="ics"><span><img src="${R}/img/iconos/si-whatsapp.svg" alt=""></span></div><span class="num">Ventas</span><h3>Se pierden</h3><p>Se responde por WhatsApp y planillas, sin saber de dónde vino cada uno.</p><span class="tag">No ve el origen</span></div>
    <div class="corte c1">${X}</div><div class="corte c2">${X}</div><div class="corte c3">${X}</div>
  </div>
</div></section>

<section class="s-sec" id="soluciones"><div class="env">
  <div class="cab-centro">${cab("Soluciones", "Todo lo que necesitas para vender, con un mismo equipo.", "Cada solución funciona sola. Juntas, son Cóndor One.")}</div>
  <a class="one-banda ap" href="/soluciones/one/">
    <div class="one-txt"><div class="lockup"><img src="/condor/marca/condor-isotipo-blanco.svg" alt=""><div><span>CÓNDOR</span><b>ONE</b></div></div><h3>Un sistema, todas tus áreas.</h3><p>Sites, Content, Ads y Track conectados en el ARM, con un solo equipo.</p><span class="btn blanco">Conocer Cóndor One ${svg("flecha")}</span></div>
    <div class="one-vis"><img class="a" src="${R}/sites/neisstech.jpg" alt="" loading="lazy"><img class="b" src="${R}/img/ads/neisstech-hovmand-e2-grua_9x16.jpg" alt="" loading="lazy"><img class="c" src="${R}/img/arm/ipad-03-pipeline.jpg" alt="" loading="lazy"></div>
  </a>
  <div class="fsol-grid">${sols.slice(0, 4).map((s) => fotoSol(s)).join("")}${fotoSol(sols[4], "ancha")}</div>
</div></section>

<section class="apila-sec"><div class="env">
  <div class="cab-centro">${cab("Cómo trabajamos", "De la primera conversación a la mejora continua.")}</div>
  <div class="apila">${PASOS_EMPRESA.map((p, i) => `<article class="apila-card" style="--i:${i}"><div class="apila-img"><img src="${p.img}" alt="${esc(p.alt)}" loading="lazy"></div><div class="apila-txt"><span class="mono">0${i + 1} / 0${PASOS_EMPRESA.length}</span><h3>${p.t}</h3><p>${p.d}</p></div></article>`).join("")}</div>
</div></section>

<section class="prueba" id="trabajo">
  <div class="env"><div class="cab-centro">${cab("Trabajo real", "Esto es lo que ya producimos.", "Sitios, reels, anuncios y carruseles para Neisstech, Tecnobox, Howden, Lumina, Urpa, Jakemate y Delta Force.")}</div></div>
  <div class="rot">Sitios en línea · toca para visitarlos</div>
  ${cintaWebs(WEBS)}
  <div class="rot">Reels y anuncios</div>
  ${cinta("a", VERTICALES, "p9")}
</section>

<section class="s-sec gris"><div class="env eq-inicio">
  <div>
    ${cab("El equipo", 'Personas con nombre y cargo.<br><span class="az">Más de quince detrás.</span>', "Cada proyecto lo responde alguien con nombre. Y detrás, un equipo completo de diseño, construcción, contenido y soporte.")}
    <a class="btn tin ap" href="/equipo/">Conocer al equipo ${svg("flecha")}</a>
  </div>
  <div class="eq-fotos ap">${EQUIPO.map((p) => `<figure><img src="${p.foto}" alt="${esc(p.nombre)}" loading="lazy"><figcaption><b>${esc(p.nombre.split(" ")[0])}</b><span>${esc(p.rol)}</span></figcaption></figure>`).join("")}</div>
</div></section>

<section class="s-sec"><div class="env">
  <div class="cab-centro">${cab("De frente", "Lo que normalmente se esconde, aquí está a la vista.")}</div>
  <div class="inc cuatro">${DE_FRENTE.map(([i, t, d]) => `<article class="ap">${ic(i)}<h3>${t}</h3><p>${d}</p></article>`).join("")}</div>
</div></section>

<section class="s-sec gris"><div class="env">
  <div class="cab-centro">${cab("Ideas", "Criterio para vender mejor.", "Qué mirar, qué evitar y cuándo conviene cada herramienta.")}</div>
  <div class="ideas">${ideas.map((a) => `<a class="idea ap" href="/blog/${a.slug}/"><span class="mono">${esc(a.territorio)} · ${a.min} min</span><h3>${esc(a.titulo)}</h3><p>${esc(a.extracto)}</p><span class="enlace">Leer ${svg("flecha")}</span></a>`).join("")}</div>
  <div class="centro-btn ap"><a class="btn suave" href="/blog/">Ver todas las ideas</a></div>
</div></section>

<section class="cta-final"><div class="env"><div class="cta-caja ap">
  <div class="cta-txt"><div class="eti">Conversemos</div><h2>¿Qué necesita tu negocio para vender más?</h2><p>Cuéntanos qué te está costando clientes. En treinta minutos te decimos qué haríamos y, si no somos los indicados, también.</p><div class="acciones"><a class="btn pri" href="/agendar/">Agendar una reunión</a><a class="btn suave" href="${wsp("Hola, quiero conversar sobre mi negocio con Cóndor.")}" target="_blank" rel="noopener">WhatsApp</a></div></div>
  <div class="cta-img"><img src="/assets/oficina/oficina.webp" alt="Oficina de Cóndor en Santiago" loading="lazy"></div>
</div></div></section>`;
  return doc({
    titulo: "Cóndor AI — Marketing, ventas y software para empresas que quieren crecer",
    desc: "Hacemos tu web, tu contenido, tus anuncios y el sistema que sigue a cada cliente hasta la venta. Y si lo que necesitas no existe, lo construimos. Desde Santiago, para Latinoamérica.",
    ruta: "/", cuerpo,
    jsonld: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "Cóndor AI", url: SITIO, logo: SITIO + "/condor/marca/condor-isotipo.svg", email: CORREO, telephone: WSP_VISIBLE, sameAs: REDES.map((r) => r[1]) }),
  });
}

/* ══════════════════════════ EQUIPO (estructura de Nosotros de Neisstech) ══════════════════════════ */
export function equipoCondor() {
  const herramientas = [["si-meta", "Meta"], ["si-googleads", "Google Ads"], ["si-instagram", "Instagram"], ["si-facebook", "Facebook"], ["si-tiktok", "TikTok"], ["si-whatsapp", "WhatsApp"], ["si-linkedin", "LinkedIn"], ["si-youtube", "YouTube"]];
  const persona = (p, grande) => `<article class="per${grande ? " grande" : ""} ap"><div class="per-foto"><img src="${p.foto}" alt="${esc(p.nombre)}" loading="lazy"></div><div class="per-txt"><h3>${esc(p.nombre)}</h3><span class="per-rol">${esc(p.rol)}</span><p>${p.texto}</p></div></article>`;
  const cuerpo = `
<section class="banner corto">
  <picture class="banner-fondo" aria-hidden="true"><img src="/assets/hero/banner-team.webp" alt="" width="1920" height="640" fetchpriority="high"></picture>
  <div class="env banner-txt">
    <div class="migas claro"><a href="/">Inicio</a><span>/</span><span>Equipo</span></div>
    <div class="eti">El equipo</div>
    <h1>Las personas detrás de <span class="az">cada proyecto.</span></h1>
    <p class="bajada">Cuando trabajas con Cóndor sabes quién responde por cada parte. Y detrás, un equipo de más de quince personas.</p>
  </div>
</section>

<section class="s-sec"><div class="env">
  <div class="cifras-cajas">${CIFRAS.map(([b, t]) => `<div class="ap"><b>${b}</b><span>${t}</span></div>`).join("")}</div>
</div></section>

<section class="s-sec gris"><div class="env">
  <div class="cab-centro">${cab("Liderazgo", "Quién responde por qué.")}</div>
  <div class="pers">${EQUIPO.map((p, i) => persona(p, i < 2)).join("")}</div>
</div></section>

<section class="s-sec"><div class="env split-foto">
  <div class="ap"><img src="/assets/oficina/equipo.webp" alt="Parte del equipo de Cóndor en la oficina" loading="lazy"></div>
  <div>${cab("Detrás", 'Más de quince personas<br><span class="az">haciendo el trabajo.</span>', "Diseño, construcción, contenido, campañas y soporte. Desde nuestra oficina en Santiago, para clientes de Chile, Perú, Colombia, México y Argentina.")}
    <ul class="vals ap" style="justify-content:flex-start;display:grid;gap:12px;margin-top:26px"><li>Un responsable con nombre en cada proyecto</li><li>Respuesta por WhatsApp, correo o el portal</li><li>Reunión de seguimiento con cada cliente</li></ul></div>
</div></section>

<section class="s-sec gris"><div class="env">
  <div class="cab-centro">${cab("Cómo trabajamos", "Lo que prometemos a cada cliente.")}</div>
  <div class="inc cuatro">${DE_FRENTE.map(([i, t, d]) => `<article class="ap">${ic(i)}<h3>${t}</h3><p>${d}</p></article>`).join("")}</div>
</div></section>

<section class="s-sec"><div class="env">
  <div class="cab-centro">${cab("Herramientas", "Las plataformas con las que trabajamos todos los días.")}</div>
  <div class="herr ap">${herramientas.map(([f, n]) => `<span><img src="${R}/img/iconos/${f}.svg" alt="">${n}</span>`).join("")}</div>
</div></section>

${franjaMarcas("Confían en Cóndor")}

${cierre({ titulo: 'Conversemos<br><span class="az">con el equipo.</span>', texto: "Cuéntanos de tu negocio y te presentamos a quien trabajaría contigo.", msg: "Hola, quiero conversar con el equipo de Cóndor." })}`;
  return doc({ titulo: "Equipo — Cóndor AI", desc: "Conoce a quienes lideran Cóndor AI: dirección, operación, sistemas, marca, implementación y campañas. Más de 15 personas detrás de cada proyecto.", ruta: "/equipo/", cuerpo, actual: "equipo" });
}
