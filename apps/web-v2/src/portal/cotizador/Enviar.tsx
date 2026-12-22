import { useState } from "react";
import { Modal } from "../disenio/Dialogos";
import { type Cotizacion, enlaceDe, fechaLarga } from "./tipos";
import { mover } from "./datos";
import { descargarPdf } from "./descargar";

/** La cotización ya está publicada cuando se abre esta ventana: solo queda elegir por dónde sale. */
export function Enviar({ c, onCerrar, onCambio }: { c: Cotizacion; onCerrar: () => void; onCambio: (c: Cotizacion) => void }) {
  const d = c.publicado!, enlace = enlaceDe(c), pila = d.contacto.trim().split(/\s+/)[0];
  const [texto, setTexto] = useState(`Hola${pila ? ` ${pila}` : ""}, te comparto la cotización de Cóndor para ${d.empresa}. En este enlace puedes revisarla, descargarla y aceptarla:\n\n${enlace}\n\nEs válida hasta el ${fechaLarga(d.valida_hasta)}. Cualquier duda, me escribes.`);
  const [aviso, setAviso] = useState(""), [error, setError] = useState("");
  const wa = d.whatsapp.replace(/\D/g, "");
  const anotar = (canal: string) => void mover(c.id, "enviar", canal).then(onCambio).catch((e: Error) => setError("Se abrió el envío, pero no quedó registrado: " + e.message));
  async function copiar() {
    try { await navigator.clipboard.writeText(enlace); setAviso("Enlace copiado"); anotar("Enlace copiado"); } catch { setError("El navegador no dejó copiar. Selecciona el enlace del mensaje."); }
  }
  return <Modal titulo="Enviar cotización" subtitulo={`${c.numero} · ${d.empresa}`} onCerrar={onCerrar} pie={<button className="btn" onClick={onCerrar}>Listo</button>}>
    <div className="cz-form">
      <label>Mensaje<textarea rows={8} value={texto} onChange={(e) => setTexto(e.target.value)} /></label>
      <div className="cz-canales">
        <a className="btn solido" href={`https://wa.me/${wa}?text=${encodeURIComponent(texto)}`} target="_blank" rel="noreferrer" onClick={() => anotar("WhatsApp")}>WhatsApp</a>
        <a className="btn" href={`mailto:${encodeURIComponent(d.email)}?subject=${encodeURIComponent(`Cotización de Cóndor para ${d.empresa}`)}&body=${encodeURIComponent(texto)}`} onClick={() => anotar("Correo")}>Correo</a>
        <button className="btn" onClick={copiar}>Copiar enlace</button>
        <button className="btn" onClick={() => void descargarPdf(d, c.numero!, enlace).catch(() => setError("No se pudo preparar el PDF."))}>Descargar PDF</button>
      </div>
      {!wa && <p className="cz-ayuda">No hay WhatsApp del cliente: se abrirá para que elijas el contacto.</p>}
      {aviso && <p className="cz-ok" role="status">{aviso}</p>}{error && <p className="aviso-error" role="alert">{error}</p>}
    </div>
  </Modal>;
}
