import { VERSION, paisDeMoneda, servicioDeLinea, type PaisId, type ServicioId } from "../../legal/contenido.mjs";
import { useEmpresa } from "../cliente/empresa";

/** Los términos de la empresa abierta en el portal del cliente: servicio por su línea, país por su moneda. */
export function useTerminos() {
  const { empresa, resumen, recargarResumen } = useEmpresa();
  const servicio = servicioDeLinea(resumen.linea), pais = paisDeMoneda(resumen.moneda);
  const u = resumen.terminos;
  return {
    clienteId: empresa.id, servicio, pais, plan: resumen.plan, proximoCobro: resumen.proximo_cobro,
    /** Aceptar y cancelar comprometen a la empresa: solo la persona encargada de pagos. */
    encargado: empresa.puede_ver_pagos,
    ultima: u && { ...u, servicio: u.servicio as ServicioId, pais: u.pais as PaisId },
    // Al día = aceptó esta versión para su servicio y país actuales (si cambia de servicio o de país, se le vuelve a pedir).
    alDia: !!u && u.version === VERSION && u.servicio === servicio && u.pais === pais,
    cancelacion: resumen.cancelacion,
    recargar: recargarResumen,
  };
}
