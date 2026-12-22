import { useEffect, useRef, useState, type ReactNode } from "react";
import { sb } from "../lib/supabase";
import { salir, traducir } from "./sesion";

/**
 * Verificación en 2 pasos (TOTP nativo de Supabase Auth), obligatoria para entrar al portal.
 *
 * EL ORDEN LO DECIDE `Portal.tsx`
 * ---------------------------------------------------------------------------
 *   1. Login con contraseña (o código al correo) → sesión aal1.
 *   2. Si ya tiene 2FA: `VerificarDosPasos` pide el código de 6 dígitos → aal2.
 *   3. Si entró con clave temporal: elige su contraseña (`ForzarCambio`).
 *   4. Si todavía no tiene 2FA: `ActivarDosPasos` (QR + código) → queda activo y la sesión pasa a aal2.
 * No hay botón para saltarlo: sin aal2 el portal no se muestra. Ojo: esto es una puerta de la
 * interfaz; la base todavía no exige aal2 en sus políticas (se decidió no tocarlas el 22-dic-2026).
 * Donde sí se exige en el servidor: la función `crear-acceso` (crear, restablecer y reiniciar accesos).
 *
 * CAMBIO DE TELÉFONO
 * ---------------------------------------------------------------------------
 * Otra persona del equipo usa «Reiniciar 2FA» (Equipo o ficha del cliente): la función `crear-acceso`
 * borra los factores con service_role y al entrar se activa de nuevo aquí.
 */

const LARGO = 6;

function Tarjeta({ titulo, bajada, children }: { titulo: string; bajada: ReactNode; children: ReactNode }) {
  return (
    <div className="acceso">
      <div className="acceso-tarjeta" style={{ maxWidth: 520, gridTemplateColumns: "1fr", minHeight: 0, padding: 14 }}>
        <div className="acceso-forma" style={{ padding: "34px 30px" }}>
          <div style={{ width: "100%", display: "block" }}>
            <img src="/condor/marca/condor-logo-horizontal.svg" alt="condor.ai" width="124" height="26" style={{ marginBottom: 22 }} />
            <h1>{titulo}</h1>
            <p className="acceso-bajada">{bajada}</p>
            {children}
            <p className="acceso-pie"><a href="#salir" className="enlace-fuerte" onClick={(e) => { e.preventDefault(); void salir(); }}>Salir</a></p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CampoCodigo({ valor, cambiar }: { valor: string; cambiar: (v: string) => void }) {
  return (
    <div className="campo-grupo">
      <label className="rotulo" htmlFor="dp-codigo">Código de 6 dígitos</label>
      <input
        id="dp-codigo"
        className="campo codigo"
        inputMode="numeric"
        autoComplete="one-time-code"
        spellCheck={false}
        autoFocus
        maxLength={LARGO}
        placeholder="••••••"
        value={valor}
        onChange={(e) => cambiar(e.target.value.replace(/\D/g, "").slice(0, LARGO))}
      />
    </div>
  );
}

/** Primer ingreso: escanea el QR con su app y confirma con un código. */
export function ActivarDosPasos({ email }: { email: string }) {
  const [factor, setFactor] = useState<{ id: string; qr: string; secreto: string } | null>(null);
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const iniciado = useRef(false); // en desarrollo React corre el efecto dos veces: se inscribe una sola

  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;
    (async () => {
      try {
        // Un intento anterior a medias (recargó la página antes de confirmar) deja un factor sin verificar
        // que choca con el nuevo: se limpia antes de empezar.
        const { data: lista } = await sb.auth.mfa.listFactors();
        for (const f of lista?.all ?? []) {
          if (f.factor_type === "totp" && f.status !== "verified") await sb.auth.mfa.unenroll({ factorId: f.id });
        }
        const { data, error: e } = await sb.auth.mfa.enroll({
          factorType: "totp",
          issuer: "Cóndor",
          friendlyName: `Portal Cóndor ${new Date().toISOString().slice(0, 16)}`,
        });
        if (e || !data) throw e ?? new Error("No se pudo preparar el 2FA.");
        setFactor({ id: data.id, qr: data.totp.qr_code, secreto: data.totp.secret });
      } catch (e) {
        setError(traducir(e instanceof Error ? e.message : String(e)));
      }
    })();
  }, []);

  async function confirmar(ev: React.FormEvent) {
    ev.preventDefault();
    if (!factor || codigo.length !== LARGO) return;
    setEnviando(true); setError("");
    const { error: e } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code: codigo });
    // Si sale bien, Supabase sube la sesión a aal2 y avisa: `useSesion` se actualiza y el portal se abre solo.
    if (e) { setError(traducir(e.message)); setCodigo(""); }
    setEnviando(false);
  }

  return (
    <Tarjeta
      titulo="Activa tu verificación en 2 pasos"
      bajada={<>Para entrar al portal, <b>{email}</b> necesita un segundo paso además de la contraseña. Escanea el código con una app de autenticación (Google Authenticator, Microsoft Authenticator, 1Password…) y escribe el número de 6 dígitos que aparece.</>}
    >
      {!factor && !error && <p className="acceso-bajada">Preparando tu código…</p>}
      {factor && (
        <form onSubmit={confirmar} noValidate>
          <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap", margin: "6px 0 18px" }}>
            <img src={factor.qr} alt="Código QR para tu app de autenticación" width="168" height="168" style={{ background: "#fff", borderRadius: 10, padding: 6, border: "1px solid rgba(0,0,0,.08)" }} />
            <div style={{ flex: "1 1 180px", minWidth: 0 }}>
              <p className="rotulo" style={{ marginBottom: 6 }}>¿No puedes escanear?</p>
              <p className="acceso-bajada" style={{ margin: 0 }}>Agrega la cuenta a mano con esta clave:</p>
              <code style={{ display: "block", marginTop: 6, wordBreak: "break-all", fontSize: 13 }}>{factor.secreto}</code>
            </div>
          </div>
          <CampoCodigo valor={codigo} cambiar={setCodigo} />
          <button className="btn-acceso" disabled={enviando || codigo.length !== LARGO}>{enviando ? "Verificando…" : "Activar y entrar"}</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </Tarjeta>
  );
}

/** Cada ingreso, si ya tiene 2FA: el código de 6 dígitos de su app. */
export function VerificarDosPasos({ email }: { email: string }) {
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function confirmar(ev: React.FormEvent) {
    ev.preventDefault();
    if (codigo.length !== LARGO) return;
    setEnviando(true); setError("");
    try {
      const { data: lista, error: e1 } = await sb.auth.mfa.listFactors();
      if (e1) throw e1;
      const factor = lista?.totp[0];
      if (!factor) throw new Error("No encontramos tu 2FA. Vuelve a entrar para activarlo.");
      const { error: e2 } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code: codigo });
      if (e2) throw e2;
    } catch (e) {
      setError(traducir(e instanceof Error ? e.message : String(e)));
      setCodigo("");
    }
    setEnviando(false);
  }

  return (
    <Tarjeta
      titulo="Verificación en 2 pasos"
      bajada={<>Escribe el código de 6 dígitos que muestra tu app de autenticación para <b>{email}</b>.</>}
    >
      <form onSubmit={confirmar} noValidate>
        <CampoCodigo valor={codigo} cambiar={setCodigo} />
        <button className="btn-acceso" disabled={enviando || codigo.length !== LARGO}>{enviando ? "Verificando…" : "Entrar"}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <p className="acceso-bajada" style={{ marginTop: 16 }}>¿Cambiaste o perdiste el teléfono? Pídele a alguien del equipo que reinicie tu 2FA desde el portal.</p>
    </Tarjeta>
  );
}
