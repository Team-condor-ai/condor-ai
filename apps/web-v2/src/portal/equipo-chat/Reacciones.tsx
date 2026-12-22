import type { Persona } from "../staff/personas";
import type { Reaccion } from "./datos";
import { quienes } from "./texto";

/** Las reacciones de un mensaje. Clic en una suma la mía o la quita; sin `onReaccionar` son solo para leer. */
export function Reacciones({ reacciones, equipo, yo, onReaccionar }: { reacciones: Reaccion[]; equipo: Persona[]; yo: string; onReaccionar?: (emoji: string) => void }) {
  if (!reacciones.length) return null;
  return (
    <div className="eq-reacciones" role="group" aria-label="Reacciones">
      {reacciones.map((r) => {
        const mia = r.personas.includes(yo), nombres = quienes(r.personas, equipo, yo);
        const globo = <><span aria-hidden="true">{r.emoji}</span>{r.personas.length}<span className="eq-globo" aria-hidden="true">{nombres}</span></>;
        return onReaccionar
          ? <button key={r.emoji} type="button" className={`eq-reaccion${mia ? " mia" : ""}`} aria-pressed={mia} aria-label={`${r.emoji} ${r.personas.length}: ${nombres}`} onClick={() => onReaccionar(r.emoji)}>{globo}</button>
          : <span key={r.emoji} className={`eq-reaccion${mia ? " mia" : ""}`} tabIndex={0} role="img" aria-label={`${r.emoji} ${r.personas.length}: ${nombres}`}>{globo}</span>;
      })}
    </div>
  );
}
