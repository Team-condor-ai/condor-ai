/* Páginas de línea: el argumento de cada brochure llevado al sitio.
   Los textos salen de los mismos datos que los PDF (herramientas/docs-argumento.mjs y docs-datos.mjs),
   así el sitio y los brochures nunca se contradicen. Cada línea tiene su propia demostración. */
import { ARG } from "./herramientas/docs-argumento.mjs";
import { DOC, EQUIPOS } from "./herramientas/docs-datos.mjs";
import { svg, LINEAS } from "./barra.mjs";
import { esc } from "./plantilla.mjs";
import { R, OK, fuente } from "./one.mjs";

const N = (k) => (k === "one" ? "One" : LINEAS.find((s) => s.clave === k).nombre);
const FIS = ["servers", "computers", "office"];
const bajada = (k) => ARG[k].tesis.replace(/\s*Este documento.*$/, "");

/* ── 1. Contexto: foto, argumento y cifras con su fuente ── */
export const contexto = (k) => {
  const c = ARG[k].contexto, g = c.graf, top = g && Math.max(...g.b.map((x) => x[1]));
  return `<section class="ctx p-${k}"><img class="ctx-f" src="${R}/linea/${k}.webp" alt="" loading="lazy"><div class="env">
  <div class="ctx-t"><h2 class="ap">${c.t}</h2>${c.p.map((p) => `<p class="ap">${p}</p>`).join("")}</div>
  <div class="ctx-d${g ? "" : " sin"}">${g ? `<figure class="ctx-g ap"><figcaption>${g.t}</figcaption>${g.b.map(([a, v, l]) => `<div class="ctx-b${v === top ? " top" : ""}"><span>${a}</span><b>${l}</b><i style="--v:${Math.round((v / (g.max || 100)) * 100)}%"></i></div>`).join("")}<small>${g.f}</small></figure>` : ""}${c.datos.map(([n, t, f]) => `<div class="ctx-n ap"><b>${n}</b><p>${t}</p><small>${f}</small></div>`).join("")}</div>
</div></section>`;
};

/* ── 2. Demostración: pasos a un lado, escena al otro ── */
const demo = (k, { t, p = "", pasos, escena, tipo = "" }) => `<section class="sec dm-s p-${k}" id="como"><div class="env"><div class="cab2"><h2 class="ap">${t}</h2>${p ? `<p class="bajada ap">${p}</p>` : ""}</div>
  <div class="dm ap" data-dm="${tipo}"><div class="dm-l">${pasos.map(([a, b], i) => `<button type="button" aria-pressed="${i === 0 && tipo !== "suma"}"><b>${a}</b><span><em>${b}</em></span></button>`).join("")}</div><div class="dm-v fd p-${k} dm-${k}" data-on="0" style="--fd:url(${R}/linea/${k}-fondo.webp)">${escena}</div></div></div></section>`;
const panel = (l) => l.map((h, i) => `<div class="dm-p${i ? "" : " on"}">${h}</div>`).join("");
const nav = (dom, img, alt, extra = "") => `<div class="bw"><div class="bw-c"><i></i><i></i><i></i><span>${dom}</span></div><div class="bw-v"><img src="${img}" alt="${alt}" loading="lazy">${extra}</div></div>`;
const hoja = (t, filas, pie = "") => `<div class="hj-c"><h4>${t}</h4><dl>${filas.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>${pie}</div>`;
const LU = `${R}/img/lumina`, AD = `${R}/img/ads`;
const ANU = ["neisstech-hovmand-e2-grua", "neisstech-hovmand-e1-gimnasio", "neisstech-manip-e2-comparacion"].map((x) => `${AD}/${x}_9x16.jpg`);

const DEMOS = {
  sites: () => demo("sites", { t: ARG.sites.claves.t, p: "Cinco puntos, sobre una página que hicimos para Neisstech.", pasos: ARG.sites.claves.items,
    escena: nav("neisstech.com", `${R}/linea/neisstech.webp`, "Página web de Neisstech", '<i class="sp"></i><i class="cg"></i>') }),
  content: () => demo("content", { t: ARG.content.flujo.t, p: "Ejemplo con un carrusel de Lumina, una marca del grupo.", pasos: ARG.content.flujo.pasos,
    escena: panel([
      `<div class="hj-c"><h4>Preguntas de clientes</h4><ul class="tmq"><li class="on">¿Alguien mira lo que graban mis cámaras?</li><li>¿Sirven las cámaras que ya tengo?</li><li>¿Me puede avisar al celular?</li></ul></div>`,
      hoja("Guion del carrusel", [["Lámina 1", "Tus cámaras lo graban todo. Pero nadie lo está mirando."], ["Lámina 4", "Inteligencia que observa, entiende y actúa."], ["Lámina 7", "Y activa tus sistemas."]]),
      `<div class="abn">${["c1-01", "c1-04", "c1-07"].map((x) => `<img ${fuente(`${LU}/${x}.jpg`, "340px")} alt="Lámina del carrusel de Lumina" loading="lazy">`).join("")}</div>`,
      `<div class="apr"><img ${fuente(`${LU}/c1-01.jpg`, "340px")} alt="Portada del carrusel" loading="lazy"><div class="hj-c"><h4>¿Publicamos esta pieza?</h4><p>La revisas antes de que salga.</p><span class="ok-b">${OK}Aprobada</span><span class="no-b">Pedir un cambio</span></div></div>`,
      `<div class="hj-c cal"><h4>Calendario de la semana</h4><div>${["Lun", "Mar", "Mié", "Jue", "Vie"].map((d, i) => `<span><b>${d}</b>${{ 0: `<img ${fuente(`${LU}/c2-02.jpg`, "340px")} alt="" loading="lazy">`, 2: `<img class="on" ${fuente(`${LU}/c1-01.jpg`, "340px")} alt="Carrusel programado" loading="lazy">`, 4: `<img ${fuente(`${LU}/c3-01.jpg`, "340px")} alt="" loading="lazy">` }[i] || "<i></i>"}</span>`).join("")}</div></div>`]) }),
  ads: () => demo("ads", { t: ARG.ads.flujo.t, p: ARG.ads.flujo.p, pasos: ARG.ads.flujo.pasos,
    escena: panel([
      hoja("Plan de campaña", [["Objetivo", "Conseguir contactos"], ["Público", "Empresas con bodega o planta"], ["Oferta", "Evaluación del equipo adecuado"], ["Presupuesto", "Lo apruebas tú"]], "<small>Ejemplo</small>"),
      `<div class="abn v">${ANU.map((x) => `<img ${fuente(x, "300px")} alt="Anuncio de Neisstech" loading="lazy">`).join("")}</div>`,
      nav("neisstech.com", `${R}/sites/neisstech-1600.webp`, "Página de destino de Neisstech"),
      hoja("Contacto nuevo", [["Anuncio", "Tu operador no es grúa"], ["Llegó por", "Formulario de la página"], ["Responsable", "Vendedor asignado"], ["Estado", '<span class="pl-e">Por contactar</span>']], "<small>Ejemplo</small>"),
      `<div class="abn v aj">${ANU.map((x, i) => `<div><img ${fuente(x, "300px")} alt="" loading="lazy"><b class="${["si", "", "no"][i]}">${["Más inversión", "Se mantiene", "Se pausa"][i]}</b></div>`).join("")}</div>`]) }),
  track: () => demo("track", { t: "De la primera pregunta a la reunión", p: DOC.track.dentroP, pasos: DOC.track.chatP,
    escena: `<div class="tkc"><div class="tkc-h"><img src="${R}/marcas/wa.svg" alt="">WhatsApp</div><div class="tkc-b">${DOC.track.chat.map(([q, t], i) => `<p class="${q}" data-d="${[0, 0, 1, 2, 3, 3][i]}">${t}</p>`).join("")}</div></div>
    <div class="hj-c fch"><h4>Ficha de la persona</h4><dl>${[["Interés", "Tripulante de cabina"], ["Ciudad", "Palmira"], ["Sede", "Palmira"], ["Entrevista", "Jueves, 11:00"], ["Responsable", '<span class="pl-e">Avisado</span>']].map(([a, b], i) => `<div data-d="${i}"><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div>` }),
  arm: () => demo("arm", { t: ARG.arm.flujo.t, p: "Pantallas reales, con datos de ejemplo.", pasos: ARG.arm.flujo.pasos,
    escena: `<div class="ipa"><div class="ipa-m">${panel(["06-contactos", "04-negocio", "05-cotizacion", "02-calendario", "03-pipeline"].map((x) => `<img ${fuente(`${R}/app/ipad-${x}.jpg`, "(max-width:900px) 94vw, 700px")} alt="Cóndor ARM en iPad" loading="lazy">`))}</div></div>` }),
  software: () => demo("software", { t: ARG.software.claves.t, p: "Marca lo que pasa en tu empresa y mira qué te recomendamos.", tipo: "suma", pasos: ARG.software.claves.items,
    escena: `<div class="sm"><div class="sm-n"><b>0</b><span>de 5</span></div><div class="sm-b"><i></i><i></i><i></i><i></i><i></i></div><div aria-live="polite"><h3 data-r="0">Marca las situaciones que reconoces</h3><h3 data-r="1" hidden>Por ahora, un programa del mercado puede bastar</h3><h3 data-r="2" hidden>Conviene revisarlo con más detalle</h3><h3 data-r="3" hidden>Conviene desarrollar un sistema propio</h3><p data-r="0">La recomendación cambia con cada respuesta.</p><p data-r="1" hidden>Si encuentras uno que resuelva el proceso, úsalo. Es más rápido de poner en marcha.</p><p data-r="2" hidden>Puede resolverse con una integración o con una herramienta pequeña. Lo vemos en una reunión.</p><p data-r="3" hidden>El proceso es importante y tiene reglas propias. Partiríamos por un prototipo que puedas probar.</p></div></div>` }),
  servers: () => demo("servers", { t: "Qué pasa si algo falla", p: "La regla 3, 2, 1: tres copias, en dos medios distintos y una fuera de la oficina.",
    pasos: [["Un día normal", "El equipo trabaja en el servidor. Las copias se hacen solas."], ["Se daña el servidor", "Los archivos se recuperan desde la copia de la oficina."], ["Secuestro de información", "Si bloquean la red completa, queda la copia externa."], ["Corte de luz", "La batería da tiempo para apagar los equipos sin daño."]],
    escena: `<div class="rs">${[["servers", "Servidor", ["Funcionando", "Dañado", "Bloqueado", "Apagado seguro"], ["ok", "no", "no", "md"]], ["nas", "Copia en la oficina", ["Al día", "Recupera los archivos", "Puede quedar bloqueada", "Apagado seguro"], ["ok", "ok", "no", "md"]], ["nube", "Copia externa", ["Al día", "Al día", "Recupera los archivos", "Al día"], ["ok", "ok", "ok", "ok"]]].map(([i, t, e, c]) => `<div class="rs-n"><img ${fuente(`${R}/linea/${i === "nube" ? "servers-tarjeta" : `eq-${i}`}.jpg`, "300px")} alt="" loading="lazy"><b>${t}</b>${e.map((x, j) => `<span class="${c[j]}" data-e="${j}">${x}</span>`).join("")}</div>`).join('<i class="rs-l"></i>')}</div>` }),
  computers: () => demo("computers", { t: "Qué necesita cada cargo", p: "Los programas de cada persona definen el equipo.", pasos: DOC.computers.elegir,
    escena: panel([["ventas", 2, 2, 1, 1, 3], ["diseno", 2, 3, 2, 3, 1], ["ingenieria", 3, 3, 3, 2, 1], ["video", 3, 3, 3, 2, 1], ["terreno", 2, 2, 1, 1, 3]].map(([i, ...n]) => `<div class="cg-e"><img ${fuente(`${R}/linea/cargo-${i}.jpg`, "(max-width:1000px) 94vw, 800px")} alt="" loading="lazy"><div class="hj-c"><h4>Qué priorizar</h4>${["Procesador", "Memoria", "Tarjeta gráfica", "Pantalla", "Movilidad"].map((x, j) => `<div class="nv" data-n="${n[j]}"><span>${x}</span><i></i><i></i><i></i><small>${["", "Básico", "Importante", "Clave"][n[j]]}</small></div>`).join("")}</div></div>`)) }),
  office: () => { const plano = (m) => `<svg class="pln" viewBox="0 0 600 400" role="img" aria-label="Plano de una oficina con la cobertura de WiFi"><g class="ond">${m.map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" style="--o:${o}"/>`).join("")}</g><g class="mur"><path d="M20 20h560v360H20zM220 20v140M20 160h140M200 160h60M400 20v120M400 180v200M400 260h180M20 270h110M170 270h50v110"/></g><g class="txt"><text x="40" y="50">Reuniones</text><text x="240" y="50">Ventas</text><text x="420" y="50">Gerencia</text><text x="40" y="300">Recepción</text><text x="240" y="370">Puestos de trabajo</text><text x="420" y="290">Bodega</text></g>${m[0][4] === "ap" ? '<path class="cbl" d="M110 340V215h380V90M110 215V90M310 215v75M490 215v115"/>' : ""}<g class="pts">${m.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join("")}</g></svg>`;
    return demo("office", { t: "Por qué el WiFi no llega", p: "Esquema de una oficina con tres soluciones distintas.", pasos: [["Un router en la entrada", "La señal pierde fuerza con la distancia y con cada muro."], ["Con repetidores", "Llega más lejos, pero cada repetidor reparte la misma señal. Sirve para una zona puntual."], ["Puntos de acceso con cable", "Cada zona tiene su punto, conectado por cable. Los puestos fijos también van por cable."]],
      escena: panel([plano([[110, 340, 175, .75]]), plano([[110, 340, 175, .7], [290, 235, 125, .42], [450, 130, 105, .26]]), plano([[110, 90, 130, .7, "ap"], [310, 290, 145, .7], [490, 90, 125, .7], [490, 330, 120, .7], [110, 340, 120, .7]])]) }); },
};
export const demostracion = (k) => DEMOS[k]();

/* ── 3. Cinco puntos en una franja ── */
export const tira = (k) => { const a = ARG[k], [t, l] = k === "sites" ? [a.flujo.t, a.flujo.pasos] : k === "software" ? [a.flujo.t, a.flujo.pasos] : a.claves ? [a.claves.t, a.claves.items] : ["Qué revisamos antes de cotizar", DOC[k].elegir]; return `<section class="sec pega p-${k}"><div class="env g12"><h2 class="ap">${t}</h2><ul class="filas">${l.map(([x, y]) => `<li class="ap"><h3>${x}</h3><p>${y}</p></li>`).join("")}</ul></div></section>`; };

/* ── 4. Qué recibes, con el brochure al lado ── */
export const recibes = (k) => { const d = DOC[k]; return `<section class="sec sec-gris p-${k}" id="incluye"><div class="env rc"><div class="rc-f"><h2 class="ap">Qué recibes</h2><a class="rc-b ap" href="/condor/pdf/brochure-condor-${k}.pdf" data-doc="Brochure Cóndor ${N(k)}"><img src="/condor/pdf/brochure-condor-${k}.jpg" alt="Portada del brochure de Cóndor ${N(k)}" width="794" height="1123" loading="lazy"><span><b>Brochure de Cóndor ${N(k)}</b>Todo el detalle, en PDF<em>${svg("descarga")}Descargar</em></span></a></div>
  <div><ul class="rc-l">${d.recibes.map(([a, b, c]) => `<li class="ap"><div><h3>${a}</h3><p>${b}</p></div><span${c === "Según propuesta" ? ' class="n"' : ""}>${c}</span></li>`).join("")}</ul>${FIS.includes(k) ? `<div class="rc-e">${EQUIPOS[k].map(([a, b]) => `<div class="ap"><b>${a}</b><p>${b}</p></div>`).join("")}</div>` : d.no ? `<p class="rc-n ap"><b>No incluye:</b> ${d.no.map((x) => x[0].toLowerCase() + x.slice(1)).join(", ")}. ${k === "one" ? "" : d.noP}</p>` : ""}</div></div></section>`; };

/* ── 5. Comparación honesta, con nuestra opinión ── */
export const comparar = (k) => { const c = ARG[k].comparar, nuestra = !FIS.includes(k); return `<section class="sec p-${k}" id="comparar"><div class="env"><div class="cab2"><h2 class="ap">${c.t}</h2></div>
  <div class="cp ap${nuestra ? " nu" : ""}" role="table" aria-label="${esc(c.t)}"><div class="cp-r cp-c" role="row"><span role="columnheader"></span>${c.cols.map((x) => `<b role="columnheader">${x}</b>`).join("")}</div>${c.filas.map(([a, ...v]) => `<div class="cp-r${a === "Conviene si" ? " cp-s" : ""}" role="row"><b role="rowheader">${a}</b>${v.map((x, i) => `<span role="cell" data-c="${esc(c.cols[i])}">${x}</span>`).join("")}</div>`).join("")}</div>
  <div class="op ap"><b>Nuestra opinión</b><p>${c.op}</p></div></div></section>`; };

/* ── 6. Cómo trabajamos: quién hace qué y cuándo ── */
export const trabajo = (k) => { const d = DOC[k]; return `<section class="sec pega p-${k}" id="proceso"><div class="env"><div class="cab2"><h2 class="ap">Cómo trabajamos</h2><p class="bajada ap">Qué hace Cóndor y qué necesitamos de tu empresa en cada etapa.</p></div>
  <div class="tb-g"><ol class="et">${d.etapas.map(([a, b, c, p]) => `<li class="ap"><div><h3>${a}</h3>${p ? `<span>${p}</span>` : ""}</div><p>${b}</p><p class="tu">${c ? `<b>Tu empresa:</b> ${c}` : ""}</p></li>`).join("")}</ol>
  <aside class="tj ap fd p-${k}" style="--fd:url(${R}/linea/${k}-fondo.webp)"><h3>Para la primera reunión</h3><p>Si tienes esto a mano, avanzamos más rápido.</p><ul>${d.traer.map((x) => `<li>${OK}${x}</li>`).join("")}</ul><a class="btn blanco" href="/agendar/">Agendar reunión</a></aside></div></div></section>`; };

/* ── 7. Cómo se mide ── */
export const medir = (k) => `<section class="sec pega p-${k}"><div class="env"><div class="cab2"><h2 class="ap">${FIS.includes(k) ? "Qué se revisa después" : "Cómo se mide"}</h2><p class="bajada ap">${FIS.includes(k) ? "Una revisión corta evita la mayoría de los problemas." : "Los números que revisamos contigo y qué hacemos con cada uno."}</p></div><div class="md">${ARG[k].medir.map(([a, b, c]) => `<div class="ap"><h3>${a}</h3><p>${b}.</p><span><b>${FIS.includes(k) ? "Cuándo" : "Si no mejora"}</b>${c}</span></div>`).join("")}</div></div></section>`;

export const preguntas = (k, extra = []) => [...DOC[k].faq, ...extra];
export { bajada };
