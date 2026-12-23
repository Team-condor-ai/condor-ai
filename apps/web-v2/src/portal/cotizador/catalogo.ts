import { sb } from "../lib/supabase";
import type { Item, Linea, Par } from "./tipos";
import { entregasDe, etapasDe } from "./propuesta";

/**
 * Los servicios de Cóndor, tal como están en condorai.cl y en los brochures (22-dic-2026).
 * Acá van SOLO textos: este repositorio es público. Los precios base y los textos que el equipo cambie viven en
 * la tabla `cotizador_servicios` y se editan en Cotizaciones → Servicios y precios.
 */
export type Servicio = { clave: string; nombre: string; titulo: string; desc: string; puntos: string[]; no: string[]; condiciones: string[]; etapas?: string[]; propio?: boolean };
export type ServicioConPrecio = Servicio & { precios: Record<string, Par> };

export const COLOR: Record<string, string> = { one: "#014CFD", sites: "#0A6FD6", content: "#C41E52", ads: "#B84700", track: "#08758F", arm: "#0E7A45", software: "#3A4152", servers: "#4526B4", computers: "#4D680F", office: "#8C4F22" };
export const LINEAS = Object.keys(COLOR) as Linea[];
export const esLinea = (k: string): k is Linea => k in COLOR;
export const icono = (k: string) => (esLinea(k) ? `/condor/cotizacion/icono-${k}.png` : "/condor/marca/condor-favicon-512.png");
export const foto = (k: Linea) => `/condor/pdf/bn/${k}.jpg`;

const TEXTOS: Omit<Servicio, "puntos">[] = [
  { clave: "one", nombre: "Cóndor One", titulo: "Página web, contenido, publicidad y atención", desc: "Página web, contenido, publicidad y atención de clientes en un solo servicio.",
    no: ["Inversión en anuncios", "Tarifas de WhatsApp y de otros terceros", "Software a medida"], condiciones: [] },
  { clave: "sites", nombre: "Cóndor Sites", titulo: "Páginas web para empresas", desc: "Diseño y desarrollo de la página web de tu empresa, con hosting de por vida, en un solo pago.",
    no: ["Dominio: se contrata aparte y queda a nombre de tu empresa", "Mantenimiento y cambios después de publicar", "Secciones o funciones nuevas", "Integraciones con otros sistemas"],
    condiciones: ["Pago de la página | Un solo pago, por adelantado. No hay mensualidad.", "Hosting | Incluido de por vida en el pago único.", "Dominio | No está incluido. Si ya tienes uno, conectamos la página a él.", "Mantenimiento | No está incluido. Los cambios después de publicar se cotizan aparte.", "Plazo | Primera versión de la página en 15 días hábiles desde que recibimos los contenidos y accesos."] },
  { clave: "content", nombre: "Cóndor Content", titulo: "Contenido para redes sociales", desc: "Planificación, producción y publicación del contenido de tus redes sociales.",
    no: ["Inversión en publicidad", "Administración de campañas", "Respuesta de mensajes y comentarios"], condiciones: ["Aprobación | Cada pieza se publica después de tu aprobación."] },
  { clave: "ads", nombre: "Cóndor Ads", titulo: "Publicidad en Meta y Google", desc: "Campañas en Meta Ads y Google Ads, con anuncios, páginas de destino e informe mensual.",
    no: ["Inversión en anuncios", "Garantía de ventas"], condiciones: ["Materiales | Tu empresa entrega las fotos, los videos y los datos para los anuncios."] },
  { clave: "track", nombre: "Cóndor Track", titulo: "Atención y seguimiento por WhatsApp", desc: "Un agente de IA que responde, agenda y avisa a tu equipo, con el registro de cada contacto.",
    no: ["Tarifas de WhatsApp, Meta y telefonía", "Cierre de ventas"], condiciones: ["Plazo | Puesta en marcha de Cóndor Track en 20 días hábiles."] },
  { clave: "arm", nombre: "Cóndor ARM", titulo: "CRM con inteligencia artificial", desc: "Clientes, negocios, agenda y cotizaciones de tu equipo comercial en un mismo lugar.",
    no: ["Facturación electrónica", "Integraciones no indicadas en esta cotización"], condiciones: [] },
  { clave: "software", nombre: "Cóndor Software", titulo: "Desarrollo de software a medida", desc: "La herramienta que tu empresa necesita, desarrollada según tu forma de trabajar.",
    no: ["Licencias y servicios de terceros", "Funciones no indicadas en esta cotización"], condiciones: ["Funciones nuevas | Las funciones nuevas se cotizan antes de hacerlas."] },
  { clave: "servers", nombre: "Cóndor Servers", titulo: "Servidores para empresas", desc: "Servidor definido según tus usuarios y sistemas, configurado e instalado en tu empresa.",
    no: [], condiciones: ["Garantía | La del fabricante en los equipos."] },
  { clave: "computers", nombre: "Cóndor Computers", titulo: "Computadores para empresas", desc: "Computadores definidos por cargo, configurados y entregados listos para usar.",
    no: [], condiciones: ["Garantía | La del fabricante en los equipos."] },
  { clave: "office", nombre: "Cóndor Office", titulo: "Tecnología para oficinas", desc: "Redes, WiFi, salas de reuniones y puestos de trabajo, instalados y probados.",
    no: [], condiciones: ["Garantía | La del fabricante en los equipos."] },
];

/** Entregas y etapas salen de los datos de los brochures. */
export const BASE: Servicio[] = TEXTOS.map((t) => ({ ...t, puntos: entregasDe(t.clave), etapas: etapasDe(t.clave) }));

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
  id: crypto.randomUUID(), clave: s.clave, nombre: s.nombre, titulo: s.titulo, desc: s.desc, puntos: [...s.puntos], no: [...s.no], etapas: [...(s.etapas ?? [])],
  cantidad: 1, incluido: false, unico: s.precios[moneda]?.unico ?? null, mensual: s.precios[moneda]?.mensual ?? null,
});
export const itemVacio = (): Item => ({ id: crypto.randomUUID(), clave: "otro", nombre: "", titulo: "", desc: "", puntos: [], no: [], cantidad: 1, incluido: false, unico: null, mensual: null });
