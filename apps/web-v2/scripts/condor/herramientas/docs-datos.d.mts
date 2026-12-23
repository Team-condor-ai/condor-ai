export type FichaServicio = { traer: string[]; titulo: string; sub: string; lead: string; parr: string[]; recibes: [string, string, string][]; etapas: [string, string, string, string][]; no?: string[]; foto?: { img?: string; cap?: string; web?: string }; dentro?: { img?: string; t: string; d: string; web?: string }[] };
export const DOC: Record<string, FichaServicio>;
export const CONDICIONES: [string, string][];
