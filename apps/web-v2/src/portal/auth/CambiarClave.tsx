import { useState } from "react";
import { CampoCodigo, LARGO_CODIGO } from "./CampoCodigo";
import { cambiarClave } from "./sesion";

/**
 * Formulario para elegir o cambiar la contraseña desde dentro del portal (equipo y clientes).
 * El código de 2 pasos se pide siempre, aunque la sesión ya lo haya pasado al entrar.
 */
export function CambiarClave({ titulo = "Cambiar mi contraseña" }: { titulo?: string }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [codigo, setCodigo] = useState("");
  const [ver, setVer] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function guardar(ev: React.FormEvent) {
    ev.preventDefault();
    if (guardando) return;
    setError(""); setOk(false);
    if (a.length < 8) { setError("Necesita al menos 8 caracteres."); return; }
    if (a !== b) { setError("Las dos contraseñas no coinciden."); return; }
    // La antigua clave inicial común quedó en el historial público del repo: nadie debe volver a usarla.
    if (/^condor-inicio/i.test(a)) { setError("Esa clave es conocida públicamente. Elige otra."); return; }
    if (codigo.length !== LARGO_CODIGO) { setError("Escribe el código de 6 números de tu app."); return; }
    setGuardando(true);
    try { await cambiarClave(a, codigo); setOk(true); setA(""); setB(""); }
    catch (e) { setError(e instanceof Error ? e.message : "No se pudo cambiar."); }
    setCodigo("");
    setGuardando(false);
  }

  return (
    <form className="cambiar-clave" onSubmit={guardar} noValidate>
      {titulo && <h3>{titulo}</h3>}
      <label>Nueva contraseña<input type={ver ? "text" : "password"} value={a} onChange={(e) => setA(e.target.value)} autoComplete="new-password" placeholder="Mínimo 8 caracteres" /></label>
      <label>Repítela<input type={ver ? "text" : "password"} value={b} onChange={(e) => setB(e.target.value)} autoComplete="new-password" /></label>
      <label className="ficha-check"><input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} /> Mostrar lo que escribo</label>
      <CampoCodigo id="clave-codigo" enfocar={false} rotulo="Código de tu app de 2 pasos" valor={codigo} cambiar={setCodigo} />
      {error && <p className="aviso-error" role="alert">{error}</p>}
      {ok && <p className="solicitud-ok" role="status">Listo, tu contraseña quedó cambiada. Cerramos tu sesión en los demás equipos.</p>}
      <div><button className="btn solido" disabled={guardando}>{guardando ? "Guardando…" : "Guardar contraseña"}</button></div>
    </form>
  );
}
