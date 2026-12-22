import { useEffect, useRef, useState } from "react";
import type { Doc } from "./tipos";

/** La vista previa es el PDF de verdad, dibujado hoja por hoja: lo que se ve acá es lo que recibe el cliente. */
export default function VistaPdf({ d, numero, enlace }: { d: Doc; numero: string; enlace?: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [listo, setListo] = useState(false);
  useEffect(() => {
    let vigente = true;
    const t = window.setTimeout(async () => {
      try {
        const [{ hacerPdf }, pdfjs, worker] = await Promise.all([import("./DocumentoPdf"), import("pdfjs-dist"), import("pdfjs-dist/build/pdf.worker.min.mjs?url")]);
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
        const blob = await hacerPdf(d, numero, enlace);
        const tarea = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
        const doc = await tarea.promise;
        const hojas: HTMLCanvasElement[] = [];
        for (let n = 1; n <= doc.numPages && vigente; n++) {
          const p = await doc.getPage(n), v = p.getViewport({ scale: 1.7 });
          const c = document.createElement("canvas"); c.width = v.width; c.height = v.height;
          c.setAttribute("role", "img"); c.setAttribute("aria-label", `Hoja ${n} de ${doc.numPages}`);
          await p.render({ canvas: c, viewport: v }).promise;
          hojas.push(c);
        }
        void tarea.destroy();
        if (!vigente) return;
        caja.current?.replaceChildren(...hojas); setListo(true); setError("");
      } catch (e) { if (vigente) setError("No se pudo dibujar el PDF: " + (e as Error).message); }
    }, listo ? 550 : 0);
    return () => { vigente = false; window.clearTimeout(t); };
    // `listo` solo decide la espera de la primera vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, numero, enlace]);
  return <>{error && <p className="aviso-error" role="alert">{error}</p>}{!listo && !error && <p className="vacio">Preparando la vista previa…</p>}<div className="cz-hojas" ref={caja} /></>;
}
