import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Ico } from "../disenio/iconos";
import { useSesion } from "../auth/sesion";
import { useEquipo } from "../staff/personas";
import { Conversacion } from "./Conversacion";
import { nombreVisible, tieneDocumento, useCanales } from "./datos";
import { ponerFlotante, useAngosta, useFlotante } from "./flotante";
import "./chat-equipo.css";

type Caja = { x: number; y: number; w: number; h: number };
const LLAVE = "eq-flotante-caja";
const MARGEN = 8;

/** Que siempre quede entera dentro de la pantalla, aunque la ventana se achique. */
function acomodar(c: Caja): Caja {
  const w = Math.min(Math.max(300, c.w), window.innerWidth - 2 * MARGEN), h = Math.min(Math.max(320, c.h), window.innerHeight - 2 * MARGEN);
  return { w, h, x: Math.min(Math.max(MARGEN, c.x), window.innerWidth - w - MARGEN), y: Math.min(Math.max(MARGEN, c.y), window.innerHeight - h - MARGEN) };
}
function cajaInicial(): Caja {
  try { const c = JSON.parse(localStorage.getItem(LLAVE) ?? "") as Caja; if ([c.x, c.y, c.w, c.h].every(Number.isFinite)) return acomodar(c); } catch { /* la de siempre */ }
  return acomodar({ x: window.innerWidth, y: window.innerHeight, w: 380, h: 540 });
}

/**
 * El chat desprendido (23-dic-2026): un panel que se arrastra, se agranda y sigue abierto al cambiar de página
 * dentro del portal del equipo. Lo monta el marco del portal SOLO en el área de staff y en diferido. Pide su canal
 * a la misma lista que todos: si dejo de tener acceso, el canal ya no viene y el panel se cierra solo.
 */
export default function ChatFlotante() {
  const id = useFlotante();
  const angosta = useAngosta();
  if (!id || angosta) return null;
  return <Panel key={id} id={id} />;
}

function Panel({ id }: { id: string }) {
  const yo = useSesion().email?.toLowerCase() ?? null;
  const equipo = useEquipo();
  const { canales } = useCanales();
  const navega = useNavigate();
  const { pathname } = useLocation();
  const [caja, setCaja] = useState(cajaInicial);
  const [mini, setMini] = useState(false);
  const agarre = useRef<{ dx: number; dy: number; modo: "mover" | "tamano" } | null>(null);

  const canal = canales?.find((k) => k.id === id) ?? null;
  useEffect(() => { if (canales && !canales.some((k) => k.id === id)) ponerFlotante(null); }, [canales, id]);
  useEffect(() => { try { localStorage.setItem(LLAVE, JSON.stringify(caja)); } catch { /* no importa */ } }, [caja]);
  useEffect(() => {
    const f = () => setCaja(acomodar);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);

  if (!canal || !yo) return null;
  const persona = canal.con_email ? equipo.find((p) => p.email === canal.con_email) : undefined;
  const titulo = canal.tipo === "directo" ? persona?.completo ?? canal.con_email ?? "Directo" : nombreVisible(canal);

  const tomar = (e: React.PointerEvent<HTMLElement>) => {
    const modo = e.currentTarget.dataset.modo === "tamano" ? "tamano" : "mover";
    if (e.button !== 0 || (modo === "mover" && (e.target as HTMLElement).closest("button"))) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    agarre.current = modo === "mover" ? { modo, dx: e.clientX - caja.x, dy: e.clientY - caja.y } : { modo, dx: e.clientX - caja.w, dy: e.clientY - caja.h };
  };
  const mover = (e: React.PointerEvent) => {
    const a = agarre.current; if (!a) return;
    const x = e.clientX - a.dx, y = e.clientY - a.dy;
    // Al agrandar, el borde se detiene en la orilla de la pantalla en vez de empujar el panel.
    setCaja((c) => acomodar(a.modo === "mover" ? { ...c, x, y } : { ...c, w: Math.min(x, window.innerWidth - c.x - MARGEN), h: Math.min(y, window.innerHeight - c.y - MARGEN) }));
  };
  const soltar = () => { agarre.current = null; };
  /** Con teclado: flechas para moverlo. */
  const flechas = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
    if (d) { e.preventDefault(); setCaja((c) => acomodar({ ...c, x: c.x + d[0], y: c.y + d[1] })); }
  };
  function anclar() {
    ponerFlotante(null);
    navega(`/acceso/chat-equipo?c=${id}${tieneDocumento(canal!) && canal!.visibilidad === "equipo" ? "&vista=dividido" : ""}`);
  }

  return (
    <div role="complementary" className={`eq-flotante${mini ? " mini" : ""}`} aria-label={`Chat flotante: ${titulo}`} style={{ left: caja.x, top: mini ? undefined : caja.y, bottom: mini ? MARGEN : undefined, width: caja.w, height: mini ? undefined : caja.h }}>
      <Conversacion canal={canal} yo={yo} equipo={equipo} enfocar={false} cabecera={
        <header className="chat-cab eq-flotante-cab" tabIndex={0} aria-label="Mover el chat con las flechas" data-modo="mover" onPointerDown={tomar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} onKeyDown={flechas}>
          <div><b title={titulo}>{titulo}</b></div>
          <span className="chat-cab-acc">
            <button type="button" className="eq-boton" onClick={() => setMini((v) => !v)} title={mini ? "Mostrar" : "Minimizar"} aria-label={mini ? "Mostrar el chat" : "Minimizar el chat"} aria-expanded={!mini}>{mini ? Ico.mas({ t: 15 }) : <span className="eq-raya" />}</button>
            {!pathname.endsWith("/chat-equipo") || tieneDocumento(canal) ? <button type="button" className="eq-boton" onClick={anclar} title="Anclar junto al documento" aria-label="Anclar junto al documento">{Ico.contraer({ t: 15 })}</button> : null}
            <button type="button" className="eq-boton" onClick={() => ponerFlotante(null)} title="Cerrar" aria-label="Cerrar el chat flotante">{Ico.cerrar({ t: 14 })}</button>
          </span>
        </header>
      } />
      {!mini && <span className="eq-tirador" data-modo="tamano" onPointerDown={tomar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} aria-hidden="true" />}
    </div>
  );
}
