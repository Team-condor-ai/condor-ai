import { useSesion } from "../auth/sesion";
import { ConversacionActiva } from "../chat/Conversacion";
import { useEmpresa } from "./empresa";

/**
 * «Hablar con una persona del equipo»: el canal de la empresa con Cóndor. Lo ven todas las personas de la empresa y
 * nadie de otra. No tiene relación con el chat interno del equipo (`equipo-chat/`), que ni se descarga acá.
 */
export function Hablar() {
  const { email } = useSesion();
  const { empresa, resumen } = useEmpresa();
  return (
    <>
      <div className="barra"><h1>Hablar con una persona del equipo</h1></div>
      <div className="cuerpo chat-pagina">
        <ConversacionActiva clienteId={empresa.id} soyEquipo={false} yo={email} nombreYo={resumen.persona || empresa.negocio}
          titulo="Equipo Cóndor" subtitulo="Te responde una persona, normalmente el mismo día hábil." />
      </div>
    </>
  );
}
