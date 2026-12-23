/**
 * Confirmación con 2FA justo antes de una acción sensible (25-dic-2026).
 *
 * El código lo valida Supabase Auth desde el navegador; aquí se le pregunta a la base si ESTA sesión lo verificó
 * después de pedir la confirmación (`emitir_permiso`, 20261225g). El permiso sirve una vez, para una acción y una cuenta.
 * Por estas funciones no pasa ningún código, así que tampoco puede quedar en un log.
 */

const MOTIVOS: Record<string, string> = {
  falta_confirmacion: "Confirma con tu código de 2 pasos para continuar.",
  confirmacion_vencida: "La confirmación venció. Escribe un código nuevo.",
  no_autorizado: "No tienes permiso para hacer esto.",
};

/** Sesión del JWT. Llamar solo después de `auth.getUser()`, que es quien valida la firma. */
function idSesion(authorization: string): string | null {
  try {
    const p = authorization.replace(/^Bearer\s+/i, "").split(".")[1];
    const txt = atob(p.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(p.length / 4) * 4, "="));
    return String(JSON.parse(txt).session_id || "") || null;
  } catch { return null; }
}

/** `sb` es el cliente de service_role. Ante cualquier duda, no hay permiso. */
export async function emitirPermiso(
  sb: { rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown; error: { message: string } | null }> },
  authorization: string,
  usuario: string,
  accion: "cambiar_clave" | "reiniciar_2fa" | "crear_acceso",
  objetivo: string | null,
): Promise<{ permiso: string } | { error: string; motivo: string }> {
  const { data, error } = await sb.rpc("emitir_permiso", { p_sesion: idSesion(authorization), p_usuario: usuario, p_accion: accion, p_objetivo: objetivo });
  if (error) console.error("[emitir_permiso]", error.message);
  const r = (data ?? {}) as { permiso?: string; error?: string };
  if (!error && r.permiso) return { permiso: r.permiso };
  const motivo = r.error ?? "falta_confirmacion";
  return { error: MOTIVOS[motivo] ?? MOTIVOS.falta_confirmacion, motivo };
}
