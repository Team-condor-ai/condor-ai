import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { pedirEstadoCerebro, type EstadoCerebro } from "./estadoCerebro";

/**
 * Aviso fijo en todo el portal del equipo hasta que el Claude de la persona consulte el cerebro por primera vez.
 * No se puede cerrar: desaparece solo cuando `ultimo_uso` deja de ser nulo (la función del MCP lo marca en cada uso).
 */
export function AvisoCerebro() {
  const [estado, setEstado] = useState<EstadoCerebro | null>(null);

  const revisar = useCallback(() => { pedirEstadoCerebro().then((j) => setEstado(j as EstadoCerebro)).catch(() => { /* sin red o sin permiso: no molestamos con un aviso falso */ }); }, []);
  useEffect(() => {
    revisar();
    const cada = window.setInterval(revisar, 60_000);
    window.addEventListener("focus", revisar);
    return () => { window.clearInterval(cada); window.removeEventListener("focus", revisar); };
  }, [revisar]);

  if (!estado || estado.ultimo_uso) return null;
  const sinToken = !estado.tiene;
  return (
    <div className="cb-aviso" role="status">
      <div className="cb-aviso-ico" aria-hidden="true">!</div>
      <div className="cb-aviso-txt">
        <strong>{sinToken ? "Tu Claude todavía no está conectado al Cerebro del equipo." : "Generaste tu token, pero tu Claude aún no lo usa."}</strong>
        <span>{sinToken
          ? " Sin esto trabaja sin las reglas, los errores y las skills compartidas, y lo que aprende no le llega a nadie más. Son dos minutos."
          : " Pega el comando en tu terminal y comprueba con «claude mcp list» que diga Connected. Este aviso se va solo cuando tu Claude haga su primera consulta."}</span>
      </div>
      <Link className="btn solido" to="/acceso/biblioteca?tab=cerebro&conectar=1">{sinToken ? "Conectar ahora" : "Ver el comando"}</Link>
    </div>
  );
}
