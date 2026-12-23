import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { sb } from "../lib/supabase";
import type { Empresa, Resumen } from "./tipos";

/**
 * De qué empresa son los datos en pantalla.
 *
 * Ninguna pantalla del cliente consulta tablas ni decide permisos: pide por función, siempre con el id de la empresa
 * elegida, y la base responde o rechaza según la membresía. Lo que se oculta acá es solo para no mostrar puertas
 * cerradas. Si el acceso cambia con el portal abierto (se pausa la empresa, se quita el permiso de pagos), la
 * próxima lectura falla y `revisarAcceso` vuelve a preguntar qué puede ver.
 */
export type Acceso = {
  empresa: Empresa; empresas: Empresa[]; resumen: Resumen;
  elegir: (id: string) => void; revisarAcceso: () => void; recargarResumen: () => Promise<void>;
};
const Contexto = createContext<Acceso | null>(null);
export const EmpresaProvider = Contexto.Provider;

export function useEmpresa(): Acceso {
  const a = useContext(Contexto);
  if (!a) throw new Error("useEmpresa debe usarse dentro del portal del cliente");
  return a;
}

const NO_CARGO = "No pudimos cargar esto. Revisa tu conexión e inténtalo de nuevo.";

export function useMisEmpresas() {
  const [empresas, setEmpresas] = useState<Empresa[] | null>(null);
  const [error, setError] = useState("");
  const recargar = useCallback(async () => {
    const { data, error: e } = await sb.rpc("mis_empresas");
    if (e) { setError(NO_CARGO); return; }
    setError(""); setEmpresas((data ?? []) as Empresa[]);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void recargar();
    // Al volver a la pestaña se confirma que el acceso siga vigente.
    const alVolver = () => { if (document.visibilityState === "visible") void recargar(); };
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, [recargar]);
  return { empresas, error, recargar };
}

type Lectura = "cliente_cobros" | "cliente_pagos" | "cliente_avance" | "cliente_archivos" | "cliente_reuniones" | "cliente_cotizaciones";

/** Lee una lista de la empresa elegida. `activo: false` no la pide (p. ej. pagos, sin permiso). */
export function useLista<T>(funcion: Lectura, activo = true) {
  const { empresa, revisarAcceso } = useEmpresa();
  const [datos, setDatos] = useState<T[] | null>(null);
  const [error, setError] = useState("");
  const [vuelta, setVuelta] = useState(0);
  const id = empresa.id;
  useEffect(() => {
    if (!activo) return;
    let vivo = true;
    void sb.rpc(funcion, { p_cliente: id }).then(({ data, error: e }) => {
      if (!vivo) return;
      if (e) { if (e.code === "42501") revisarAcceso(); setError(NO_CARGO); setDatos(null); return; }
      setError(""); setDatos((data ?? []) as T[]);
    });
    return () => { vivo = false; };
  }, [funcion, id, activo, vuelta, revisarAcceso]);
  return { datos, error, cargando: activo && !datos && !error, recargar: () => setVuelta((v) => v + 1) };
}

/** La última empresa elegida se recuerda en este navegador. Si ya no es suya, simplemente no se encuentra. */
const LLAVE = "portal:empresa";
export const empresaGuardada = () => { try { return localStorage.getItem(LLAVE); } catch { return null; } };
export const guardarEmpresa = (id: string) => { try { localStorage.setItem(LLAVE, id); } catch { /* modo privado */ } };
