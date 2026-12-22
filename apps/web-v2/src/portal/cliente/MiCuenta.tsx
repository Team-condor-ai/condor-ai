import { useState } from "react";
import { CambiarClave } from "../auth/CambiarClave";
import { useSesion } from "../auth/sesion";
import { MiCuentaLegal } from "../legal/MiCuentaLegal";
import { sb } from "../lib/supabase";
import { useEmpresa } from "./empresa";

/**
 * Datos de contacto, contraseña, suscripción y términos del cliente.
 * La baja vive en `legal/MiCuentaLegal.tsx` desde el 25-oct-2026: ya no archiva al instante ni pide escribir
 * «CANCELAR» (los términos prometen cancelar sin trámites); el servicio sigue hasta el fin del período.
 */
export function MiCuenta() {
  const { email } = useSesion();
  const { empresa, resumen, recargarResumen } = useEmpresa();
  const [tel, setTel] = useState(resumen.telefono ?? "");
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [error, setError] = useState("");

  async function guardar() {
    setGuardando(true); setError(""); setAviso("");
    const { data, error: e } = await sb.rpc("cliente_guardar_telefono", { p_cliente: empresa.id, p_telefono: tel });
    setGuardando(false);
    if (e) { setError(e.code === "22023" ? e.message : "No se pudo guardar. Inténtalo de nuevo o escríbenos."); return; }
    setTel((data as string | null) ?? "");
    setAviso("Listo, guardamos el teléfono.");
    void recargarResumen();
  }

  return (
    <>
      <div className="barra"><h1>Mi cuenta</h1></div>
      <div className="cuerpo">
        <section className="bloque" style={{ maxWidth: 460 }}>
          <h3>Datos de contacto</h3>
          <label className="campo-lbl">
            Tu correo
            <input className="campo" value={email ?? ""} disabled />
            <small>Es con el que inicias sesión. Para cambiarlo escríbenos y lo hacemos nosotros, así no pierdes el acceso.</small>
          </label>
          <label className="campo-lbl" style={{ marginTop: 12 }}>
            Teléfono de {empresa.negocio}
            <input className="campo" type="tel" value={tel} placeholder="+56 9 1234 5678" onChange={(e) => setTel(e.target.value)} />
          </label>
          {aviso && <p className="ok-msg">{aviso}</p>}
          {error && <p className="error">{error}</p>}
          <button className="btn solido" style={{ marginTop: 14 }} onClick={() => void guardar()} disabled={guardando || tel === (resumen.telefono ?? "")}>
            {guardando ? "Guardando…" : "Guardar"}
          </button>
        </section>
        <section className="bloque" style={{ maxWidth: 460 }}><CambiarClave /></section>
        <MiCuentaLegal />
      </div>
    </>
  );
}
