import { useRef, useState } from "react";
import { Ico } from "../disenio/iconos";
import type { Persona } from "../staff/personas";
import { LISTAS, type Item, type Lista, type useDocumento } from "./datos";
import { Menu, type Opcion } from "./Menu";
import { aEditar, aGuardar, pintarTexto } from "./texto";

type Documento = ReturnType<typeof useDocumento>;
export type Filtro = "todos" | "pendientes" | "resueltos";
const TIPO_ARRASTRE = "application/x-condor-item";

/** Las cuatro listas del documento. Se arrastran entre sí con el mouse; con teclado o en celular, desde el menú. */
export function ListasDocumento({ d, equipo, yo, filtro, soloLeer, onIrAMensaje }: {
  d: Documento; equipo: Persona[]; yo: string; filtro: Filtro; soloLeer: boolean; onIrAMensaje: (id: string) => void;
}) {
  // Dónde caería lo que se está arrastrando: antes de un ítem, o al final de una lista.
  const [destino, setDestino] = useState<{ lista: Lista; antes: string | null } | null>(null);
  const items = d.doc?.items ?? [];

  function soltar(e: React.DragEvent, lista: Lista, antes: string | null) {
    const it = items.find((x) => x.id === e.dataTransfer.getData(TIPO_ARRASTRE));
    setDestino(null);
    if (!it || it.id === antes) return;
    e.preventDefault(); e.stopPropagation();
    void d.mover(it, lista, antes);
  }

  return (
    <div className="eq-listas">
      {LISTAS.map((l) => {
        const todos = items.filter((i) => i.lista === l.id);
        const suyos = todos.filter((i) => filtro === "todos" || i.hecho === (filtro === "resueltos"));
        const faltan = todos.filter((i) => !i.hecho).length;
        return (
          <section key={l.id} className={`eq-lista ${l.id}${destino?.lista === l.id && !destino.antes ? " destino" : ""}`} aria-label={l.texto}
            onDragOver={(e) => { if (e.dataTransfer.types.includes(TIPO_ARRASTRE)) { e.preventDefault(); setDestino({ lista: l.id, antes: null }); } }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDestino(null); }}
            onDrop={(e) => soltar(e, l.id, null)}>
            <h3>{l.texto} {todos.length > 0 && <small>{faltan ? `${faltan} pendiente${faltan === 1 ? "" : "s"}` : "todo listo"}</small>}</h3>
            {suyos.length === 0 && <p className="eq-nada">{todos.length ? (filtro === "resueltos" ? "Nada resuelto todavía." : "Nada pendiente.") : l.ayuda}</p>}
            <ul>
              {suyos.map((i) => (
                <Fila key={i.id} i={i} d={d} equipo={equipo} yo={yo} soloLeer={soloLeer} onIrAMensaje={onIrAMensaje} hermanos={todos}
                  destino={destino?.antes === i.id}
                  onSobre={(e) => { if (e.dataTransfer.types.includes(TIPO_ARRASTRE)) { e.preventDefault(); e.stopPropagation(); setDestino({ lista: l.id, antes: i.id }); } }}
                  onSoltar={(e) => soltar(e, l.id, i.id)} onFin={() => setDestino(null)} />
              ))}
            </ul>
            {!soloLeer && <Agregar lista={l.texto} onAgregar={(t) => d.agregar(l.id, t)} />}
          </section>
        );
      })}
    </div>
  );
}

function Agregar({ lista, onAgregar }: { lista: string; onAgregar: (t: string) => Promise<boolean> }) {
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  async function enviar() {
    const t = texto.trim();
    if (!t || enviando) return;
    setEnviando(true); setTexto("");
    if (!await onAgregar(t)) setTexto(t);
    setEnviando(false);
  }
  return (
    <form className="eq-agregar" onSubmit={(e) => { e.preventDefault(); void enviar(); }}>
      {Ico.mas({ t: 14 })}
      <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Agregar…" aria-label={`Agregar a ${lista}`} maxLength={4000} />
      {texto.trim() && <button type="submit" className="btn chico solido">Agregar</button>}
    </form>
  );
}

function Fila({ i, d, equipo, yo, soloLeer, hermanos, destino, onIrAMensaje, onSobre, onSoltar, onFin }: {
  i: Item; d: Documento; equipo: Persona[]; yo: string; soloLeer: boolean; hermanos: Item[]; destino: boolean;
  onIrAMensaje: (id: string) => void; onSobre: (e: React.DragEvent) => void; onSoltar: (e: React.DragEvent) => void; onFin: () => void;
}) {
  const [editando, setEditando] = useState<{ texto: string; etiquetas: ReturnType<typeof aEditar>["etiquetas"]; de: Item } | null>(null);
  // Enter guarda y Esc cancela, pero los dos además sacan el foco del cuadro: esto evita que se guarde otra vez.
  const cerrada = useRef(false);
  const editar = () => { cerrada.current = false; setEditando({ ...aEditar(i.texto, equipo), de: i }); };
  const pos = hermanos.findIndex((x) => x.id === i.id);
  const quien = (c: string | null) => equipo.find((p) => p.email === c)?.nombre ?? c?.split("@")[0] ?? "";

  async function guardar() {
    if (!editando || cerrada.current) return;
    cerrada.current = true;
    const t = aGuardar(editando.texto, editando.etiquetas).trim();
    if (!t || t === i.texto) { setEditando(null); return; }
    // Con la versión que se abrió: si otra persona lo cambió mientras tanto, la base lo rechaza y no se pisa.
    if (await d.editar(editando.de, t)) setEditando(null); else cerrada.current = false;
  }

  const opciones: Opcion[] = [
    { texto: "Editar", icono: Ico.editar({ t: 15 }), hacer: editar },
    ...(pos > 0 ? [{ texto: "Subir", hacer: () => void d.mover(i, i.lista, hermanos[pos - 1].id) }] : []),
    ...(pos < hermanos.length - 1 ? [{ texto: "Bajar", hacer: () => void d.mover(i, i.lista, hermanos[pos + 2]?.id ?? null) }] : []),
    { rotulo: "Mover a" },
    ...LISTAS.filter((l) => l.id !== i.lista).map((l) => ({ texto: l.texto, icono: Ico.plan({ t: 15 }), hacer: () => void d.mover(i, l.id, null) })),
    { rotulo: "Ítem" },
    { texto: "Eliminar", icono: Ico.eliminar({ t: 15 }), hacer: () => void d.borrar(i), peligro: true },
  ];

  return (
    <li className={`eq-item${i.hecho ? " hecho" : ""}${destino ? " destino" : ""}`} draggable={!soloLeer && !editando}
      onDragStart={(e) => { e.dataTransfer.setData(TIPO_ARRASTRE, i.id); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={onFin} onDragOver={onSobre} onDrop={onSoltar}>
      <input type="checkbox" checked={i.hecho} disabled={soloLeer} onChange={(e) => void d.marcar(i, e.target.checked)} aria-label={i.hecho ? "Marcar como pendiente" : "Marcar como resuelto"} />
      <div>
        {editando ? (
          <textarea autoFocus value={editando.texto} maxLength={4000} rows={Math.min(8, editando.texto.split("\n").length + 1)} aria-label="Editar ítem"
            onChange={(e) => setEditando({ ...editando, texto: e.target.value })} onBlur={() => void guardar()}
            onKeyDown={(e) => {
              if (e.key === "Escape") { e.preventDefault(); cerrada.current = true; setEditando(null); }
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void guardar(); }
            }} />
        ) : <p onDoubleClick={() => { if (!soloLeer) editar(); }}>{pintarTexto(i.texto, equipo, yo)}</p>}
        <small>
          {i.hecho && i.hecho_por ? `Resuelto por ${quien(i.hecho_por)}` : quien(i.autor_email)}
          {i.origen === "eliminado" ? <> · <span>el mensaje original se eliminó</span></>
            : i.origen && i.mensaje_origen_id && <> · <button type="button" className="eq-enlace" onClick={() => onIrAMensaje(i.mensaje_origen_id!)}>{i.origen === "editado" ? "ver mensaje (editado después)" : "ver mensaje"}</button></>}
        </small>
      </div>
      {!soloLeer && !editando && <Menu opciones={opciones} etiqueta="Acciones del ítem" />}
    </li>
  );
}
