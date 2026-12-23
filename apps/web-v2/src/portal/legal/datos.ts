import { sb } from "../lib/supabase";
import { VERSION, documentosDe, textoPlano, type PaisId, type ServicioId } from "../../legal/contenido.mjs";

/**
 * Términos del cliente (25-oct-2026). El texto está en `src/legal/contenido.mjs`; qué le toca a cada empresa y si ya
 * aceptó la versión vigente se decide en `terminos.ts`.
 */
export type Aceptacion = { version: string; servicio: ServicioId; pais: PaisId; huella: string; ip: string | null; navegador: string | null; aceptado_en: string };
export type Cancelacion = {
  id: number; cliente_id: string; canal: "portal" | "chat" | "correo" | "whatsapp"; motivo: string | null;
  solicitada_en: string; termina_el: string; registrada_por: string;
  confirmada_en: string | null; entregado_en: string | null; anulada_en: string | null;
};
/** SHA-256 del texto exacto que el cliente tuvo a la vista: prueba de qué aceptó. */
export async function huellaDe(servicio: ServicioId, pais: PaisId) {
  const bytes = new TextEncoder().encode(textoPlano(documentosDe(servicio, pais)));
  const h = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function aceptar(clienteId: string, servicio: ServicioId, pais: PaisId) {
  const huella = await huellaDe(servicio, pais);
  const { error } = await sb.rpc("aceptar_terminos", { p_version: VERSION, p_servicio: servicio, p_pais: pais, p_huella: huella, p_cliente: clienteId });
  if (error) throw new Error(error.message);
}

export async function cancelar(clienteId: string, motivo: string) {
  const { data, error } = await sb.rpc("solicitar_cancelacion", { p_motivo: motivo, p_cliente: clienteId });
  if (error) throw new Error(error.message);
  return data as Cancelacion;
}

/** Fecha límite de entrega: 10 días hábiles después del término (lunes a viernes; los festivos se informan aparte). */
export function entregaLimite(terminaEl: string) {
  const d = new Date(terminaEl + "T12:00:00");
  let n = 0;
  while (n < 10) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n++; }
  return d;
}

export const fechaLarga = (x: string | Date) =>
  (typeof x === "string" ? new Date(x.length === 10 ? x + "T12:00:00" : x) : x).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" });
