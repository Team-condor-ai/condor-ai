import type { ReactNode } from "react";
import { salir } from "./sesion";

/**
 * El marco de todas las pantallas de entrada: foto a pantalla completa y una tarjeta centrada.
 * Login, 2 pasos y cambio de contraseña usan este mismo marco, para que ninguna quede distinta.
 * `interno` solo cambia la foto y los textos: quién es del equipo lo decide la base (`es_admin`), no esta pantalla.
 */
export function MarcoAcceso({ titulo, bajada, interno = false, ancho = false, conSalir = false, pie, children }: {
  titulo: string; bajada?: ReactNode; interno?: boolean; ancho?: boolean; conSalir?: boolean; pie?: ReactNode; children: ReactNode;
}) {
  return (
    <div className={interno ? "acceso acceso-interno" : "acceso"}>
      <div className={ancho ? "acceso-tarjeta acceso-ancha" : "acceso-tarjeta"}>
        <a className="acceso-logo" href="/" aria-label="Ir al inicio de Cóndor">
          <img src="/condor/marca/condor-logo-horizontal.svg" alt="condor.ai" width="106" height="22" />
        </a>
        <h1>{titulo}</h1>
        {bajada && <p className="acceso-bajada">{bajada}</p>}
        {children}
        {conSalir && <p className="acceso-pie"><button type="button" className="enlace-fuerte" onClick={() => void salir()}>Salir</button></p>}
      </div>
      {pie && <div className="acceso-fuera">{pie}</div>}
    </div>
  );
}
