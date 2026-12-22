import { useCallback, useState } from "react";
import { enlaceImagen, useFotos, vidaEnlace, type Canal } from "./datos";
import type { Persona } from "../staff/personas";
import { FotoPrivada, Lightbox } from "./Mensaje";

const cuando = (iso: string) => new Date(iso).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });

/** Todas las fotos del chat de un canal. No se copian: son las mismas del bucket privado, con enlace firmado. */
export function Galeria({ canal, equipo, onIrAMensaje }: { canal: Canal; equipo: Persona[]; onIrAMensaje: (id: string) => void }) {
  const { fotos, hayMas, verMas } = useFotos(canal);
  const [abierta, setAbierta] = useState<{ id: string; url: string } | null>(null);
  const vida = vidaEnlace(canal);
  const quien = (email: string) => equipo.find((p) => p.email === email)?.completo ?? email.split("@")[0];

  const i = abierta && fotos ? fotos.findIndex((f) => f.mensaje_id === abierta.id) : -1;
  const foto = i >= 0 ? fotos![i] : null;
  const cerrar = useCallback(() => setAbierta(null), []);
  const ir = (n: number) => {
    const f = fotos?.[n]; if (!f) return undefined;
    return () => void enlaceImagen(f.ruta, vida).then((url) => { if (url) setAbierta({ id: f.mensaje_id, url }); });
  };

  return (
    <section className="eq-galeria" aria-label="Fotos">
      <h3>Fotos {fotos && fotos.length > 0 && <small>{fotos.length}{hayMas ? "+" : ""}</small>}</h3>
      {fotos === null ? <p className="eq-nada">Cargando…</p> : fotos.length === 0
        ? <p className="eq-nada">Las fotos que se envíen en el chat aparecen acá solas.</p>
        : <ul>
            {fotos.map((f) => (
              <li key={f.mensaje_id}>
                <FotoPrivada ruta={f.ruta} vida={vida} alt={f.nombre ?? "Foto"} className="eq-mini" titulo={`${f.nombre ?? "Foto"} · ${quien(f.autor_email)}`} onAmpliar={(url) => setAbierta({ id: f.mensaje_id, url })} />
                <span><b>{quien(f.autor_email).split(" ")[0]}</b> {cuando(f.creado_en)}</span>
              </li>
            ))}
          </ul>}
      {hayMas && <button type="button" className="btn chico" onClick={verMas}>Ver más fotos</button>}
      {abierta && foto && (
        <Lightbox url={abierta.url} onCerrar={cerrar} onAntes={ir(i - 1)} onDespues={ir(i + 1)}
          pie={<><span>{quien(foto.autor_email)} · {cuando(foto.creado_en)}</span>
            <button type="button" className="btn chico" onClick={() => { setAbierta(null); onIrAMensaje(foto.mensaje_id); }}>Ver en el chat</button></>} />
      )}
    </section>
  );
}
