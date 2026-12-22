import { useSyncExternalStore } from "react";

/**
 * Qué canal está abierto en el panel flotante. Vive fuera de React para que lo lean dos lugares que no son
 * padre e hijo: la página del chat (que lo desprende) y el marco del portal (que lo dibuja en cualquier página).
 * Dura lo que dura la pestaña: al recargar vuelve a abrirse; al cerrar sesión o la pestaña, no.
 */
const LLAVE = "eq-flotante";
const oyentes = new Set<() => void>();
let actual: string | null = null;
try { actual = sessionStorage.getItem(LLAVE); } catch { /* sin almacenamiento: solo en memoria */ }

export function ponerFlotante(canalId: string | null) {
  if (canalId === actual) return;
  actual = canalId;
  try { if (canalId) sessionStorage.setItem(LLAVE, canalId); else sessionStorage.removeItem(LLAVE); } catch { /* ídem */ }
  oyentes.forEach((f) => f());
}

/** Lo cierra solo si es de ese canal. */
export function cerrarFlotanteDe(canalId: string) { if (actual === canalId) ponerFlotante(null); }

export const useFlotante = () => useSyncExternalStore((f) => { oyentes.add(f); return () => { oyentes.delete(f); }; }, () => actual);

const ANCHO = "(max-width: 900px)";
/** ¿Pantalla angosta? Ahí no hay vista dividida ni panel flotante: se usan pestañas. */
export const useAngosta = () => useSyncExternalStore(
  (f) => { const m = window.matchMedia(ANCHO); m.addEventListener("change", f); return () => m.removeEventListener("change", f); },
  () => window.matchMedia(ANCHO).matches,
);
