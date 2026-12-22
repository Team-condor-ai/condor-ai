import { useMemo } from "react";
import { type NotaFila, CORTE_IMPORTACION, aMs, haceTiempo, infoRegion, regionDe, textoAutoria } from "./tipos";

const MAX = 6;
const sinSkills = (n: NotaFila) => !n.ruta.startsWith("08-skills/");
/** Las fechas se comparan como fechas, no como texto. */
const ms = aMs;
const CORTE = aMs(CORTE_IMPORTACION);

/**
 * Lo último que pasó en el cerebro: notas AGREGADAS (de verdad, no las importadas del vault) y notas EDITADAS después de la
 * importación inicial. Las skills quedan fuera: se suben por lotes y taparían lo que escribe el equipo.
 */
export function Recientes({ notas, onAbrir }: { notas: NotaFila[]; onAbrir: (ruta: string) => void }) {
  const { agregadas, editadas } = useMemo(() => {
    const agregadas = notas.filter((n) => sinSkills(n) && n.origen !== "importada")
      .sort((a, b) => ms(b.creado_en) - ms(a.creado_en)).slice(0, MAX);
    const ya = new Set(agregadas.map((n) => n.ruta));
    const editadas = notas.filter((n) => sinSkills(n) && n.version > 1 && ms(n.actualizado_en) > CORTE && !ya.has(n.ruta))
      .sort((a, b) => ms(b.actualizado_en) - ms(a.actualizado_en)).slice(0, MAX);
    return { agregadas, editadas };
  }, [notas]);

  const fila = (n: NotaFila, fecha: string) => (
    <li key={n.ruta}>
      <button type="button" onClick={() => onAbrir(n.ruta)}>
        <i style={{ background: infoRegion(regionDe(n.ruta)).color }} aria-hidden="true" />
        <span className="cb-rec-t"><strong>{n.nombre}</strong><small>{textoAutoria(n)}</small></span>
        <time dateTime={fecha}>{haceTiempo(fecha)}</time>
      </button>
    </li>
  );

  return (
    <section className="cb-recientes" aria-label="Actividad reciente del cerebro">
      <div className="cb-rec-col">
        <h3>Agregadas recientemente</h3>
        {agregadas.length
          ? <ul>{agregadas.map((n) => fila(n, n.creado_en))}</ul>
          : <p className="rotulo-mini">Aún no hay notas nuevas desde la importación del 20 de diciembre. Las que agregue el equipo aparecerán aquí.</p>}
      </div>
      <div className="cb-rec-col">
        <h3>Editadas recientemente</h3>
        {editadas.length
          ? <ul>{editadas.map((n) => fila(n, n.actualizado_en))}</ul>
          : <p className="rotulo-mini">Ninguna nota se ha editado desde la importación.</p>}
      </div>
    </section>
  );
}
