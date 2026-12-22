import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { sb } from "../lib/supabase";

type Origen = { privado: boolean; canal_id: string | null; canal: string | null; mensaje_id: string | null; estado: "vigente" | "editado" | "eliminado" };

/**
 * En una nota del cerebro que nació en el chat: de dónde viene. La base solo dice cuál es el canal a quien está en
 * él; al resto le dice que fue una conversación privada, sin nombrarla.
 */
export function OrigenNota({ ruta }: { ruta: string }) {
  const [o, setO] = useState<Origen | null>(null);
  useEffect(() => {
    let vivo = true;
    void sb.rpc("equipo_origen_nota", { r: ruta }).then(({ data }) => { if (vivo) setO((data ?? null) as Origen | null); });
    return () => { vivo = false; };
  }, [ruta]);
  if (!o) return null;
  return (
    <p className="cb-autoria">
      Viene del chat del equipo: {o.canal_id && o.estado !== "eliminado"
        ? <Link to={`/acceso/chat-equipo?c=${o.canal_id}${o.mensaje_id ? `&m=${o.mensaje_id}` : ""}`}>{o.canal}</Link>
        : o.canal ?? (o.privado ? "una conversación privada" : "un canal que ya no existe")}.
      {o.estado === "editado" && " El mensaje se editó después de registrarlo."}
      {o.estado === "eliminado" && " El original se eliminó."}
    </p>
  );
}
