import { CambiarClave } from "./CambiarClave";
import { MarcoAcceso } from "./Marco";

/** Pantalla completa que ve quien entró con una clave temporal o con código sin tener contraseña: elige la suya y sigue. */
export function ForzarCambio({ email }: { email: string }) {
  return (
    <MarcoAcceso conSalir titulo="Crea tu contraseña" bajada={<b>{email}</b>}>
      <CambiarClave titulo="" />
    </MarcoAcceso>
  );
}
