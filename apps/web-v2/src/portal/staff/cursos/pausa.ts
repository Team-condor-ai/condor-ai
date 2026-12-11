/**
 * Cursos EN PAUSA (10-dic-2026). Los videos HLS del bucket `cursos` (6,5 GB) superaron la cuota del plan
 * gratis de Supabase (1 GB) y Supabase restringió el proyecto entero: se cayó todo el portal, no solo los
 * cursos. Mientras esto esté en `true`, el portal no muestra ni reproduce cursos (ni para el equipo ni para
 * clientes). Para volver: dejar los videos fuera de Supabase (p. ej. Cloudflare R2/Stream) y poner `false`.
 */
export const CURSOS_EN_PAUSA = true;
