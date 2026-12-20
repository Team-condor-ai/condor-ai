import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Motor, type Nodo } from "./Motor";
import { type NotaFila, infoRegion, regionDe } from "./tipos";

type Props = { notas: NotaFila[]; enlaces: [string, string][]; resaltadas: Set<string> | null; destello: { ruta: string; n: number } | null; onAbrir: (ruta: string) => void };

/**
 * Mapa de neuronas del cerebro (21-dic-2026): cada nota es una neurona, cada [[enlace]] una conexión y cada carpeta una región.
 * Las neuronas más conectadas son más grandes; por los enlaces viajan señales; cuando alguien guarda una nota, su neurona destella.
 * Arrastra para mover, rueda o pellizco para acercar, clic en una neurona para abrir la nota. La vista Lista es la alternativa accesible.
 */
export function Mapa({ notas, enlaces, resaltadas, destello, onAbrir }: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const motor = useRef<Motor | null>(null);
  const abrir = useRef(onAbrir);
  const ultimoTip = useRef({ ruta: "", x: 0, y: 0 });
  const [ocultas, setOcultas] = useState<Set<string>>(() => new Set(["08-skills"]));
  const [tip, setTip] = useState<{ n: Nodo; x: number; y: number } | null>(null);
  const [ancho, setAncho] = useState(900);

  useEffect(() => { abrir.current = onAbrir; }, [onAbrir]);

  // motor: se crea una vez y sigue el tamaño de la caja
  useEffect(() => {
    const cv = lienzo.current!, el = caja.current!;
    const m = new Motor(cv, (n, x, y) => {
      const u = ultimoTip.current;
      if (!n) { if (u.ruta) { ultimoTip.current = { ruta: "", x: 0, y: 0 }; setTip(null); } return; }
      if (n.ruta !== u.ruta || Math.hypot(x - u.x, y - u.y) > 10) { ultimoTip.current = { ruta: n.ruta, x, y }; setTip({ n, x, y }); }
    }, (r) => abrir.current(r));
    motor.current = m;
    const medir = () => { const r = el.getBoundingClientRect(); m.tamano(r.width, r.height, Math.min(2, window.devicePixelRatio || 1)); setAncho(r.width); };
    medir();
    const ro = new ResizeObserver(medir); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { m.activo = e.isIntersecting; m.sucio = true; }); io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); m.destruir(); motor.current = null; };
  }, []);

  useEffect(() => { motor.current?.datos(notas, enlaces, ocultas); }, [notas, enlaces, ocultas]);
  useEffect(() => { motor.current?.resaltar(resaltadas); }, [resaltadas, notas, enlaces, ocultas]);
  useEffect(() => { if (destello) motor.current?.destello(destello.ruta); }, [destello]);

  const regiones = useMemo(() => {
    const c = new Map<string, number>();
    for (const n of notas) c.set(regionDe(n.ruta), (c.get(regionDe(n.ruta)) ?? 0) + 1);
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }, [notas]);
  const cuenta = useMemo(() => {
    const vis = new Set(notas.filter((n) => !ocultas.has(regionDe(n.ruta))).map((n) => n.ruta));
    return { neuronas: vis.size, conexiones: enlaces.filter(([a, b]) => vis.has(a) && vis.has(b)).length };
  }, [notas, enlaces, ocultas]);

  const alternar = useCallback((id: string) => setOcultas((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; }), []);
  const zoom = (f: number) => motor.current?.zoom(f, (caja.current?.clientWidth ?? 0) / 2, (caja.current?.clientHeight ?? 0) / 2);

  return (
    <div className="cb-mapa" ref={caja}>
      <canvas ref={lienzo} tabIndex={0} role="img" style={{ cursor: "grab" }}
        aria-label={`Mapa del cerebro: ${cuenta.neuronas} notas y ${cuenta.conexiones} conexiones entre ellas, agrupadas por carpeta. Usa la vista Lista para recorrerlas con teclado.`} />
      <div className="cb-mapa-stats" aria-hidden="true"><strong>{cuenta.neuronas}</strong> neuronas · <strong>{cuenta.conexiones}</strong> conexiones</div>
      <div className="cb-leyenda" role="group" aria-label="Regiones del cerebro">
        {regiones.map(([id, n]) => {
          const rg = infoRegion(id), off = ocultas.has(id);
          return (
            <button key={id} type="button" className={off ? "off" : ""} aria-pressed={!off} onClick={() => alternar(id)} title={off ? "Mostrar esta región" : "Ocultar esta región"}>
              <i style={{ background: rg.color }} />{rg.corto}<span>{n}</span>
            </button>
          );
        })}
      </div>
      <div className="cb-zoom">
        <button type="button" onClick={() => zoom(1.35)} aria-label="Acercar">+</button>
        <button type="button" onClick={() => zoom(1 / 1.35)} aria-label="Alejar">−</button>
        <button type="button" onClick={() => motor.current?.ajustar()} aria-label="Ver todo el cerebro">⤢</button>
      </div>
      {tip && (
        <div className="cb-tip" style={{ left: Math.min(tip.x + 16, ancho - 280), top: tip.y + 16 }} role="tooltip">
          <b style={{ color: infoRegion(tip.n.region).color }}>{infoRegion(tip.n.region).corto}</b>
          <strong>{Motor.rotulo(tip.n.nombre)}</strong>
          {Motor.rotulo(tip.n.nombre) !== tip.n.nombre && <em>{tip.n.nombre}</em>}
          {tip.n.descripcion !== tip.n.nombre && Motor.rotulo(tip.n.nombre) !== tip.n.descripcion && <span>{tip.n.descripcion}</span>}
          <small>{tip.n.grado} conexiones · {tip.n.fecha}{tip.n.autor ? ` · ${tip.n.autor}` : ""}</small>
        </div>
      )}
    </div>
  );
}
