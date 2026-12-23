// GENERADO por scripts/sincronizar-reglas.mjs desde supabase/functions/_shared/reglas-cerebro.ts. No lo edites aquí.
// Reglas de subida del Cerebro: UNA sola fuente, usada por el servidor (mcp-cerebro) y copiada al portal.
// No uses APIs de Deno ni imports aquí. La copia del portal se genera con `node scripts/sincronizar-reglas.mjs`.

export const CARPETAS = ["00-condor", "01-metodo-y-aprendizajes", "02-errores", "03-reglas-de-trabajo", "04-cerebros",
  "05-medula", "06-estudio-video", "08-skills", "09-clientes"];

/** Tipos que admite cada carpeta al crear una nota nueva (las que no aparecen aceptan cualquiera menos «user»). */
export const TIPOS_POR_CARPETA: Record<string, string[]> = {
  "02-errores": ["feedback"],
  "03-reglas-de-trabajo": ["feedback"],
  "09-clientes": ["project", "feedback"],
  "01-metodo-y-aprendizajes": ["reference", "feedback"],
};

/** Claves de siempre: bloquean en toda nota, también en las skills. */
export const SECRETOS_BASE: [RegExp, string][] = [
  [/pit-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i, "token privado de GoHighLevel (pit-…)"],
  [/\bsk-[A-Za-z0-9_-]{20,}/, "clave tipo sk-…"],
  [/\bsb_secret_[A-Za-z0-9_-]{10,}/, "clave secreta de Supabase"],
  [/\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/, "JWT (clave o sesión)"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "token de GitHub"],
  [/\bAKIA[0-9A-Z]{16}\b/, "clave de AWS"],
  [/\bxox[abp]-[A-Za-z0-9-]{10,}/, "token de Slack"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "llave privada"],
  [/\b(?:contraseña|password|passwd)\s*[:=]\s*["']?(?=[^\s"'<>`]*\d)(?=[^\s"'<>`]*[A-Za-z])[^\s"'<>`/…]{8,}/i, "contraseña escrita en claro"],
];

/** Claves que usamos nosotros. Bloquean en las notas del equipo (la documentación ajena de 08-skills puede traer ejemplos). */
export const SECRETOS_EXTRA: [RegExp, string][] = [
  [/\bsbp_[A-Za-z0-9]{20,}/, "token personal de Supabase (sbp_…)"],
  [/\bcc_[A-Za-z0-9]{24,}/, "token personal del cerebro (cc_…)"],
  [/\bAIza[0-9A-Za-z_-]{30,}/, "clave de Google (AIza…)"],
  [/\bEAA[A-Za-z0-9]{40,}/, "token de Meta (EAA…)"],
  [/postgres(?:ql)?:\/\/[^:\s/@]+:[^@\s]{3,}@/i, "cadena de conexión a la base con usuario y clave"],
  [/\bBearer\s+[A-Za-z0-9._-]{30,}/, "token Bearer"],
];

export const SECRETOS: [RegExp, string][] = [...SECRETOS_BASE, ...SECRETOS_EXTRA];

export const MAX_BYTES_NOTA = 200_000;   // sobre esto no se guarda
export const AVISO_BYTES_NOTA = 60_000;  // sobre esto se avisa

/** ¿La edición apila capas «Actualización AAAA-MM-DD» en vez de reemplazar lo que cambió? */
export const APILA_ACTUALIZACION = /(^|\n)\s*(#{1,6}\s*|\*\*|-\s*)?Actualizaci[oó]n\s*(del?\s*)?\d{1,4}[-/]\d{1,2}[-/]\d{1,4}/i;

export const sinFuente = (f?: string | null) => !f || f.trim() === "" || f.trim().toLowerCase() === "no registrada";
export const tipoCompatible = (carpeta: string, tipo: string) => !TIPOS_POR_CARPETA[carpeta] || TIPOS_POR_CARPETA[carpeta].includes(tipo);
