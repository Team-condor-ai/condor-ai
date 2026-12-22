/* Páginas de Soluciones (v3): cada línea tiene su color, tomado de su logo. */
import { SITIO } from "./datos.mjs";
import { esc } from "./plantilla.mjs";
import { svg, ic, SOLUCIONES, FISICAS, LINEAS, ruta, logoProd } from "./barra.mjs";
import { fuente, LINEAS_JS, waLista, waChat, doc, R, X, OK, WEBS, webImg, REELS, VERTICALES, CARRUSELES, telReels, telEscena, app, ipad, navegador, marco, cab, cinta } from "./one.mjs";
import { flecha, cab2, fin, bento, bentoF, equipos, crea, visual, editor } from "./inicio.mjs";
import { CASOS } from "./casos.mjs";
import { contexto, demostracion, tira, recibes, comparar, trabajo, medir, preguntas } from "./lineas.mjs";
import { ARTICULOS } from "./articulos.mjs";

const S = (k) => (k === "one" ? { clave: "one", nombre: "One" } : LINEAS.find((x) => x.clave === k));
/* Cada línea abre con una foto a todo el ancho. En las digitales, las pantallas muestran trabajo real. */
const ALT = { one: "Monitor, teléfono y tablet con la página web, el contenido y el ARM", sites: "Página web de Neisstech en un monitor", content: "Publicación de Lumina en un teléfono", ads: "Anuncios de Tecnobox y Neisstech en dos teléfonos", track: "Conversación atendida por WhatsApp en un teléfono", arm: "Cóndor ARM en una tablet", software: "Sistema interno frente a una bodega", servers: "Servidores instalados en un rack", computers: "Estación de trabajo en una oficina", office: "Sala de reuniones equipada" };
const hero = (k, { h1, bajada, cta2 }) => `<section class="ph ph-f p-${k}"><img class="ph-i" ${fuente(`${R}/linea/${k}-foto.jpg`)} alt="${ALT[k]}" fetchpriority="high"><div class="env">
  <div class="ph-t"><div class="migas"><a href="/">Inicio</a><span>/</span><a href="/soluciones/">Soluciones</a><span>/</span><span>${S(k).nombre}</span></div>
    <div class="ph-n"><img src="${logoProd(k)}" alt="" width="56" height="56">Cóndor ${S(k).nombre}</div>
    <h1>${h1}</h1><p class="bajada">${bajada}</p>
    <div class="acciones"><a class="btn blanco" href="/agendar/">Agendar una reunión ${flecha}</a><a class="btn vidrio" href="${cta2[0]}">${cta2[1]}</a></div></div>
  
</div></section>`;
const lista = (k, titulo, texto, items) => `<section class="sec p-${k}" id="incluye"><div class="env lista">
  <div class="lista-f"><h2 class="ap">${titulo}</h2><p class="bajada ap">${texto}</p><div class="acciones ap"><a class="btn suave" href="/condor/pdf/brochure-condor-${k}.pdf" data-doc="Brochure Cóndor ${S(k).nombre}">${svg("descarga")}Descargar brochure</a></div></div>
  <ul class="li">${items.map(([i, t, d]) => `<li class="ap"><span class="li-i">${svg(i)}</span><div><b>${t}</b><p>${d}</p></div></li>`).join("")}</ul>
</div></section>`;
export const casoAncho = (slug) => { const c = CASOS.find((x) => x.slug === slug); return `<section class="sec pega"><div class="env"><a class="cw ap" href="/recursos/casos/${c.slug}/"><img ${fuente(c.foto)} alt="" loading="lazy"><div class="cw-t"><span>Caso de éxito · ${esc(c.cliente)}</span><h2>${c.titulo}</h2><div class="cw-m">${c.metricas.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("")}</div><span class="btn blanco">Ver el caso ${flecha}</span></div></a></div></section>`; };
const otras = (k) => `<section class="sec pega"><div class="env"><div class="cab2"><h2 class="ap">${k === "one" ? "Los servicios de Cóndor One" : "Otras soluciones"}</h2></div>
  <div class="otras">${[...(k === "one" || FISICAS.some((f) => f.clave === k) ? [] : [{ clave: "one", nombre: "One", corto: "Página web, contenido, publicidad y CRM en un solo servicio." }]), ...(FISICAS.some((f) => f.clave === k) ? FISICAS : SOLUCIONES).filter((s) => s.clave !== k)].map((s) => `<a class="ot ap" href="${ruta(s.clave)}"><img src="${logoProd(s.clave)}" alt="" width="64" height="64"><b>Cóndor ${s.nombre}</b><p>${s.corto}</p>${flecha}</a>`).join("")}</div></div></section>`;
export const chat = (lineas, titulo = "Agente de IA") => `<div class="ch"><div class="ch-c"><img src="${R}/marcas/wa.svg" alt=""><b>${titulo}</b><small>en línea</small></div><div class="ch-b">${lineas.map(([q, t], i) => `<p class="${q}" style="--i:${i}">${t}</p>`).join("")}</div></div>`;
const pagina = (k, { titulo, desc, cuerpo, faq = [] }) => doc({ titulo, desc, ruta: ruta(k), cuerpo, clara: true, actual: "soluciones", clase: "linea", scripts: LINEAS_JS, jsonld: JSON.stringify([{ "@context": "https://schema.org", "@type": "Service", name: "Cóndor " + S(k).nombre, description: desc, url: SITIO + ruta(k), serviceType: S(k).corto || "Marketing y ventas", image: SITIO + logoProd(k), provider: { "@id": SITIO + "/#empresa" }, areaServed: ["CL", "PE", "CO", "MX", "AR", "US", "GB"] }, ...(faq.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }] : []), { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Inicio", "/"], ["Soluciones", "/soluciones/"], ["Cóndor " + S(k).nombre, ruta(k)]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITIO + u })) }]) });
/* Guías del blog que resuelven dudas de cada servicio: enlaces internos útiles para quien compra. */
const GUIAS = {
  one: ["como-elegir-un-crm", "cuanto-invertir-en-publicidad", "anuncios-en-meta-mensajes-o-ventas"],
  sites: ["cuanto-cuesta-una-pagina-web-en-chile", "que-preparar-antes-de-hacer-tu-web", "aparecer-en-chatgpt-y-google"],
  content: ["que-publicar-en-instagram-empresa"],
  ads: ["cuanto-invertir-en-publicidad", "google-ads-o-meta-ads", "anuncios-en-meta-mensajes-o-ventas"],
  track: ["agente-de-ia-para-whatsapp", "primer-mensaje-respuesta", "te-escribieron-anoche"],
  arm: ["como-elegir-un-crm", "planilla-de-clientes-se-queda-corta", "whatsapp-business-o-crm"],
  software: ["software-a-medida-o-programa-listo", "medula-el-cerebro-de-tu-empresa", "ley-21719-proteccion-de-datos"],
  servers: ["servidor-propio-o-nube", "respaldo-de-informacion-regla-3-2-1"],
  computers: ["computadores-para-empresas-como-elegir"],
  office: ["wifi-lento-en-la-oficina"],
};
const guias = (k) => { const l = (GUIAS[k] || []).map((s) => ARTICULOS.find((a) => a.slug === s)).filter(Boolean); return l.length ? `<div class="guias ap"><b>Guías relacionadas</b>${l.map((a) => `<a href="/blog/${a.slug}/">${esc(a.titulo)}</a>`).join("")}</div>` : ""; };
export const faqHtml = (faq, k) => `<section class="sec pega"><div class="env lista"><div class="lista-f"><h2 class="ap">Preguntas frecuentes</h2>${guias(k)}</div><div class="fq">${faq.map(([q, a]) => `<details><summary>${q}<i></i></summary><p>${a}</p></details>`).join("")}</div></div></section>`;

/* Qué incluye cada servicio (página y PDF) */
export const INCLUYE = {
  servers: [["documento", "Asesoría", "Definimos el equipo según el uso y la cantidad de usuarios."], ["servidor", "Armado", "Componentes, almacenamiento y respaldo de energía."], ["ajuste", "Configuración", "Sistema operativo, usuarios, permisos y respaldos."], ["cubo", "Instalación", "Montaje en rack y conexión a la red de tu empresa."], ["repetir", "Respaldos", "Copias automáticas de la información."], ["chat", "Soporte", "Revisión, mantención y resolución de problemas."]],
  computers: [["documento", "Asesoría", "Elegimos el equipo adecuado para cada cargo."], ["pantalla", "Armado", "Equipos de oficina, diseño, ingeniería y video."], ["ajuste", "Configuración", "Sistema, programas, correo y accesos."], ["cubo", "Entrega", "Instalación en cada puesto de trabajo."], ["repetir", "Migración", "Traspaso de archivos desde los equipos anteriores."], ["chat", "Soporte", "Mantención, reparaciones y actualizaciones."]],
  office: [["mundo", "Redes y WiFi", "Cableado, equipos de red y cobertura en toda la oficina."], ["pantalla", "Salas de reuniones", "Pantallas, cámaras y audio para videollamadas."], ["usuarios", "Puestos de trabajo", "Monitores, accesorios y conexiones."], ["ajuste", "Configuración", "Todo instalado, probado y funcionando."], ["repetir", "Integración", "Conectado a los sistemas que ya usas."], ["chat", "Soporte", "Mantención y asistencia a tu equipo."]],
  one: [["pantalla", "Página web", "Diseño, desarrollo, hosting y soporte."], ["video", "Contenido", "Reels, carruseles, posts e historias."], ["ads", "Publicidad", "Campañas en Instagram, Facebook y Google."], ["chat", "CRM", "Mensajes, agenda y seguimiento de clientes."], ["bot", "Agente de IA", "Responde consultas a cualquier hora."], ["grafico", "Informe mensual", "Inversión, consultas y ventas."]],
  sites: [["pantalla", "Diseño propio", "Pensada para tu empresa, y se ve bien en celular y en computador."], ["servidor", "Hosting y soporte", "La publicamos y la mantenemos en línea. Si algo falla, nos escribes."], ["ajuste", "Hasta 4 ajustes por semana", "Textos, fotos, horarios y datos de contacto. Los pides y se hacen."], ["chat", "Contacto en un clic", "WhatsApp y formulario a mano en todas las páginas."], ["mundo", "Dominio a tu nombre", "El que ya tienes o uno nuevo. Siempre es de tu empresa."], ["grafico", "Lista para Google", "Rápida, ordenada y escrita con las palabras que busca tu cliente."]],
  content: [["video", "Reels", "Con guion, edición, subtítulos y gráficos."], ["capas", "Carruseles", "Explican tu producto y la gente los guarda."], ["imagen", "Posts", "Con el diseño de tu marca, en el formato de cada red."], ["circulo", "Historias", "Para mantener la cuenta activa todos los días."], ["calendario", "Parrilla del mes", "Qué sale, cuándo y dónde. La apruebas completa antes de partir."], ["voz", "Textos", "Escritos según la forma de comunicar de tu empresa."]],
  ads: [["diana", "Estrategia", "Definimos el público, la oferta y el presupuesto de cada campaña."], ["lapiz", "Creativos", "Imágenes y videos para historias, reels y feed."], ["ads", "Campañas en Meta y Google", "Configuración, publicación y administración."], ["pantalla", "Páginas de destino", "Diseñadas para recibir a quienes hacen clic en tus anuncios."], ["repetir", "Optimización semanal", "Ajustamos anuncios, públicos y presupuesto según los resultados."], ["grafico", "Informe mensual", "Inversión, interesados y costo por interesado, en simple."]],
  track: [["chat", "Mensajes en un solo lugar", "WhatsApp, Instagram, Facebook y formularios."], ["bot", "Respuestas automáticas", "Un agente de IA atiende a cualquier hora."], ["calendario", "Agenda", "El cliente elige la hora y recibe un recordatorio."], ["usuarios", "Asignación", "Cada cliente queda a cargo de un vendedor o sucursal."], ["repetir", "Seguimiento", "Mensajes programados a quienes no respondieron."], ["grafico", "Informes", "Consultas recibidas, atendidas y agendadas."]],
  arm: [["chat", "Mensajes en un solo lugar", "WhatsApp, Instagram, Facebook, correo y formularios."], ["reloj", "Respuesta al instante", "También de noche, el fin de semana y en feriado."], ["calendario", "Agenda con recordatorios", "El cliente elige la hora y le llega el aviso."], ["embudo", "Etapas de venta", "Consulta, reunión, propuesta y cierre."], ["documento", "Cotizaciones desde la app", "Creación y envío desde el celular."], ["grafico", "Origen de cada venta", "Qué anuncio, qué publicación y qué canal."]],
  software: [["documento", "Cotizadores", "Generan propuestas con los precios y las reglas de tu empresa."], ["movil", "Apps para tu equipo", "En iPhone, iPad y web, para oficina y terreno."], ["grafico", "Tableros", "Los indicadores de tu empresa en una sola pantalla."], ["repetir", "Integraciones", "Conectamos tu CRM, tu facturación y tu tienda."], ["bot", "Agentes de IA", "Atienden consultas y automatizan tareas repetitivas."], ["cubo", "Configuradores 3D", "Permiten ver un producto o espacio antes de comprarlo."]],
};
/* Explicación de cada servicio: en qué consiste, para quién es y cómo se trabaja. */
export const EXPLICA = {
  servers: { que: ["Armamos e instalamos servidores para empresas. Definimos el equipo según lo que necesitas, lo configuramos, lo conectamos a tu red y lo dejamos funcionando.", "Un servidor permite guardar y compartir archivos, hacer respaldos y usar los sistemas de tu empresa desde un lugar seguro. Nos encargamos de la instalación, los usuarios, los permisos y la mantención."],
    para: ["Empresas que guardan información en varios computadores", "Empresas que necesitan respaldos automáticos", "Empresas con sistemas propios o muchos usuarios"],
    pasos: [["Evaluación", "Revisamos el uso, los usuarios y la información de tu empresa."], ["Propuesta", "Te recomendamos el equipo y la configuración."], ["Armado e instalación", "Preparamos el servidor y lo instalamos en tu empresa."], ["Soporte", "Lo mantenemos actualizado y funcionando."]] },
  computers: { que: ["Armamos y entregamos computadores para empresas, configurados según el trabajo de cada persona: administración, ventas, diseño, ingeniería o edición de video.", "Cada equipo llega con el sistema, los programas, el correo y los accesos listos. También traspasamos la información de los equipos anteriores y damos soporte después de la entrega."],
    para: ["Empresas que incorporan personas", "Empresas que renuevan sus equipos", "Áreas que necesitan computadores de alto rendimiento"],
    pasos: [["Evaluación", "Revisamos cuántos equipos necesitas y para qué se usarán."], ["Propuesta", "Definimos los componentes y los programas."], ["Armado y configuración", "Preparamos y probamos cada computador."], ["Entrega y soporte", "Los instalamos y quedamos a cargo de la mantención."]] },
  office: { que: ["Equipamos oficinas con la tecnología que necesitan para trabajar: internet y WiFi, redes, pantallas, salas de reuniones, videollamadas y puestos de trabajo.", "Nos encargamos del proyecto completo: revisamos el espacio, proponemos los equipos, los instalamos y dejamos todo funcionando."],
    para: ["Empresas que se cambian de oficina", "Oficinas con problemas de internet o WiFi", "Empresas que necesitan salas para videollamadas"],
    pasos: [["Visita", "Revisamos el espacio, la red y las necesidades de tu equipo."], ["Propuesta", "Definimos los equipos y la distribución."], ["Instalación", "Montamos, conectamos y probamos todo."], ["Soporte", "Damos asistencia y mantención."]] },
  one: { que: ["Cóndor One reúne los cuatro servicios que una empresa necesita para conseguir y atender clientes: página web, contenido para redes sociales, publicidad en Meta y Google, y un CRM con inteligencia artificial.", "Contratarlos juntos cuesta menos que contratarlos por separado y es más fácil de coordinar: una propuesta, un calendario y un solo equipo. Los cuatro servicios comparten la misma información: cada persona que llega desde tus redes, tus anuncios o tu página queda registrada en el CRM, y se sabe de dónde vino y en qué terminó."],
    para: ["Empresas que hoy trabajan con varios proveedores", "Equipos comerciales que reciben consultas por muchos canales", "Empresas que quieren medir el resultado de su publicidad"],
    pasos: [["Diagnóstico", "Revisamos tu página, tus redes, tus campañas y tu proceso de ventas."], ["Implementación", "Preparamos la página web y configuramos el CRM."], ["Lanzamiento", "Publicamos el contenido y activamos las campañas."], ["Gestión mensual", "Administramos todo y revisamos los resultados contigo."]] },
  sites: { que: ["Diseñamos y desarrollamos la página web de tu empresa: definimos la estructura, redactamos los textos, preparamos las imágenes y la publicamos en internet.", "Después la mantenemos funcionando. El hosting, el soporte y los cambios habituales son parte del servicio, así que no necesitas contratar a un informático ni aprender a usar una plataforma."],
    para: ["Empresas que todavía no tienen página web", "Empresas con una página antigua o que no se ve bien en celulares", "Tiendas que quieren vender en línea"],
    pasos: [["Reunión inicial", "Conversamos sobre tu empresa, tus servicios y lo que buscas con la página."], ["Diseño", "Te mostramos una propuesta de diseño y la ajustamos contigo."], ["Desarrollo", "Construimos la página y la probamos en computador y celular."], ["Publicación y soporte", "La publicamos en tu dominio y seguimos a cargo de los cambios."]] },
  content: { que: ["Creamos el contenido de las redes sociales de tu empresa: ideas, guiones, diseño, grabación, edición y publicación.", "Cada mes recibes un calendario con todas las publicaciones. Lo revisas, pides cambios si hace falta y, cuando lo apruebas, nosotros publicamos en las fechas acordadas."],
    para: ["Empresas sin tiempo para mantener sus redes", "Marcas que publican, pero sin un plan", "Equipos que necesitan videos y diseño de forma constante"],
    pasos: [["Conocemos tu marca", "Revisamos tu negocio, tus clientes, tus redes y tu competencia."], ["Calendario mensual", "Definimos temas, formatos y fechas de cada publicación."], ["Producción", "Grabamos, diseñamos, editamos y escribimos los textos."], ["Aprobación y publicación", "Apruebas el contenido y lo publicamos."]] },
  ads: { que: ["Creamos y administramos la publicidad de tu empresa en Instagram, Facebook y Google. Nos encargamos de la estrategia, los anuncios, la configuración de las campañas y su seguimiento.", "Medimos cuántas personas contactan a tu empresa y cuánto cuesta cada contacto. Con esos datos ajustamos las campañas todas las semanas y cada mes te entregamos un informe."],
    para: ["Empresas que quieren recibir más consultas", "Tiendas que quieren aumentar sus ventas en línea", "Empresas que ya invierten en publicidad y no conocen el resultado"],
    pasos: [["Estrategia", "Definimos objetivo, público, oferta y presupuesto."], ["Creación de anuncios", "Diseñamos las imágenes, los videos y los textos."], ["Publicación", "Configuramos la medición y activamos las campañas."], ["Optimización e informe", "Ajustamos cada semana e informamos los resultados cada mes."]] },
  track: { que: ["Cóndor Track es un servicio para atender y dar seguimiento a las personas que escriben a tu empresa. Reunimos los mensajes de WhatsApp, Instagram, Facebook y tu página web en un solo lugar, y un agente de inteligencia artificial responde a cualquier hora.", "El agente contesta las preguntas frecuentes, pide los datos necesarios, agenda la reunión y asigna el cliente a un vendedor. Nosotros configuramos el sistema, capacitamos a tu equipo y lo mejoramos todos los meses."],
    para: ["Empresas que reciben muchas consultas por WhatsApp", "Empresas con varias sucursales", "Equipos que demoran en responder o pierden mensajes"],
    pasos: [["Levantamiento", "Revisamos cómo llegan y cómo se atienden hoy tus clientes."], ["Configuración", "Conectamos los canales y escribimos las respuestas del agente."], ["Pruebas y capacitación", "Probamos las conversaciones y enseñamos a tu equipo."], ["Puesta en marcha", "Lo activamos y lo ajustamos con las conversaciones reales."]] },
  arm: { que: ["Cóndor ARM es nuestro CRM propio: un sistema donde queda registrado cada cliente, cada conversación y cada venta de tu empresa. Tu equipo administra negocios, agenda, contactos y cotizaciones desde el computador, el iPad o el iPhone.", "Incluye un agente de inteligencia artificial que responde las consultas a cualquier hora, hace las primeras preguntas, agenda reuniones y avisa al vendedor. Tu equipo continúa la conversación con toda la información a la vista."],
    para: ["Equipos de ventas con varios vendedores", "Empresas que cotizan y hoy trabajan con planillas", "Vendedores que trabajan en terreno"],
    pasos: [["Levantamiento", "Revisamos cómo llegan y cómo se atienden hoy tus clientes."], ["Configuración", "Conectamos los canales y definimos etapas, respuestas y responsables."], ["Pruebas y capacitación", "Probamos el sistema y enseñamos a tu equipo a usarlo."], ["Puesta en marcha", "Lo activamos y seguimos con soporte y mejoras."]] },
  software: { que: ["Desarrollamos programas y aplicaciones hechos específicamente para tu empresa, cuando las herramientas disponibles no resuelven lo que necesitas.", "Puede ser un cotizador, una aplicación para tu equipo, un panel con indicadores o la conexión entre dos sistemas que hoy no comparten información. Nos encargamos del diseño, el desarrollo, la publicación y el soporte."],
    para: ["Empresas con procesos que hoy dependen de planillas", "Equipos que repiten la misma información en varios sistemas", "Empresas que necesitan una herramienta que no existe en el mercado"],
    pasos: [["Levantamiento", "Estudiamos el proceso y definimos qué debe hacer el software."], ["Diseño", "Preparamos un prototipo para que lo pruebes y lo corrijas."], ["Desarrollo", "Construimos por etapas, con avances que puedes revisar."], ["Entrega y soporte", "Lo publicamos, capacitamos a tu equipo y damos soporte."]] },
};
/* Entrada editorial: la primera idea en grande, el detalle y para quién es debajo, en la misma columna. */
const consiste = (k) => { const e = EXPLICA[k], [lead, ...resto] = e.que; return `<section class="sec lee p-${k}" id="que-es"><div class="env g12"><h2 class="ap">¿En qué consiste?</h2><div class="lee-c"><p class="lee-g ap">${lead}</p><div class="lee-d">${resto.map((t) => `<p class="ap">${t}</p>`).join("")}<div class="ap"><h3>Para quién es</h3><ul>${e.para.map((x) => `<li>${x}</li>`).join("")}</ul></div></div></div></div></section>`; };
const pasosDe = (k) => `<section class="sec"><div class="env p-${k}"><div class="cab2"><h2 class="ap">Cómo trabajamos</h2></div><ol class="ps">${EXPLICA[k].pasos.map(([t, d]) => `<li class="ap"><h3>${t}</h3><p>${d}</p></li>`).join("")}</ol></div></section>`;

/* ══ Cóndor One ══ */
/* Un cliente, de principio a fin. Cada etapa: qué hace la persona, qué hacemos nosotros y qué queda anotado. */
const CAMINO = [
  ["content", "Ve una publicación", "Conoce a tu empresa por un reel, un carrusel o una historia.", "Creamos el contenido y lo publicamos según un calendario que apruebas cada mes.", "La red social y la publicación que lo trajo."],
  ["ads", "Ve un anuncio", "Días después le aparece una oferta concreta en Instagram, Facebook o Google.", "Definimos el público, diseñamos los anuncios y ajustamos la inversión cada semana.", "La campaña, el anuncio y el costo del contacto."],
  ["sites", "Entra a tu página", "Revisa qué haces, mira tus trabajos y encuentra cómo contactarte.", "Diseñamos la página, la mantenemos en línea y hacemos los cambios que pides.", "El servicio que consultó y el formulario que completó."],
  ["track", "Escribe por WhatsApp", "Pregunta un domingo en la noche y recibe respuesta en el momento.", "Un agente de inteligencia artificial responde, pide los datos necesarios y agenda la reunión.", "La conversación completa, sus datos y la hora de la reunión."],
  ["arm", "Compra", "Tu vendedor llega a la reunión sabiendo qué necesita esa persona.", "Dejamos el sistema configurado y capacitamos a tu equipo para usarlo.", "La cotización, el resultado y de dónde vino la venta."],
];
const camino = () => `<section class="reco" id="recorrido"><div class="env">
  <div class="g12 cam-h"><h2 class="ap">El recorrido de un cliente</h2><p class="lee-g ap">Una persona rara vez compra la primera vez que te ve. Cóndor One la acompaña en cada etapa.</p></div>
  <div class="reco-g"><div class="reco-v" aria-hidden="true"><div>${CAMINO.map(([k], i) => `<img class="p-${k}${i ? "" : " on"}" ${fuente(`${R}/linea/${k}-tarjeta.jpg`, "(max-width:1000px) 1px, 700px")} alt="" loading="lazy">`).join("")}</div></div>
  <ol class="reco-l">${CAMINO.map(([k, t, d, h, r], i) => `<li class="p-${k}${i ? "" : " on"}"><img class="p-${k}" ${fuente(`${R}/linea/${k}-tarjeta.jpg`, "(max-width:1000px) 92vw, 1px")} alt="" loading="lazy"><h3>${t}</h3><p class="reco-d">${d}</p><dl><div><dt>Qué hacemos</dt><dd>${h}</dd></div><div><dt>Qué queda registrado</dt><dd>${r}</dd></div></dl>${k === "arm" ? "" : `<a class="reco-a" href="${ruta(k)}"><img src="${logoProd(k)}" alt="" width="34" height="34">Cóndor ${S(k).nombre} ${flecha}</a>`}</li>`).join("")}</ol></div>
  <div class="reco-f ap"><p>Con ese resultado decidimos el contenido, los anuncios y los cambios de la página del mes siguiente.</p></div>
</div></section>`;
export function one() {
  const cuerpo = `
${hero("one", { h1: "Un sistema, todas tus áreas.", bajada: "Página web, contenido, publicidad y CRM en un solo servicio.", cta2: ["#recorrido", "Ver cómo funciona"] })}
${consiste("one")}
${contexto("one")}
${camino()}
${tira("one")}
${recibes("one")}
${comparar("one")}
${trabajo("one")}
${medir("one")}
${casoAncho("neisstech")}
<section class="sec pega"><div class="env g12"><h2 class="ap">Cómo se cotiza</h2><ul class="filas">${[["Qué necesitas", "Sites, Content, Ads y Track, o las piezas que te falten."], ["Cuánto necesitas", "Canales, volumen de contenido y número de campañas."], ["Cómo vendes hoy", "El tamaño de tu equipo comercial y tu proceso actual."]].map(([t, d]) => `<li class="ap"><h3>${t}</h3><p>${d}</p></li>`).join("")}</ul></div></section>
${faqHtml(preguntas("one"), "one")}
${fin({ titulo: "Cotiza Cóndor One", msg: "Hola, quiero conversar sobre Cóndor One." })}`;
  return pagina("one", { titulo: "Cóndor One: página web, contenido, anuncios y CRM en un servicio", desc: "Cóndor One une tu sitio web, contenido, anuncios y seguimiento comercial con un mismo equipo. Una propuesta y un solo equipo a cargo.", cuerpo, faq: preguntas("one") });
}

/* ══ Índice ══ */
export function indice() {
  const cuerpo = `<section class="ix"><div class="env"><h1>Soluciones</h1><p class="bajada">Tecnología digital y física para empresas.</p></div></section>
<section class="sec pega" style="padding-top:0"><div class="env">${cab2("Soluciones digitales")}${bento()}</div></section>
<section class="sec pega"><div class="env">${cab2("Soluciones físicas")}${bentoF()}${equipos()}</div></section>
${crea()}
${fin({ titulo: "Agenda una reunión", texto: "Revisamos lo que necesita tu empresa y te enviamos una propuesta.", msg: "Hola, quiero conversar sobre las soluciones de Cóndor." })}`;
  return doc({ titulo: "Soluciones tecnológicas para empresas en Chile | Cóndor", desc: "Páginas web, contenido, publicidad, atención por WhatsApp, CRM y software a medida. También servidores, computadores y tecnología para oficinas, con instalación y soporte.", ruta: "/soluciones/", cuerpo, actual: "soluciones" });
}

const FAQS = {
  servers: [["¿Necesito un servidor o me sirve la nube?", "Depende del uso, la información y la conexión de tu empresa. En la evaluación comparamos ambas opciones y también es posible combinarlas."], ["¿Se instala en mi empresa?", "Sí. Lo dejamos instalado, conectado a tu red y con los usuarios creados."], ["¿Qué pasa si falla?", "Damos soporte y configuramos respaldos para recuperar la información."]],
  computers: [["¿Puedo pedir un solo equipo?", "Sí. Armamos desde un computador hasta la renovación completa de una oficina."], ["¿Vienen con los programas instalados?", "Sí. Los entregamos configurados con los programas que utiliza cada persona. Las licencias se definen en la propuesta."], ["¿Traspasan la información de mi equipo actual?", "Sí. Copiamos los archivos y configuramos el correo antes de la entrega."]],
  office: [["¿Trabajan con oficinas ya instaladas?", "Sí. Podemos mejorar una red existente o equipar solo una sala."], ["¿Incluye la instalación?", "Sí. Entregamos todo montado, conectado y probado."], ["¿Atienden fuera de Santiago?", "Consúltanos por tu ciudad y lo evaluamos en la propuesta."]],
  sites: [["¿Cuánto demora tener mi web?", "Depende del contenido y del alcance. El plazo queda por escrito en la propuesta, antes de empezar."], ["¿El dominio es mío?", "Sí. Si ya tienes uno, lo conectamos. Si no, te ayudamos a elegirlo y queda a nombre de tu empresa."], ["¿Qué incluye el soporte?", "Hasta 4 ajustes menores por semana sobre lo ya publicado: textos, imágenes, horarios y datos de contacto. Las funciones nuevas se cotizan aparte, siempre antes de trabajar."], ["¿Qué pasa si dejo de pagar?", "El sitio se da de baja porque el hosting es nuestro, pero te entregamos la carpeta completa del proyecto y sus credenciales para que lo publiques con quien quieras."]],
  content: [["¿Tengo que aparecer en cámara?", "No es obligación. Funciona muy bien cuando aparece alguien de tu equipo, y te guiamos con el guion y la grabación. También hacemos piezas sin nadie en cámara."], ["¿Quién aprueba lo que se publica?", "Tú. Ves la parrilla del mes completa antes de que salga la primera pieza."], ["¿En qué redes publican?", "En las que use tu cliente. Lo habitual es partir por Instagram, Facebook, TikTok o LinkedIn."]],
  ads: [["¿Quién paga la inversión publicitaria?", "Tu empresa, directamente a Meta o Google. El presupuesto se acuerda contigo antes de activar cualquier campaña."], ["¿En cuánto tiempo se ven resultados?", "Las primeras semanas sirven para probar mensajes y públicos. Cada semana revisamos qué funciona y cada mes ves cuánto costó cada interesado."], ["¿Los creativos los hacen ustedes?", "Sí. Imágenes y videos hechos para cada ubicación: historias, reels y feed."]],
  arm: [["¿Qué diferencia hay entre Track y ARM?", "Track es el servicio de atención y seguimiento por WhatsApp. ARM es el CRM completo: negocios, cotizaciones, contactos y agenda, con aplicaciones para iPhone y iPad. Se pueden usar por separado o juntos."], ["¿Puedo traer mis datos actuales?", "Sí. Importamos tus clientes y negocios desde planillas u otros sistemas."], ["¿Se adapta a mi proceso de ventas?", "Sí. Configuramos etapas, líneas de venta, usuarios y permisos."]],
  track: [["¿Sirve si ya tengo un CRM?", "Sí. Revisamos lo que usas y decidimos contigo si conviene conectarlo o reemplazarlo."], ["¿El agente de IA reemplaza a mis vendedores?", "No. Contesta al instante, hace las preguntas de siempre y agenda. La venta la cierra tu equipo, que recibe al cliente ya informado."], ["¿Funciona con mi número de WhatsApp?", "En la mayoría de los casos sí. Lo confirmamos en la primera reunión, según cómo lo usas hoy."]],
  software: [["¿Cuánto demora un desarrollo?", "Depende del alcance. Primero levantamos el proceso y después recibes una propuesta por escrito, con etapas y plazos."], ["¿Se conecta con lo que ya uso?", "Es lo habitual: tu CRM, tu facturación, tus planillas o tu tienda. Lo revisamos antes de proponer."], ["¿Qué pasa después de la entrega?", "Seguimos con soporte y mejoras mientras tu equipo lo usa."]],
};

const PAG = {
  ...Object.fromEntries([
    ["servers", "Servidores para empresas", "Armado, configuración, instalación y soporte de servidores.", "Servidores para empresas en Chile: armado e instalación | Cóndor", "Armamos, configuramos e instalamos servidores para empresas en Chile. Respaldos, usuarios, permisos, red y soporte, según lo que necesita tu empresa."],
    ["computers", "Computadores para empresas", "Equipos armados y configurados según el trabajo de cada persona.", "Computadores para empresas: armado y configuración | Cóndor", "Computadores armados y configurados para empresas en Chile: oficina, diseño, ingeniería y video. Instalación, traspaso de información y soporte."],
    ["office", "Tecnología para oficinas", "Redes, WiFi, salas de reuniones y equipamiento, con instalación incluida.", "Redes, WiFi y salas de reuniones para oficinas | Cóndor Office", "Equipamos oficinas en Chile con redes, WiFi, pantallas, salas de reuniones y puestos de trabajo. Evaluación, instalación y soporte en un solo servicio."],
  ].map(([k, h1, bajada, titulo, desc]) => [k, () => ({ titulo, desc, cuerpo: `${hero(k, { h1, bajada, cta2: ["#que-es", "Conocer el servicio"] })}
${consiste(k)}
${contexto(k)}
${demostracion(k)}
<section class="sec pega"><div class="env">${cab2("Equipos")}${equipos({ servers: ["rack1u", "servers", "nas", "switch"], computers: ["computers", "laptop", "keyboard", "mouse", "headset", "webcam", "dock", "nas"], office: ["office", "switch", "webcam", "headset"] }[k])}</div></section>
${recibes(k)}
${comparar(k)}
${trabajo(k)}
${medir(k)}` })])),
  sites: () => ({
    titulo: "Diseño de páginas web para empresas en Chile | Cóndor Sites", desc: "Diseñamos, publicamos y mantenemos la web de tu empresa. Con hosting, soporte y hasta 4 ajustes por semana. Mira sitios reales en línea.",
    cuerpo: `${hero("sites", { h1: "Páginas web para empresas", bajada: "Diseño, desarrollo, hosting y soporte en un solo servicio.", cta2: ["#que-es", "Conocer el servicio"] })}
${consiste("sites")}
${contexto("sites")}
${demostracion("sites")}
<section class="sec" id="sitios"><div class="env">
  <div class="cab2"><h2 class="ap">Sitios en línea</h2><p class="bajada ap">Pasa el mouse para recorrerlos o haz clic para visitarlos.</p></div>
  <div class="casos-web">${WEBS.slice(0, 7).map((w, i) => `<a class="caso-web ap${i === 0 ? " grande" : ""}" href="${w.url}" target="_blank" rel="noopener"><div class="web"><div class="cromo"><i></i><i></i><i></i><span>${w.dom}</span></div><div class="vista"><img class="on${w.largo ? " largo" : ""}" src="${webImg(w)}" alt="Sitio web de ${esc(w.n)}" loading="lazy"></div></div><div class="txt"><div><b>${esc(w.n)}</b><small>${esc(w.tipo)}</small></div><span class="ir">Visitar</span></div></a>`).join("")}</div>
</div></section>
${recibes("sites")}
${comparar("sites")}
${tira("sites")}
${trabajo("sites")}
${medir("sites")}
${casoAncho("neisstech")}` }),

  content: () => ({
    titulo: "Contenido para redes sociales: reels, carruseles y posts | Cóndor", desc: "Producimos la parrilla completa del mes con la voz de tu marca: reels editados, carruseles, posts e historias. La apruebas antes de que salga. Mira piezas reales.",
    cuerpo: `${hero("content", { h1: "Contenido para redes sociales", bajada: "Reels, carruseles, posts e historias. Creamos y publicamos el contenido de tu empresa todos los meses.", cta2: ["#que-es", "Conocer el servicio"] })}
${consiste("content")}
${contexto("content")}
${demostracion("content")}
${tira("content")}
<section class="sec cintas" id="piezas"><div class="env"><div class="cab2"><h2 class="ap">Trabajos recientes</h2><p class="bajada ap">Neisstech, Tecnobox, Howden y Lumina.</p></div></div>
  ${cinta("a", VERTICALES, "p9")}${cinta("b", CARRUSELES, "p45")}</section>
<section class="sec pega p-content"><div class="env duo"><div class="duo-v lam p-content">${telReels("", [REELS[1]])}</div><div><h2 class="ap">Videos para Instagram y TikTok</h2><p class="bajada ap">Escribimos el guion, dirigimos la grabación y editamos el video. Este es uno que hicimos para Howden.</p>
  <ul class="ok ap"><li>Guion y dirección</li><li>Edición con subtítulos y gráficos</li><li>Portada y formato para cada red</li></ul></div></div></section>
${recibes("content")}
${comparar("content")}
${trabajo("content")}
${medir("content")}` }),

  ads: () => ({
    titulo: "Agencia de Meta Ads y Google Ads que mide ventas | Cóndor Ads", desc: "Estrategia, creativos y campañas en Meta y Google optimizadas cada semana. Cada mes sabes cuánto invertiste, cuántos interesados llegaron y cuánto costó cada uno.",
    cuerpo: `${hero("ads", { h1: "Publicidad en Meta y Google", bajada: "Creamos y administramos tus campañas en Instagram, Facebook y Google. Cada mes recibes un informe con la inversión y los resultados.", cta2: ["#que-es", "Conocer el servicio"] })}
${consiste("ads")}
${contexto("ads")}
${demostracion("ads")}
${tira("ads")}
<section class="sec cintas"><div class="env"><div class="cab2"><h2 class="ap">Creativos recientes</h2><p class="bajada ap">Cada pieza se diseña para su ubicación: historias, reels y feed.</p></div></div>${cinta("a", VERTICALES.slice(0, 6), "p9")}</section>
${casoAncho("neisstech")}
${recibes("ads")}
${comparar("ads")}
${trabajo("ads")}
${medir("ads")}` }),

  track: () => ({
    titulo: "Atención por WhatsApp con inteligencia artificial | Cóndor Track", desc: "Un agente de inteligencia artificial responde los mensajes de WhatsApp, Instagram y Facebook de tu empresa, agenda reuniones y hace seguimiento a cada cliente.",
    cuerpo: `${hero("track", { h1: "Atención y seguimiento por WhatsApp", bajada: "Un agente de inteligencia artificial responde a tus clientes, agenda reuniones y hace seguimiento, a cualquier hora.", cta2: ["#que-es", "Conocer el servicio"] })}
${consiste("track")}
${contexto("track")}
${demostracion("track")}
${tira("track")}
${recibes("track")}
${comparar("track")}
${trabajo("track")}
${medir("track")}
${casoAncho("delta-force")}` }),

  arm: () => ({
    titulo: "CRM con inteligencia artificial para ventas en Chile | Cóndor ARM", desc: "Un CRM con un agente de IA que responde al instante, agenda y sigue a cada interesado hasta la venta. En la web, iPhone y iPad. Conoce Cóndor ARM.",
    cuerpo: `${hero("arm", { h1: "CRM con inteligencia artificial", bajada: "Clientes, negocios, agenda y cotizaciones en una sola aplicación, para web, iPhone y iPad.", cta2: ["#que-es", "Conocer el servicio"] })}
${consiste("arm")}
${contexto("arm")}
${demostracion("arm")}
${tira("arm")}
<section class="sec pega p-arm"><div class="env duo inv"><div><h2 class="ap">Disponible en iPhone, iPad y web</h2><p class="bajada ap">La misma información en todos los dispositivos, para actualizar un negocio o enviar una cotización desde cualquier lugar.</p></div><div class="duo-v lam p-arm dos">${app("03-pipeline", "Pipeline en iPhone")}${app("05-cotizacion", "Cotización en iPhone")}</div></div></section>
${recibes("arm")}
${comparar("arm")}
${trabajo("arm")}
${medir("arm")}
${casoAncho("neisstech")}` }),

  software: () => ({
    titulo: "Desarrollo de software a medida en Chile: apps y cotizadores | Cóndor", desc: "Apps, cotizadores y plataformas a la medida de tu operación, conectadas a lo que ya usas. Conoce el ARM, los cotizadores en 3D de Neisstech y otros proyectos reales.",
    cuerpo: `${hero("software", { h1: "Desarrollo de software a medida", bajada: "Aplicaciones, cotizadores y plataformas para tu empresa, conectados a los sistemas que ya usas.", cta2: ["#que-es", "Conocer el servicio"] })}
${consiste("software")}
${contexto("software")}
${demostracion("software")}
<section class="sec" id="proyectos"><div class="env">
  <div class="cab2"><h2 class="ap">Proyectos</h2></div>
  <div class="pys">
    <article class="py lam p-track ap"><div class="py-t"><span>Optimizo, en uso en Neisstech</span><h3>ARM</h3><p>CRM con agente de IA para gestionar interesados, agenda, negocios y cotizaciones, en la web y en iPhone y iPad.</p></div><div class="py-v">${ipad("01-inicio", "Inicio del ARM")}${app("04-negocio", "Negocio en iPhone")}</div></article>
    <article class="py lam p-sites ap"><div class="py-t"><span>Neisstech</span><h3>Cotizadores Neisstech</h3><p>Gestión de tráfico, pintura, gráficas y gestión visual. Generan la propuesta con los precios y las reglas de la empresa, para vendedores y clientes.</p></div><div class="py-v"><div class="web cot"><div class="cromo"><i></i><i></i><i></i><span>neisstech.com</span></div><img src="${R}/sites/cotizador.jpg" alt="Cotizador en línea de Neisstech" loading="lazy"></div></div></article>
    <article class="py foto ap"><img src="${R}/casos/planta.jpg" alt="Planta industrial en 3D interactiva" loading="lazy"><div class="py-t"><span>Neisstech</span><h3>Planta 3D interactiva</h3><p>Un simulador en el navegador que muestra los riesgos de una bodega y cómo los resuelve cada solución.</p></div></article>
    <div class="pys-2">
      <article class="py lam p-software ap"><div class="py-t"><span>Howden</span><h3>Howden Track</h3><p>Lee formularios de incorporación, ordena solicitudes y compara nóminas de seguros colectivos. <a href="/recursos/casos/howden/">Ver el caso</a></p></div><div class="py-v"><div class="web cot"><div class="cromo"><i></i><i></i><i></i><span>Howden Track</span></div><img src="${R}/casos/howden-nominas.jpg" alt="Comparación de nóminas en Howden Track, con datos de ejemplo" loading="lazy"></div></div></article>
      <article class="py lam p-one ap"><div class="py-t"><span>Tecnobox</span><h3>Tecnobox Track</h3><p>Integró la tienda en línea con la bodega: stock, pedidos y ventas en una sola aplicación.</p></div><div class="py-v"><div class="web cot"><div class="cromo"><i></i><i></i><i></i><span>Tecnobox Track</span></div><img src="${R}/soft/tbtrack-login.jpg" alt="Acceso a Tecnobox Track" loading="lazy"></div></div></article>
    </div>
  </div>
</div></section>
${recibes("software")}
${comparar("software")}
${tira("software")}
${trabajo("software")}
${medir("software")}` }),
};

/* Preguntas propias del sitio que el brochure no trae. */
const MAS = { sites: [2], content: [2], ads: [1, 2], track: [0, 1], arm: [1, 2], servers: [2], computers: [0], office: [2] };
const CIERRES = { servers: "Cotiza tu servidor", computers: "Cotiza tus computadores", office: "Cotiza la tecnología de tu oficina", sites: "Cotiza tu página web", content: "Cotiza el contenido de tus redes", ads: "Cotiza tu publicidad", track: "Cotiza la atención por WhatsApp", arm: "Cotiza tu CRM", software: "Cotiza tu software" };
export function solucion(k) {
  const p = PAG[k](), titulo = CIERRES[k], faq = preguntas(k, (MAS[k] || []).map((i) => FAQS[k][i]));
  return pagina(k, { titulo: p.titulo, desc: p.desc, faq, cuerpo: `${p.cuerpo}\n${faqHtml(faq, k)}\n${otras(k)}\n${fin({ titulo, clave: k, msg: `Hola, me interesa Cóndor ${S(k).nombre}.` })}` });
}
export const RUTAS_SOLUCIONES = ["/soluciones/", "/soluciones/one/", ...LINEAS.map((s) => ruta(s.clave))];
