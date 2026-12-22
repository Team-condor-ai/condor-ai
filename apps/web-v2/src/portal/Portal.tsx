import { Suspense, lazy } from "react";

// El CSS del ERP de Planeta, copiado sin tocar. Se importa SOLO acá y no en
// main.tsx a propósito: define variables globales (--fondo, --texto…) y un
// `body` con su propia tipografía y color, así que cargarlo en el sitio
// público le cambiaría el diseño a la home. Importándolo desde el portal,
// Vite lo mete en el bundle igual, pero el acoplamiento queda declarado
// donde corresponde.
import "./disenio/estilo.css";
import "./disenio/piezas.css";
import "./disenio/portal.css";
import "./disenio/acceso.css";
import "./disenio/tema-condor.css";
import "./disenio/leads.css";
import "./disenio/dialogos.css";
import "./disenio/boveda.css";
import "./disenio/cerebro.css";
import "./disenio/cursos.css";
import "./disenio/legal.css";
import "./disenio/ranking.css";
import "./disenio/mejoras.css";
import "./disenio/chat.css";
import "./disenio/cliente.css";

import { useSesion, SesionProvider } from "./auth/sesion";
import { Login } from "./auth/Login";
import { ForzarCambio } from "./auth/ForzarCambio";
import { ActivarDosPasos, VerificarDosPasos } from "./auth/DosPasos";
import { SinAcceso } from "./auth/SinAcceso";
import { ConfirmacionProvider } from "./disenio/Confirmacion";

// DOS PORTALES QUE NO SE CONOCEN (25-dic-2026)
// Cada uno se descarga solo después de que la base dice quién entró: la sesión de un cliente nunca pide el código del
// equipo, y al revés. Comparten el diseño (`disenio/`), la entrada (`auth/`) y el chat con el cliente (`chat/`).
// ESLint impide que `cliente/` importe algo de `staff/`, `equipo-chat/` o `cotizador/`.
const PortalEquipo = lazy(() => import("./staff/PortalEquipo"));
const PortalCliente = lazy(() => import("./cliente/PortalCliente"));

const cargando = <div className="entrada-portal"><p className="vacio">Cargando…</p></div>;

/**
 * El portal completo, montado en /acceso del sitio.
 *
 * Una sola puerta: quién es del equipo y quién es cliente lo decide `mi_rol()` en Postgres, no el navegador —
 * ver el comentario en `auth/sesion.ts`.
 */
export default function Portal() {
  // El confirmador debe vivir DENTRO de `.portal-app`: sus variables de tema y
  // el scope del CSS del portal son los que garantizan contraste en oscuro.
  return <div className="portal-app"><SesionProvider><ConfirmacionProvider><PortalContenido /></ConfirmacionProvider></SesionProvider></div>;
}

function PortalContenido() {
  const s = useSesion();

  if (s.cargando) return cargando;
  if (!s.email) return <Login />;

  // 2FA obligatorio (22-dic-2026). Quien ya lo tiene, lo confirma ANTES de cambiar la clave (Supabase
  // exige aal2 para cambiar la contraseña de una cuenta con 2FA); quien no, lo activa justo después.
  if (s.tieneDosPasos && !s.dosPasosOk) return <VerificarDosPasos />;
  if (s.debeCambiarClave) return <ForzarCambio email={s.email} />;
  if (!s.tieneDosPasos || !s.dosPasosOk) return <ActivarDosPasos />;

  if (s.rol === "staff") return <Suspense fallback={cargando}><PortalEquipo correo={s.email} /></Suspense>;
  if (s.rol === "cliente") return <Suspense fallback={cargando}><PortalCliente correo={s.email} /></Suspense>;
  // Ni equipo ni cliente (o no se pudo preguntar): no se muestra ninguno de los dos.
  return <SinAcceso error={s.errorRol} />;
}
