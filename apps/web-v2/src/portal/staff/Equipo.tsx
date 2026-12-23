import { useEffect, useState } from "react";
import { sb } from "../lib/supabase";
import { useSesion } from "../auth/sesion";
import { Ico } from "../disenio/iconos";
import { darAcceso, reiniciarDosPasos, quitarAcceso } from "../lib/accesos";
import { useConfirmacion, useConfirmacion2fa } from "../disenio/Confirmacion";

type Miembro = { email: string; nombre: string | null };

/**
 * Quién entra a la vista de equipo del portal (24-oct-2026).
 * Agregar a alguien le da acceso completo al portal (clientes, cobros, contabilidad, biblioteca): por eso
 * la lista es corta, se confirma al quitar y nadie puede quitarse a sí mismo (lo impide también la base).
 */
export function Equipo() {
  const yo = useSesion().email;
  const confirmar = useConfirmacion();
  const confirmarCon2fa = useConfirmacion2fa();
  const [filas, setFilas] = useState<Miembro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [entrega, setEntrega] = useState<{ email: string; clave: string; nuevo: boolean } | null>(null);
  const [trabajando, setTrabajando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [aviso, setAviso] = useState("");

  async function cargar() {
    const { data, error: e } = await sb.from("admins").select("email,nombre").order("nombre");
    if (e) setError("No se pudo cargar el equipo: " + e.message);
    else { setError(""); setFilas((data ?? []) as Miembro[]); }
    setCargando(false);
  }
  useEffect(() => { void cargar(); }, []);

  async function agregar(ev: React.FormEvent) {
    ev.preventDefault();
    const correo = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(correo)) { setError("Escribe un correo válido."); return; }
    if (!(await confirmarCon2fa(`Dar acceso a ${nombre.trim() || correo}`, "Tendrá acceso a todo el portal del equipo.", "Dar acceso"))) return;
    setTrabajando(true); setError("");
    try {
      const r = await darAcceso(correo, "equipo", nombre.trim() || undefined);
      setEntrega({ email: correo, clave: r.clave ?? "", nuevo: r.nuevo });
      setEmail(""); setNombre(""); await cargar();
    } catch (e) { setError("No se pudo dar el acceso: " + (e instanceof Error ? e.message : String(e))); }
    setTrabajando(false);
  }

  async function restablecer(m: Miembro) {
    if (!(await confirmarCon2fa(`Restablecer la clave de ${m.nombre || m.email}`, "Se genera una clave temporal nueva (la actual deja de servir) y tendrá que elegir la suya al entrar.", "Restablecer"))) return;
    setError("");
    try { const r = await darAcceso(m.email, "equipo"); setEntrega({ email: m.email, clave: r.clave ?? "", nuevo: false }); }
    catch (e) { setError("No se pudo restablecer: " + (e instanceof Error ? e.message : String(e))); }
  }

  async function reiniciar2fa(m: Miembro) {
    if (!(await confirmarCon2fa(`Reiniciar el 2FA de ${m.nombre || m.email}`, "Úsalo si cambió o perdió el teléfono. Se borra su verificación en 2 pasos y la vuelve a activar la próxima vez que entre.", "Reiniciar"))) return;
    setError("");
    try { await reiniciarDosPasos(m.email); setAviso(`2FA reiniciado para ${m.nombre || m.email}. Lo activará al entrar.`); }
    catch (e) { setError("No se pudo reiniciar el 2FA: " + (e instanceof Error ? e.message : String(e))); }
  }

  async function copiar(t: string) {
    try { await navigator.clipboard.writeText(t); setCopiado(true); window.setTimeout(() => setCopiado(false), 2000); } catch { /* sin permiso */ }
  }

  async function quitar(m: Miembro) {
    if (!(await confirmar(`Quitar a ${m.nombre || m.email}`, "Dejará de entrar a la vista de equipo del portal. Sus datos en la base no se borran.", "Quitar"))) return;
    const { data, error: e } = await sb.from("admins").delete().eq("email", m.email).select("email");
    if (e || !data?.length) { setError(e ? "No se pudo quitar: " + e.message : "No se pudo quitar: la base no lo permitió."); return; }
    void quitarAcceso(m.email).catch((e) => setError("Ya no ve nada del equipo, pero su cuenta no se pudo borrar: " + (e instanceof Error ? e.message : String(e)))); // borra también su usuario de acceso, para que no pueda seguir entrando
    await cargar();
  }

  return (
    <>
      <div className="barra"><h1>Equipo</h1></div>
      <div className="cuerpo">
        {error && <p className="aviso-error" role="alert">{error}</p>}
        {aviso && <p className="vacio" role="status">{aviso}</p>}
        <div className="equipo-rejilla">
          {cargando ? <p className="vacio">Cargando…</p> : filas.map((m) => (
            <article key={m.email} className="equipo-persona">
              <span className="ini">{(m.nombre || m.email).slice(0, 2).toUpperCase()}</span>
              <div><b>{m.nombre || m.email.split("@")[0]}</b><small>{m.email}</small></div>
              <button className="icono-btn" title="Restablecer la clave (genera una temporal nueva)" aria-label={`Restablecer la clave de ${m.nombre || m.email}`} onClick={() => restablecer(m)}>{Ico.candado({ t: 15 })}</button>
              <button className="icono-btn" title="Reiniciar el 2FA (cambió de teléfono)" aria-label={`Reiniciar el 2FA de ${m.nombre || m.email}`} onClick={() => reiniciar2fa(m)}>{Ico.repetir({ t: 15 })}</button>
              {m.email !== yo?.toLowerCase() && <button className="icono-btn peligro" title="Quitar del equipo" onClick={() => quitar(m)}>{Ico.eliminar({ t: 15 })}</button>}
            </article>
          ))}
        </div>
        {entrega && (
          <div className="equipo-entrega" role="status">
            <div>
              <b>{entrega.nuevo ? "Acceso creado" : "Clave restablecida"} · {entrega.email}</b>
              <p>Clave temporal, solo para esta persona. <b>Se muestra una sola vez:</b> cópiala ahora y envíasela por un canal privado. Al entrar en <a href="https://condorai.cl/acceso" target="_blank" rel="noreferrer">condorai.cl/acceso</a> activa su verificación en 2 pasos y elige la suya.</p>
            </div>
            <code>{entrega.clave}</code>
            <button className="btn" onClick={() => copiar(`Entra a https://condorai.cl/acceso con tu correo (${entrega.email}) y esta clave temporal: ${entrega.clave}. Al entrar te pedirá activar la verificación en 2 pasos con una app como Google Authenticator y elegir tu contraseña.`)}>{copiado ? "Copiado ✓" : "Copiar mensaje"}</button>
            <button className="icono-btn" aria-label="Cerrar" onClick={() => setEntrega(null)}>{Ico.cerrar({ t: 14 })}</button>
          </div>
        )}
        <form className="equipo-alta" onSubmit={agregar}>
          <h3>Agregar a alguien</h3>
          <div>
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" aria-label="Nombre" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@ejemplo.com" type="email" aria-label="Correo" required />
            <button className="btn solido" type="submit" disabled={trabajando}>{Ico.mas({ t: 15 })} {trabajando ? "Creando…" : "Agregar"}</button>
          </div>
          <small>Se crea con una clave temporal única que verás una sola vez; al entrar activa su 2FA y elige la suya. No depende de ningún correo. Tendrá acceso a todo el portal.</small>
        </form>
      </div>
    </>
  );
}
