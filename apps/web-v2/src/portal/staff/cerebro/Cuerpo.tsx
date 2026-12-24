import type { NotaFila } from "./tipos";

/** El cuerpo de una nota con sus [[enlaces]] abribles, como en Obsidian. Los que no apuntan a ninguna nota se marcan. */
export function Cuerpo({ texto, notas, onAbrir }: { texto: string; notas: NotaFila[]; onAbrir: (ruta: string) => void }) {
  // Con un grupo de captura, split deja en las posiciones impares lo que va entre corchetes.
  const partes = texto.split(/\[\[([^[\]\n]+)\]\]/);
  return (
    <pre className="cb-cuerpo">
      {partes.map((parte, i) => {
        if (i % 2 === 0) return parte;
        const [destino, alias] = parte.split("|");
        const nombre = destino.split("#")[0].trim();
        const nota = notas.find((n) => n.nombre === nombre);
        const visible = alias?.trim() || destino.trim();
        return nota
          ? <button key={i} type="button" className="cb-wiki" title={nota.descripcion} onClick={() => onAbrir(nota.ruta)}>{visible}</button>
          : <span key={i} className="cb-wiki-roto" title="Esta nota no existe">{visible}</span>;
      })}
    </pre>
  );
}
