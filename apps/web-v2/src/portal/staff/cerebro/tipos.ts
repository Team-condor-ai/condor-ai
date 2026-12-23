export type NotaFila = {
  ruta: string; nombre: string; descripcion: string; tipo: Tipo; fecha: string; estado: "vigente" | "historial";
  version: number; actualizado_por: string | null; actualizado_en: string;
  creado_por: string | null; creado_en: string; origen: "importada" | null;
};
export type NotaCompleta = NotaFila & { fuente: string; etiquetas: string[]; cuerpo: string };
export type Tipo = "feedback" | "project" | "reference" | "user";
export type Resultado = { ruta: string; nombre: string; descripcion: string; tipo: Tipo; fecha: string; estado: string; fragmento: string };

export const COLS = "ruta,nombre,descripcion,tipo,fecha,estado,version,actualizado_por,actualizado_en,creado_por,creado_en,origen";
export const TIPOS: { id: Tipo; texto: string; ayuda: string }[] = [
  { id: "feedback", texto: "Regla o error", ayuda: "Algo que aprendimos a la mala o una regla de trabajo" },
  { id: "project", texto: "Cliente o proyecto", ayuda: "Estado vivo de un cliente o proyecto, con fecha" },
  { id: "reference", texto: "Método o dato", ayuda: "Un método, una guía o un dato verificado" },
  { id: "user", texto: "Persona", ayuda: "Cómo trabaja o qué prefiere alguien del equipo" },
];
/** Carpetas del cerebro que viven en la base (las mismas que acepta el servidor MCP). */
export const CARPETAS: { id: string; texto: string }[] = [
  { id: "00-condor", texto: "Cóndor: marca, oferta, voz, identidad, equipo" },
  { id: "09-clientes", texto: "Clientes" },
  { id: "03-reglas-de-trabajo", texto: "Reglas de trabajo" },
  { id: "02-errores", texto: "Errores" },
  { id: "01-metodo-y-aprendizajes", texto: "Métodos y aprendizajes" },
  { id: "04-cerebros", texto: "Cerebros por tema" },
  { id: "05-medula", texto: "Medula" },
  { id: "06-estudio-video", texto: "Estudio de video" },
  { id: "08-skills", texto: "Skills (manuales)" },
];
export const nombreCarpeta = (id: string) => CARPETAS.find((c) => c.id === id)?.texto ?? id;


export type Borrador = { ruta: string; descripcion: string; tipo: Tipo; fuente: string; estado: "vigente" | "historial"; etiquetas: string; cuerpo: string };

/** Revisión previa en el navegador, con las reglas de «Cómo agregar una nota al cerebro». */
export function revisar(b: Borrador, esNueva: boolean): string[] {
  const e: string[] = [];
  const carpeta = b.ruta.split("/")[0];
  const stem = b.ruta.split("/").pop()?.replace(/\.md$/, "") ?? "";
  if (esNueva) {
    if (!CARPETAS.some((c) => c.id === carpeta) || !b.ruta.includes("/")) e.push("Elige la carpeta donde va.");
    if (!stem.trim()) e.push("Ponle un nombre que diga la lección.");
    if (/[\\/:*?"<>|]/.test(stem)) e.push('El nombre no puede llevar \\ / : * ? " < > |');
    if (stem.length > 120) e.push("El nombre es demasiado largo (máx. 120).");
  }
  if (b.descripcion.trim().length < 15) e.push("La descripción debe decir qué dice y cuándo usarla (mín. 15 letras).");
  if (b.descripcion.includes("\n")) e.push("La descripción es una sola línea.");
  if (b.cuerpo.trim().length < 40) e.push("El contenido está vacío o es muy corto.");
  if (esNueva && sinFuente(b.fuente)) e.push("Di de dónde sale el dato (reunión, prueba, commit, enlace).");
  else if (!b.fuente.trim()) e.push("Di de dónde sale el dato (reunión, prueba, commit, enlace).");
  if (esNueva && CARPETAS_SERVIDOR.includes(carpeta) && !tipoCompatible(carpeta, b.tipo)) e.push(`En esta carpeta el tipo debe ser ${TIPOS_POR_CARPETA[carpeta].join(" o ")}.`);
  if (new TextEncoder().encode(b.cuerpo).length > MAX_BYTES_NOTA) e.push(`La nota pesa más de ${MAX_BYTES_NOTA / 1000} KB: divídela en varias notas enlazadas.`);
  for (const [re, que] of SECRETOS)
    if (re.test(`${b.cuerpo}\n${b.descripcion}\n${b.fuente}`)) e.push(`Parece contener ${que}. Las claves van en Biblioteca → Passwords, nunca en una nota.`);
  if (b.estado === "historial" && !/\[\[[^\]]+\]\]/.test(b.cuerpo.slice(0, 700))) e.push("Una nota en historial lleva al inicio «Reemplazada por [[nota vigente]]».");
  return e;
}

import { CARPETAS as CARPETAS_SERVIDOR, SECRETOS, TIPOS_POR_CARPETA, MAX_BYTES_NOTA, sinFuente, tipoCompatible } from "./reglasCompartidas";

/** Regiones del mapa: una por carpeta del cerebro. Posición (x, y) dentro de dos hemisferios y color propio. */
export type Region = { corto: string; color: string; x: number; y: number };
export const REGIONES: Record<string, Region> = {
  "00-condor":                { corto: "Cóndor",   color: "#7FA6FF", x: 0,    y: -10 },
  "09-clientes":              { corto: "Clientes", color: "#3FD9C5", x: -330, y: -105 },
  "03-reglas-de-trabajo":     { corto: "Reglas",   color: "#FFB65C", x: -300, y: 140 },
  "02-errores":               { corto: "Errores",  color: "#FF7A7A", x: -125, y: -225 },
  "04-cerebros":              { corto: "Temas",    color: "#62E6A0", x: 320,  y: -110 },
  "01-metodo-y-aprendizajes": { corto: "Métodos",  color: "#A99BFF", x: 290,  y: 150 },
  "05-medula":                { corto: "Medula",   color: "#FF8FDA", x: 125,  y: -225 },
  "06-estudio-video":         { corto: "Video",    color: "#5CC8FF", x: -105, y: 215 },
  "08-skills":                { corto: "Skills",   color: "#9AA6C4", x: 0,    y: 345 },
};
const OTRA: Region = { corto: "Otras", color: "#9AA6C4", x: 0, y: 345 };
export const regionDe = (ruta: string): string => ruta.split("/")[0];
export const infoRegion = (id: string): Region => REGIONES[id] ?? OTRA;

const sinCorreo = (s: string | null | undefined) => (s ?? "").replace(/\s*<.*>/, "").trim();

/**
 * Quién subió la nota. Las 661 del 20-dic llegaron por la importación del vault: su autor original no quedó registrado
 * (el git tenía una sola cuenta), así que se dicen «importadas» y no se le atribuyen a quien las importó.
 */
export function autoria(n: Pick<NotaFila, "creado_por" | "actualizado_por" | "origen">) {
  const creador = sinCorreo(n.creado_por), editor = sinCorreo(n.actualizado_por);
  return {
    importada: n.origen === "importada",
    /** Quien creó la nota (null si es una importada). */
    creador: n.origen === "importada" ? null : creador || null,
    /** Quien editó por última vez, solo si es otra persona distinta del creador. */
    editor: editor && editor !== creador ? editor : null,
  };
}

/** Texto corto para listas y fichas: «subida por Max · editada por Iván» / «importada del vault». */
export function textoAutoria(n: Pick<NotaFila, "creado_por" | "actualizado_por" | "origen">) {
  const a = autoria(n);
  return [a.importada ? "importada del vault" : a.creador ? `subida por ${a.creador}` : null, a.editor ? `editada por ${a.editor}` : null].filter(Boolean).join(" · ");
}

/** Todo lo editado antes de este momento fue parte de la importación inicial del vault (20 y 21-dic-2026) y no cuenta como actividad. */
export const CORTE_IMPORTACION = "2026-12-22T00:00:00Z";

/** Fecha de Postgres/PostgREST a milisegundos, venga con «T» o con espacio y con zona «+00» o «+00:00». */
export function aMs(iso: string): number {
  return new Date(iso.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00")).getTime();
}

/** «hace 5 min», «hace 3 h», «ayer», «hace 4 días», o la fecha si pasó más de un mes. */
export function haceTiempo(iso: string): string {
  const s = Math.max(0, (Date.now() - aMs(iso)) / 1000);
  if (s < 90) return "ahora mismo";
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  const d = Math.round(s / 86400);
  if (d === 1) return "ayer";
  if (d < 31) return `hace ${d} días`;
  return new Date(iso).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
}
