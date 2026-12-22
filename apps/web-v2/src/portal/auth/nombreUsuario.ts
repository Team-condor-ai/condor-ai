import { useEffect, useState } from "react";
import { sb } from "../lib/supabase";
import { useSesion } from "./sesion";

/**
 * El nombre real de quien usa el portal del EQUIPO (`admins.nombre`), para saludarlo: los correos dan
 * «j.ignaciomunozsilva» y saludar con eso es peor que no usar el nombre. El de un cliente viene en `cliente_resumen`.
 * Devuelve `null` mientras carga o si no hay nombre: el saludo funciona igual sin él.
 */
export function useNombreUsuario(): string | null {
  const { email } = useSesion();
  const [nombre, setNombre] = useState<string | null>(null);
  useEffect(() => {
    if (!email) return;
    let vivo = true;
    void sb.from("admins").select("nombre").eq("email", email).maybeSingle().then(({ data }) => { if (vivo) setNombre((data as { nombre: string | null } | null)?.nombre || null); });
    return () => { vivo = false; };
  }, [email]);
  return nombre;
}
