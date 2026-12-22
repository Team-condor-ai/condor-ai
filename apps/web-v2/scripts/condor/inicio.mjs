/* Portada, Equipo, Contacto y Agendar de condorai.cl (v3, 21-dic-2026).
   La portada habla de Cóndor como partner tecnológico; Cóndor One es una línea más. Referente de estructura: Neisstech 3.0. */
import { SITIO, CORREO, WSP_VISIBLE, REDES, wsp, EQUIPO } from "./datos.mjs";
import { esc } from "./plantilla.mjs";
import { svg, SOLUCIONES, FISICAS, LINEAS, DIGITALES, ruta, logoProd } from "./barra.mjs";
import { doc, R, WSP_SVG, WSP_B, REELS, telReels, telPost, telFeed, historia, app, ipad, waLista, waChat, navegador, franjaMarcas, WEBS } from "./one.mjs";
import { CASOS, TRABAJOS_MAS } from "./casos.mjs";

export const flecha = svg("flecha");
export const CIFRAS = [["+2", "años", "desarrollando soluciones para empresas"], ["+50", "millones", "generados a nuestros clientes"], ["+15", "personas", "en el equipo detrás de cada proyecto"], ["7", "países", "Chile, Perú, Colombia, México, Argentina, Estados Unidos e Inglaterra"]];

/* Mosaico del banner: interfaces y fotos reales; nada con letras gigantes que peleen con el título. */
const MOSAICO = [
  [["sites/neisstech", "w"], ["app/ipad-03-pipeline", "t"], ["casos/planta", "w"], ["sites/medula", "w"], ["app/ipad-02-calendario", "t"]],
  [["app/ipad-05-cotizacion", "t"], ["sites/urpa", "w"], ["casos/planta-2", "w"], ["casos/neisstech", "w"], ["sites/optimizo", "w"]],
  [["sites/jakemate", "w"], ["app/ipad-04-negocio", "t"], ["sites/lumina", "w"], ["casos/neisstech-3", "w"], ["app/ipad-06-contactos", "t"]],
  [["casos/delta-force-2", "t"], ["sites/deltaforce", "w"], ["app/ipad-01-inicio", "t"], ["sites/gii", "w"], ["casos/neisstech-2", "w"]],
];
export const mosaico = () => `<div class="mosaico" aria-hidden="true"><div class="mos-plano">${MOSAICO.map((col, i) => `<div class="mos-col${i % 2 ? " baja" : ""}" style="--t:${70 + i * 12}s"><div class="mos-pista">${[...col, ...col].map(([f, c]) => `<img class="${c}" src="${R}/${f}.jpg" alt="">`).join("")}</div></div>`).join("")}</div></div><div class="tec-velo" aria-hidden="true"></div>`;

export const cab2 = (titulo, bajada = "", eti = "") => `<div class="cab2"><div>${eti ? `<div class="eti ap">${eti}</div>` : ""}<h2 class="ap">${titulo}</h2></div>${bajada ? `<p class="bajada ap">${bajada}</p>` : ""}</div>`;

export const fin = ({ titulo = "Agenda una reunión", texto = "Cuéntanos qué necesita tu empresa y te decimos cómo lo haríamos.", msg = "Hola, quiero conversar sobre mi empresa con Cóndor.", clave = "one" } = {}) => `<section class="fin"><div class="env"><div class="fin-c p-${clave} ap">
  <img class="fin-f" src="${R}/casos/santiago-cierre.jpg" alt="" loading="lazy">
  <div class="fin-t"><h2>${titulo}</h2><p>${texto}</p>
  <div class="acciones"><a class="btn blanco" href="/agendar/">Agendar ${flecha}</a><a class="btn wa b" href="${wsp(msg)}" target="_blank" rel="noopener">${WSP_B}WhatsApp</a></div></div>
</div></div></section>`;

const cabBt = (clave, nombre) => `<div class="bt-cab"><img src="${logoProd(clave)}" alt="" width="44" height="44">${nombre}${flecha}</div>`;
/* Editor con código de verdad (el motor de un cotizador, simplificado). */
const COD = [
  ["k:export function ", "f:cotizar", "x:({ metros, turnos, plazo }) {"],
  ["x:  ", "k:const ", "x:base = metros * ", "t:TARIFA", "x:.instalacion;"],
  ["x:  ", "k:const ", "x:noche = turnos.", "f:includes", "x:(", "s:\"noche\"", "x:) ? base * ", "n:0.15", "x: : ", "n:0", "x:;"],
  [""],
  ["x:  ", "o:// Bajo 5 días se suma una segunda cuadrilla"],
  ["x:  ", "k:const ", "x:cuadrillas = plazo < ", "n:5", "x: ? ", "n:2", "x: : ", "n:1", "x:;"],
  ["x:  ", "k:const ", "x:total = (base + noche) * cuadrillas;"],
  [""],
  ["x:  ", "k:return ", "x:{"],
  ["x:    total,"],
  ["x:    pagos: ", "f:dividir", "x:(total, [", "n:50", "x:, ", "n:40", "x:, ", "n:10", "x:]),"],
  ["x:    entrega: ", "f:sumarDias", "x:(", "f:hoy", "x:(), plazo),"],
  ["x:  };"],
  ["x:}"],
];
export const editor = (cls = "") => `<div class="ed ${cls}"><div class="ed-c"><i></i><i></i><i></i><span class="on">cotizador.js</span><span>agente.js</span><span>api.js</span></div><pre>${COD.map((l, i) => `<code style="--i:${i}"><b>${i + 1}</b>${l.map((t) => t && `<span class="${t[0]}">${esc(t.slice(2))}</span>`).join("")}</code>`).join("")}</pre><div class="ed-t"><span>$</span> npm test <em>✓ 48 pruebas aprobadas</em></div></div>`;
const eqi = (k) => `${R}/equipos/${k}.webp`;
const EXTRA = { servers: ["nas", "switch"], computers: ["laptop", "headset"], office: ["webcam", "dock"] };
const equipoF = (k) => `<img class="hw hw-${k}" src="${eqi(k)}" alt="">${EXTRA[k].map((x) => `<img class="hx hx-${x}" src="${eqi(x)}" alt="">`).join("")}`;
/* Equipos y accesorios que se arman, instalan o entregan */
const EQUIPOS = { rack1u: "Servidores", laptop: "Notebooks", computers: "Computadores", nas: "Almacenamiento", keyboard: "Teclados", mouse: "Mouse", headset: "Audífonos", webcam: "Cámaras", switch: "Equipos de red", dock: "Conexiones y adaptadores", office: "Salas de reuniones", servers: "Racks" };
export const equipos = (l = ["rack1u", "laptop", "nas", "switch", "keyboard", "mouse", "headset", "webcam"]) => `<div class="eqs">${l.map((k) => `<div class="eq ap"><img src="${eqi(k)}" alt="${EQUIPOS[k]}" loading="lazy"><b>${EQUIPOS[k]}</b></div>`).join("")}</div>`;
export const visual = {
  sites: () => navegador([WEBS[0], WEBS[2], WEBS[3], WEBS[1]]),
  content: () => `${telPost("a")}${telReels("b", [REELS[1]])}`,
  ads: () => `${telFeed("a")}${historia(`${R}/img/ads/neisstech-manip-e2-comparacion_9x16.jpg`, "Neisstech", "b")}`,
  track: () => `${waLista("a")}${waChat("b")}`,
  arm: () => `${ipad("03-pipeline", "Pipeline del ARM en iPad")}${app("01-inicio", "Inicio del ARM en iPhone")}`,
  software: () => editor(),
  servers: () => equipoF("servers"), computers: () => equipoF("computers"), office: () => equipoF("office"),
  one: () => `<div class="sis">${navegador([WEBS[0], WEBS[1], WEBS[2]])}${ipad("04-negocio", "Un negocio en el ARM")}${telReels("", [REELS[1]])}</div>`,
};
const TITULOS = {
  sites: ["Páginas web para empresas", "Diseño, desarrollo, hosting y soporte."],
  content: ["Contenido para redes sociales", "Reels, carruseles, posts e historias."],
  ads: ["Publicidad en Meta y Google", "Campañas en Instagram, Facebook y Google."],
  track: ["Atención y seguimiento por WhatsApp", "Responde mensajes, agenda reuniones y hace seguimiento."],
  arm: ["CRM con inteligencia artificial", "Clientes, negocios, agenda y cotizaciones, en web, iPhone y iPad."],
  software: ["Desarrollo de software a medida", "Aplicaciones, cotizadores y plataformas."],
  servers: ["Servidores para empresas", "Armado, configuración, instalación y soporte."],
  computers: ["Computadores para empresas", "Equipos configurados y listos para usar."],
  office: ["Tecnología para oficinas", "Redes, WiFi, salas de reuniones y equipamiento."],
};
const baldosa = (clave, ancho, grande = "") => { const s = LINEAS.find((x) => x.clave === clave); const [t, d] = TITULOS[clave];
  const txt = `${cabBt(clave, "Cóndor " + s.nombre)}<h3>${t}</h3><p>${d}</p>`;
  return `<a class="bt lam p-${clave} ${ancho} ${grande} ap" href="${ruta(clave)}">${grande ? `<div class="bt-l">${txt}</div>` : txt}<div class="bt-v">${visual[clave]()}</div></a>`; };
export const bento = () => `<div class="bento">
  <a class="bt lam p-one w12 grande ap" href="/soluciones/one/"><div class="bt-l">${cabBt("one", "Cóndor One").replace(flecha, "")}<h3>Un sistema, todas tus áreas.</h3><p>Página web, contenido, publicidad y atención de clientes, juntos y a mejor precio que por separado.</p><span class="btn blanco">Conocer Cóndor One ${flecha}</span></div><div class="bt-v">${visual.one()}</div></a>
  ${baldosa("sites", "w7")}${baldosa("content", "w5")}${baldosa("ads", "w5")}${baldosa("track", "w7")}${baldosa("arm", "w7")}${baldosa("software", "w5")}
</div>`;

const enlaceL = (x) => `<a href="${ruta(x.clave)}"><img src="${logoProd(x.clave)}" alt="" width="50" height="50"><span><b>Cóndor ${x.nombre}</b>${x.corto.replace(/\.$/, "")}</span></a>`;
export const bentoF = () => `<div class="bento">${baldosa("servers", "w4")}${baldosa("computers", "w4")}${baldosa("office", "w4")}</div>`;
export const presenta = () => `<section class="pre"><div class="env">
  <h2 class="enciende" id="frase">Somos una empresa chilena, el único partner tecnológico que tu empresa necesita.</h2>
  <div class="ln-cab ap"><h3>Soluciones digitales</h3><p>Páginas web, contenido, publicidad, CRM y software a medida.</p></div>
  <div class="ln">${DIGITALES.map((d) => `<div class="ln-p ln-${d.id} ap"><h4>${d.nombre}</h4><p>${d.desc}</p><div class="pre-l">${d.l.map(enlaceL).join("")}</div>${d.id === "tecnologia" ? `<ul>${["Cotizadores", "Aplicaciones para tu equipo", "Integraciones", "Agentes de IA"].map((x) => `<li>${x}</li>`).join("")}</ul>` : ""}</div>`).join("")}</div>
  <a class="ln-one lam p-one ap" href="/soluciones/one/">
    <img src="${logoProd("one")}" alt="" width="64" height="64">
    <div><h4>Cóndor One</h4><p>Varios servicios en un solo proyecto, a mejor precio que por separado.</p></div>
    <span class="btn blanco">Conocer más ${flecha}</span>
  </a>
  <div class="ln-cab ap"><h3>Soluciones físicas</h3><p>Servidores, computadores y tecnología para oficinas.</p></div>
  <div class="ln-p ln-fis ap"><div class="pre-l tres">${FISICAS.map(enlaceL).join("")}</div></div>
</div></section>`;

export const CREA = [
  ["Comprender", "Entendemos tu empresa, tus clientes y lo que necesitas.", "Un diagnóstico de tu web, redes, campañas y proceso comercial"],
  ["Resolver", "Diseñamos la solución y definimos cómo implementarla.", "Una propuesta por escrito, con alcance, plazo y valor"],
  ["Ejecutar", "Desarrollamos, publicamos y verificamos el funcionamiento.", "Tu solución publicada y funcionando"],
  ["Acompañar", "Medimos resultados, damos soporte y hacemos mejoras.", "Soporte y mejora continua"],
];
export const crea = (titulo = "Método CREA", bajada = "Los cuatro pasos con los que trabajamos cada proyecto.") => `<section class="crea-sec" id="crea"><div class="env">
  ${cab2(titulo, bajada)}
  <div class="crea" id="crea-pasos">${CREA.map(([p, d, r], i) => `<article class="crea-p" style="--i:${i}"><span class="crea-nodo"></span><h3><b>${p[0]}</b>${p.slice(1)}</h3><p>${d}</p><div class="crea-rec"><span class="mono">Recibes</span><strong>${r}</strong></div></article>`).join("")}</div>
</div></section>`;

/* Casos: tarjetas chicas. Para sumar uno basta agregarlo en casos.mjs (con aa: { antes, ahora } si hay par de imágenes). */
export const comparador = (c, cls = "") => `<div class="cmp ${cls}"><img src="${c.aa.antes}" alt="${esc(c.cliente)}, antes" width="1200" height="900" loading="lazy"><img class="b" src="${c.aa.ahora}" alt="${esc(c.cliente)}, ahora" width="1200" height="900" loading="lazy"><span>Antes</span><span>Ahora</span><i></i><input type="range" min="0" max="100" value="50" aria-label="Comparar antes y ahora de ${esc(c.cliente)}"></div>`;
const carta = ({ n, logo, rubro, img, url, fuera, alto, l }) => `<article class="cj" data-s="${l.join(" ")}"><div class="cj-f"><img src="${img}" alt="" loading="lazy"${alto ? ' class="alto"' : ""}></div><div class="cj-t"><div><h3><img src="${logo}" alt="${esc(n)}" loading="lazy"></h3><span>${esc(rubro)}</span></div>${url ? `<a class="btn tin" href="${url}"${fuera ? ' target="_blank" rel="noopener"' : ""} aria-label="Ver ${esc(n)}">Ver ${flecha}</a>` : ""}</div></article>`;
const deCaso = (c) => carta({ n: c.cliente, logo: c.logo, rubro: c.rubro.split(" · ")[0], img: c.foto, url: `/recursos/casos/${c.slug}/`, l: c.lineas });
const deTrabajo = (t) => carta({ n: t.n, logo: `/condor/clientes/${t.logo}`, rubro: t.t, img: t.img, url: t.url, fuera: true, alto: t.alto, l: [t.linea] });
export const panelesCasos = () => `<div class="cjs"><div class="cj-n"><button type="button" aria-label="Casos anteriores">←</button><button type="button" aria-label="Más casos">→</button></div><div class="cj-l">${CASOS.map(deCaso).join("")}</div></div>`;
export const otrosTrabajos = () => `<div class="cjs grilla cj2"><div class="cj-l">${TRABAJOS_MAS.map(deTrabajo).join("")}</div></div>`;
export const grillaCasos = () => `<div class="cjs grilla"><div class="cj-l">${CASOS.map(deCaso).join("")}</div></div>`;

export const respaldo = (titulo = "Cóndor en cifras", bajada = "") => `<section class="sec pega"><div class="env">${cab2(titulo, bajada)}
  <div class="cifras-g">${CIFRAS.map(([n, u, t]) => `<div class="ap"><b data-cuenta>${n} <small>${u}</small></b><span>${t}</span></div>`).join("")}</div></div></section>`;

export function inicio() {
  const cuerpo = `
<section class="banner tec">
  ${mosaico()}
  <div class="env banner-txt">
    <h1>Soluciones tecnológicas para operaciones que buscan <span class="az">el futuro.</span></h1>
    <p class="bajada">Somos el partner tecnológico de tu empresa: páginas web, publicidad, CRM, software, servidores y equipamiento para oficinas.</p>
    <div class="acciones"><a class="btn blanco" href="/agendar/">Agendar una reunión ${flecha}</a><a class="btn vidrio" href="#soluciones">Ver soluciones</a></div>
  </div>
  <div class="cifras-franja"><div class="env">${CIFRAS.map(([n, u, t]) => `<div><b>${n} ${u}</b><span>${t}</span></div>`).join("")}</div></div>
</section>
${franjaMarcas("Confían en Cóndor")}
${presenta()}
<section class="sec" id="soluciones"><div class="env">
  ${cab2("Soluciones digitales", "Contrata un servicio o todos juntos con Cóndor One.")}
  ${bento()}
</div></section>
<section class="sec pega"><div class="env">
  ${cab2("Soluciones físicas", "Equipos y tecnología para tu empresa, instalados y con soporte.")}
  ${bentoF()}
  ${equipos()}
</div></section>
<div class="sec-gris">${crea()}</div>
<section class="sec" id="trabajo"><div class="env">
  ${cab2("Casos de éxito")}
  ${panelesCasos()}
  <div class="fila-fin"><span></span><a class="enlace" href="/recursos/casos/">Ver todos los casos de éxito ${flecha}</a></div>
</div></section>
${respaldo()}
${fin()}`;
  return doc({
    titulo: "Cóndor | Partner tecnológico: web, CRM, software y servidores",
    desc: "Empresa chilena de tecnología: páginas web, contenido, publicidad, CRM con inteligencia artificial, software a medida, servidores, computadores y tecnología para oficinas.",
    ruta: "/", cuerpo, clara: true,
    jsonld: JSON.stringify([{ "@context": "https://schema.org", "@type": "ProfessionalService", "@id": SITIO + "/#empresa", name: "Cóndor AI", url: SITIO, logo: SITIO + "/condor/marca/condor-favicon-512.png", image: SITIO + "/condor/og.jpg", email: CORREO, telephone: WSP_VISIBLE, address: { "@type": "PostalAddress", addressLocality: "Las Condes", addressRegion: "Región Metropolitana", addressCountry: "CL" }, areaServed: ["CL", "PE", "CO", "MX", "AR", "US", "GB"], sameAs: REDES.map((r) => r[1]), makesOffer: LINEAS.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: "Cóndor " + s.nombre, description: s.corto, url: SITIO + ruta(s.clave) } })) }, { "@context": "https://schema.org", "@type": "WebSite", name: "Cóndor AI", url: SITIO, inLanguage: "es-CL" }]),
  });
}

/* ══════════════ EQUIPO ══════════════ */
const PLATAFORMAS = [
  ["Inteligencia artificial", "Agentes, asistentes y automatización de tareas.", [["claude-icon.svg", "Claude"], ["openai-icon.svg", "OpenAI"], ["nexor.png", "Nexor"], ["si-elevenlabs.svg", "ElevenLabs"], ["si-n8n.svg", "n8n"], ["si-make.svg", "Make"]]],
  ["Publicidad y redes", "Campañas, contenido y medición.", [["../img/iconos/meta.svg", "Meta"], ["google-ads.svg", "Google Ads"], ["instagram-icon.svg", "Instagram"], ["tiktok-icon.svg", "TikTok"], ["youtube-icon.svg", "YouTube"], ["google-analytics.svg", "Analytics"]]],
  ["Ventas y atención", "Mensajes, agenda y seguimiento de clientes.", [["whatsapp-icon.svg", "WhatsApp"], ["messenger.svg", "Messenger"], ["gohighlevel.png", "HighLevel"], ["si-zoho.svg", "Zoho"], ["google-gmail.svg", "Gmail"], ["google-calendar.svg", "Calendar"]]],
  ["Tiendas y pagos", "Venta en línea, cobros y stock.", [["shopify.svg", "Shopify"], ["si-mercadopago.svg", "Mercado Pago"], ["mercadolibre.svg", "Mercado Libre"], ["bsale.png", "Bsale"], ["paypal.svg", "PayPal"], ["wordpress-icon.svg", "WordPress"]]],
  ["Desarrollo y nube", "Código, bases de datos y publicación.", [["github-icon.svg", "GitHub"], ["supabase-icon.svg", "Supabase"], ["cloudflare-icon.svg", "Cloudflare"], ["react.svg", "React"], ["python.svg", "Python"], ["postgresql.svg", "PostgreSQL"]]],
  ["Diseño y trabajo en equipo", "Diseño, video y coordinación de proyectos.", [["figma.svg", "Figma"], ["si-adobeillustrator.svg", "Illustrator"], ["si-adobeaftereffects.svg", "After Effects"], ["si-davinciresolve.svg", "DaVinci"], ["notion-icon.svg", "Notion"], ["slack-icon.svg", "Slack"]]],
];
export const pared = () => `<div class="tecs">${PLATAFORMAS.map(([t, d, l], i) => `<div class="tecs-g ap" style="--i:${i % 2}"><h3>${t}</h3><p>${d}</p><ul>${l.map(([a, n]) => `<li><span><img src="${R}/marcas/${a}" alt="" loading="lazy"></span>${n}</li>`).join("")}</ul></div>`).join("")}</div>`;
const AREA = { alberto: "Ventas, clientes y finanzas", orkut: "Sistemas e integraciones", kalfu: "Marca y contenido", diego: "Implementación y soporte", ivan: "Relación con clientes" };

export function equipo() {
  const cuerpo = `
<section class="eq-b">
  <img class="eq-mapa" src="${R}/casos/santiago.jpg" alt="Vista en 3D de Santiago oriente" width="2400" height="1140" fetchpriority="high">
  <div class="env"><h1>Nuestro equipo</h1><p class="bajada">Más de quince personas en Santiago, con clientes en siete países.</p></div>
</section>
<section class="sec"><div class="env">
  ${cab2("Liderazgo")}
  <div class="gente">${EQUIPO.map((p, i) => `<article class="ge ap" style="--i:${i}"><img src="/condor/equipo/retrato-${p.slug === "orkut" ? "joaquin" : p.slug}.jpg" alt="${esc(p.nombre)}" width="880" height="1100" loading="lazy"><h3>${esc(p.nombre)}</h3><b>${p.rol}</b>${AREA[p.slug] ? `<span>${AREA[p.slug]}</span>` : ""}</article>`).join("")}</div>
</div></section>
<section class="sec gris"><div class="env">${cab2("Tecnologías con las que trabajamos", "Usamos y conectamos las principales plataformas del mercado.")}${pared()}</div></section>
<div style="height:var(--sep)"></div>
${respaldo()}
${crea()}
${franjaMarcas("Confían en Cóndor")}
<div style="height:var(--sep)"></div>
${fin({ msg: "Hola, quiero conversar con el equipo de Cóndor." })}`;
  return doc({ titulo: "Equipo — Quiénes están detrás de Cóndor AI", desc: "Conoce al equipo de Cóndor AI: dirección, tecnología, marketing, operaciones y área comercial. Un partner tecnológico en Santiago con clientes en siete países.", ruta: "/equipo/", cuerpo, actual: "equipo" });
}

/* ══════════════ CONTACTO (como el de Neisstech: título, formulario + canales, mapa) ══════════════ */
const campo = (id, et, extra = "", ph = "", tipo = "text", ancho = "") => `<div class="cam ${ancho}"><label for="${id}">${et}</label><input id="${id}" name="${id.slice(3)}" type="${tipo}" ${extra} placeholder="${ph}"></div>`;
const TAMANOS = ["1 a 10 personas", "11 a 50 personas", "51 a 200 personas", "201 a 500 personas", "Más de 500 personas"];
const PLAZOS = ["Lo antes posible", "Dentro de un mes", "En uno a tres meses", "Más adelante, estoy cotizando"];
const elige = (id, et, op, ancho = "") => `<div class="cam ${ancho}"><label for="${id}">${et}</label><select id="${id}" name="${id.slice(3)}" required><option value="">Elige una opción</option>${op.map((o) => `<option>${o}</option>`).join("")}</select></div>`;
const correo = (id) => `<div class="cam"><label for="${id}">Correo corporativo</label><input id="${id}" name="email" type="email" required maxlength="120" autocomplete="email" placeholder="camila@tuempresa.cl" data-corp aria-describedby="${id}_a"><p class="cam-a" id="${id}_a" aria-live="polite"></p></div>`;
export function contacto() {
  const cuerpo = `
<section class="ct-h"><div class="env">
  <h1>Contacto</h1>
  <p class="bajada">Completa el formulario y te contactamos.</p>
</div></section>
<section class="ct"><div class="env">
  <form id="ctForm" class="ct-f" novalidate>
    <h2>¿Qué necesita tu empresa?</h2>
    <p class="ct-ob">Todos los campos son obligatorios.</p>
    <div class="ct-g">
      ${campo("ct_nombre", "Nombre y apellido", 'required maxlength="80" autocomplete="name"', "Camila Rodríguez")}
      ${campo("ct_cargo", "Cargo", 'required maxlength="80" autocomplete="organization-title"', "Gerente de operaciones")}
      ${campo("ct_empresa", "Empresa", 'required maxlength="100" autocomplete="organization"', "Nombre de tu empresa")}
      ${elige("ct_tamano", "Tamaño de la empresa", TAMANOS)}
      ${correo("ct_email")}
      ${campo("ct_whatsapp", "WhatsApp", 'required maxlength="20" autocomplete="tel"', "+56 9 1234 5678", "tel")}
      <fieldset class="cam todo"><legend>¿Qué te interesa? <small>Marca una o más</small></legend><div class="ct-op">${[["one", "One"], ...LINEAS.map((s) => [s.clave, s.nombre])].map(([k, n]) => `<label><input type="checkbox" name="interes" value="Cóndor ${n}"><span><img src="${logoProd(k)}" alt="">${n}</span></label>`).join("")}</div></fieldset>
      ${elige("ct_plazo", "¿Para cuándo lo necesitas?", PLAZOS, "todo")}
      <div class="cam todo"><label for="ct_mensaje">Cuéntanos sobre tu proyecto</label><textarea id="ct_mensaje" name="mensaje" rows="5" maxlength="1200" required placeholder="Qué hace tu empresa, qué tienes hoy y qué resultado buscas."></textarea></div>
    </div>
    <input id="ct_website" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">
    <button class="btn tin ancho" type="submit">Enviar ${flecha}</button>
    <p class="ct-m" role="status" aria-live="polite"></p>
    <p class="ct-n">Usamos estos datos solo para contactarte. <a href="/legal/privacidad/">Política de privacidad</a></p>
  </form>
  <aside class="ct-c">
    <h2>Otros canales</h2>
    <a class="ct-v" href="${wsp("Hola, quiero conversar con Cóndor.")}" target="_blank" rel="noopener"><img src="${R}/marcas/wa.svg" alt="" class="lg-r"><span><small>WhatsApp</small>${WSP_VISIBLE}</span></a>
    <a class="ct-v" href="mailto:${CORREO}"><img src="${R}/marcas/google-gmail.svg" alt="" class="lg-r"><span><small>Correo</small>${CORREO}</span></a>
    <a class="ct-v" href="/agendar/"><img src="${R}/marcas/google-calendar.svg" alt="" class="lg-r"><span>Agendar reunión</span></a>
    <div class="ct-h2"><small>Horario</small>Lunes a sábado, de 9:00 a 21:00</div>
  </aside>
</div></section>
<section class="fin"><div class="env"><div class="fin-c p-one ap">
  <img class="fin-f" src="${R}/casos/santiago-cierre.jpg" alt="Vista en 3D de Santiago oriente" loading="lazy">
  <div class="fin-t"><h2>Oficina en Las Condes, Santiago</h2><p>Reuniones presenciales o por videollamada.</p>
  <div class="acciones"><a class="btn blanco" href="/agendar/">Agendar reunión ${flecha}</a></div></div>
  <small class="fin-at">© OpenStreetMap, OpenMapTiles, OpenFreeMap</small>
</div></div></section>`;
  return doc({ titulo: "Contacto — Cóndor AI, partner tecnológico en Santiago de Chile", desc: `Cuéntanos el desafío de tu empresa. Escríbenos por el formulario, por WhatsApp al ${WSP_VISIBLE} o a ${CORREO}. Oficina en Las Condes, Santiago.`, ruta: "/contacto/", cuerpo, actual: "contacto", scripts: '\n<script src="/condor/one/contacto.js" defer></script>' });
}

/* ══════════════ AGENDAR (los ids los usa public/condor/agenda.js) ══════════════ */
export function agendar() {
  const cuerpo = `
<section class="ct-h izq"><div class="env"><h1>Agenda una reunión.</h1><p class="bajada">Por videollamada o en nuestra oficina en Las Condes.</p></div></section>
<section class="ct"><div class="env">
  <form id="agForm" class="ct-f ag-form" autocomplete="on">
    <h2>Elige el día y la hora</h2>
    <div class="ag-2">
      <div class="ag-cal" id="agCal">
        <div class="ag-cal-head"><button type="button" class="ag-cal-nav" id="agCalAnt" aria-label="Mes anterior">←</button><span class="ag-cal-mes" id="agCalMes"></span><button type="button" class="ag-cal-nav" id="agCalSig" aria-label="Mes siguiente">→</button></div>
        <div class="ag-cal-semana"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div>
        <div class="ag-cal-dias" id="agCalDias"></div>
      </div>
      <div class="ag-h"><p class="ag-cal-elegido" id="agCalElegido">Elige un día para ver las horas disponibles.</p><div class="ag-cal-horas" id="agCalHoras" hidden></div></div>
    </div>
    <input type="hidden" id="ag_fecha" name="fecha"><input type="hidden" id="ag_hora" name="hora">
    <h2 class="ag-t2">Tus datos</h2>
    <p class="ct-ob">Todos los campos son obligatorios.</p>
    <div class="ct-g">
      ${campo("ag_nombre", "Nombre y apellido", 'required maxlength="80" autocomplete="name"', "Camila Rodríguez")}
      ${campo("ag_cargo", "Cargo", 'required maxlength="80" autocomplete="organization-title"', "Gerente de operaciones")}
      ${campo("ag_empresa", "Empresa", 'required maxlength="100" autocomplete="organization"', "Nombre de tu empresa")}
      ${elige("ag_tamano", "Tamaño de la empresa", TAMANOS)}
      ${correo("ag_email")}
      ${campo("ag_wsp", "WhatsApp", 'required maxlength="20" autocomplete="tel"', "+56 9 1234 5678", "tel")}
      ${elige("ag_interes", "Servicio que te interesa", [...LINEAS.map((l) => "Cóndor " + l.nombre + ": " + TITULOS[l.clave][0].toLowerCase().replace("whatsapp", "WhatsApp").replace("crm", "CRM").replace("meta y google", "Meta y Google")), "Varios servicios (Cóndor One)", "Todavía no lo tengo claro"], "todo")}
      <div class="cam todo"><label for="ag_msg">Cuéntanos sobre tu proyecto</label><textarea id="ag_msg" name="mensaje" required minlength="10" maxlength="330" rows="3" placeholder="Qué hace tu empresa y qué resultado buscas."></textarea></div>
    </div>
    <input id="ag_web" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">
    <button class="btn pri ancho" type="submit" id="agBtn" disabled>Agendar la reunión</button>
    <p id="agMsg" class="ag-msg" role="status" aria-live="polite"></p>
    <p class="ct-n">Usamos estos datos solo para contactarte. <a href="/legal/privacidad/">Política de privacidad</a></p>
  </form>
  <aside class="ct-c">
    <h2>Qué pasa en la reunión</h2>
    <ol class="ag-pasos"><li><b>Nos cuentas tu proyecto</b>Qué necesita tu empresa y para cuándo.</li><li><b>Resolvemos tus dudas</b>Servicios, plazos y forma de trabajo.</li><li><b>Te enviamos una propuesta</b>Por escrito, con alcance, plazo y valor.</li></ol>
    <a class="ct-v" href="${wsp("Hola, quiero agendar una reunión con Cóndor.")}" target="_blank" rel="noopener"><img src="${R}/marcas/wa.svg" alt="" class="lg-r"><span><small>¿Prefieres escribir?</small>${WSP_VISIBLE}</span></a>
  </aside>
</div></section>`;
  return doc({ titulo: "Agendar una reunión — Cóndor AI", desc: "Agenda una reunión con Cóndor AI, por videollamada o en nuestra oficina en Las Condes. Sales con un diagnóstico y una propuesta clara.", ruta: "/agendar/", cuerpo, scripts: '\n<script src="/condor/agenda.js" defer></script>' });
}
