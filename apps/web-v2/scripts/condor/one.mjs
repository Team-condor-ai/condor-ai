/* Sitio nuevo de condorai.cl (dic-2026): la portada presenta Cóndor One y la pestaña Soluciones
   tiene una página por servicio (Sites, Content, Ads, Track) más Software a medida.
   Base visual: el one-pager "Cóndor One - para compartir" de Max (public/condor/one/).
   Textos: los del one-pager y los ya publicados en el sitio; nada de cifras sin confirmar. */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { SITIO, CORREO, WSP, WSP_VISIBLE, REDES, PAISES, PRECIOS, dinero, wsp, MARCAS, EQUIPO } from "./datos.mjs";
import { esc, conCSP, MARCA_CSP } from "./plantilla.mjs";

const publico = (f) => new URL("../../public/" + f, import.meta.url);
const ver = (f) => createHash("sha1").update(readFileSync(publico(f))).digest("hex").slice(0, 8);
const V = { css: ver("condor/one/one.css"), v3: ver("condor/one/v3.css"), js: ver("condor/one/one.js"), v3js: ver("condor/one/v3.js"), lin: ver("condor/one/lineas.js") }
export const LINEAS_JS = `\n<script src="/condor/one/lineas.js?v=${V.lin}" defer></script>`
export const R = "/condor/one";

import { I, ic, svg, SOLUCIONES, FISICAS, ruta, barra, VB } from "./barra.mjs";
export { SOLUCIONES };
export const WSP_SVG = '<img class="ico-wsp" src="/condor/one/marcas/wa.svg" alt="" width="22" height="22">';
export const WSP_B = WSP_SVG.replace("wa.svg", "wa-b.svg");
export const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
export const OK = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';

/* ── Material real ── */
export const REELS = [
  { t: "img", src: `${R}/img/ads/neisstech-hovmand-e2-grua_9x16.jpg`, cuenta: "Neisstech" },
  { t: "vid", src: `${R}/video/howden.mp4`, poster: `${R}/video/howden-portada.jpg`, cuenta: "Howden" },
  { t: "img", src: `${R}/img/ads/tecnobox-E1-v2.jpg`, cuenta: "Tecnobox" },
  { t: "img", src: `${R}/img/ads/neisstech-manip-e2-comparacion_9x16.jpg`, cuenta: "Neisstech" },
  { t: "img", src: `${R}/img/ads/neisstech-hovmand-e1-gimnasio_9x16.jpg`, cuenta: "Neisstech" },
  { t: "img", src: `${R}/img/ads/tecnobox-E3-v2.jpg`, cuenta: "Tecnobox" },
];
export const VERTICALES = ["neisstech-hovmand-e1-gimnasio_9x16", "tecnobox-E2-v2", "neisstech-hovmand-e3-45kg_9x16", "tecnobox-E4-v2", "neisstech-manip-e1-gimnasio_9x16", "tecnobox-E5-v2"].map((n) => `${R}/img/ads/${n}.jpg`).concat(`${R}/video/howden-portada.jpg`);
export const CARRUSELES = ["c1-01", "c1-04", "c1-07", "c2-02", "c2-03", "c2-06", "c2-07", "c3-01", "c3-04", "c3-06"].map((n) => `${R}/img/lumina/${n}.jpg`);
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
export const webImg = (w, largo = true) => `${R}/sites/${w.img}${largo && w.largo ? "-largo" : ""}.jpg`;

/* ── Pie y documento ── */
export const pie = () => `<footer class="pie"><div class="env">
  <div class="pie-grid">
    <div class="pie-marca"><img src="/condor/marca/condor-logo-horizontal-blanco.svg" alt="condor.ai" width="122" height="26"><p>El partner tecnológico de tu empresa. Desde Santiago, para Latinoamérica.</p></div>
    <div><h4>Soluciones digitales</h4><ul><li><a href="/soluciones/one/">Cóndor One</a></li>${SOLUCIONES.map((s) => `<li><a href="${ruta(s.clave)}">Cóndor ${s.nombre}</a></li>`).join("")}</ul></div>
    <div><h4>Soluciones físicas</h4><ul>${FISICAS.map((s) => `<li><a href="${ruta(s.clave)}">Cóndor ${s.nombre}</a></li>`).join("")}</ul><h4 class="h4b">Empresa</h4><ul><li><a href="/equipo/">Equipo</a></li><li><a href="/contacto/">Contacto</a></li><li><a href="/acceso/">Acceso</a></li></ul></div>
    <div><h4>Recursos</h4><ul><li><a href="/recursos/casos/">Casos de éxito</a></li><li><a href="/recursos/brochures/">Brochures</a></li><li><a href="/blog/">Artículos</a></li></ul></div>
    <div><h4>Escríbenos</h4><ul><li><a href="mailto:${CORREO}">${CORREO}</a></li><li><a href="https://wa.me/${WSP}" target="_blank" rel="noopener">${WSP_VISIBLE}</a></li><li><a href="/agendar/">Agendar una reunión</a></li></ul></div>
  </div>
  <div class="pie-base">
    <span>© 2026 Cóndor AI · Santiago, Chile</span>
    <span class="leg"><a href="/legal/privacidad/">Privacidad</a><a href="/legal/terminos/">Términos y condiciones</a><a href="/legal/cancelacion/">Política de cancelación</a></span>
    <span class="redes">${REDES.map(([n, u, p]) => `<a href="${u}" aria-label="${n}" title="${n}" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${p}</svg></a>`).join("")}</span>
  </div>
</div></footer>
<a class="wsp" href="${wsp("Hola, quiero conversar sobre mi negocio con Cóndor.")}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp"><span>Conversemos</span><img src="/condor/one/marcas/wa-b.svg" alt="" width="30" height="30"></a>`;

/* Atributos de una foto con sus versiones livianas (herramientas/livianas.py), si existen. */
export const fuente = (src, sizes = "100vw") => { const b = src.replace(/\.jpg$/, ""); return existsSync(publico(b.slice(1) + "-800.webp")) ? `src="${src}" srcset="${b}-800.webp 800w, ${b}-1600.webp 1600w" sizes="${sizes}"` : `src="${src}"`; };

/* ── SEO y GEO: la misma empresa, el mismo sitio y la ruta de cada página, en un solo grafo ── */
export const ACTUALIZADO = "2026-12-22";
export const EMPRESA = { "@type": "ProfessionalService", "@id": SITIO + "/#empresa", name: "Cóndor AI", alternateName: ["Cóndor", "condor.ai"], url: SITIO + "/", description: "Empresa chilena de tecnología para empresas. Desarrolla páginas web, contenido, publicidad, atención por WhatsApp con inteligencia artificial, CRM y software a medida, y equipa empresas con servidores, computadores y tecnología para oficinas.", logo: { "@type": "ImageObject", url: SITIO + "/condor/marca/condor-favicon-512.png", width: 512, height: 512 }, image: SITIO + "/condor/og.jpg", email: CORREO, telephone: "+" + WSP, address: { "@type": "PostalAddress", addressLocality: "Las Condes", addressRegion: "Región Metropolitana", addressCountry: "CL" }, areaServed: ["CL", "PE", "CO", "MX", "AR", "US", "GB"], contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: "+" + WSP, email: CORREO, availableLanguage: "es" }, knowsAbout: ["Diseño de páginas web", "Contenido para redes sociales", "Publicidad en Meta y Google", "CRM", "Agentes de inteligencia artificial en WhatsApp", "Software a medida", "Servidores para empresas", "Computadores para empresas", "Redes y WiFi para oficinas"], sameAs: REDES.map((r) => r[1]) };
const SECCION = { soluciones: "Soluciones", recursos: "Recursos", casos: "Casos de éxito", brochures: "Brochures", blog: "Artículos", equipo: "Equipo", contacto: "Contacto", agendar: "Agendar reunión" };
const TIPO_PAG = { "/equipo/": "AboutPage", "/contacto/": "ContactPage", "/soluciones/": "CollectionPage", "/recursos/": "CollectionPage", "/recursos/casos/": "CollectionPage", "/recursos/brochures/": "CollectionPage", "/blog/": "CollectionPage" };
const grafo = (jsonld, { titulo, desc, r, og }) => {
  const url = SITIO + r, propios = jsonld ? [].concat(JSON.parse(jsonld)).map(({ "@context": _, ...n }) => n) : [];
  const partes = r.split("/").filter(Boolean), conMigas = propios.some((n) => n["@type"] === "BreadcrumbList");
  const migas = !conMigas && partes.length && partes.every((p) => SECCION[p]) ? [{ "@type": "BreadcrumbList", itemListElement: [["Inicio", "/"], ...partes.map((p, i) => [SECCION[p], "/" + partes.slice(0, i + 1).join("/") + "/"])].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITIO + u })) }] : [];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [EMPRESA, { "@type": "WebSite", "@id": SITIO + "/#sitio", name: "Cóndor AI", alternateName: "condor.ai", url: SITIO + "/", inLanguage: "es-CL", publisher: { "@id": SITIO + "/#empresa" } }, { "@type": TIPO_PAG[r] || "WebPage", "@id": url + "#pagina", url, name: titulo, description: desc, inLanguage: "es-CL", isPartOf: { "@id": SITIO + "/#sitio" }, about: { "@id": SITIO + "/#empresa" }, primaryImageOfPage: { "@type": "ImageObject", url: SITIO + og } }, ...migas, ...propios] }).replace(/</g, "\\u003c");
};

export function doc({ titulo, desc, ruta: r, cuerpo, actual = "", jsonld = "", clara = false, og = "/condor/og.jpg", tipo = "website", scripts = "", clase = "" }) {
  const url = SITIO + r;
  return conCSP(`<!DOCTYPE html>
<html lang="es-CL">
<head>
<meta charset="UTF-8">
${MARCA_CSP}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#ffffff">
<link rel="alternate" type="application/rss+xml" title="Artículos de Cóndor AI" href="/blog/rss.xml"><link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<meta property="og:site_name" content="Cóndor AI">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="es_CL">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITIO}${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/condor/marca/condor-favicon.svg">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="preload" href="/condor/fuentes/InterDisplay-SemiBold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/condor/fuentes/inter-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}/barra.css?v=${VB.css}">
<link rel="stylesheet" href="${R}/one.css?v=${V.css}">
<link rel="stylesheet" href="${R}/v3.css?v=${V.v3}">
<script>document.documentElement.classList.add("js")</script>
<script type="application/ld+json">${grafo(jsonld, { titulo, desc, r, og })}</script>
</head>
<body class="${[clara && "barra-clara", clase].filter(Boolean).join(" ")}">
<a class="salto" href="#contenido">Saltar al contenido</a>
${barra(actual)}
<main id="contenido">
${cuerpo}
</main>
${pie()}
${/data-doc=/.test(cuerpo) ? DESCARGA : ""}
<script src="${R}/lib/gsap.min.js" defer></script>
<script src="${R}/lib/ScrollTrigger.min.js" defer></script>
<script src="${R}/barra.js?v=${VB.js}" defer></script>
<script src="${R}/one.js?v=${V.js}" defer></script>
<script src="${R}/v3.js?v=${V.v3js}" defer></script>${scripts}
</body>
</html>
`);
}

/* Descarga de documentos: pide el correo (v3.js) */
const DESCARGA = `<dialog class="dl" id="descarga" aria-labelledby="dl-t"><form novalidate><button type="button" class="dl-x" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><img alt=""><div><h2 id="dl-t">Descargar documento</h2><p>Escribe tu correo una sola vez para descargar <b></b> y todos los demás documentos.</p><label for="dl-c">Correo</label><input id="dl-c" name="email" type="email" autocomplete="email" maxlength="120" placeholder="nombre@empresa.cl" required><input name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp"><button class="btn pri" type="submit">Descargar PDF</button><p class="ct-m" role="status" aria-live="polite"></p><small>Lo usaremos para enviarte información de Cóndor. <a href="/legal/privacidad/">Política de privacidad</a></small></div></form></dialog>`;

/* ── Piezas ── */
/* Dispositivos: marco de titanio con botones, isla y barra de estado; adentro, la pantalla real. */
const SENAL = '<svg viewBox="0 0 66 14" aria-hidden="true"><g fill="currentColor"><rect x="0" y="8" width="3" height="5" rx="1"/><rect x="4.7" y="5.6" width="3" height="7.4" rx="1"/><rect x="9.4" y="3" width="3" height="10" rx="1"/><rect x="14.1" y="0.4" width="3" height="12.6" rx="1"/><path d="M29.5 2.7c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 29.5 1c-2.8 0-5.3 1.1-7.2 2.8l1.2 1.3a8.6 8.6 0 0 1 6-2.4Zm0 4c1.2 0 2.3.5 3.2 1.2l1.2-1.3a6.5 6.5 0 0 0-8.8 0l1.2 1.3c.9-.7 2-1.2 3.2-1.2Zm0 3.7-2 2 2 .6 2-.6-2-2Z"/><rect x="43" y="1" width="19" height="11.5" rx="3.6" fill="none" stroke="currentColor" stroke-opacity=".45"/><rect x="44.7" y="2.7" width="15.6" height="8.1" rx="2.1"/><path d="M63.5 5v3.6c.8-.3 1.3-1 1.3-1.800s-.5-1.5-1.3-1.800Z" opacity=".5"/></g></svg>';
const barraE = (cls = "") => `<div class="st ${cls}"><b>9:41</b>${SENAL}</div>`;
export const iph = (dentro, cls = "", attr = "") => `<div class="iph ${cls}"${attr}><i></i><i></i><i></i><i></i><div class="iph-m"><div class="iph-p">${dentro}<span class="dyn"></span></div></div></div>`;
export const app = (n, alt = "", cls = "") => iph(`<img class="full" ${fuente(`${R}/app/iphone-${n}.jpg`, "290px")} alt="${esc(alt)}" loading="lazy">`, cls);
export const ipad = (n, alt = "", cls = "", id = "") => `<div class="ipa ${cls}"${id ? ` id="${id}"` : ""}><div class="ipa-m"><img ${fuente(`${R}/app/ipad-${n}.jpg`, "(max-width:900px) 94vw, 700px")} alt="${esc(alt)}" loading="lazy"></div></div>`;
const AV = { Howden: ["/condor/clientes/howden.png", "#fff"], Neisstech: ["/condor/clientes/neisstech-iso.svg", "#fff"], Tecnobox: ["/condor/clientes/tecnobox.png", "#fff"], Lumina: [`${R}/sites/lumina-iso.svg`, "#fff"] };
const av = (c) => `<i class="av"><img src="${AV[c][0]}" alt=""></i>`;
const tr = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const T = { cora: tr('<path d="M12 20.5s-8-4.7-8-10.7a4.5 4.5 0 0 1 8-2.7 4.5 4.5 0 0 1 8 2.7c0 6-8 10.7-8 10.7z"/>'), com: tr('<path d="M20.5 11.800a8.5 8.5 0 1 0-3.7 7l3.7 1-1-3.5a8.4 8.4 0 0 0 1-4.5z"/>'), env: tr('<path d="M21.5 3.5 10 14M21.5 3.5l-7 17.5L10 14 3 9.7z"/>'), mas: tr('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>'), guarda: tr('<path d="M6 3.5h12v17l-6-5-6 5z"/>'), casa: tr('<path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/>'), lupa: tr('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'), nuevo: tr('<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M12 8.5v7M8.5 12h7"/>'), reel: tr('<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M4 9h16M9 4l3 5M14 4l3 5M10.5 12.5v4l3.5-2z"/>') };
const tabs = (cls = "") => `<div class="tb-i ${cls}">${T.casa}${T.lupa}${T.nuevo}${T.reel}<b></b></div>`;
/* Reel: video 9:16 a pantalla y la barra de abajo, como en la app */
export const reel = (r) => `<div class="rl">${r.t === "vid" ? `<video src="${r.src}" poster="${r.poster}" muted loop playsinline preload="none" data-auto></video>` : `<img src="${r.src}" alt="Video vertical de ${r.cuenta}" loading="lazy">`}${barraE("cl")}<div class="rl-d">${T.cora}${T.com}${T.env}${T.mas}</div><div class="rl-b">${av(r.cuenta)}<b>${r.cuenta.toLowerCase()}</b><em>Seguir</em></div>${tabs("os")}</div>`;
export const telReels = (cls = "", lista = REELS) => iph(reel(lista[0]), cls);
/* Historia patrocinada */
export const historia = (src, cuenta, cls = "") => iph(`<div class="hs"><img ${fuente(src, "300px")} alt="Anuncio de ${cuenta} en historias" loading="lazy">${barraE("cl")}<div class="hs-p"><b></b></div><div class="hs-c">${av(cuenta)}<span><b>${cuenta.toLowerCase()}</b>Publicidad</span></div><div class="hs-b"><span>Más información</span></div></div>`, cls);
/* Publicación en el inicio de Instagram */
const post = (src, cuenta, texto, ad) => `<div class="po"><div class="po-c">${av(cuenta)}<span><b>${cuenta.toLowerCase()}</b>${ad ? "Publicidad" : ""}</span>${T.mas}</div><img ${fuente(src, "290px")} alt="Publicación de ${cuenta}" loading="lazy">${ad ? '<div class="po-cta">Más información<i>›</i></div>' : ""}<div class="po-i">${T.cora}${T.com}${T.env}${T.guarda}</div><p><b>${cuenta.toLowerCase()}</b> ${texto}</p></div>`;
const cabIG = `<div class="ig-h"><img src="${R}/marcas/ig-letras.svg" alt="Instagram">${T.cora}${T.env}</div>`;
export const telPost = (cls = "", { src = `${R}/img/lumina/c1-01.jpg`, cuenta = "Lumina", texto = "Tus cámaras graban todo. Ahora también avisan.", ad = false } = {}) => iph(`<div class="ig">${barraE()}${cabIG}${post(src, cuenta, texto, ad)}${tabs()}</div>`, cls);
export const telFeed = (cls = "") => telPost(cls, { src: `${R}/img/ads/tecnobox-E1-v2.jpg`, cuenta: "Tecnobox", texto: "Basta de lo mismo de siempre.", ad: true });
export const telImg = (src, alt, cls = "") => historia(src, /tecnobox/.test(src) ? "Tecnobox" : "Neisstech", cls);
/* Celular del escenario de Cóndor One: reel y, encima, el inicio con anuncios que baja */
export const telEscena = () => iph(`<div id="reels-main">${reel(REELS[1])}</div><div class="ig" id="feed" style="opacity:0">${barraE()}${cabIG}<div class="ig-s"><div id="pista-feed">${FEED.map((f) => post(f.src, f.q, "", true)).join("")}</div></div>${tabs()}</div>`, "", ' id="tel-main"');
export const navegador = (lista, id = "") => `<div class="web" data-rota${id ? ` id="${id}"` : ""}><div class="cromo"><i></i><i></i><i></i><span><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><em style="font-style:normal">${lista[0].dom}</em></span></div><div class="vista">${lista.map((w, i) => `<img class="${i ? "" : "on"}" ${fuente(webImg(w, false), "(max-width:900px) 92vw, 700px")} data-url="${w.dom}" alt="Sitio de ${esc(w.n)}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join("")}<div class="dots">${lista.map((_, i) => `<b${i ? "" : ' class="on"'}></b>`).join("")}</div></div></div>`;
export const marco = (clave, lista, pie) => `<div><div class="ipa"><div class="ipa-m marco" data-marco="${clave}">${lista.map(([s, a], i) => `<img${i ? "" : ' class="on"'} ${fuente(s, "(max-width:900px) 94vw, 900px")} alt="${esc(a)}" loading="lazy">`).join("")}</div></div><div class="pie-cap"><span>${pie}</span><div class="dots" data-dots="${clave}">${lista.map((_, i) => `<b${i ? "" : ' class="on"'}></b>`).join("")}</div></div></div>`;
export const cab = (eti, titulo, bajada = "") => `<div class="eti ap">${eti}</div><h2 class="ap">${titulo}</h2>${bajada ? `<p class="bajada ap">${bajada}</p>` : ""}`;
export const cinta = (cls, lista, tipo) => `<div class="cinta ${cls}">${lista.map((s) => `<div class="${tipo}"><img ${fuente(s, "300px")} alt="" loading="lazy"></div>`).join("")}</div>`;
export const cintaWebs = (lista) => `<div class="cinta c">${lista.map((w) => `<a class="pw" href="${w.url}" target="_blank" rel="noopener"><img ${fuente(webImg(w, false), "(max-width:700px) 80vw, 480px")} alt="Sitio de ${esc(w.n)}" loading="lazy"><span>${esc(w.n)}</span></a>`).join("")}</div>`;
const chipMarca = (m) => !m.logo ? "" : m.texto
  ? `<span class="mc"><img src="${m.logo}" alt="" style="height:${Math.round(m.alto * 0.8)}px" loading="lazy"><b>${esc(m.n)}</b></span>`
  : `<img src="${m.logo}" alt="${esc(m.n)}" style="height:${Math.round(m.alto * 0.8)}px" loading="lazy">`;
export const franjaMarcas = (titulo = "Trabajan con nosotros") => {
  const grupo = MARCAS.filter((m) => m.logo).map(chipMarca).join("");
  // Dos grupos idénticos con el mismo espacio al final: al mover -50 % el segundo cae justo donde estaba el primero (sin salto).
  return `<div class="marcas" aria-label="Marcas que trabajan con nosotros"><span class="t">${titulo}</span><div class="mask"><div class="fila"><div class="grupo">${grupo}</div><div class="grupo" aria-hidden="true">${grupo.replace(/alt="[^"]*"/g, 'alt=""')}</div></div></div></div>`;
};
export const cierre = ({ titulo = 'Despeguemos<br><span class="az">juntos.</span>', texto = "Partimos con una reunión de diagnóstico de tu web, tus redes, tus campañas y tu proceso comercial.", msg = "Hola, quiero conversar sobre Cóndor One." } = {}) => `<section class="cierre" id="cierre">
  <img class="ico-fondo" src="/condor/marca/condor-isotipo.svg" alt="">
  <div class="env">
    <h2 class="ap">${titulo}</h2>
    <p class="ap">${texto}</p>
    <div class="acciones ap"><a class="btn pri" href="/agendar/">Agendar una reunión ${svg("flecha").replace("<svg", '<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"')}</a><a class="btn suave" href="${wsp(msg)}" target="_blank" rel="noopener">${WSP_SVG}WhatsApp</a></div>
  </div>
</section>`;

/* WhatsApp: lista de conversaciones y una conversación con el agente */
const CHATS = [["C", "#e2726e", "Camila Rojas", "Quedó agendado para mañana", "10:42", "Agendada"], ["F", "#5b8def", "Ferretería Sur", "Gracias, espero la cotización", "10:38", "Cotización"], ["M", "#e0a03a", "Marcelo Díaz", "¿Atienden en Rancagua?", "10:31", "Nuevo"], ["A", "#5fae7e", "Andrea Soto", "Perfecto, nos vemos el jueves", "9:57", "Agendada"], ["B", "#8c7ae6", "Bodegas del Valle", "Necesito para 3 sucursales", "9:40", "Calificado"], ["J", "#4aa8b8", "Javier Muñoz", "¿Me pueden llamar?", "9:12", "Asignado"], ["P", "#c9707f", "Paula Herrera", "Listo, muchas gracias", "8:50", "Cerrado"]];
export const waLista = (cls = "") => iph(`<div class="wl">${barraE()}<div class="wl-h"><b>Chats</b><i>+</i></div><div class="wl-b">Buscar</div><div class="wl-f"><span class="on">Todos</span><span>Nuevos</span><span>Agendados</span></div>${CHATS.map(([l, c, n, m, h, e]) => `<div class="wl-i"><i style="background:${c}">${l}</i><div><b>${n}</b><span>${m}</span></div><em>${h}<u>${e}</u></em></div>`).join("")}</div>`, cls);
export const waChat = (cls = "", titulo = "Tu empresa", l = [["yo", "Hola, ¿hacen instalaciones en Rancagua?"], ["bot", "¡Hola! Sí. ¿Es para una casa o para una empresa?"], ["yo", "Para una empresa, una bodega"], ["bot", "¿Te acomoda una llamada mañana a las 10:00?"], ["yo", "Sí, perfecto"], ["bot", "Quedó agendada. Te llamará Andrea, de nuestro equipo."]]) => iph(`<div class="wc2">${barraE()}<div class="wc2-h"><span>‹</span><i class="av"><img src="/condor/marca/condor-isotipo.svg" alt=""></i><div><b>${titulo}</b><small>en línea</small></div></div><div class="wc2-c"><span class="hoy">Hoy</span>${l.map(([q, t]) => `<p class="${q}">${t}</p>`).join("")}</div><div class="wc2-f"><span>Mensaje</span></div></div>`, cls);
