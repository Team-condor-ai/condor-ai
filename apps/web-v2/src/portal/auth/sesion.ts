import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from "react";
import { sb, invocar, FUNCIONES } from "../lib/supabase";

export type Rol = "staff" | "cliente" | "ninguno";

export type Sesion = {
  cargando: boolean;
  email: string | null;
  rol: Rol;
  tieneClave: boolean;
  /** Entró con una clave temporal: el portal le pide elegir la suya antes de seguir. */
  debeCambiarClave: boolean;
  /** Tiene un 2FA (TOTP) activado y verificado. Sin él, el portal le pide activarlo. */
  tieneDosPasos: boolean;
  /** La sesión ya pasó el código de 6 dígitos de este ingreso (aal2). */
  dosPasosOk: boolean;
  /** No se pudo preguntar el rol (sin conexión, o la base respondió mal). */
  errorRol: boolean;
};

const VACIA: Sesion = {
  cargando: false,
  email: null,
  rol: "ninguno",
  tieneClave: false,
  debeCambiarClave: false,
  tieneDosPasos: false,
  dosPasosOk: false,
  errorRol: false,
};

/**
 * Quién está usando el portal.
 *
 * EL ROL SE PREGUNTA A LA BASE, NO SE DEDUCE EN EL NAVEGADOR
 * ---------------------------------------------------------------------------
 * `mi_rol()` corre en Postgres con `security definer`, así que un usuario no
 * puede mentir sobre su rol tocando el JavaScript. Se puede preguntar antes del
 * 2FA y no entrega ningún dato: solo decide qué portal descargar. Lo que de
 * verdad impide que un cliente lea la cartera completa son las políticas RLS
 * (`es_admin()`, que además exige el 2FA) y las funciones `cliente_*`.
 *
 * Dicho de otra forma: si algún día este hook se equivoca y devuelve "staff"
 * para un cliente, la base sigue sin entregarle datos ajenos.
 */
async function preguntarRol(): Promise<Rol | null> {
  const { data, error } = await sb.rpc("mi_rol");
  if (!error) return data === "equipo" ? "staff" : data === "cliente" ? "cliente" : "ninguno";
  // Si la web se publicó antes que la migración, `mi_rol` todavía no existe: el equipo no puede quedar afuera por eso.
  const { data: admin } = await sb.rpc("es_admin");
  return admin === true ? "staff" : null;
}

/**
 * Mientras se cambia la contraseña la sesión anterior muere y nace otra. Sin esta pausa la pantalla saltaría a la entrada
 * y volvería, perdiendo el aviso de que salió bien.
 */
let cambiandoClave = false;
let volverAResolver: () => void = () => {};

function useSesionReal(): Sesion {
  const [s, setS] = useState<Sesion>({ ...VACIA, cargando: true });

  useEffect(() => {
    let vivo = true;

    async function resolver() {
      if (cambiandoClave) return;
      const { data } = await sb.auth.getUser();
      const user = data.user;
      if (!user) {
        if (vivo) setS(VACIA);
        return;
      }
      // 2FA: los factores verificados y el nivel de ESTA sesión. Si la lectura falla, se asume lo más
      // estricto (sin 2FA, sin verificar): el portal pide el paso en vez de dejar pasar.
      const [rol, { data: factores }, { data: nivel }] = await Promise.all([
        preguntarRol(),
        sb.auth.mfa.listFactors(),
        sb.auth.mfa.getAuthenticatorAssuranceLevel(),
      ]);
      if (!vivo) return;
      setS((antes) => ({
        cargando: false,
        email: user.email ?? null,
        // Un corte de red al renovar la sesión no saca a nadie de la pantalla en que está.
        rol: rol ?? (antes.email === user.email ? antes.rol : "ninguno"),
        errorRol: rol === null && !(antes.email === user.email && antes.rol !== "ninguno"),
        tieneClave: Boolean(user.user_metadata?.password_set),
        // También quien entró con código y nunca eligió contraseña: sin esto seguía dependiendo del correo
        // (que hoy no sale) y quedaba afuera la vez siguiente (Kalfu y Alejandro, 24-oct-2026).
        debeCambiarClave: Boolean(user.user_metadata?.cambiar_clave) || !user.user_metadata?.password_set,
        tieneDosPasos: (factores?.totp.length ?? 0) > 0,
        dosPasosOk: nivel?.currentLevel === "aal2",
      }));
    }

    volverAResolver = resolver;
    resolver();
    const { data: sub } = sb.auth.onAuthStateChange(() => resolver());
    return () => {
      vivo = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return s;
}

const ContextoSesion = createContext<Sesion | null>(null);

/**
 * La sesión se resuelve UNA vez para todo el portal (24-oct-2026). Antes cada pantalla llamaba a `useSesion`
 * por su cuenta y cada una repetía `getUser` + `es_admin` + su propia suscripción a cambios de sesión.
 */
export function SesionProvider({ children }: { children: ReactNode }) {
  return createElement(ContextoSesion.Provider, { value: useSesionReal() }, children);
}

export function useSesion(): Sesion {
  const s = useContext(ContextoSesion);
  if (!s) throw new Error("useSesion debe usarse dentro de SesionProvider");
  return s;
}

/**
 * Pide el código de acceso.
 *
 * Va contra la Edge Function `solicitar-acceso` y NO contra `signInWithOtp`
 * directo. Esa función existe porque el login directo dejaba entrar a
 * cualquier correo (el caso Max): ahora solo reciben código los correos que
 * están en `admins` o en `clientes` activos. Además trae rate limit y
 * responde genérico para no revelar quién es cliente.
 */
export async function pedirCodigo(email: string) {
  const r = await fetch(`${FUNCIONES}/solicitar-acceso`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
  });
  if (!r.ok) {
    const t = await r.text().catch(() => "");
    throw new Error(t || "No se pudo enviar el código.");
  }
  return true;
}

export async function entrarConCodigo(email: string, codigo: string) {
  const { error } = await sb.auth.verifyOtp({
    email: email.trim().toLowerCase(),
    token: codigo.trim(),
    type: "email",
  });
  if (error) throw new Error(traducir(error.message));
}

export async function entrarConClave(email: string, clave: string) {
  const { error } = await sb.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password: clave,
  });
  if (error) throw new Error(traducir(error.message));
}

async function verificarCodigo(codigo: string) {
  const { data: lista, error: e1 } = await sb.auth.mfa.listFactors();
  if (e1) throw new Error(traducir(e1.message));
  const factor = lista?.totp[0];
  if (!factor) throw new Error("No encontramos tu 2FA. Vuelve a entrar para activarlo.");
  const { error: e2 } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code: codigo });
  if (e2) throw new Error(traducir(e2.message));
}

/**
 * Confirma con 2FA justo antes de una acción sensible. La base anota que se pidió, Supabase valida el código, y la Edge
 * Function que hace la acción comprueba que la verificación sea posterior. Saltarse esto deja la acción bloqueada.
 */
export async function confirmarCodigo(codigo: string) {
  const { data, error } = await sb.rpc("pedir_confirmacion_2fa");
  if (error) throw new Error(traducir(error.message));
  if (data === "demasiados_intentos") throw new Error("Demasiados códigos incorrectos. Espera 15 minutos y vuelve a probar.");
  await verificarCodigo(codigo);
}

/** Cambia la contraseña propia y vuelve a entrar: el cambio cierra todas las sesiones, también las de otros equipos. */
export async function cambiarClave(clave: string, codigo: string) {
  cambiandoClave = true;
  try {
    const { data } = await sb.auth.getUser();
    const email = data.user?.email;
    if (!email) throw new Error("Tu sesión venció. Vuelve a entrar.");
    await confirmarCodigo(codigo);
    await invocar("cambiar-clave", { clave });
    // Desde aquí la clave ya cambió: si algo de esto falla, la persona solo tiene que volver a entrar.
    const { error } = await sb.auth.signInWithPassword({ email, password: clave });
    if (error) await sb.auth.signOut({ scope: "local" });
    else await verificarCodigo(codigo).catch(() => {}); // si el código ya venció, el portal pide uno nuevo
  } finally {
    cambiandoClave = false;
    volverAResolver();
  }
}

/** Supabase responde en inglés; acá se dice qué pasó y qué hacer. */
export function traducir(m: string): string {
  if (/invalid login credentials/i.test(m))
    return "El correo o la contraseña no coinciden. Si es tu primera vez, entra con la clave temporal que te dio el equipo.";
  if (/challenge.*expired/i.test(m)) return "La confirmación venció. Escribe el código que aparece ahora en tu app.";
  if (/invalid totp|invalid.*code|mfa.*verif/i.test(m)) return "Ese código no es válido o ya venció. Escribe el que aparece ahora en tu app y revisa que la hora del teléfono esté al día.";
  if (/insufficient_aal|aal2/i.test(m)) return "Primero confirma tu código de 2 pasos.";
  if (/expired|invalid.*(otp|token)/i.test(m)) return "El código no es válido o ya venció. Pide uno nuevo.";
  if (/email not confirmed/i.test(m)) return "Tu correo todavía no está confirmado. Pídele al equipo que te restablezca el acceso.";
  if (/rate limit|too many/i.test(m)) return "Demasiados intentos seguidos. Espera un minuto y vuelve a probar.";
  if (/should be different/i.test(m)) return "La nueva contraseña tiene que ser distinta de la actual.";
  if (/weak|pwned|leaked|at least/i.test(m)) return "Esa contraseña es muy débil o apareció en filtraciones. Elige otra más larga.";
  if (/failed to fetch|network/i.test(m)) return "No hay conexión con el servidor. Revisa tu internet y vuelve a probar.";
  return m;
}

export async function salir() {
  await sb.auth.signOut();
}
