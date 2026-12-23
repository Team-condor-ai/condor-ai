import { sb } from "./supabase";

/** `clave: null` = ya entraba a otra empresa: se le sumó esta y su contraseña sigue siendo la misma. */
export type ResultadoAcceso = { clave: string | null; nuevo: boolean };
export type AccesoCliente = { cliente_id: string; nombre?: string; cargo?: string; puede_ver_pagos: boolean };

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
 * cuenta y cada vez. La función verifica que quien llama sea del equipo y acabe de confirmar con
 * su código de 2 pasos (`useConfirmacion2fa`): sin eso responde 403.
 * La clave se muestra una sola vez: al entrar, la persona activa su 2FA y elige la suya.
 */
export async function darAcceso(email: string, rol: "equipo", nombre?: string): Promise<ResultadoAcceso> {
  return pedirAcceso({ email, rol, nombre, accion: "crear" });
}

/** Suma a una persona a una empresa. Solo el equipo puede hacerlo: no hay registro ni invitaciones de clientes. */
export async function sumarPersona(email: string, a: AccesoCliente): Promise<ResultadoAcceso> {
  return pedirAcceso({ email, rol: "cliente", accion: "crear", ...a });
}

/** Clave temporal nueva para alguien que ya tiene acceso a esa empresa. */
export async function restablecerPersona(email: string, cliente_id: string): Promise<ResultadoAcceso> {
  return pedirAcceso({ email, rol: "cliente", accion: "restablecer", cliente_id });
}

async function pedirAcceso(body: Record<string, unknown>): Promise<ResultadoAcceso> {
  const { data, error } = await sb.functions.invoke("crear-acceso", { body });
  if (error) throw new Error(await detalle(error));
  const r = data as { clave: string | null; nuevo?: boolean };
  return { clave: r.clave, nuevo: Boolean(r.nuevo) };
}

/** Borra el 2FA de alguien que cambió o perdió el teléfono; al entrar lo vuelve a activar. */
export async function reiniciarDosPasos(email: string): Promise<void> {
  const { error } = await sb.functions.invoke("crear-acceso", { body: { email, accion: "reiniciar_2fa" } });
  if (error) throw new Error(await detalle(error));
}

/** Borra la cuenta de quien ya no pertenece a ninguna empresa (si le queda otra, o es del equipo, no la toca). */
export async function quitarAcceso(email: string): Promise<void> {
  const { error } = await sb.functions.invoke("crear-acceso", { body: { email, rol: "cliente", accion: "quitar" } });
  if (error) throw new Error(await detalle(error));
}
