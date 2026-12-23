export type Caso = { slug: string; cliente: string; logo: string; rubro: string; foto: string; corto: string; metricas: [string, string][]; periodo: string; resumen: string; antes: string[]; hicimos: { t: string; d: string; img?: string; imgs?: string[]; tipo: string }[] };
export const CASOS: Caso[];
