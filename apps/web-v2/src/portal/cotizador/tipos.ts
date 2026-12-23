/** Modelo de una cotización. Lo comparten el editor, el PDF y la página que ve el cliente: un solo cálculo, tres vistas. */

export type Linea = "one" | "sites" | "content" | "ads" | "track" | "arm" | "software" | "servers" | "computers" | "office";
export type Par = { unico: number | null; mensual: number | null };

export type Item = Par & {
  id: string;
  /** Línea de Cóndor, o la clave de un servicio propio creado en Servicios y precios. */
  clave: string;
  nombre: string;
  titulo: string;
  desc: string;
  /** Entregas, una por línea: "Entrega | En qué consiste | Cantidad o frecuencia". Sin barras también vale. */
  puntos: string[];
  no: string[];
  /** Plan, una etapa por línea: "Etapa | Qué hace Cóndor | Qué hace la empresa | Plazo | Semanas (1, 2-5, 6+)". */
  etapas?: string[];
  cantidad: number;
  /** Va dentro del valor de otro servicio: se muestra como Incluido y no suma. */
  incluido: boolean;
};

export type Mes = { mes: string; valor: number | null; pauta: string };

export type Doc = {
  empresa: string;
  contacto: string;
  cargo: string;
  email: string;
  whatsapp: string;
  moneda: string;
  impuesto: { modo: "no" | "mas" | "incluido"; pct: number };
  portada: Linea;
  /** null = se escribe solo a partir de los servicios. */
  titulo: string | null;
  intro: string | null;
  items: Item[];
  /** Un solo valor por todos los servicios. null = cada servicio con su valor. */
  conjunto: Par | null;
  descuento: { pct: number; sobre: "mensual" | "unico" | "ambos" } | null;
  meses: Mes[];
  condiciones: string[];
  detalle: boolean;
  /** Secciones apagadas en el editor y experiencia elegida (sin elegir = la de la línea de la portada). */
  ocultas?: string[];
  experiencia?: string;
  fecha: string;
  valida_hasta: string;
  responsable: { nombre: string; email: string };
};

export type Estado = "borrador" | "lista" | "enviada" | "cambios" | "aceptada" | "anulada";

export type Cotizacion = {
  id: string; numero: string | null; token: string; estado: Estado; empresa: string; moneda: string;
  total_unico: number; total_mensual: number; valida_hasta: string | null; responsable: string | null;
  lead_id: number | null; cliente_id: string | null; doc: Doc; publicado: Doc | null; version: number;
  vistas: number; vista_en: string | null; enviada_en: string | null; aceptada_en: string | null;
  aceptacion: { nombre: string; cargo: string; version: number } | null; por_revisar: boolean;
  creado_por: string | null; creado_en: string; actualizado_en: string;
};

export type Evento = { id: string; tipo: string; texto: string; autor: string | null; creado_en: string };

/* ── Monedas ──────────────────────────────────────────────────────────── */
export const MONEDAS: Record<string, { nombre: string; signo: string; miles: string; dec: number; pais: string; impuesto: string; pct: number }> = {
  CLP: { nombre: "pesos chilenos", signo: "$", miles: ".", dec: 0, pais: "Chile", impuesto: "IVA", pct: 19 },
  UF: { nombre: "UF, al valor del día de pago", signo: "", miles: ".", dec: 2, pais: "Chile", impuesto: "IVA", pct: 19 },
  COP: { nombre: "pesos colombianos", signo: "$", miles: ".", dec: 0, pais: "Colombia", impuesto: "IVA", pct: 19 },
  PEN: { nombre: "soles", signo: "S/ ", miles: ",", dec: 2, pais: "Perú", impuesto: "IGV", pct: 18 },
  MXN: { nombre: "pesos mexicanos", signo: "$", miles: ",", dec: 2, pais: "México", impuesto: "IVA", pct: 16 },
  ARS: { nombre: "pesos argentinos", signo: "$", miles: ".", dec: 0, pais: "Argentina", impuesto: "IVA", pct: 21 },
  USD: { nombre: "dólares estadounidenses", signo: "$", miles: ".", dec: 2, pais: "Otro", impuesto: "impuestos", pct: 0 },
};
const deMoneda = (m: string) => MONEDAS[m] ?? MONEDAS.CLP;

/** Solo el número con su signo: $2.650.000. Los decimales aparecen cuando existen. */
export function monto(n: number, moneda: string) {
  const m = deMoneda(moneda);
  const [e, d] = Math.abs(n).toFixed(m.dec).split(".");
  const dec = d && Number(d) ? (m.miles === "." ? "," : ".") + (moneda === "UF" ? d.replace(/0$/, "") : d) : "";
  return (n < 0 ? "-" : "") + m.signo + e.replace(/\B(?=(\d{3})+(?!\d))/g, m.miles) + dec;
}
export const conMoneda = (n: number, moneda: string) => `${monto(n, moneda)} ${moneda}`;

/** Lee lo que alguien escribe en un campo de precio, con el separador decimal de esa moneda. */
export function leerMonto(t: string, moneda: string): number | null {
  const m = deMoneda(moneda);
  const limpio = m.miles === "." ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  const n = Number(limpio.replace(/[^\d.]/g, ""));
  return limpio.replace(/\D/g, "") === "" || !isFinite(n) ? null : Number(n.toFixed(m.dec));
}

/* ── Cálculo ──────────────────────────────────────────────────────────── */
export type Suma = { bruto: number; descuento: number; neto: number; impuesto: number; total: number };

export function calcular(d: Doc): { unico: Suma; mensual: Suma } {
  const dec = deMoneda(d.moneda).dec;
  const r = (n: number) => Number((Math.round((n + Number.EPSILON) * 10 ** dec) / 10 ** dec).toFixed(dec));
  const una = (k: "unico" | "mensual"): Suma => {
    const bruto = r(d.conjunto ? d.conjunto[k] ?? 0 : d.items.reduce((a, i) => a + (i.incluido ? 0 : (i[k] ?? 0) * (i.cantidad || 1)), 0));
    const aplica = d.descuento && (d.descuento.sobre === k || d.descuento.sobre === "ambos");
    const descuento = aplica ? r(bruto * (d.descuento!.pct / 100)) : 0;
    const neto = r(bruto - descuento);
    const impuesto = d.impuesto.modo === "mas" ? r(neto * (d.impuesto.pct / 100)) : 0;
    return { bruto, descuento, neto, impuesto, total: r(neto + impuesto) };
  };
  return { unico: una("unico"), mensual: una("mensual") };
}

export const nombreImpuesto = (d: Doc) => deMoneda(d.moneda).impuesto;
/** La nota que acompaña al valor: IVA incluido, IVA 19 % aparte, o nada. */
export function notaImpuesto(d: Doc) {
  if (d.impuesto.modo === "incluido") return `${nombreImpuesto(d)} incluido`;
  if (d.impuesto.modo === "mas") return `${nombreImpuesto(d)} ${String(d.impuesto.pct).replace(".", ",")} % incluido en el total`;
  return "";
}

/* ── Textos que se escriben solos ─────────────────────────────────────── */
export const enLista = (x: string[]) => (x.length < 2 ? x.join("") : x.slice(0, -1).join(", ") + (/^h?i(?!e)/i.test(x[x.length - 1]) ? " e " : " y ") + x[x.length - 1]);
export const tituloDe = (d: Doc) => d.titulo?.trim() || (d.items.length > 3 ? "Propuesta" : enLista(d.items.map((i) => i.nombre)) || "Propuesta") + (d.empresa.trim() ? ` para ${d.empresa.trim()}` : "");
export function introDe(d: Doc) {
  if (d.intro != null) return d.intro.trim();
  if (d.items.length < 2 || d.items.length > 4) return ""; // con uno repetiría su descripción; con muchos, la lista
  return d.conjunto ? `Un solo valor por ${enLista(d.items.map((i) => i.nombre))}.` : `El valor y el alcance de ${enLista(d.items.map((i) => i.nombre))}.`;
}
/** Condiciones como [tema, texto]. Moneda, impuesto y validez van primero y se actualizan solos. */
export const condicionesDe = (d: Doc): [string, string][] => [
  ["Valores", `En ${deMoneda(d.moneda).nombre} (${d.moneda})${d.impuesto.modo === "incluido" ? `, ${nombreImpuesto(d)} incluido` : d.impuesto.modo === "mas" ? `, más ${nombreImpuesto(d)}` : ""}. Válidos hasta el ${fechaLarga(d.valida_hasta)}.`],
  ...d.condiciones.map((c) => c.trim()).filter(Boolean).map((c): [string, string] => { const n = c.indexOf("|"); return n < 0 ? ["", c] : [c.slice(0, n).trim(), c.slice(n + 1).trim()]; }),
];

/* ── Fechas ───────────────────────────────────────────────────────────── */
const local = (f: string) => new Date(f.slice(0, 10) + "T12:00:00");
export const fechaLarga = (f: string) => (f ? local(f).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }) : "");
export const mesLargo = (m: string) => { const t = local(m + "-01").toLocaleDateString("es-CL", { month: "long", year: "numeric" }).replace(" de ", " "); return t.charAt(0).toUpperCase() + t.slice(1); };
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const enDias = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };

/* ── Qué falta para poder enviarla ────────────────────────────────────── */
export function pendientes(d: Doc): string[] {
  const f: string[] = [];
  if (!d.empresa.trim()) f.push("Escribe el nombre de la empresa.");
  if (!d.items.length) f.push("Agrega al menos un servicio.");
  if (d.items.some((i) => !i.nombre.trim())) f.push("Hay un servicio sin nombre.");
  if (d.conjunto) { if (!d.conjunto.unico && !d.conjunto.mensual) f.push("Escribe el valor conjunto."); }
  else {
    const sin = d.items.filter((i) => !i.incluido && !i.unico && !i.mensual);
    if (sin.length) f.push(`Falta el valor de ${enLista(sin.map((i) => i.nombre || "un servicio"))}.`);
    else if (d.items.length && d.items.every((i) => i.incluido)) f.push("Al menos un servicio debe tener valor.");
  }
  if (!d.valida_hasta) f.push("Elige hasta cuándo es válida.");
  else if (d.valida_hasta < iso(new Date())) f.push("La fecha de validez ya pasó.");
  return f;
}

export const ESTADOS: Record<Estado, string> = { borrador: "Borrador", lista: "Sin enviar", enviada: "Enviada", cambios: "Pidió cambios", aceptada: "Aceptada", anulada: "Anulada" };
/** Lo que se muestra en la lista: suma las señales que no son un estado en la base (vista, vencida). */
export function etiqueta(c: Cotizacion): { t: string; k: string } {
  if ((c.estado === "enviada" || c.estado === "lista") && (c.publicado?.valida_hasta ?? "9") < iso(new Date())) return { t: "Vencida", k: "vencida" };
  if (c.estado === "enviada" && c.vistas > 0) return { t: "Vista", k: "vista" };
  return { t: ESTADOS[c.estado], k: c.estado };
}
export const enlaceDe = (c: Pick<Cotizacion, "token">) => `${location.origin}/cotizacion/?c=${c.token}`;
