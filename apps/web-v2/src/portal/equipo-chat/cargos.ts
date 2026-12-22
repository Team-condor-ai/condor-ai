/**
 * Cargo de cada integrante del equipo (20-dic-2026).
 *
 * VA POR NOMBRE, NO POR CORREO, Y ES A PROPÓSITO
 * ---------------------------------------------------------------------------
 * Este repositorio es público. Los nombres y cargos del equipo ya se publican
 * en la página `/equipo` del sitio (`scripts/condor/datos.mjs`), así que acá no
 * se expone nada nuevo; una tabla por correo, en cambio, dejaría a la vista
 * correos personales que no tienen por qué estar en un repo abierto.
 *
 * El nombre sale de `admins.nombre`, que el portal ya trae con `useEquipo()`.
 * Se compara sin tildes ni mayúsculas, y basta con el nombre de pila: así un
 * «Joaquín Bustamante» en la base calza con el «Joaquín» de `datos.mjs`.
 *
 * Quien no calce cae a «Equipo Cóndor», así que nadie queda sin etiqueta.
 * Si cambia el equipo, hay que tocar también `scripts/condor/datos.mjs` (sitio
 * público) y `admins` en la base (quién entra al portal).
 */
const llave = (t: string) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().split(/\s+/)[0] ?? "";

/** Nombre de pila → cargo, copiado de `EQUIPO` en `scripts/condor/datos.mjs`. */
const CARGOS: Record<string, string> = {
  // En `datos.mjs` es «Presidente y Director Estratégico»; acá va corto porque es una píldora chica.
  maximiliano: "Presidente",
  alberto: "CEO",
  joaquin: "CTO",
  kalfu: "CMO",
  diego: "COO",
  ivan: "Trafficker",
};

/** `nombre` es el nombre completo de `admins` (lo que devuelve `useEquipo()`). */
export function cargoDe(nombre: string | null | undefined): string {
  return (nombre ? CARGOS[llave(nombre)] : undefined) ?? "Equipo Cóndor";
}
