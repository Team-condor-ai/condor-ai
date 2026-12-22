/**
 * Lo que el portal del cliente recibe, columna por columna (funciones `mis_empresas` y `cliente_*` de la base).
 * Son tipos propios a propósito: los de `staff/tipos` describen las tablas completas, con campos internos.
 */
export type Empresa = { id: string; negocio: string; estado: "activa" | "pausada"; puede_ver_pagos: boolean };

export type Resumen = {
  id: string; negocio: string | null; persona: string | null; linea: string | null; plan: string | null; concepto: string | null;
  moneda: string | null; web_url: string | null; telefono: string | null; puede_ver_pagos: boolean; proximo_cobro: string | null;
  terminos: { version: string; servicio: string; pais: string; aceptado_en: string } | null;
  cancelacion: { solicitada_en: string; termina_el: string; entregado_en: string | null } | null;
};

export type CobroCliente = { id: string; numero: number; tipo: "unico" | "mensual"; titulo: string | null; monto: number; moneda: string; estado: string; proximo_cobro: string | null };
export type PagoCliente = {
  id: string; cobro_id: string | null; tipo: string; detalle: string | null; monto: number; moneda: string; estado: string; fecha: string | null; creado_en: string;
  metodo: string | null; periodo: string | null; operacion: string | null; reembolsado: number;
};
export type Hito = { id: string; titulo: string; detalle: string | null; estado: "pendiente" | "en_curso" | "listo"; fecha: string | null };
export type Archivo = { id: string; titulo: string; archivo: string; ruta: string; tipo: string | null; bytes: number | null; creado_en: string };
export type ReunionCliente = { id: string; titulo: string; fecha_hora: string; duracion_min: number | null; meet_url: string | null };
export type CotizacionCliente = { id: string; numero: string | null; estado: "enviada" | "cambios" | "aceptada"; servicios: string[]; valida_hasta: string | null; aceptada_en: string | null; token: string | null };

export const LINEA: Record<string, string> = { sites: "Cóndor Sites", ecommerce: "Cóndor Ecommerce", crm: "Cóndor CRM" };
export const nombreCobro = (c: Pick<CobroCliente, "titulo" | "numero">) => c.titulo?.trim() || `Cobro ${c.numero}`;

/** Rutas del portal del cliente. Todas cuelgan de /acceso/cliente para no compartir ninguna con el equipo. */
export const RUTA = {
  inicio: "/acceso/cliente/inicio", proyecto: "/acceso/cliente/proyecto", pagos: "/acceso/cliente/pagos", reuniones: "/acceso/cliente/reuniones",
  cotizaciones: "/acceso/cliente/cotizaciones", hablar: "/acceso/cliente/hablar", cuenta: "/acceso/cliente/cuenta",
} as const;
