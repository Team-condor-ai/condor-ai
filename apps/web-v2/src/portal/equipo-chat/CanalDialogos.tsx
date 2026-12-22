import { useState } from "react";
import { Modal } from "../disenio/Dialogos";
import { Ico } from "../disenio/iconos";
import type { Persona } from "../staff/personas";
import { cargoDe } from "./cargos";
import { archivarCanal, borrarCanal, crearCanal, nombreCanal, renombrarCanal, type Canal } from "./datos";
import { Avatar } from "./Mensaje";

const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function CrearCanal({ equipo, yo, onCerrar, onCreado }: { equipo: Persona[]; yo: string; onCerrar: () => void; onCreado: (id: string) => void }) {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [privado, setPrivado] = useState(false);
  const [elegidas, setElegidas] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const limpio = nombreCanal(nombre);
  const falta = privado && elegidas.length === 0;
  const visibles = equipo.filter((p) => p.email !== yo && sinTildes(`${p.completo} ${p.apodo ?? ""}`).includes(sinTildes(busca.trim())))
    .sort((a, b) => a.completo.localeCompare(b.completo, "es"));

  async function guardar() {
    if (!limpio || falta || trabajando) return;
    setTrabajando(true); setError("");
    try { onCreado(await crearCanal(limpio, descripcion.trim().slice(0, 200), privado ? elegidas : [])); }
    catch (e) { setError((e as Error).message); setTrabajando(false); }
  }

  return (
    <Modal tamano="sm" titulo="Nuevo canal" subtitulo="Para un área, un tema o un grupo. Los clientes nunca lo ven." onCerrar={onCerrar}
      pie={<>
        <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
        <button type="submit" form="eq-crear-canal" className="btn solido" disabled={!limpio || falta || trabajando}>{trabajando ? "Creando…" : "Crear canal"}</button>
      </>}>
      <form id="eq-crear-canal" onSubmit={(e) => { e.preventDefault(); void guardar(); }}>
        <label className="dlg-campo"><span>Nombre</span>
          <input autoFocus value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="ventas, soporte-sites, diseño…" maxLength={60} />
        </label>
        {nombre && <p className="eq-previa">Quedará como <b>#{limpio || "…"}</b></p>}
        <label className="dlg-campo"><span>Descripción (opcional)</span>
          <input value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="De qué se habla acá" maxLength={200} />
        </label>
        <fieldset className="eq-quien">
          <legend>Quién lo ve</legend>
          <label><input type="radio" name="eq-vis" checked={!privado} onChange={() => setPrivado(false)} /><span><b>Todo el equipo</b></span></label>
          <label><input type="radio" name="eq-vis" checked={privado} onChange={() => setPrivado(true)} /><span><b>Solo personas seleccionadas</b><small>Tú quedas incluido. Las personas se eligen ahora: después no se pueden cambiar.</small></span></label>
        </fieldset>
        {privado && (
          <div className="eq-elegir">
            <label className="eq-elegir-busca">{Ico.buscar({ t: 15 })}<input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar en el equipo" aria-label="Buscar en el equipo" /></label>
            <ul>
              {visibles.map((p) => (
                <li key={p.email}><label>
                  <input type="checkbox" checked={elegidas.includes(p.email)} onChange={(e) => setElegidas((x) => (e.target.checked ? [...x, p.email] : x.filter((c) => c !== p.email)))} />
                  <Avatar email={p.email} persona={p} mini /><b>{p.completo}</b><small>{cargoDe(p.completo)}</small>
                </label></li>
              ))}
              {visibles.length === 0 && <li className="chat-vacio-lado">Nadie con ese nombre.</li>}
            </ul>
          </div>
        )}
        {error && <p className="aviso-error" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}

export function RenombrarCanal({ canal, onCerrar, onListo }: { canal: Canal; onCerrar: () => void; onListo: () => void }) {
  const [nombre, setNombre] = useState(canal.nombre ?? "");
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState(false);
  const limpio = nombreCanal(nombre);
  const igual = limpio === canal.nombre;

  async function guardar() {
    if (!limpio || igual || trabajando) return;
    setTrabajando(true); setError("");
    try { await renombrarCanal(canal.id, limpio); onListo(); }
    catch (e) { setError((e as Error).message); setTrabajando(false); }
  }

  return (
    <Modal tamano="sm" titulo="Editar nombre" onCerrar={onCerrar}
      pie={<>
        <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
        <button type="submit" form="eq-renombrar" className="btn solido" disabled={!limpio || igual || trabajando}>{trabajando ? "Guardando…" : "Guardar"}</button>
      </>}>
      <form id="eq-renombrar" onSubmit={(e) => { e.preventDefault(); void guardar(); }}>
        <label className="dlg-campo"><span>Nombre</span><input autoFocus value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} /></label>
        {!igual && <p className="eq-previa">Quedará como <b>#{limpio || "…"}</b></p>}
        {error && <p className="aviso-error" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}

/** Borrar un chat es la última opción: la ventana propone archivarlo, que no pierde nada. */
export function EliminarCanal({ canal, onCerrar, onListo }: { canal: Canal; onCerrar: () => void; onListo: (que: "archivado" | "eliminado") => void }) {
  const [error, setError] = useState("");
  const [trabajando, setTrabajando] = useState<"archivado" | "eliminado" | null>(null);
  const archivado = canal.archivado_en !== null;
  async function hacer(que: "archivado" | "eliminado") {
    setTrabajando(que); setError("");
    try { await (que === "archivado" ? archivarCanal(canal.id, true) : borrarCanal(canal.id)); onListo(que); }
    catch (e) { setError((e as Error).message); setTrabajando(null); }
  }
  return (
    <Modal tamano="sm" titulo={`¿Eliminar #${canal.nombre} para siempre?`} onCerrar={onCerrar}
      pie={<>
        <button type="button" className="btn eq-borrar" disabled={!!trabajando} onClick={() => void hacer("eliminado")}>{trabajando === "eliminado" ? "Eliminando…" : "Eliminar definitivamente"}</button>
        {archivado
          ? <button type="button" className="btn solido" onClick={onCerrar}>Conservar archivado</button>
          : <button type="button" className="btn solido" disabled={!!trabajando} onClick={() => void hacer("archivado")}>{trabajando === "archivado" ? "Archivando…" : "Archivar en su lugar"}</button>}
      </>}>
      <p className="dlg-texto">{archivado ? "Ya está archivado: así se conserva todo y nadie puede escribir." : "Si lo archivas, nadie puede escribir pero se conserva todo, y lo puedes reabrir cuando quieras."}</p>
      <p className="dlg-texto">Si lo eliminas, se pierde para todos y no se puede deshacer:</p>
      <ul className="eq-pierde"><li>todo el historial de mensajes y sus reacciones</li><li>los ítems del documento</li><li>las fotos adjuntas</li></ul>
      <p className="dlg-texto">Lo que ya se guardó en el cerebro se conserva.</p>
      {error && <p className="aviso-error" role="alert">{error}</p>}
    </Modal>
  );
}
