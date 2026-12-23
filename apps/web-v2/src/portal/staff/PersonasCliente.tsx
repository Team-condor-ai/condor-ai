import { useCallback, useEffect, useState } from "react";
import { useConfirmacion, useConfirmacion2fa } from "../disenio/Confirmacion";
import { quitarAcceso, reiniciarDosPasos, restablecerPersona, sumarPersona } from "../lib/accesos";
import { fecha, sb } from "../lib/supabase";
import type { Cliente } from "./tipos";

type Persona = {
  id: string; user_id: string; email: string; nombre: string | null; cargo: string | null; activo: boolean;
  puede_ver_pagos: boolean; tiene_2fa: boolean; ultimo_ingreso: string | null; creado_en: string;
};
const texto = (e: unknown) => (e instanceof Error ? e.message : String(e));

/**
 * Quiénes entran al portal de esta empresa, qué puede ver cada uno y si el acceso está en pausa (25-dic-2026).
 * Las cuentas las crea solo el equipo desde acá: un cliente no puede registrarse ni invitar a nadie.
 */
export function PersonasCliente({ cliente, alCambiar }: { cliente: Cliente; alCambiar: (c: Partial<Cliente>) => void }) {
  const confirmar = useConfirmacion();
  const confirmarCon2fa = useConfirmacion2fa();
  const [personas, setPersonas] = useState<Persona[] | null>(null);
  const [form, setForm] = useState({ email: "", nombre: "", cargo: "", pagos: false });
  const [abierto, setAbierto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [entrega, setEntrega] = useState<{ email: string; clave: string } | null>(null);
  const empresa = cliente.negocio || cliente.nombre || "este cliente";
  const pausada = Boolean(cliente.acceso_pausado);

  const cargar = useCallback(async () => {
    const { data, error: e } = await sb.rpc("cliente_personas", { p_cliente: cliente.id });
    if (e) setError("No se pudieron cargar las personas: " + e.message);
    setPersonas((data ?? []) as Persona[]);
  }, [cliente.id]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void cargar(); }, [cargar]);

  /** Corre una acción, muestra su resultado y vuelve a leer la lista. */
  async function hacer(accion: () => Promise<string | void>) {
    if (ocupado) return;
    setOcupado(true); setError(""); setAviso(""); setEntrega(null);
    try { setAviso((await accion()) || ""); } catch (e) { setError(texto(e)); }
    setOcupado(false);
    void cargar();
  }

  const agregar = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (!(await confirmarCon2fa(`Dar acceso a ${form.nombre.trim() || email}`, `Podrá entrar al portal de ${empresa}${form.pagos ? " y ver sus pagos" : ""}.`, "Dar acceso"))) return;
    void hacer(async () => {
      const r = await sumarPersona(email, { cliente_id: cliente.id, nombre: form.nombre.trim(), cargo: form.cargo.trim(), puede_ver_pagos: form.pagos });
      setForm({ email: "", nombre: "", cargo: "", pagos: false }); setAbierto(false);
      if (r.clave) setEntrega({ email, clave: r.clave });
      else return `${email} ya entraba a otra empresa: ahora también ve ${empresa}, con su misma contraseña.`;
    });
  };

  const cambiar = (p: Persona, cambios: Partial<Pick<Persona, "activo" | "puede_ver_pagos">>) => void hacer(async () => {
    const { data, error: e } = await sb.from("cliente_usuarios").update(cambios).eq("id", p.id).select("id");
    if (e || !data?.length) throw new Error("No se pudo cambiar: " + (e?.message ?? "la base no lo permitió."));
  });

  async function quitar(p: Persona) {
    if (!(await confirmar(`Quitar a ${p.nombre || p.email}`, `Deja de entrar a ${empresa} de inmediato. Si no está en otra empresa, también se borra su cuenta.`, "Quitar"))) return;
    void hacer(async () => {
      const { data, error: e } = await sb.from("cliente_usuarios").delete().eq("id", p.id).select("id");
      if (e || !data?.length) throw new Error("No se pudo quitar: " + (e?.message ?? "la base no lo permitió."));
      await quitarAcceso(p.email);
    });
  }

  async function restablecer(p: Persona) {
    if (!(await confirmarCon2fa(`Restablecer la clave de ${p.nombre || p.email}`, "La actual deja de servir. Se genera una temporal y elige la suya al entrar.", "Restablecer"))) return;
    void hacer(async () => { const r = await restablecerPersona(p.email, cliente.id); if (r.clave) setEntrega({ email: p.email, clave: r.clave }); });
  }

  async function dosPasos(p: Persona) {
    if (!(await confirmarCon2fa(`Reiniciar el 2FA de ${p.nombre || p.email}`, "Úsalo si cambió o perdió el teléfono. Lo vuelve a activar la próxima vez que entre.", "Reiniciar"))) return;
    void hacer(async () => { await reiniciarDosPasos(p.email); return "2FA reiniciado: lo activará al entrar."; });
  }

  async function pausar() {
    const ok = pausada
      ? await confirmar(`Reactivar el portal de ${empresa}`, "Sus personas vuelven a entrar y encuentran todo como estaba.", "Reactivar")
      : await confirmar(`Pausar el portal de ${empresa}`, "Nadie de la empresa podrá ver datos, archivos, pagos ni el chat hasta que lo reactives. Verán un aviso de pago pendiente con nuestro contacto.", "Pausar");
    if (!ok) return;
    void hacer(async () => {
      const cambios = { acceso_pausado: !pausada, acceso_pausado_en: pausada ? null : new Date().toISOString() };
      const { data, error: e } = await sb.from("clientes").update(cambios).eq("id", cliente.id).select("id");
      if (e || !data?.length) throw new Error("No se pudo cambiar: " + (e?.message ?? "la base no lo permitió."));
      alCambiar({ acceso_pausado: !pausada });
    });
  }

  return (
    <div className="extras-cliente">
      <section>
        <header><h4>Acceso al portal</h4><span className={`pill ${cliente.archivado ? "gris" : pausada ? "warn" : "ok"}`}>{cliente.archivado ? "Archivado" : pausada ? "En pausa" : "Activo"}</span></header>
        <p>{cliente.archivado ? "Está archivado: nadie de la empresa entra al portal. Se recupera desde la lista de su línea." : pausada ? "En pausa por pago pendiente. Solo ven el aviso." : "Sus personas ven el proyecto, las reuniones y el chat."}</p>
        {!cliente.archivado && <button className="btn chico" style={{ marginTop: 8 }} disabled={ocupado} onClick={() => void pausar()}>{pausada ? "Reactivar acceso" : "Pausar por falta de pago"}</button>}
      </section>
      <section>
        <header><h4>Personas</h4>{!cliente.archivado && <button className="btn chico" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto}>{abierto ? "Cerrar" : "Agregar"}</button>}</header>
        {error && <p className="aviso-error">{error}</p>}
        {aviso && <p className="ok-msg">{aviso}</p>}
        {entrega && <p className="extras-clave">Clave temporal de {entrega.email} (se muestra una sola vez): <code>{entrega.clave}</code> · entra en condorai.cl/acceso, activa su 2FA y elige la suya.</p>}
        {abierto && (
          <form className="per-form" onSubmit={agregar}>
            <input className="campo" type="email" required placeholder="Correo" aria-label="Correo" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <div className="fila">
              <input className="campo" required placeholder="Nombre" aria-label="Nombre" maxLength={120} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
              <input className="campo" placeholder="Cargo (opcional)" aria-label="Cargo" maxLength={120} value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value })} />
            </div>
            <label><input type="checkbox" checked={form.pagos} onChange={(e) => setForm({ ...form, pagos: e.target.checked })} /> Encargada de pagos: ve cobros y comprobantes, paga y puede cancelar</label>
            <button className="btn solido" disabled={ocupado}>{ocupado ? "Creando…" : "Dar acceso"}</button>
          </form>
        )}
        {personas === null ? <p>Cargando…</p> : personas.length === 0 ? <p>Nadie de esta empresa entra al portal todavía.</p> : (
          <ul className="per-lista" style={{ marginTop: 8 }}>
            {personas.map((p) => (
              <li key={p.id}>
                <div className="per-quien"><b>{p.nombre || p.email}</b><small>{p.nombre ? p.email : ""}{p.cargo ? ` · ${p.cargo}` : ""}</small><small>{p.tiene_2fa ? "2FA activo" : "Sin 2FA todavía"} · {p.ultimo_ingreso ? `entró el ${fecha(p.ultimo_ingreso)}` : "nunca ha entrado"}</small></div>
                <div className="per-acciones">
                  <label><input type="checkbox" disabled={ocupado} checked={p.puede_ver_pagos} onChange={(e) => cambiar(p, { puede_ver_pagos: e.target.checked })} /> Ve pagos</label>
                  <label><input type="checkbox" disabled={ocupado} checked={p.activo} onChange={(e) => cambiar(p, { activo: e.target.checked })} /> Puede entrar</label>
                </div>
                <div className="per-acciones">
                  <button className="btn chico" disabled={ocupado} onClick={() => void restablecer(p)}>Restablecer clave</button>
                  <button className="btn chico" disabled={ocupado} onClick={() => void dosPasos(p)}>Reiniciar 2FA</button>
                  <button className="btn chico peligro" disabled={ocupado} onClick={() => void quitar(p)}>Quitar</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
