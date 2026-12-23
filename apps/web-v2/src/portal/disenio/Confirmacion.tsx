import { createContext, useCallback, useContext, useState } from "react";
import { CampoCodigo, LARGO_CODIGO } from "../auth/CampoCodigo";
import { confirmarCodigo } from "../auth/sesion";
import { Modal } from "./Dialogos";

type Pedido =
  | { tipo: "confirmar" | "codigo"; titulo: string; detalle?: string; accion: string; resolver: (v: boolean) => void }
  | { tipo: "texto"; titulo: string; detalle?: string; accion: string; etiqueta?: string; valor: string; placeholder?: string; resolver: (v: string | null) => void };

type Api = {
  confirmar: (titulo: string, detalle?: string, accion?: string) => Promise<boolean>;
  /** Igual que `confirmar`, pero además pide un código de 2 pasos y solo sigue si es válido. */
  confirmarCon2fa: (titulo: string, detalle?: string, accion?: string) => Promise<boolean>;
  pedirTexto: (o: { titulo: string; detalle?: string; accion?: string; etiqueta?: string; valor?: string; placeholder?: string }) => Promise<string | null>;
};

const Contexto = createContext<Api | null>(null);
/** Las acciones que borran o sacan algo se pintan en rojo, para que no se aprieten por costumbre. */
const esPeligro = (accion: string) => /eliminar|borrar|quitar|cancelar plan/i.test(accion);

/** Confirmaciones y preguntas cortas con las ventanas del portal (nunca `confirm()` ni `prompt()` del navegador). */
export function ConfirmacionProvider({ children }: { children: React.ReactNode }) {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [texto, setTexto] = useState("");
  const [error, setError] = useState("");
  const [verificando, setVerificando] = useState(false);

  const confirmar = useCallback<Api["confirmar"]>((titulo, detalle, accion = "Confirmar") =>
    new Promise<boolean>((resolver) => setPedido({ tipo: "confirmar", titulo, detalle, accion, resolver })), []);
  const confirmarCon2fa = useCallback<Api["confirmarCon2fa"]>((titulo, detalle, accion = "Confirmar") =>
    new Promise<boolean>((resolver) => { setTexto(""); setError(""); setPedido({ tipo: "codigo", titulo, detalle, accion, resolver }); }), []);
  const pedirTexto = useCallback<Api["pedirTexto"]>((o) =>
    new Promise<string | null>((resolver) => { setTexto(o.valor ?? ""); setPedido({ tipo: "texto", accion: "Guardar", valor: "", ...o, resolver }); }), []);

  const cerrar = useCallback((acepta: boolean) => {
    setPedido((p) => {
      if (p?.tipo === "confirmar" || p?.tipo === "codigo") p.resolver(acepta);
      if (p?.tipo === "texto") p.resolver(acepta && texto.trim() ? texto.trim() : null);
      return null;
    });
  }, [texto]);

  async function enviar() {
    if (pedido?.tipo !== "codigo") { cerrar(true); return; }
    if (verificando || texto.length !== LARGO_CODIGO) return;
    setVerificando(true); setError("");
    try { await confirmarCodigo(texto); cerrar(true); }
    catch (e) { setError(e instanceof Error ? e.message : "No se pudo verificar el código."); }
    setTexto(""); setVerificando(false);
  }

  return (
    <Contexto.Provider value={{ confirmar, confirmarCon2fa, pedirTexto }}>
      {children}
      {pedido && (
        <Modal
          tamano="sm"
          titulo={pedido.titulo}
          onCerrar={() => { if (!verificando) cerrar(false); }}
          pie={<>
            <button type="button" className="btn" disabled={verificando} onClick={() => cerrar(false)}>Cancelar</button>
            <button type="submit" form="dlg-form" className={`btn solido${pedido.tipo === "confirmar" && esPeligro(pedido.accion) ? " peligro" : ""}`} autoFocus={pedido.tipo === "confirmar"} disabled={pedido.tipo === "codigo" && (verificando || texto.length !== LARGO_CODIGO)}>{verificando ? "Verificando…" : pedido.accion}</button>
          </>}
        >
          <form id="dlg-form" onSubmit={(e) => { e.preventDefault(); void enviar(); }}>
            {pedido.detalle && <p className="dlg-texto">{pedido.detalle}</p>}
            {pedido.tipo === "codigo" && (
              <div className="dlg-codigo">
                <CampoCodigo id="dlg-codigo" rotulo="Tu código de 2 pasos" valor={texto} cambiar={setTexto} />
                {error && <p className="aviso-error" role="alert">{error}</p>}
              </div>
            )}
            {pedido.tipo === "texto" && (
              <label className="dlg-campo">{pedido.etiqueta && <span>{pedido.etiqueta}</span>}
                <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={pedido.placeholder} autoFocus />
              </label>
            )}
          </form>
        </Modal>
      )}
    </Contexto.Provider>
  );
}

export function useConfirmacion() {
  const api = useContext(Contexto);
  if (!api) throw new Error("useConfirmacion debe usarse dentro de ConfirmacionProvider");
  return api.confirmar;
}

export function useConfirmacion2fa() {
  const api = useContext(Contexto);
  if (!api) throw new Error("useConfirmacion2fa debe usarse dentro de ConfirmacionProvider");
  return api.confirmarCon2fa;
}

export function usePedirTexto() {
  const api = useContext(Contexto);
  if (!api) throw new Error("usePedirTexto debe usarse dentro de ConfirmacionProvider");
  return api.pedirTexto;
}
