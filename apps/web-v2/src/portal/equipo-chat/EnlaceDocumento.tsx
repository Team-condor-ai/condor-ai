import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Ico } from "../disenio/iconos";
import { sb } from "../lib/supabase";

/** En la ficha de una tarea: abre su documento y su chat, si tiene canal y yo participo. */
export function EnlaceDocumento({ tareaId }: { tareaId: string }) {
  const [canal, setCanal] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    void sb.rpc("equipo_canales_lista").then(({ data }) => {
      const k = ((data ?? []) as { id: string; tarea_id: string | null }[]).find((x) => x.tarea_id === tareaId);
      if (vivo) setCanal(k?.id ?? null);
    });
    return () => { vivo = false; };
  }, [tareaId]);
  if (!canal) return null;
  return <Link className="btn chico" to={`/acceso/chat-equipo?c=${canal}&vista=dividido`}>{Ico.documentos({ t: 14 })}Abrir documento y chat</Link>;
}
