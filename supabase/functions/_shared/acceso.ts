/**
 * Quién puede llamar a una función (25-dic-2026).
 *
 * Las funciones que usan service_role se saltan RLS, así que tienen que preguntar ellas. Dos reglas:
 *  · Equipo: estar en `admins` Y haber pasado el código de 2 pasos (aal2), igual que `es_admin()` en la base.
 *  · Cliente: se le pregunta a la base con SU sesión (`cliente_ve_pagos`), para que la regla —2FA, membresía
 *    activa, permiso de pagos, empresa vigente— viva en un solo lugar.
 */

export const FALTA_2FA = "Verifica tu código de 2 pasos y vuelve a intentar.";

/** Nivel de la sesión según su JWT. Llamar solo después de `auth.getUser()`, que es quien valida la firma. */
export function nivelSesion(authorization: string): string {
  try {
    const p = authorization.replace(/^Bearer\s+/i, "").split(".")[1];
    const txt = atob(p.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(p.length / 4) * 4, "="));
    return String(JSON.parse(txt).aal || "");
  } catch { return ""; }
}

/** `sbSesion` es el cliente con el JWT de la persona, nunca el de service_role. Ante cualquier duda, no. */
export async function puedePagarPor(
  sbSesion: { rpc: (f: string, a: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }> },
  clienteId: string,
): Promise<boolean> {
  const { data, error } = await sbSesion.rpc("cliente_ve_pagos", { c: clienteId });
  return !error && data === true;
}
