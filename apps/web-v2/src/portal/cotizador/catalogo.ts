import { sb } from "../lib/supabase";
import type { Item, Linea, Par } from "./tipos";

/**
 * Los servicios de Cóndor, tal como están en condorai.cl y en los brochures (22-dic-2026).
 * Acá van SOLO textos: este repositorio es público. Los precios base y los textos que el equipo cambie viven en
 * la tabla `cotizador_servicios` y se editan en Cotizaciones → Servicios y precios.
 */
export type Servicio = { clave: string; nombre: string; titulo: string; desc: string; puntos: string[]; no: string[]; condiciones: string[]; propio?: boolean };
export type ServicioConPrecio = Servicio & { precios: Record<string, Par> };

export const COLOR: Record<string, string> = { one: "#014CFD", sites: "#0A6FD6", content: "#C41E52", ads: "#B84700", track: "#08758F", arm: "#0E7A45", software: "#3A4152", servers: "#4526B4", computers: "#4D680F", office: "#8C4F22" };
export const LINEAS = Object.keys(COLOR) as Linea[];
export const esLinea = (k: string): k is Linea => k in COLOR;
export const icono = (k: string) => (esLinea(k) ? `/condor/cotizacion/icono-${k}.png` : "/condor/marca/condor-favicon-512.png");
export const foto = (k: Linea) => `/condor/pdf/bn/${k}.jpg`;

export const BASE: Servicio[] = [
  { clave: "one", nombre: "Cóndor One", titulo: "Página web, contenido, publicidad y atención", desc: "Página web, contenido, publicidad y atención de clientes en un solo servicio.",
    puntos: ["Cóndor Sites: página web con hosting, soporte y hasta 4 ajustes por semana", "Cóndor Content: reels, carruseles, posts e historias con calendario mensual", "Cóndor Ads: campañas en Meta y Google con revisión semanal", "Cóndor Track: agente de IA en WhatsApp y registro de contactos", "Diagnóstico inicial de tu página, redes, campañas y ventas", "Plan del primer mes en la primera semana", "Informe mensual de inversión, contactos y resultados"],
    no: ["Inversión en anuncios", "Tarifas de WhatsApp y de otros terceros", "Software a medida"], condiciones: [] },
  { clave: "sites", nombre: "Cóndor Sites", titulo: "Páginas web para empresas", desc: "Diseño, desarrollo, hosting y soporte de la página web de tu empresa.",
    puntos: ["Estructura y secciones definidas contigo", "Diseño propio, con tu logo, tus colores y tus fotos", "Versión para computador, tablet y celular", "Formulario y botón de WhatsApp conectados a tu equipo", "Dominio registrado a nombre de tu empresa", "Hosting y soporte todos los meses", "Hasta 4 ajustes por semana"],
    no: ["Rediseños completos después de publicar", "Secciones o funciones nuevas", "Integraciones con otros sistemas"], condiciones: ["Primera versión de la página en 15 días hábiles desde que recibimos los contenidos y accesos."] },
  { clave: "content", nombre: "Cóndor Content", titulo: "Contenido para redes sociales", desc: "Planificación, producción y publicación del contenido de tus redes sociales.",
    puntos: ["Calendario mensual con tema, formato y fecha", "Reels con guion, edición, subtítulos y portada", "Carruseles, posts e historias con tu identidad", "Texto de cada publicación", "Publicación en las fechas acordadas"],
    no: ["Inversión en publicidad", "Administración de campañas", "Respuesta de mensajes y comentarios"], condiciones: ["Cada pieza se publica después de tu aprobación."] },
  { clave: "ads", nombre: "Cóndor Ads", titulo: "Publicidad en Meta y Google", desc: "Campañas en Meta Ads y Google Ads, con anuncios, páginas de destino e informe mensual.",
    puntos: ["Una persona de Cóndor a cargo de la cuenta", "Plan de campaña con público, oferta, anuncios y presupuesto", "Imágenes y videos en los formatos de cada plataforma", "Páginas de destino con formulario", "Medición del anuncio que trajo cada contacto", "Ajuste semanal de públicos, anuncios y presupuesto", "Informe mensual de inversión y contactos"],
    no: ["Inversión en anuncios", "Garantía de ventas"], condiciones: ["Tu empresa entrega las fotos, los videos y los datos para los anuncios."] },
  { clave: "track", nombre: "Cóndor Track", titulo: "Atención y seguimiento por WhatsApp", desc: "Un agente de IA que responde, agenda y avisa a tu equipo, con el registro de cada contacto.",
    puntos: ["Agente de IA que responde texto, audios e imágenes a toda hora", "Respuestas escritas y aprobadas contigo", "Agenda de reuniones y visitas, con recordatorios", "Una ficha por persona, con su conversación y su etapa", "Reparto de contactos por vendedor o sucursal", "Mejoras cada mes según las conversaciones reales"],
    no: ["Tarifas de WhatsApp, Meta y telefonía", "Cierre de ventas"], condiciones: ["Puesta en marcha de Cóndor Track en 20 días hábiles."] },
  { clave: "arm", nombre: "Cóndor ARM", titulo: "CRM con inteligencia artificial", desc: "Clientes, negocios, agenda y cotizaciones de tu equipo comercial en un mismo lugar.",
    puntos: ["Tablero de negocios por etapa, con monto y responsable", "Ficha del cliente con correos, reuniones y documentos", "Calendario de reuniones y visitas del equipo", "Cotizaciones con los datos del negocio", "Asistente de IA que busca, resume y prepara", "Permisos por usuario", "Capacitación del equipo"],
    no: ["Facturación electrónica", "Integraciones no indicadas en esta cotización"], condiciones: [] },
  { clave: "software", nombre: "Cóndor Software", titulo: "Desarrollo de software a medida", desc: "La herramienta que tu empresa necesita, desarrollada según tu forma de trabajar.",
    puntos: ["Levantamiento del proceso, los usuarios y las reglas", "Prototipo para probar antes de desarrollar", "Desarrollo por etapas que puedes usar y comentar", "Permisos según el cargo de cada persona", "Capacitación en la entrega", "Código de tu empresa una vez pagado"],
    no: ["Licencias y servicios de terceros", "Funciones no indicadas en esta cotización"], condiciones: ["Las funciones nuevas se cotizan antes de hacerlas."] },
  { clave: "servers", nombre: "Cóndor Servers", titulo: "Servidores para empresas", desc: "Servidor definido según tus usuarios y sistemas, configurado e instalado en tu empresa.",
    puntos: ["Evaluación de usuarios, sistemas, espacio y red", "Equipo en formato torre o rack", "Sistema operativo, usuarios y permisos configurados", "Copias de respaldo y prueba de recuperación", "Montaje, conexión a la red y pruebas"],
    no: [], condiciones: ["Garantía del fabricante en los equipos."] },
  { clave: "computers", nombre: "Cóndor Computers", titulo: "Computadores para empresas", desc: "Computadores definidos por cargo, configurados y entregados listos para usar.",
    puntos: ["Evaluación de cargos y programas", "Notebook o escritorio, según el trabajo", "Sistema, programas, correo y accesos configurados", "Traspaso de archivos desde el equipo anterior", "Entrega en el puesto de cada persona"],
    no: [], condiciones: ["Garantía del fabricante en los equipos."] },
  { clave: "office", nombre: "Cóndor Office", titulo: "Tecnología para oficinas", desc: "Redes, WiFi, salas de reuniones y puestos de trabajo, instalados y probados.",
    puntos: ["Visita y revisión del espacio", "Cableado, equipos de red y puntos de acceso", "Pantalla, cámara, micrófono y parlantes para reuniones", "Monitores, accesorios y conexiones en cada puesto", "Pruebas en cada sala antes de entregar"],
    no: [], condiciones: ["Garantía del fabricante en los equipos."] },
];

type Fila = { clave: string; datos: Partial<Servicio>; precios: Record<string, Par>; propio: boolean };

export async function cargarServicios(): Promise<ServicioConPrecio[]> {
  const { data, error } = await sb.from("cotizador_servicios").select("clave,datos,precios,propio").order("clave");
  if (error) throw new Error("No se pudieron cargar los precios: " + error.message);
  const filas = (data ?? []) as Fila[];
  const de = (k: string) => filas.find((f) => f.clave === k);
  const vacio: Servicio = { clave: "", nombre: "", titulo: "", desc: "", puntos: [], no: [], condiciones: [] };
  return [
    ...BASE.map((b) => ({ ...b, ...(de(b.clave)?.datos ?? {}), clave: b.clave, precios: de(b.clave)?.precios ?? {} })),
    ...filas.filter((f) => f.propio).map((f) => ({ ...vacio, ...f.datos, clave: f.clave, propio: true, precios: f.precios ?? {} })),
  ];
}

export async function guardarServicio(s: ServicioConPrecio) {
  const { precios, propio, clave, ...datos } = s;
  const { error } = await sb.from("cotizador_servicios").upsert({ clave, datos, precios, propio: !!propio, actualizado_en: new Date().toISOString() });
  if (error) throw new Error("No se pudo guardar: " + error.message);
}

export const itemDe = (s: ServicioConPrecio, moneda: string): Item => ({
  id: crypto.randomUUID(), clave: s.clave, nombre: s.nombre, titulo: s.titulo, desc: s.desc, puntos: [...s.puntos], no: [...s.no],
  cantidad: 1, incluido: false, unico: s.precios[moneda]?.unico ?? null, mensual: s.precios[moneda]?.mensual ?? null,
});
export const itemVacio = (): Item => ({ id: crypto.randomUUID(), clave: "otro", nombre: "", titulo: "", desc: "", puntos: [], no: [], cantidad: 1, incluido: false, unico: null, mensual: null });
