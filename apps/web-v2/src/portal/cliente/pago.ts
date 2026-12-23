import type { PagoCliente } from "./tipos";

/** Nombre real de lo que se pagó. `detalle` trae el título del cobro; el
 *  respaldo por tipo es para las filas viejas, de cuando un pago solo podía
 *  ser "setup" o "mensual". */
export function conceptoDe(p: Pick<PagoCliente, "detalle" | "tipo">) {
  const d = p.detalle?.trim();
  if (d) return d;
  if (p.tipo === "setup") return "Puesta en marcha";
  if (p.tipo === "mensual") return "Mensualidad";
  return "Servicios condor.ai";
}

/** Folio estable: el mismo pago siempre da el mismo folio, se descargue las veces que se descargue. */
export const folioDe = (p: Pick<PagoCliente, "id">) => `CO-${p.id.slice(0, 8).toUpperCase()}`;
