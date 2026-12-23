import { useCallback, useEffect, useRef, useState } from "react";
import { useConfirmacion } from "../disenio/Confirmacion";
import { Ico } from "../disenio/iconos";
import { sb } from "../lib/supabase";

type Hito = { id: string; titulo: string; detalle: string | null; estado: "pendiente" | "en_curso" | "listo"; fecha: string | null; orden: number };
type Archivo = { id: string; titulo: string; archivo: string; ruta: string };
const limpio = (n: string) => n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "_").slice(-80);

/** Lo que el cliente ve en «Proyecto»: las etapas y los archivos entregados. Todo lo que se escribe acá es público para él. */
export function ProyectoCliente({ clienteId }: { clienteId: string }) {
  const confirmar = useConfirmacion();
  const [hitos, setHitos] = useState<Hito[]>([]);
  const [archivos, setArchivos] = useState<Archivo[]>([]);
  const [nuevo, setNuevo] = useState({ titulo: "", detalle: "", fecha: "" });
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const entrada = useRef<HTMLInputElement>(null);

  const cargar = useCallback(async () => {
    const [h, a] = await Promise.all([
      sb.from("cliente_hitos").select("id,titulo,detalle,estado,fecha,orden").eq("cliente_id", clienteId).order("orden").order("creado_en"),
      sb.from("cliente_entregables").select("id,titulo,archivo,ruta").eq("cliente_id", clienteId).order("creado_en", { ascending: false }),
    ]);
    if (h.error || a.error) setError("No se pudo cargar: " + (h.error ?? a.error)!.message);
    setHitos((h.data ?? []) as Hito[]); setArchivos((a.data ?? []) as Archivo[]);
  }, [clienteId]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void cargar(); }, [cargar]);

  async function agregar(ev: React.FormEvent) {
    ev.preventDefault(); setError("");
    const { error: e } = await sb.from("cliente_hitos").insert({ cliente_id: clienteId, titulo: nuevo.titulo.trim(), detalle: nuevo.detalle.trim() || null, fecha: nuevo.fecha || null, orden: (hitos.at(-1)?.orden ?? 0) + 1 });
    if (e) setError("No se pudo agregar: " + e.message); else setNuevo({ titulo: "", detalle: "", fecha: "" });
    void cargar();
  }
  async function mover(h: Hito, estado: Hito["estado"]) {
    const { error: e } = await sb.from("cliente_hitos").update({ estado }).eq("id", h.id);
    if (e) setError("No se pudo cambiar: " + e.message);
    void cargar();
  }
  async function borrar(h: Hito) {
    if (!(await confirmar(`Eliminar «${h.titulo}»`, "El cliente deja de verla.", "Eliminar"))) return;
    const { error: e } = await sb.from("cliente_hitos").delete().eq("id", h.id);
    if (e) setError("No se pudo eliminar: " + e.message);
    void cargar();
  }
  async function subir(f: File) {
    setError("");
    if (f.size > 25 * 1024 * 1024) { setError("El archivo pesa más de 25 MB."); return; }
    setSubiendo(true);
    const ruta = `${clienteId}/${crypto.randomUUID()}-${limpio(f.name)}`;
    const { error: e1 } = await sb.storage.from("entregables").upload(ruta, f, { contentType: f.type || undefined });
    if (e1) setError("No se pudo subir: " + e1.message);
    else {
      const { error: e2 } = await sb.from("cliente_entregables").insert({ cliente_id: clienteId, titulo: f.name.replace(/\.[^.]+$/, "").slice(0, 160) || f.name.slice(0, 160), archivo: f.name.slice(-200), ruta, tipo: f.type || null, bytes: f.size });
      if (e2) { await sb.storage.from("entregables").remove([ruta]); setError("No se pudo publicar: " + e2.message); }
    }
    setSubiendo(false);
    void cargar();
  }
  async function retirar(a: Archivo) {
    if (!(await confirmar(`Eliminar «${a.titulo}»`, "Se borra el archivo y el cliente deja de verlo.", "Eliminar"))) return;
    const { error: e } = await sb.from("cliente_entregables").delete().eq("id", a.id);
    if (e) { setError("No se pudo eliminar: " + e.message); return; }
    const { error: e2 } = await sb.storage.from("entregables").remove([a.ruta]);
    if (e2) setError("El cliente ya no lo ve, pero el archivo no se borró del almacenamiento: " + e2.message);
    void cargar();
  }

  return (
    <div className="extras-cliente">
      {error && <p className="aviso-error">{error}</p>}
      <section>
        <header><h4>Etapas que ve el cliente</h4></header>
        {hitos.length === 0 ? <p>Sin etapas todavía. No pongas notas internas acá.</p> : (
          <ul>{hitos.map((h) => (
            <li key={h.id}><b>{h.titulo}</b>
              <select className="campo" style={{ width: "auto" }} aria-label={`Estado de ${h.titulo}`} value={h.estado} onChange={(e) => void mover(h, e.target.value as Hito["estado"])}>
                <option value="pendiente">Por empezar</option><option value="en_curso">En curso</option><option value="listo">Listo</option>
              </select>
              <button className="icono-btn" aria-label={`Eliminar ${h.titulo}`} onClick={() => void borrar(h)}>{Ico.eliminar({ t: 14 })}</button></li>
          ))}</ul>
        )}
        <form className="per-form" onSubmit={(e) => void agregar(e)}>
          <div className="fila">
            <input className="campo" required maxLength={160} placeholder="Nueva etapa" aria-label="Nueva etapa" value={nuevo.titulo} onChange={(e) => setNuevo({ ...nuevo, titulo: e.target.value })} />
            <input className="campo" type="date" aria-label="Fecha" value={nuevo.fecha} onChange={(e) => setNuevo({ ...nuevo, fecha: e.target.value })} />
          </div>
          <input className="campo" maxLength={1000} placeholder="Detalle para el cliente (opcional)" aria-label="Detalle" value={nuevo.detalle} onChange={(e) => setNuevo({ ...nuevo, detalle: e.target.value })} />
          <button className="btn chico" disabled={!nuevo.titulo.trim()}>Agregar etapa</button>
        </form>
      </section>
      <section>
        <header><h4>Archivos entregados</h4><button className="btn chico" disabled={subiendo} onClick={() => entrada.current?.click()}>{subiendo ? "Subiendo…" : "Subir archivo"}</button></header>
        <input ref={entrada} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void subir(f); }} />
        {archivos.length === 0 ? <p>Nada entregado todavía. Se publican al subirlos. Las claves y credenciales van en la Bóveda, nunca acá.</p> : (
          <ul>{archivos.map((a) => <li key={a.id}><span aria-hidden="true">{Ico.documentos({ t: 14 })}</span><b>{a.titulo}</b><button className="icono-btn" aria-label={`Eliminar ${a.titulo}`} onClick={() => void retirar(a)}>{Ico.eliminar({ t: 14 })}</button></li>)}</ul>
        )}
      </section>
    </div>
  );
}
