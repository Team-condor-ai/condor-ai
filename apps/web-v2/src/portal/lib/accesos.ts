import { sb } from "./supabase";

export type ResultadoAcceso = { clave: string; nuevo: boolean };

/** Lee el mensaje de error que devuelve la función (si no, queda el genérico del cliente). */
async function detalle(error: { message: string }): Promise<string> {
  try {
    const j = await (error as unknown as { context?: Response }).context?.json();
    if (j?.error) return j.error;
  } catch { /* sin cuerpo */ }
  return error.message;
}

/**
 * Le da acceso al portal a alguien (o se lo restablece) con una clave temporal aleatoria, distinta para cada
 * cuenta y cada vez. La función verifica que quien llama sea del equipo y haya pasado el 2FA.
 * La clave se muestra una sola vez: al entrar, la persona elige la suya y activa su 2FA.
 */
export async function darAcceso(email: string, rol: "equipo" | "cliente", nombre?: string): Promise<ResultadoAcceso> {
  const { data, error } = await sb.functions.invoke("crear-acceso", { body: { email, rol, nombre, accion: "crear" } });
  if (error) throw new Error(await detalle(error));
  return { clave: (data as { clave: string }).clave, nuevo: Boolean((data as { nuevo?: boolean }).nuevo) };
}

/** Borra el 2FA de alguien que cambió o perdió el teléfono; al entrar lo vuelve a activar. */
export async function reiniciarDosPasos(email: string): Promise<void> {
  const { error } = await sb.functions.invoke("crear-acceso", { body: { email, accion: "reiniciar_2fa" } });
  if (error) throw new Error(await detalle(error));
}

/** Borra el usuario de acceso de un cliente eliminado (la función se niega si el correo es del equipo). */
export async function quitarAcceso(email: string): Promise<void> {
  await sb.functions.invoke("crear-acceso", { body: { email, rol: "cliente", accion: "quitar" } });
}
