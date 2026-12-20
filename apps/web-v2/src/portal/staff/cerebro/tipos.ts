export type NotaFila = {
  ruta: string; nombre: string; descripcion: string; tipo: Tipo; fecha: string; estado: "vigente" | "historial";
  version: number; actualizado_por: string | null; actualizado_en: string;
};
export type NotaCompleta = NotaFila & { fuente: string; etiquetas: string[]; cuerpo: string };
export type Tipo = "feedback" | "project" | "reference" | "user";
export type Resultado = { ruta: string; nombre: string; descripcion: string; tipo: Tipo; fecha: string; estado: string; fragmento: string };

export const COLS = "ruta,nombre,descripcion,tipo,fecha,estado,version,actualizado_por,actualizado_en";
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
  { id: "07-optimizo-marca", texto: "Optimizo" },
  { id: "08-skills", texto: "Skills (manuales)" },
];
export const nombreCarpeta = (id: string) => CARPETAS.find((c) => c.id === id)?.texto ?? id;

/** Lo que nunca debe quedar en una nota. El servidor lo vuelve a revisar: esto solo avisa antes. */
const SECRETOS: [RegExp, string][] = [
  [/pit-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i, "un token privado de GoHighLevel"],
  [/\bsk-[A-Za-z0-9_-]{20,}/, "una clave tipo sk-…"],
  [/\bsb_secret_[A-Za-z0-9_-]{10,}/, "una clave secreta de Supabase"],
  [/\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/, "un JWT"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "un token de GitHub"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "una llave privada"],
  [/\b(?:contraseña|password|passwd)\s*[:=]\s*["']?(?=[^\s"'<>`]*\d)(?=[^\s"'<>`]*[A-Za-z])[^\s"'<>`/…]{8,}/i, "una contraseña en claro"],
];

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
  if (!b.fuente.trim()) e.push("Di de dónde sale el dato (reunión, prueba, commit, enlace).");
  for (const [re, que] of SECRETOS)
    if (re.test(`${b.cuerpo}\n${b.descripcion}\n${b.fuente}`)) e.push(`Parece contener ${que}. Las claves van en Biblioteca → Passwords, nunca en una nota.`);
  return e;
}
