import { useCallback, useEffect, useState } from "react";
import { sb } from "../lib/supabase";
import { Modal } from "../disenio/Dialogos";

/**
 * La minuta de una reunión. Es el mismo texto que escribe el bot de Discord (`reuniones.notas`), así que
 * mientras está abierta se vuelve a leer cada pocos segundos.
 */
export function Minuta({ reunion, onCerrar }: { reunion: { id: string; titulo: string }; onCerrar: () => void }) {
  const [notas, setNotas] = useState<string | null>(null);
  const [version, setVersion] = useState<string | null>(null);
  const [linea, setLinea] = useState("");
  const [tipo, setTipo] = useState("nota");
  const [borrador, setBorrador] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const editando = borrador !== null;

  const cargar = useCallback(async () => {
    const { data, error: e } = await sb.from("reuniones").select("notas,notas_actualizado_en").eq("id", reunion.id).single();
    if (e) { setError("No se pudo cargar la minuta."); return; }
    setNotas(data.notas ?? ""); setVersion(data.notas_actualizado_en);
  }, [reunion.id]);

  useEffect(() => {
    if (editando) return; // mientras se corrige no se cambia la versión de base
    void cargar();
    const t = window.setInterval(() => void cargar(), 5000);
    return () => window.clearInterval(t);
  }, [cargar, editando]);

  async function anotar() {
    if (!linea.trim() || ocupado) return;
    setOcupado(true); setError("");
    const { error: e } = await sb.rpc("reunion_minuta_anotar", { p_reunion: reunion.id, p_texto: linea, p_tipo: tipo });
    if (e) setError("No se pudo anotar."); else { setLinea(""); await cargar(); }
    setOcupado(false);
  }

  async function guardar() {
    setOcupado(true); setError("");
    const { error: e } = await sb.rpc("reunion_minuta_guardar", { p_reunion: reunion.id, p_texto: borrador, p_version: version });
    if (e) setError(e.message.includes("CONFLICTO")
      ? "Alguien anotó mientras corregías. Copia tus cambios, cancela y vuelve a editar."
      : "No se pudo guardar.");
    else { setBorrador(null); await cargar(); }
    setOcupado(false);
  }

  return (
    <Modal titulo={`Minuta · ${reunion.titulo}`} subtitulo="Lo que se anota en Discord aparece aquí." onCerrar={onCerrar} tamano="lg"
      pie={editando
        ? <>
            <button type="button" className="btn" onClick={() => { setBorrador(null); setError(""); }}>Cancelar</button>
            <button type="button" className="btn solido" disabled={ocupado} onClick={() => void guardar()}>Guardar</button>
          </>
        : <button type="button" className="btn" disabled={notas === null} onClick={() => setBorrador(notas ?? "")}>Corregir texto</button>}>
      {error && <p className="aviso-error" role="alert">{error}</p>}
      {editando
        ? <textarea className="minuta-editor" aria-label="Texto de la minuta" value={borrador} rows={14} onChange={(e) => setBorrador(e.target.value)} />
        : <>
            <pre className="minuta-texto">{notas === null ? "Cargando…" : notas || "Todavía no hay nada anotado."}</pre>
            <form className="minuta-nueva" onSubmit={(e) => { e.preventDefault(); void anotar(); }}>
              <select aria-label="Tipo de anotación" value={tipo} onChange={(e) => setTipo(e.target.value)}>
                <option value="nota">Nota</option><option value="acuerdo">Acuerdo</option><option value="tarea">Tarea</option>
              </select>
              <input data-autofocus aria-label="Anotación" placeholder="Anotar y presionar Enter" maxLength={2000} value={linea} onChange={(e) => setLinea(e.target.value)} />
              <button type="submit" className="btn solido" disabled={ocupado || !linea.trim()}>Anotar</button>
            </form>
          </>}
    </Modal>
  );
}
