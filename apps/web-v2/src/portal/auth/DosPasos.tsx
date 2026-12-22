import { useEffect, useRef, useState } from "react";
import { sb } from "../lib/supabase";
import { MarcoAcceso } from "./Marco";
import { traducir } from "./sesion";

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
  const [factor, setFactor] = useState<{ id: string; qr: string; secreto: string; uri: string } | null>(null);
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [copiada, setCopiada] = useState(false);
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
        setFactor({ id: data.id, qr: data.totp.qr_code, secreto: data.totp.secret, uri: data.totp.uri });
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
    <MarcoAcceso
      conSalir
      titulo="Activa la verificación en 2 pasos"
      bajada={<>Escanea el código con Google Authenticator, Microsoft Authenticator o 1Password. Después escribe los 6 números que aparecen para <b>{email}</b>.</>}
    >
      {!factor && !error && <p className="acceso-nota" role="status">Preparando tu código…</p>}
      {factor && (
        <form onSubmit={confirmar} noValidate>
          <img className="acceso-qr" src={factor.qr} alt="Código QR para tu app de autenticación" width="184" height="184" />
          {/* En el teléfono no se puede escanear la propia pantalla: el enlace abre la app con la cuenta lista. */}
          <a className="btn-alterno acceso-abrir-app" href={factor.uri}>Abrir mi app de autenticación</a>
          <details className="acceso-clave">
            <summary>¿No puedes escanear?</summary>
            <p>Escribe esta clave en tu app:</p>
            <code>{factor.secreto.replace(/(.{4})(?=.)/g, "$1 ")}</code>
            <button type="button" className="enlace-fuerte" onClick={() => {
              void navigator.clipboard.writeText(factor.secreto).then(() => setCopiada(true)).catch(() => setError("No se pudo copiar. Selecciona la clave y cópiala."));
            }}>{copiada ? "Clave copiada" : "Copiar clave"}</button>
          </details>
          <CampoCodigo valor={codigo} cambiar={setCodigo} />
          <button className="btn-acceso" disabled={enviando || codigo.length !== LARGO}>{enviando ? "Verificando…" : "Activar y entrar"}</button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </MarcoAcceso>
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
    <MarcoAcceso
      conSalir
      titulo="Verificación en 2 pasos"
      bajada={<>Escribe el código de 6 dígitos que muestra tu app de autenticación para <b>{email}</b>.</>}
    >
      <form onSubmit={confirmar} noValidate>
        <CampoCodigo valor={codigo} cambiar={setCodigo} />
        <button className="btn-acceso" disabled={enviando || codigo.length !== LARGO}>{enviando ? "Verificando…" : "Entrar"}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <p className="acceso-nota">¿Cambiaste o perdiste el teléfono? Pídele a alguien del equipo que reinicie tu verificación desde el portal.</p>
    </MarcoAcceso>
  );
}
