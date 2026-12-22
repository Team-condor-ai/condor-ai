import { EMPRESA } from "../../legal/contenido.mjs";
import { MarcoAcceso } from "./Marco";

/** Contacto fijo: no lee ni escribe nada en la base. Lo usan las pantallas de quien no puede entrar. */
export function ContactoCondor({ mensaje }: { mensaje: string }) {
  return (
    <div className="acceso-contacto">
      <a className="btn solido" href={`https://wa.me/${EMPRESA.whatsapp}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
      <a className="btn" href={`mailto:${EMPRESA.correo}?subject=${encodeURIComponent(mensaje)}`}>Enviar un correo</a>
    </div>
  );
}

/** Cuenta que no es del equipo ni de ninguna empresa, o sin respuesta de la base. */
export function SinAcceso({ error }: { error: boolean }) {
  return error ? (
    <MarcoAcceso titulo="No pudimos abrir tu portal" bajada="Puede ser tu conexión o algo de nuestro lado. Vuelve a intentar en un momento." conSalir>
      <button className="btn solido" onClick={() => location.reload()}>Volver a intentar</button>
    </MarcoAcceso>
  ) : (
    <MarcoAcceso titulo="Tu cuenta no tiene una empresa asociada" bajada="Pídele al equipo de Cóndor que te dé acceso a la tuya." conSalir>
      <ContactoCondor mensaje="Hola, necesito acceso al portal de mi empresa." />
    </MarcoAcceso>
  );
}
