import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Ico } from "../disenio/iconos";

export type Opcion = { texto: string; icono?: ReactNode; hacer: () => void; peligro?: boolean }
  | { rotulo: string; soloTactil?: boolean }
  | { separador: true }
  /** Una fila de emojis. En pantallas con cursor no se muestra: ahí están al pasar por el mensaje. */
  | { emojis: string[]; elegir: (e: string) => void; mas: () => void };

/**
 * Botón de tres puntos con su menú (23-dic-2026). El menú se dibuja al final del <body> y con posición fija:
 * dentro de la lista de mensajes lo recortaría el scroll. Se acomoda para no salirse de la pantalla.
 * Teclado: flechas para moverse, Enter elige, Esc cierra y devuelve el foco al botón.
 */
export function Menu({ opciones, etiqueta, className = "", icono }: { opciones: Opcion[]; etiqueta: string; className?: string; icono?: ReactNode }) {
  const [abierto, setAbierto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    if (!abierto || !boton.current || !caja.current) return;
    const b = boton.current.getBoundingClientRect(), m = caja.current.getBoundingClientRect();
    const abajo = b.bottom + 6 + m.height <= window.innerHeight - 8;
    setPos({
      left: Math.max(8, Math.min(b.right - m.width, window.innerWidth - m.width - 8)),
      top: abajo ? b.bottom + 6 : Math.max(8, b.top - 6 - m.height),
    });
  }, [abierto]);
  // Recién cuando está en su lugar: algo oculto no recibe el foco.
  const listo = abierto && pos !== null;
  useEffect(() => {
    if (listo) [...(caja.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])].find((b) => b.offsetParent !== null)?.focus();
  }, [listo]);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: Event) => { if (!caja.current?.contains(e.target as Node) && !boton.current?.contains(e.target as Node)) setAbierto(false); };
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); e.stopPropagation(); setAbierto(false); boton.current?.focus(); return; }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const bs = [...(caja.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])].filter((b) => b.offsetParent !== null);
      const i = bs.indexOf(document.activeElement as HTMLButtonElement);
      bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length]?.focus();
    };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("scroll", fuera, true);
    window.addEventListener("resize", fuera);
    document.addEventListener("keydown", tecla, true);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("scroll", fuera, true);
      window.removeEventListener("resize", fuera);
      document.removeEventListener("keydown", tecla, true);
    };
  }, [abierto]);

  return (
    <>
      <button ref={boton} type="button" className={`eq-boton ${className}${abierto ? " on" : ""}`} aria-haspopup="menu" aria-expanded={abierto}
        aria-label={etiqueta} title={etiqueta} onClick={(e) => { e.stopPropagation(); setPos(null); setAbierto((v) => !v); }}>
        {icono ?? Ico.puntos({ t: 15 })}
      </button>
      {abierto && createPortal(
        <div className="portal-app portal-capas">
          <div ref={caja} className="eq-menu" role="menu" aria-label={etiqueta} style={pos ?? { left: 0, top: 0, visibility: "hidden" }}>
            {opciones.map((o) => "rotulo" in o ? <p key={o.rotulo} className={o.soloTactil ? "tactil" : ""}>{o.rotulo}</p> : "separador" in o ? <hr key="separador" /> : "emojis" in o ? (
              <div key="emojis" className="eq-menu-emojis tactil">
                {o.emojis.map((e) => <button key={e} type="button" role="menuitem" aria-label={`Reaccionar con ${e}`} onClick={() => { setAbierto(false); o.elegir(e); }}>{e}</button>)}
                <button type="button" role="menuitem" aria-label="Más emojis" onClick={() => { setAbierto(false); o.mas(); }}>{Ico.mas({ t: 15 })}</button>
              </div>
            ) : (
              <button key={o.texto} type="button" role="menuitem" className={o.peligro ? "peligro" : ""} onClick={() => { setAbierto(false); o.hacer(); }}>
                {o.icono ?? <span />}{o.texto}
              </button>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
