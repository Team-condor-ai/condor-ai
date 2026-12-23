import { CONDICIONES } from "../../../scripts/condor/herramientas/docs-datos.mjs";
import { useEffect, useState } from "react";
import { sb } from "../lib/supabase";
import { type Cotizacion, type Doc, calcular, enDias, iso } from "./tipos";
import type { Lead } from "../staff/leadsTipos";

const PAIS: Record<string, string> = { CL: "CLP", CHILE: "CLP", CO: "COP", COLOMBIA: "COP", PE: "PEN", "PERÚ": "PEN", PERU: "PEN", MX: "MXN", "MÉXICO": "MXN", MEXICO: "MXN", AR: "ARS", ARGENTINA: "ARS" };

/** En Chile se cotiza neto más IVA (Max, 23-dic-2026); fuera de Chile se emite factura de exportación. */
export const impuestoDe = (moneda: string, pct: number): Doc["impuesto"] => ({ modo: moneda === "CLP" || moneda === "UF" ? "mas" : "no", pct });

export const GENERALES = ["Pago | Mensual, por adelantado.", ...CONDICIONES.map(([t, x]) => `${t} | ${x.replace(", salvo que la propuesta indique otra cosa", "")}`)];

export function docNuevo(responsable: Doc["responsable"], lead?: Partial<Lead>): Doc {
  const moneda = PAIS[(lead?.pais ?? "CL").trim().toUpperCase()] ?? "CLP";
  return {
    empresa: lead?.negocio ?? "", contacto: lead?.nombre ?? "", cargo: "", email: lead?.email ?? "", whatsapp: lead?.whatsapp ?? "",
    moneda, impuesto: impuestoDe(moneda, 19), portada: "one", titulo: null, intro: null, items: [], conjunto: null, descuento: null, meses: [],
    condiciones: [...GENERALES],
    detalle: true, fecha: iso(new Date()), valida_hasta: enDias(15), responsable,
  };
}

export function columnas(d: Doc) {
  const t = calcular(d);
  return { doc: d, empresa: d.empresa.trim(), moneda: d.moneda, total_unico: t.unico.total, total_mensual: t.mensual.total, valida_hasta: d.valida_hasta || null, responsable: d.responsable.nombre || null };
}

export async function crear(d: Doc, enlaces: { lead_id?: number | null; cliente_id?: string | null } = {}): Promise<string> {
  const { data, error } = await sb.from("cotizaciones").insert({ ...columnas(d), ...enlaces }).select("id").single();
  if (error) throw new Error("No se pudo crear la cotización: " + error.message);
  return (data as { id: string }).id;
}

export async function mover(id: string, accion: "publicar" | "enviar" | "anular", canal = ""): Promise<Cotizacion> {
  const { data, error } = await sb.rpc("cotizacion_mover", { p_id: id, p_accion: accion, p_canal: canal });
  if (error) throw new Error(error.message);
  window.dispatchEvent(new Event("cotizaciones:cambio"));
  return data as Cotizacion;
}

/** Respuestas de clientes que nadie del equipo ha abierto: el número del menú. */
export function usePorRevisar(activo: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!activo) return;
    let vivo = true;
    const contar = () => void sb.from("cotizaciones").select("id", { count: "exact", head: true }).eq("por_revisar", true).then(({ count }) => { if (vivo) setN(count ?? 0); });
    contar();
    const t = window.setInterval(contar, 120000);
    window.addEventListener("cotizaciones:cambio", contar); window.addEventListener("focus", contar);
    return () => { vivo = false; window.clearInterval(t); window.removeEventListener("cotizaciones:cambio", contar); window.removeEventListener("focus", contar); };
  }, [activo]);
  return n;
}
