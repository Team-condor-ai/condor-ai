import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { buscar, useCatalogo } from "./emojis";

const TACTIL = "(hover: none)";

/**
 * Selector de emojis (24-dic-2026): buscador, los más usados y el resto por categorías. Se abre pegado a `ancla` y se
 * dibuja al final del <body> para que no lo recorte el scroll. Flechas para moverse, Enter elige, Esc cierra.
 */
export function SelectorEmoji({ ancla, lado = "der", onElegir, onCerrar }: { ancla: RefObject<HTMLElement | null>; lado?: "izq" | "der"; onElegir: (emoji: string) => void; onCerrar: () => void }) {
  const c = useCatalogo(true);
  const [q, setQ] = useState("");
  const caja = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const cerrar = useRef(onCerrar);
  useEffect(() => { cerrar.current = onCerrar; });

  useLayoutEffect(() => {
    const acomodar = () => {
      if (!ancla.current || !caja.current) return;
      const a = ancla.current.getBoundingClientRect(), m = caja.current.getBoundingClientRect();
      const arriba = a.top - 6 - m.height;
      setPos({
        left: Math.max(8, Math.min(lado === "izq" ? a.left : a.right - m.width, window.innerWidth - m.width - 8)),
        top: Math.max(8, Math.min(arriba >= 8 ? arriba : a.bottom + 6, window.innerHeight - m.height - 8)),
      });
    };
    acomodar();
    window.addEventListener("resize", acomodar);
    return () => window.removeEventListener("resize", acomodar);
  }, [ancla, lado]);

  // Recién cuando está en su lugar: algo oculto no recibe el foco.
  const listo = pos !== null;
  useEffect(() => {
    // En celular el teclado taparía el selector: ahí se busca solo si se toca el buscador.
    if (listo && !window.matchMedia(TACTIL).matches) caja.current?.querySelector("input")?.focus();
  }, [listo]);

  useEffect(() => {
    const boton = ancla.current;
    const fuera = (e: Event) => { if (!caja.current?.contains(e.target as Node) && !boton?.contains(e.target as Node)) cerrar.current(); };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cerrar.current(); (boton?.matches("button") ? boton : boton?.querySelector("button"))?.focus(); return; }
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 8, ArrowUp: -8 }[e.key];
      if (!d || !caja.current?.contains(document.activeElement)) return;
      const bs = [...caja.current.querySelectorAll<HTMLButtonElement>("button")];
      const i = bs.indexOf(document.activeElement as HTMLButtonElement);
      // En el buscador, izquierda y derecha mueven el cursor del texto.
      if (i < 0 && e.key !== "ArrowDown") return;
      e.preventDefault();
      if (i >= 0 && i + d < 0) { caja.current.querySelector("input")?.focus(); return; }
      bs[i < 0 ? 0 : Math.min(bs.length - 1, i + d)]?.focus();
    };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla, true);
    return () => { document.removeEventListener("pointerdown", fuera); document.removeEventListener("keydown", tecla, true); };
  }, [ancla]);

  const hallados = c && q.trim() ? buscar(c, q, 64) : null;
  const boton = (e: string, nombre: string) => (
    <button key={e} type="button" title={`:${nombre}:`} aria-label={nombre.replace(/_/g, " ")} onClick={() => onElegir(e)}>{e}</button>
  );
  return createPortal(
    <div className="portal-app portal-capas">
      <div ref={caja} className="eq-emojis" role="dialog" aria-label="Elegir un emoji" style={pos ?? { left: 0, top: 0, visibility: "hidden" }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: fuego, listo, rocket…" aria-label="Buscar un emoji"
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (hallados?.[0]) onElegir(hallados[0].emoji.e); } }} />
        <div className="eq-emojis-lista">
          {!c ? <p>Cargando…</p> : hallados
            ? hallados.length ? <div>{hallados.map((h) => boton(h.emoji.e, h.nombre))}</div> : <p>Ningún emoji con ese nombre.</p>
            : <>
              <p>Más usados</p><div>{c.FRECUENTES.map((x) => boton(x.e, x.nombre))}</div>
              {c.CATALOGO.map((g) => <section key={g.grupo}><p>{g.grupo}</p><div>{g.emojis.map((x) => boton(x.e, x.nombre))}</div></section>)}
            </>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
