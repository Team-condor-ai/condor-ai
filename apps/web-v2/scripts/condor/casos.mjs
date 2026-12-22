/* Casos de éxito de condorai.cl. Cada cifra tiene fuente (investigación del 21-dic-2026 sobre el vault y los
   repos). Reglas: no publicar plata del cliente (ventas, gasto, ROAS); no nombrar a los clientes de nuestros
   clientes; lo que no está medido se cuenta como trabajo entregado, no como resultado.
   Tecnobox: proyecto terminado en nov-2026, se cuenta en pasado. */
const C = "/condor/one/casos", S = "/condor/one/sites", A = "/condor/one/img/arm", AD = "/condor/one/img/ads";

export const CASOS = [
  {
    slug: "neisstech", cliente: "Neisstech", logo: "/condor/clientes/neisstech.png", rubro: "Soluciones industriales · Chile",
    foto: `${C}/neisstech-plano.jpg`, aa: { antes: `${C}/neisstech-antes.jpg`, ahora: `${C}/neisstech-ahora.jpg`, pie: "La planta del sitio: la ilustración anterior y el plano interactivo actual." }, linea: "arm", lineas: ["sites", "ads", "content", "arm", "software"],
    titulo: "Neisstech: 190 interesados y 73 oportunidades en menos de tres meses",
    corto: "190 interesados y 73 oportunidades en menos de tres meses",
    desc: "Cómo Neisstech pasó de no usar campañas pagadas a recibir 190 interesados en menos de tres meses, con sitio, anuncios, CRM y cotizadores hechos por Cóndor.",
    metricas: [["190", "interesados desde campañas"], ["73", "pasaron a oportunidad de venta"], ["95 %", "atendidos en menos de un minuto"]],
    periodo: "Campañas del 3 de octubre al 21 de diciembre de 2026, contadas en el CRM. Velocidad de respuesta medida entre octubre y diciembre sobre 561 conversaciones.",
    resumen: "Neisstech implementa demarcación, gestión de tráfico y seguridad en plantas y bodegas. Con una oferta técnica consolidada, necesitaba un canal digital para generar oportunidades, atenderlas a tiempo y dar seguimiento a cada una.",
    antes: ["Sin campañas de publicidad digital", "Un sitio con errores en celulares", "Cotización y seguimiento a cargo de cada vendedor"],
    hicimos: [
      { linea: "sites", t: "Nuevo sitio corporativo", d: "Rediseño completo de neisstech.com: soluciones, servicios, recursos y tienda, con una planta 3D interactiva que muestra los riesgos y su solución.", img: `${S}/neisstech.jpg`, tipo: "web", dom: "neisstech.com" },
      { linea: "ads", t: "Campañas y páginas de destino", d: "Una página por solución y anuncios en imagen y video para cada ubicación. Cada interesado queda registrado con el anuncio de origen.", imgs: [`${AD}/neisstech-hovmand-e2-grua_9x16.jpg`, `${AD}/neisstech-manip-e2-comparacion_9x16.jpg`, `${AD}/neisstech-hovmand-e1-gimnasio_9x16.jpg`], tipo: "tel" },
      { linea: "arm", t: "CRM con agente de IA", d: "Un agente de IA atiende cada consulta y agenda la reunión. El vendedor sigue el negocio en el ARM, desde el computador, el iPhone o el iPad.", img: "03-pipeline", tipo: "ipad" },
      { linea: "software", t: "Cotizadores a la medida", d: "Gestión de tráfico, pintura, gráficas y gestión visual. Generan la propuesta con los precios y las reglas de la empresa.", img: `${S}/cotizador.jpg`, tipo: "web", dom: "neisstech.com" },
    ],
    cierre: "La inversión publicitaria se puede seguir desde el anuncio hasta la reunión y el negocio.",
    numeros: [["69", "interesados con reunión hecha"], ["27", "anuncios en 5 campañas"], ["4", "páginas de campaña"], ["4", "cotizadores en uso"]],
  },
  {
    slug: "delta-force", cliente: "Delta Force", logo: "/condor/clientes/delta-force.png", rubro: "Escuela de aviación · Colombia",
    logoB: "/condor/clientes/delta-force-h.png", foto: `${C}/delta-force-p.jpg`, aa: { antes: `${C}/delta-force-antes.jpg`, ahora: `${C}/delta-force-ahora.jpg`, pie: "El sitio institucional de la escuela y la nueva página de admisión." }, linea: "track", lineas: ["sites", "track"],
    titulo: "Delta Force: cuatro sedes y un solo sistema de atención",
    corto: "Cuatro sedes, un solo sistema de atención",
    desc: "Delta Force atendía a sus interesados desde WhatsApp personales. Con una landing, un CRM para cuatro sedes y un agente de WhatsApp, cada persona recibe respuesta en segundos.",
    metricas: [["470", "interesados en los primeros 10 días"], ["12 s", "de respuesta del agente"], ["4", "sedes en un mismo sistema"]],
    periodo: "Primeros diez días de operación del CRM, del 6 al 16 de octubre de 2026.",
    resumen: "Delta Force forma pilotos, tripulantes de cabina y operadores de drones en cuatro sedes. Necesitaba atender a cada interesado con rapidez y coordinar a sus equipos comerciales en un mismo sistema.",
    antes: ["Atención manual desde WhatsApp personales", "Interesados duplicados o sin asesor asignado", "Sin visibilidad entre las sedes"],
    hicimos: [
      { linea: "sites", t: "Página de admisión", d: "vueladeltaforce.com presenta el programa, resuelve las dudas frecuentes y conecta el formulario con el CRM y WhatsApp.", img: `${S}/deltaforce.jpg`, tipo: "web", dom: "vueladeltaforce.com" },
      { linea: "track", t: "Agente de atención en WhatsApp", d: "Identifica el programa y la ciudad de interés, asigna al asesor de la sede correspondiente y agenda la entrevista de admisión.", chat: [["yo", "Hola, quiero ser tripulante de cabina"], ["bot", "¡Hola! Qué buena decisión. ¿En qué ciudad estás?"], ["yo", "Palmira"], ["bot", "Tenemos sede ahí. ¿Te agendo una entrevista de admisión esta semana?"]], tipo: "chat" },
      { linea: "track", t: "Asignación automática y tablero por sede", d: "Cada interesado se asigna a un asesor al ingresar, y la dirección revisa el estado de las cuatro sedes en una sola pantalla.", img: `${C}/delta-force-2.jpg`, tipo: "foto" },
    ],
    cierre: "Atención inmediata y una gestión comercial coordinada entre sedes.",
    numeros: [["30", "plantillas de WhatsApp por sede"], ["3", "programas de formación"], ["4", "sedes conectadas"], ["1", "tablero para verlas todas"]],
  },
  {
    slug: "tecnobox", cliente: "Tecnobox", logo: "/condor/clientes/tecnobox.png", rubro: "Retail de tecnología · Chile",
    foto: `${C}/tecnobox.jpg`, linea: "sites", lineas: ["sites", "ads", "software"],
    titulo: "Tecnobox: la venta en línea de una cadena con 69 locales",
    corto: "La venta en línea de una cadena con 69 locales",
    desc: "Tienda online, pago propio, stock conectado y campañas para Tecnobox, una cadena chilena con 69 locales. La conversión y el ticket promedio subieron durante el proyecto.",
    metricas: [["+41 %", "en tasa de compra, frente al lanzamiento"], ["+47 %", "de valor por compra, frente al lanzamiento"], ["220", "productos publicados"]],
    periodo: "Comparación entre el lanzamiento (15 al 25 de septiembre) y los 30 días previos al 21 de noviembre de 2026. Proyecto terminado en noviembre de 2026.",
    resumen: "Tecnobox, cadena chilena de tecnología con 69 locales, buscaba abrir un canal de venta en línea con pago, despacho y stock integrados a su operación.",
    antes: ["Venta concentrada en locales físicos", "Catálogo en el sistema del proveedor", "Sin campañas ni medición digital"],
    hicimos: [
      { linea: "sites", t: "Tienda en línea", d: "Tienda en Shopify con diseño a medida, pago con Mercado Pago y despacho a todo Chile.", img: `${C}/tecnobox-web.jpg`, tipo: "web", dom: "Tecnobox" },
      { linea: "ads", t: "Campañas en Meta", d: "Creativos con producto y precio a la vista, y packs diseñados para aumentar el valor de cada compra.", imgs: [`${AD}/tecnobox-E1-v2.jpg`, `${AD}/tecnobox-E3-v2.jpg`, `${AD}/tecnobox-E5-v2.jpg`], tipo: "tel" },
      { linea: "software", t: "Gestión de stock y pedidos", d: "Tecnobox Track conectó la tienda con la bodega, con stock actualizado cada minuto y seguimiento de cada pedido.", img: "/condor/one/soft/tbtrack-login.jpg", tipo: "marco" },
    ],
    cierre: "Un canal digital operativo, medido y mejorado durante todo el proyecto.",
    numeros: [["220", "productos en línea"], ["15", "campañas en Meta"], ["1 min", "entre cada actualización de stock"], ["5", "guías de compra publicadas"]],
  },
  {
    slug: "howden", cliente: "Howden", logo: "/condor/clientes/howden.png", rubro: "Corretaje de seguros · Chile",
    foto: `${C}/howden-foto.jpg`, tenue: true, tCifras: "La plataforma", linea: "software", lineas: ["software", "content"],
    titulo: "Howden Track: los seguros colectivos en una sola plataforma",
    corto: "Formularios, solicitudes y nóminas en una sola plataforma",
    desc: "Howden Track es la plataforma a medida que Cóndor desarrolló para Howden Chile: lee formularios de incorporación, ordena las solicitudes de los asegurados y compara las nóminas de cada mes.",
    metricas: [["3", "módulos en una plataforma"], ["9", "tipos de alerta al revisar un formulario"], ["7", "tipos de diferencia entre nóminas"]],
    periodo: "Plataforma desarrollada entre mayo y julio de 2026. Las pantallas de esta página usan datos de ejemplo.",
    resumen: "Howden es una corredora de seguros. En los seguros colectivos, cada empresa asegurada envía formularios de incorporación, solicitudes de sus trabajadores y una nómina que cambia todos los meses. Howden Track reúne esas tres tareas en un mismo lugar.",
    antes: ["Formularios en PDF revisados uno por uno", "Solicitudes repartidas entre correos y planillas", "Nóminas comparadas manualmente cada mes"],
    hicimos: [
      { linea: "software", t: "Lectura de formularios", d: "La plataforma lee formularios digitales y manuscritos, extrae los datos y avisa si falta una firma, un RUT o una fecha. El resultado se exporta a Excel.", img: `${C}/howden-formularios.jpg`, tipo: "web", dom: "Howden Track" },
      { linea: "software", t: "Bandeja de solicitudes", d: "El asegurado ingresa su consulta o siniestro en un formulario web. El equipo la recibe con responsable, estado y prioridad.", img: `${C}/howden-tickets.jpg`, tipo: "web", dom: "Howden Track" },
      { linea: "software", t: "Comparación de nóminas", d: "Compara la nómina del mes con la anterior y muestra incorporaciones, bajas no informadas, cobros duplicados y cambios de prima. Una persona aprueba, rechaza o escala cada diferencia.", img: `${C}/howden-nominas.jpg`, tipo: "web", dom: "Howden Track" },
      { linea: "software", t: "Asistente de IA", d: "Track responde preguntas sobre formularios, solicitudes y nóminas en el mismo panel, y pide confirmación antes de hacer un cambio.", img: `${C}/howden.jpg`, tipo: "web", dom: "Howden Track" },
    ],
    cierre: "Tres tareas de la operación diaria, con sus datos y sus responsables en un mismo sistema.",
    numeros: [["3", "roles con permisos propios"], ["4", "estados para seguir cada solicitud"], ["2", "formatos para exportar"], ["1", "asistente de IA integrado"]],
  },
];

/* Trabajos sin métricas medidas: se muestran como trabajo entregado. */
export const TRABAJOS_MAS = [
  { n: "Howden", logo: "howden.png", t: "Video vertical con una persona de su equipo", linea: "content", img: "/condor/one/video/howden-portada.jpg", alto: true },
  { n: "Urpa Logístico", logo: "urpa-logistico.png", t: "Sitio corporativo para una operación logística en Perú", linea: "sites", img: `${S}/urpa.jpg`, url: "https://urpalogistico.com/" },
  { n: "Jakemate", logo: "jakemate.svg", t: "Tienda de juegos de mesa, una marca de la casa", linea: "sites", img: `${S}/jakemate.jpg`, url: "https://jakemate.cl/" },
  { n: "Alternativos Médicos", logo: "gii-medicas.png", t: "Catálogo de equipos con cotización por WhatsApp", linea: "sites", img: `${S}/gii.jpg`, url: "https://alternativosmedicos.com/" },
];
