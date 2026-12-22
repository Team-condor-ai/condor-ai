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
 * No hay botón para saltarlo: sin aal2 el portal no se muestra. Y desde el 25-dic-2026 tampoco responde la base:
 * `es_admin()`, `es_cliente()` y las funciones del portal exigen aal2, así que la contraseña sola no lee nada.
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
      <label className="rotulo" htmlFor="dp-codigo">Código de 6 números</label>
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
export function ActivarDosPasos() {
  const [factor, setFactor] = useState<{ id: string; qr: string; secreto: string; uri: string } | null>(null);
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [copiada, setCopiada] = useState(false);
  const [verClave, setVerClave] = useState(false);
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
      ancho
      titulo="Verificación en 2 pasos"
      bajada="Agrega Cóndor a tu app de autenticación."
    >
      {!factor && !error && <p className="acceso-nota" role="status">Preparando tu código…</p>}
      {factor && (
        <form className="acceso-activar" onSubmit={confirmar} noValidate>
          {/* La clave ocupa el lugar del QR, no se suma debajo: la pantalla tiene que caber sin desplazarse. */}
          <div className={verClave ? "acceso-cuenta con-clave" : "acceso-cuenta"}>
            <img className="acceso-qr" src={factor.qr} alt="Código QR para tu app de autenticación" width="188" height="188" />
            <div className="acceso-clave">
              <p>Clave para tu app</p>
              <code>{factor.secreto.replace(/(.{4})(?=.)/g, "$1 ")}</code>
              <button type="button" className="enlace-fuerte" onClick={() => {
                void navigator.clipboard.writeText(factor.secreto).then(() => setCopiada(true)).catch(() => setError("No se pudo copiar. Selecciona la clave y cópiala."));
              }}>{copiada ? "Clave copiada" : "Copiar clave"}</button>
            </div>
            <button type="button" className="enlace-fuerte acceso-cambiar" onClick={() => setVerClave((v) => !v)}>{verClave ? "Usar el QR" : "Usar una clave"}</button>
            {/* En el teléfono no se puede escanear la propia pantalla: el enlace abre la app con la cuenta lista. */}
            <a className="btn-alterno acceso-abrir-app" href={factor.uri}>Abrir mi app</a>
          </div>
          <div className="acceso-confirmar">
          <CampoCodigo valor={codigo} cambiar={setCodigo} />
          <button className="btn-acceso" disabled={enviando || codigo.length !== LARGO}>{enviando ? "Verificando…" : "Activar"}</button>
            {error && !factor && <p className="error" role="alert">{error}</p>}
          </div>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </MarcoAcceso>
  );
}

/** Cada ingreso, si ya tiene 2FA: el código de 6 dígitos de su app. */
export function VerificarDosPasos() {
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
      titulo="Código de verificación"
      bajada="Está en tu app de autenticación."
    >
      <form onSubmit={confirmar} noValidate>
        <CampoCodigo valor={codigo} cambiar={setCodigo} />
        <button className="btn-acceso" disabled={enviando || codigo.length !== LARGO}>{enviando ? "Verificando…" : "Entrar"}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <p className="acceso-nota">¿Cambiaste de teléfono? Pide al equipo que reinicie tu verificación.</p>
    </MarcoAcceso>
  );
}
