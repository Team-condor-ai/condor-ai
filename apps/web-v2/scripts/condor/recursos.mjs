/* Recursos de condorai.cl: casos de éxito, artículos y fichas/brochures. Y el marco de las páginas legales. */
import { SITIO } from "./datos.mjs";
import { esc } from "./plantilla.mjs";
import { svg, LINEAS, logoProd, ruta } from "./barra.mjs";
import { fuente, doc, R, telImg, ipad } from "./one.mjs";
import { flecha, cab2, fin, panelesCasos, grillaCasos, otrosTrabajos, comparador } from "./inicio.mjs";
import { chat } from "./soluciones.mjs";
import { CASOS } from "./casos.mjs";
import { ARTICULOS } from "./articulos.mjs";
export { ARTICULOS, CASOS };

const nom = (k) => (k === "one" ? "Cóndor One" : "Cóndor " + LINEAS.find((s) => s.clave === k).nombre);
const migas = (l) => `<div class="migas"><a href="/">Inicio</a><span>/</span><a href="/recursos/">Recursos</a>${l.map(([n, u]) => `<span>/</span>${u ? `<a href="${u}">${n}</a>` : `<span>${n}</span>`}`).join("")}</div>`;
const ld = (l) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: l.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITIO + u })) });
const port = (a) => `${R}/blog/${a.slug}.jpg`;
const tarjeta = (a, cls = "") => `<a class="ar ${cls} ap" href="/blog/${a.slug}/"><img ${fuente(port(a), cls ? "(max-width:900px) 92vw, 720px" : "(max-width:900px) 92vw, 420px")} alt="" width="1600" height="900" loading="lazy"><div><span>${a.categoria}, ${a.min} min</span><h3>${esc(a.titulo)}</h3>${cls ? `<p>${esc(a.extracto)}</p>` : ""}</div></a>`;

/* Un brochure general y uno por línea. Las fichas técnicas quedan para productos puntuales (Max, 22-dic-2026). */
export const FICHAS = [
  { k: "brochure", n: "Brochure de Cóndor", d: "Quiénes somos, qué hacemos, cómo trabajamos y qué hemos logrado.", f: "brochure-condor-2026.pdf", p: "23 páginas" },
  { k: "one", n: "Brochure " + nom("one"), d: "Por qué conviene unir página, contenido, anuncios y atención.", f: "brochure-condor-one.pdf", p: "14 páginas" },
  { k: "sites", n: "Brochure " + nom("sites"), d: "Qué hace que una página funcione y cómo la desarrollamos.", f: "brochure-condor-sites.pdf", p: "14 páginas" },
  { k: "content", n: "Brochure " + nom("content"), d: "Cómo se planifica y se produce el contenido de una marca.", f: "brochure-condor-content.pdf", p: "13 páginas" },
  { k: "ads", n: "Brochure " + nom("ads"), d: "Cómo se arma, se mide y se corrige una campaña.", f: "brochure-condor-ads.pdf", p: "14 páginas" },
  { k: "track", n: "Brochure " + nom("track"), d: "Cómo responder a toda hora y no perder el seguimiento.", f: "brochure-condor-track.pdf", p: "14 páginas" },
  { k: "arm", n: "Brochure " + nom("arm"), d: "Cómo ordenar el trabajo de un equipo comercial.", f: "brochure-condor-arm.pdf", p: "14 páginas" },
  { k: "software", n: "Brochure " + nom("software"), d: "Cuándo conviene desarrollar un sistema propio.", f: "brochure-condor-software.pdf", p: "14 páginas" },
  { k: "servers", n: "Brochure " + nom("servers"), d: "Servidor propio, nube o ambos: cómo decidir.", f: "brochure-condor-servers.pdf", p: "11 páginas" },
  { k: "computers", n: "Brochure " + nom("computers"), d: "Cómo elegir el equipo para cada cargo y cuándo renovar.", f: "brochure-condor-computers.pdf", p: "11 páginas" },
  { k: "office", n: "Brochure " + nom("office"), d: "Cómo planificar la red y las salas de una oficina.", f: "brochure-condor-office.pdf", p: "11 páginas" },
];
const jpg = (x) => `/condor/pdf/${x.f.replace(".pdf", ".jpg")}`, icoF = (x) => logoProd(x.k === "brochure" ? "one" : x.k), corta = (x) => x.n.replace("Brochure Cóndor ", "").replace(" de Cóndor", "");
const bajar = (x, cls, txt) => `<a class="${cls}" href="/condor/pdf/${x.f}" data-doc="${esc(x.n)}">${txt}</a>`;
/* Abanico: todas las portadas superpuestas; la elegida pasa al frente con su descripción. */
const abanico = (titulo = "") => `<div class="aba lam p-one ap" data-aba><div class="aba-t">${titulo ? `<h2>${titulo}</h2>` : ""}
  <div class="aba-i">${FICHAS.map((x, i) => `<div${i ? " hidden" : ""}><h3>${x.n}</h3><p>${x.d}</p><div class="aba-b">${bajar(x, "btn blanco", `Descargar PDF ${svg("descarga")}`)}<small>${x.p}</small></div></div>`).join("")}</div>
  <div class="aba-s" role="group" aria-label="Elegir documento">${FICHAS.map((x, i) => `<button type="button" aria-pressed="${!i}" title="${esc(x.n)}">${x.k === "brochure" ? "" : `<img src="${icoF(x)}" alt="" width="26" height="26">`}${corta(x)}</button>`).join("")}</div></div>
  <div class="aba-v" aria-hidden="true">${FICHAS.map((x, i) => `<img src="${jpg(x)}" alt="" width="794" height="1123" loading="lazy" style="--d:${i > 5 ? i - 11 : i};--a:${i > 5 ? 11 - i : i};z-index:${20 - (i > 5 ? 11 - i : i)}">`).join("")}</div></div>`;

export function recursos() {
  const dest = ARTICULOS.find((a) => a.destacado) || ARTICULOS[0], otros = ARTICULOS.filter((a) => a !== dest).slice(-3).reverse();
  const cuerpo = `<section class="ix"><div class="env"><h1>Recursos</h1><p class="bajada">Casos de éxito, brochures y artículos para tomar mejores decisiones.</p></div></section>
<section class="sec pega"><div class="env">${cab2("Casos de éxito")}${panelesCasos()}<div class="fila-fin"><span></span><a class="enlace" href="/recursos/casos/">Ver todos los casos ${flecha}</a></div></div></section>
<section class="sec pega" id="brochures"><div class="env">${abanico("Brochures")}<div class="fila-fin"><span></span><a class="enlace" href="/recursos/brochures/">Ver todos los brochures ${flecha}</a></div></div></section>
<section class="sec"><div class="env">${cab2("Artículos", "Guías prácticas sobre web, anuncios, ventas e inteligencia artificial.")}${tarjeta(dest, "g")}<div class="ars">${otros.map((a) => tarjeta(a)).join("")}</div><div class="fila-fin"><span></span><a class="enlace" href="/blog/">Ver todos los artículos ${flecha}</a></div></div></section>
${fin()}`;
  return doc({ titulo: "Recursos: casos de éxito, brochures y artículos | Cóndor AI", desc: "Casos de éxito con resultados, brochure de cada servicio en PDF, y guías prácticas sobre páginas web, anuncios, CRM e inteligencia artificial.", ruta: "/recursos/", cuerpo, actual: "recursos" });
}
export function fichas() {
  const cuerpo = `<section class="ix"><div class="env"><h1>Brochures</h1><p class="bajada">Un documento por cada línea de Cóndor, para revisar y compartir con tu equipo.</p></div></section>
<section class="sec pega"><div class="env">${abanico()}<ul class="fl-l">${FICHAS.map((x) => `<li>${bajar(x, "", `<img src="${icoF(x)}" alt="" width="42" height="42"><span><b>${x.n}</b>${x.d}</span><small>${x.p}</small>${svg("descarga")}`)}</li>`).join("")}</ul></div></section>${fin()}`;
  return doc({ titulo: "Brochures de servicios en PDF | Cóndor AI", desc: "Descarga el brochure de Cóndor y el de cada línea: One, Sites, Content, Ads, Track, ARM, Software, Servers, Computers y Office.", ruta: "/recursos/brochures/", cuerpo, actual: "recursos" });
}

/* ── Casos ── */
export function casos() {
  const cuerpo = `<section class="ix"><div class="env"><h1>Casos de éxito</h1><p class="bajada">El desafío, la solución y los resultados de cada proyecto.</p></div></section>
<section class="sec pega"><div class="env">${grillaCasos()}</div></section>
<section class="sec gris"><div class="env">${cab2("Otros proyectos")}${otrosTrabajos()}</div></section>
<div style="height:var(--sep)"></div>${fin()}`;
  return doc({ titulo: "Casos de éxito: resultados reales de nuestros clientes | Cóndor AI", desc: "Neisstech, Delta Force, Tecnobox y Howden: qué problema tenían, qué construimos y qué resultados se midieron. Sitios web, campañas, CRM con IA y software a medida.", ruta: "/recursos/casos/", cuerpo, actual: "recursos" });
}
const vis = (h) => ({
  web: () => `<div class="cv lam p-${h.linea}"><div class="web"><div class="cromo"><i></i><i></i><i></i><span>${h.dom}</span></div><div class="vista"><img class="on" src="${h.img}" alt="${esc(h.t)}" loading="lazy"></div></div></div>`,
  tel: () => `<div class="cv lam p-${h.linea} tres">${h.imgs.map((i) => telImg(i, h.t)).join("")}</div>`,
  ipad: () => `<div class="cv lam p-${h.linea}">${ipad(h.img, h.t)}</div>`,
  marco: () => `<div class="cv lam p-${h.linea}"><div class="soft-v"><img src="${h.img}" alt="${esc(h.t)}" loading="lazy"></div></div>`,
  chat: () => `<div class="cv lam p-${h.linea} con-ch">${chat(h.chat, "Delta Force")}<small>Conversación de ejemplo</small></div>`,
  foto: () => `<div class="cv"><img class="cv-f" src="${h.img}" alt="${esc(h.t)}" loading="lazy"></div>`,
})[h.tipo]();
export function caso(c) {
  const i = CASOS.indexOf(c), sig = CASOS[(i + 1) % CASOS.length], r = `/recursos/casos/${c.slug}/`;
  const cuerpo = `<section class="cb${c.tenue ? " tenue" : ""}"><img ${fuente(c.foto)} alt="" fetchpriority="high"><div class="env">${migas([["Casos", "/recursos/casos/"], [esc(c.cliente)]])}<h1>${c.titulo}</h1></div></section>
<section class="cm"><div class="env"><div class="cm-n">${c.metricas.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("")}</div><p>${c.periodo}</p></div></section>
<section class="sec"><div class="env cr"><p class="cr-l ap">${c.resumen}</p><div class="cr-d ap"><h2>Cliente</h2><p>${esc(c.cliente)}<br>${esc(c.rubro)}</p><h2>Lo que hicimos</h2>${c.lineas.map((k) => `<a href="${ruta(k)}"><img src="${logoProd(k)}" alt="">${nom(k)}</a>`).join("")}</div></div></section>
<section class="sec pega"><div class="env">${cab2("El desafío")}<ul class="cx">${c.antes.map((t) => `<li class="ap">${t}</li>`).join("")}</ul>${c.aa ? `<figure class="cx-aa ap">${comparador(c, "g")}<figcaption>${c.aa.pie}</figcaption></figure>` : ""}</div></section>
<section class="sec pega"><div class="env">${cab2("La solución")}<div class="ch-l">${c.hicimos.map((h) => `<article class="ch-i ap"><div class="ch-t"><span><img src="${logoProd(h.linea)}" alt="">${nom(h.linea)}</span><h3>${h.t}</h3><p>${h.d}</p></div>${vis(h)}</article>`).join("")}</div></div></section>
<section class="sec gris"><div class="env">${cab2(c.tCifras || "Resultados", c.cierre)}<div class="cifras-g">${c.numeros.map(([n, t]) => `<div class="ap"><b>${n}</b><span>${t}</span></div>`).join("")}</div></div></section>
<section class="sec"><div class="env"><a class="cw bajo ap" href="/recursos/casos/${sig.slug}/"><img src="${sig.foto}" alt="" loading="lazy"><div class="cw-t"><span>Siguiente caso</span><h2>${sig.titulo}</h2></div></a></div></section>
${fin({ clave: c.linea })}`;
  return doc({ titulo: `${c.cliente}: ${c.corto.replace(/\.$/, "")} | Cóndor`, desc: c.desc.slice(0, 200), ruta: r, cuerpo, clara: true, actual: "recursos", og: c.foto, tipo: "article", jsonld: JSON.stringify([{ "@context": "https://schema.org", "@type": "Article", headline: c.titulo, description: c.desc, image: SITIO + c.foto, author: { "@type": "Organization", name: "Cóndor AI", url: SITIO }, publisher: { "@id": SITIO + "/#empresa" }, datePublished: "2026-12-21", mainEntityOfPage: SITIO + r, inLanguage: "es-CL" }, ld([["Inicio", "/"], ["Recursos", "/recursos/"], ["Casos de éxito", "/recursos/casos/"], [c.cliente, r]])]) });
}

/* ── Artículos ── */
/* Primera publicación, según el historial del repositorio. */
const PUBLICADO = { "google-maps": "2026-06-19", "web-profesional-2026": "2026-06-19", "anuncios-en-meta-mensajes-o-ventas": "2026-12-21", "cuanto-cuesta-una-pagina-web-en-chile": "2026-12-21" };
const EDITADO = "2026-12-21";
const editado = (a) => (a.fuentes ? "2026-12-22" : EDITADO), fechaLarga = (f) => new Intl.DateTimeFormat("es-CL", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(f));
/* Los nuevos primero, alternados con los anteriores para que no se junten temas iguales */
const intercalar = (l) => { const n = l.filter((a) => a.fuentes), v = l.filter((a) => !a.fuentes); return l.map(() => null).flatMap((_, i) => [n[i], v[i]]).filter(Boolean); };
export const rss = () => `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Artículos de Cóndor AI</title><link>${SITIO}/blog/</link><description>Guías prácticas de tecnología, ventas y publicidad para empresas.</description><language>es-cl</language>\n${ARTICULOS.map((a) => ({ a, f: PUBLICADO[a.slug] || (a.fuentes ? editado(a) : "2026-10-23") })).sort((x, y) => y.f.localeCompare(x.f)).map(({ a, f }) => `<item><title>${esc(a.titulo)}</title><link>${SITIO}/blog/${a.slug}/</link><guid>${SITIO}/blog/${a.slug}/</guid><pubDate>${new Date(f + "T12:00:00Z").toUTCString()}</pubDate><description>${esc(a.desc)}</description></item>`).join("\n")}\n</channel></rss>\n`;
export function articulos() {
  const dest = ARTICULOS.find((a) => a.destacado) || ARTICULOS[0], resto = intercalar(ARTICULOS.filter((a) => a !== dest)), cats = [...new Set(resto.map((a) => a.categoria))];
  const cuerpo = `<section class="ix"><div class="env"><h1>Artículos</h1><p class="bajada">Guías prácticas sobre tecnología, ventas, publicidad e inteligencia artificial para empresas.</p></div></section>
<section class="sec pega"><div class="env">${tarjeta(dest, "g")}<div class="fl" role="group" aria-label="Filtrar artículos"><button type="button" aria-pressed="true" data-cat="">Todos</button>${cats.map((c) => `<button type="button" aria-pressed="false" data-cat="${c}">${c}</button>`).join("")}</div><div class="ars todos">${resto.map((a) => tarjeta(a).replace('<a class="ar', `<a data-cat="${a.categoria}" class="ar`)).join("")}</div></div></section>
${fin()}
<script>document.querySelectorAll(".fl button").forEach(function(b){b.onclick=function(){document.querySelector(".ars").classList.toggle("todos",!b.dataset.cat);document.querySelectorAll(".fl button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});document.querySelectorAll(".ars .ar").forEach(function(a){a.hidden=!!b.dataset.cat&&a.dataset.cat!==b.dataset.cat})}})</script>`;
  return doc({ titulo: "Artículos sobre páginas web, anuncios, WhatsApp e IA | Cóndor AI", desc: "Guías prácticas para vender mejor: cuánto cuesta una página web en Chile, cómo aparecer en Google Maps, cómo responder por WhatsApp y cómo medir tus anuncios en Meta.", ruta: "/blog/", cuerpo, actual: "recursos" });
}
/* Capturas dentro del artículo: después de qué sección van y qué mirar en ellas */
const C = (n) => `${R}/blog/capturas/${n}.jpg`;
const CAPTURAS = {
  "ley-21719-proteccion-de-datos": { "que-cambio": [C("ley-21855"), "La Ley 21.855, que postergó la fecha, en la Biblioteca del Congreso Nacional.", "Ficha de la Ley 21.855, publicada el 23 de noviembre de 2026"] },
  "google-ads-o-meta-ads": { "comprobar": [C("biblioteca-anuncios"), "La Biblioteca de anuncios de Meta es pública. Elige Chile, escribe tu rubro y mira qué anuncia tu competencia y desde cuándo.", "Biblioteca de anuncios de Meta con una búsqueda de muebles en Chile"] },
  "cuanto-invertir-en-publicidad": { "diario": [C("google-presupuesto"), "La explicación oficial está en la ayuda de Google Ads.", "Página de ayuda de Google Ads sobre presupuestos diarios promedio"] },
  "agente-de-ia-para-whatsapp": { "costo-meta": [C("whatsapp-precios"), "Meta publica aquí las reglas de cobro. Revísala antes de firmar una propuesta.", "Documentación de Meta sobre los precios de la plataforma de WhatsApp Business"] },
  "computadores-para-empresas-como-elegir": { "windows": [C("windows-10"), "El aviso de Microsoft sobre el fin del soporte de Windows 10.", "Página de Microsoft sobre el fin del soporte de Windows 10"] },
  "que-pasa-si-dejas-de-pagar-tu-web": { "dominio-vencido": [C("nic-chile"), "En NIC Chile se inscriben y renuevan los dominios .cl.", "Portada de NIC Chile con las opciones para inscribir y renovar un dominio"] },
  "planilla-de-clientes-se-queda-corta": { "cuando-se-queda-corta": [`${R}/app/ipad-03-pipeline.jpg`, "Los mismos datos en un CRM: cada negocio en su etapa, con monto y fecha de cierre. Datos de ejemplo.", "Negocios ordenados por etapa en un CRM"] },
  "whatsapp-business-o-crm": { "ejemplo-mismo-cliente": [`${R}/app/ipad-04-negocio.jpg`, "La ficha de un negocio en un CRM. Datos de ejemplo.", "Ficha de un negocio en un CRM"] },
  "como-elegir-un-crm": { "funciones": [`${R}/app/ipad-02-calendario.jpg`, "La agenda del equipo dentro del CRM. Datos de ejemplo.", "Calendario de reuniones en un CRM"] },
  "software-a-medida-o-programa-listo": { "senales": [`${R}/sites/cotizador.jpg`, "Un cotizador que desarrollamos para Neisstech: el cliente responde unas preguntas y descarga un rango de precio.", "Cotizador en línea de Neisstech"] },
  "medula-el-cerebro-de-tu-empresa": { "donde-entra-medula": [`${R}/sites/medula.jpg`, "Medula conecta tu asistente de IA con los documentos y sistemas de la empresa.", "Página de Medula"] },
};
const figura = (a, id) => { const c = CAPTURAS[a.slug]?.[id]; return c ? `<figure class="pr-i"><img src="${c[0]}" alt="${esc(c[2])}" loading="lazy"><figcaption>${c[1]}</figcaption></figure>` : ""; };
export function articulo(a) {
  const r = `/blog/${a.slug}/`, rel = a.relacionados.map((s) => ARTICULOS.find((x) => x.slug === s)).filter(Boolean), sol = a.solucion;
  const cuerpo = `<article><header class="ah"><div class="env">${migas([["Artículos", "/blog/"], [a.categoria]])}<h1>${esc(a.titulo)}</h1><p class="bajada">${esc(a.extracto)}</p><p class="ah-m"><img src="/condor/marca/condor-favicon.svg" alt=""><span><a href="/equipo/">Equipo Cóndor</a>, ${a.min} minutos de lectura. Actualizado el <time datetime="${editado(a)}">${fechaLarga(editado(a))}</time></span></p></div></header>
<div class="env"><img class="ah-i" ${fuente(port(a), "(max-width:1300px) 94vw, 1240px")} alt="" width="1600" height="900" fetchpriority="high"></div>
<div class="env ac"><nav class="ai" aria-label="En este artículo"><b>En este artículo</b>${a.secciones.map((s) => `<a href="#${s.id}">${esc(s.h2)}</a>`).join("")}${a.faq?.length ? '<a href="#preguntas">Preguntas frecuentes</a>' : ""}</nav>
<div class="pr"><p class="pr-r">${a.respuesta}</p>${a.secciones.map((s) => `<h2 id="${s.id}">${esc(s.h2)}</h2>${s.html.replace(/<table/g, '<div class="tb"><table').replace(/<\/table>/g, "</table></div>")}${figura(a, s.id)}`).join("")}
${a.faq?.length ? `<h2 id="preguntas">Preguntas frecuentes</h2><div class="fq">${a.faq.map((f) => `<details><summary>${esc(f.q)}<i></i></summary><p>${f.a}</p></details>`).join("")}</div>` : ""}
${a.fuentes?.length ? `<div class="pr-f"><b>Fuentes</b><ul>${a.fuentes.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul></div>` : ""}
<a class="pr-c lam p-${sol}" href="${ruta(sol)}"><img src="${logoProd(sol)}" alt=""><span><b>${nom(sol)}</b>${sol === "one" ? "Los cuatro servicios en un solo sistema." : LINEAS.find((s) => s.clave === sol).corto}</span>${flecha}</a></div></div></article>
<section class="sec gris"><div class="env">${cab2("Artículos relacionados")}<div class="ars">${rel.map((x) => tarjeta(x)).join("")}</div></div></section><div style="height:var(--sep)"></div>
${fin({ clave: sol })}`;
  const txt = (h) => h.replace(/<[^>]+>/g, "");
  return doc({ titulo: `${a.seoTitulo} | Cóndor`, desc: a.desc, ruta: r, cuerpo, actual: "recursos", og: port(a), tipo: "article", jsonld: JSON.stringify([{ "@context": "https://schema.org", "@type": "BlogPosting", headline: a.titulo, description: a.desc, keywords: a.clave, articleSection: a.categoria, image: SITIO + port(a), author: { "@type": "Organization", "@id": SITIO + "/#empresa", name: "Cóndor AI", url: SITIO + "/equipo/" }, publisher: { "@id": SITIO + "/#empresa" }, datePublished: PUBLICADO[a.slug] || (a.fuentes ? editado(a) : "2026-10-23"), dateModified: editado(a), mainEntityOfPage: SITIO + r, inLanguage: "es-CL" }, ...(a.faq?.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: txt(f.a) } })) }] : []), ld([["Inicio", "/"], ["Artículos", "/blog/"], [a.titulo, r]])]) });
}

/* ── Legales ── */
export const legal = ({ titulo, desc, ruta: r, bajada, html, fecha }) => doc({ titulo: `${titulo} | Cóndor AI`, desc, ruta: r, cuerpo: `<header class="ah lg"><div class="env"><div class="migas"><a href="/">Inicio</a><span>/</span><span>${titulo}</span></div><h1>${titulo}</h1><p class="bajada">${bajada}</p><p class="ah-m">Última actualización: ${fecha}</p></div></header><div class="env"><div class="pr solo">${html}</div></div>` });
