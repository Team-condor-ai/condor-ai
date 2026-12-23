import { CASOS, type Caso } from "../../../scripts/condor/casos.mjs";
import { DOC } from "../../../scripts/condor/herramientas/docs-datos.mjs";
import { type Doc, type Item, type Suma, calcular, fechaLarga, monto, nombreImpuesto } from "./tipos";

/**
 * Lo que convierte una lista de precios en una propuesta: entregas, plan de trabajo, experiencia y datos clave.
 * El contenido sale de los mismos archivos que arman los brochures y los casos del sitio: se corrige en un solo lugar.
 * En la cotización cada fila es una línea de texto con columnas separadas por " | ", para poder editarla en el portal.
 */
export const partes = (t: string, n: number) => { const p = t.split("|").map((x) => x.trim()); return Array.from({ length: n }, (_, i) => p[i] ?? ""); };
const fila = (...x: string[]) => x.join(" | ").replace(/( \| )+$/, "");

/** Semanas del plan, solo donde el plazo está publicado. "0" = antes de partir; "6+" = desde la semana 6 en adelante. */
const SEMANAS: Record<string, string[]> = { one: ["1", "1", "2-5", "6", "6+"], sites: ["0", "0", "0", "1-3", "4", "5"] };
/** En los brochures "Según propuesta" remite a este documento: acá tiene que quedar escrito. */
const cantidad = (t: string) => (/^según propuesta$/i.test(t) ? "Por definir" : /^antes de cotizar$/i.test(t) ? "Al inicio" : t);

/**
 * Lo que en la cotización es distinto del brochure (Max, 23-dic-2026).
 * Sites se vende solo como un pago único: página lista, hosting de por vida, sin dominio ni mantenimiento.
 * Dentro de Cóndor One, Sites sigue con soporte y ajustes: ahí se usa el texto del brochure (`deBrochure`).
 */
const LINEAS_COT: typeof DOC = {
  ...DOC,
  one: { ...DOC.one, recibes: DOC.one.recibes.map((x) => (x[0] === "Cóndor Content" ? [x[0], x[1], "Una pieza al día"] : x)) },
  sites: {
    ...DOC.sites,
    sub: "Diseño, desarrollo y hosting de por vida, en un solo pago.",
    lead: "Diseñamos la página web de tu empresa y la publicamos en tu dominio. Se paga una vez y el hosting queda incluido de por vida.",
    parr: [DOC.sites.parr[0], "Cuando la página está publicada, el proyecto queda terminado y no hay mensualidad. Tu empresa recibe una cuenta en Cóndor Clientes, con el proyecto, los pagos y un canal directo con nuestro equipo."],
    recibes: [
      ...DOC.sites.recibes.filter(([a]) => ["Estructura", "Diseño propio", "Desarrollo", "Contacto"].includes(a)),
      ["Publicación", "Conectamos la página al dominio de tu empresa y probamos los formularios.", "Incluida"],
      ["Hosting", "La página queda alojada con nosotros, sin pagos mensuales.", "De por vida"],
      ["Cóndor Clientes", "Cuenta para tu empresa con el proyecto, los pagos y un chat con nuestro equipo.", "Una cuenta"],
    ],
    etapas: [
      ["Pago y cuenta", "Creamos la cuenta de tu empresa en Cóndor Clientes.", "Aceptar la cotización y pagar.", "Al inicio"],
      ...DOC.sites.etapas.filter(([a]) => a !== "Soporte"),
    ],
    traer: ["Tu dominio, o el nombre que quieres registrar", ...DOC.sites.traer.slice(1)],
  },
};
export const deBrochure = (k: string) => DOC[k];

export const entregasDe = (k: string) => (LINEAS_COT[k]?.recibes ?? []).map(([a, b, c]) => fila(a, b, cantidad(c)));
export const etapasDe = (k: string) => (LINEAS_COT[k]?.etapas ?? []).filter(([a]) => a !== "Propuesta").map(([a, b, c, p], n) => fila(a, b, c, cantidad(p), SEMANAS[k]?.[n] ?? ""));

export type Etapa = { nombre: string; condor: string; empresa: string; plazo: string; desde: number | null; hasta: number };
export function planDe(i: Item): { etapas: Etapa[]; semanas: number; previo: boolean } {
  const etapas = (i.etapas ?? []).map((t) => {
    const [nombre, condor, empresa, plazo, s] = partes(t, 5), m = /^(\d+)(?:-(\d+)|(\+))?$/.exec(s);
    return { nombre, condor, empresa, plazo, desde: m ? Number(m[1]) : null, hasta: m ? (m[3] ? Infinity : Number(m[2] ?? m[1])) : 0 };
  });
  const con = etapas.filter((e) => e.desde != null);
  return { etapas, semanas: Math.min(12, Math.max(0, ...con.map((e) => (e.hasta === Infinity ? e.desde! : e.hasta)))), previo: con.some((e) => e.desde === 0) };
}

export const conSeccion = (d: Doc, s: Seccion) => !(d.ocultas ?? []).includes(s);
export type Seccion = "servicio" | "plan";

export const lineaDe = (k: string) => LINEAS_COT[k];
/** Cóndor One contiene cuatro servicios: se detalla cada uno. */
export const DENTRO_DE_ONE = ["sites", "content", "ads", "track"] as const;
export const NOMBRE_ONE: Record<string, string> = { sites: "Cóndor Sites", content: "Cóndor Content", ads: "Cóndor Ads", track: "Cóndor Track" };

/* ── Experiencia ──────────────────────────────────────────────────────── */
export const EXPERIENCIAS: [string, string][] = [["paginas", "Páginas web que hemos hecho"], ...CASOS.map((c): [string, string] => [c.slug, `Caso ${c.cliente}`]), ["ninguna", "No mostrar"]];
const POR_LINEA: Record<string, string> = { one: "neisstech", sites: "paginas", content: "neisstech", ads: "neisstech", track: "delta-force", arm: "neisstech", software: "howden" };
export function experienciaDe(d: Doc): { caso: Caso } | { paginas: { img: string; t: string; d: string; web: string }[] } | null {
  const k = d.experiencia ?? POR_LINEA[d.portada] ?? "ninguna", suya = d.empresa.trim().toLowerCase();
  if (k === "paginas") return { paginas: (DOC.sites.dentro ?? []).filter((x) => x.t.toLowerCase() !== suya).map((x) => ({ img: x.img!, t: x.t, d: x.d, web: x.web ?? "" })) };
  // Al cliente no se le muestra su propio caso: en ese lugar va el siguiente.
  const caso = k === "ninguna" ? undefined : [CASOS.find((c) => c.slug === k), ...CASOS].find((c) => c && c.cliente.toLowerCase() !== suya);
  return caso ? { caso } : null;
}

/* ── Valor ────────────────────────────────────────────────────────────── */
/** El valor como se conversa: neto "+ IVA" cuando el impuesto va aparte; si no, el total. */
export const valorDe = (d: Doc, s: Suma) => (d.impuesto.modo === "mas" ? `${monto(s.neto, d.moneda)} + ${nombreImpuesto(d)}` : monto(s.total, d.moneda));
export const pctDe = (n: number) => String(n).replace(".", ",") + " %";

export function hechosDe(d: Doc): [string, string][] {
  const t = calcular(d), h: [string, string][] = [];
  if (t.mensual.total > 0) h.push(["Valor mensual", valorDe(d, t.mensual)]);
  if (t.unico.total > 0) h.push([t.mensual.total > 0 ? "Pago único" : "Valor total", valorDe(d, t.unico)]);
  if (d.items.length === 1) { const e = planDe(d.items[0]).etapas.find((x) => /\d.*(días|semanas)/i.test(x.plazo)); if (e) h.push([e.nombre, e.plazo.replace(/ en total$/, "")]); }
  const p = d.condiciones.find((c) => /^permanencia\s*\|/i.test(c));
  if (p && /^sin permanencia/i.test(partes(p, 2)[1])) h.push(["Permanencia", "Sin mínimo"]);
  if (d.items.length === 1 && d.items[0].clave === "sites" && d.items[0].puntos.some((x) => /^hosting\s*\|.*de por vida/i.test(x))) h.push(["Hosting", "De por vida"]);
  h.push(["Válida hasta", fechaLarga(d.valida_hasta)]);
  return h.slice(0, 4);
}

/* ── Condiciones ──────────────────────────────────────────────────────── */
/** Las que solo tienen sentido con un servicio mensual: se quitan cuando la cotización lleva solo Sites y vuelven al sumar otro. */
export function ajustarCondiciones(cond: string[], items: Item[], generales: string[]): string[] {
  const mensuales = generales.filter((c) => /^(pago|permanencia|entrega al terminar|soporte)\s*\|/i.test(c));
  if (items.length && items.every((i) => i.clave === "sites")) return cond.filter((c) => !mensuales.includes(c));
  return items.some((i) => i.clave === "sites") ? [...mensuales.filter((c) => !cond.includes(c)), ...cond] : cond;
}
