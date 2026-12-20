import { useEffect } from "react";
import { useNoLeidosEquipo } from "./datos";

/**
 * Insignia de «Chat equipo» en el menú (20-dic-2026). No dibuja nada: le pasa el número al menú.
 * Es un componente aparte, y no un hook importado en `Portal.tsx`, para que el portal lo cargue en diferido
 * SOLO en el área del equipo: así el código del chat interno no corre ni se pide en la sesión de un cliente.
 */
export default function Contador({ onCambio }: { onCambio: (n: number) => void }) {
  const n = useNoLeidosEquipo();
  useEffect(() => { onCambio(n); }, [n, onCambio]);
  useEffect(() => () => onCambio(0), [onCambio]);
  return null;
}
