import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { MarcoAcceso } from "../auth/Marco";
import { ContactoCondor, SinAcceso } from "../auth/SinAcceso";
import { useNoLeidos } from "../chat/datos";
import { Ico } from "../disenio/iconos";
import type { Entrada, Grupo } from "../disenio/Lateral";
import { Marco } from "../disenio/Marco";
import { PuertaTerminos } from "../legal/Puerta";
import { sb } from "../lib/supabase";
import { VARIAS_EMPRESAS } from "./configuracion";
import { EmpresaProvider, empresaGuardada, guardarEmpresa, useEmpresa, useMisEmpresas } from "./empresa";
import { Inicio } from "./Inicio";
import { RUTA, type Empresa, type Resumen } from "./tipos";

const Proyecto = lazy(() => import("./Proyecto").then((m) => ({ default: m.Proyecto })));
const Pagos = lazy(() => import("./Pagos").then((m) => ({ default: m.Pagos })));
const ResultadoPago = lazy(() => import("./ResultadoPago").then((m) => ({ default: m.ResultadoPago })));
const Reuniones = lazy(() => import("./Reuniones").then((m) => ({ default: m.Reuniones })));
const Cotizaciones = lazy(() => import("./Cotizaciones").then((m) => ({ default: m.Cotizaciones })));
const Hablar = lazy(() => import("./Hablar").then((m) => ({ default: m.Hablar })));
const MiCuenta = lazy(() => import("./MiCuenta").then((m) => ({ default: m.MiCuenta })));

const cargando = <div className="entrada-portal"><p className="vacio">Cargando…</p></div>;

/**
 * El portal de una empresa cliente. Mismo diseño que el del equipo, sin compartir rutas, menú ni consultas.
 * Orden de las puertas: empresa elegida → acceso vigente → términos → páginas.
 */
export default function PortalCliente({ correo }: { correo: string }) {
  const { empresas, error, recargar } = useMisEmpresas();
  const [elegida, setElegida] = useState(empresaGuardada);
  const elegir = useCallback((id: string) => { guardarEmpresa(id); setElegida(id); }, []);

  if (!empresas) return error ? <SinAcceso error /> : cargando;
  const activas = empresas.filter((e) => e.estado === "activa");
  const empresa = (VARIAS_EMPRESAS ? empresas.find((e) => e.id === elegida) : undefined) ?? activas[0] ?? empresas[0];
  if (!empresa) return <SinAcceso error={false} />;
  if (empresa.estado !== "activa") return <Pausada empresa={empresa} empresas={empresas} elegir={elegir} />;
  // `key`: al cambiar de empresa se desmonta todo. Nada de la anterior queda en pantalla ni en memoria.
  return <DeEmpresa key={empresa.id} correo={correo} empresa={empresa} empresas={empresas} elegir={elegir} revisarAcceso={recargar} />;
}

/** Empresa en pausa o archivada: solo el aviso. La base no entrega nada más de ella, ni siquiera el monto. */
function Pausada({ empresa, empresas, elegir }: { empresa: Empresa; empresas: Empresa[]; elegir: (id: string) => void }) {
  return (
    <MarcoAcceso
      titulo="Tu acceso está en pausa"
      bajada={<>El portal de <b>{empresa.negocio}</b> está pausado por un pago pendiente. Apenas se regularice, vuelves a entrar y encuentras todo como estaba.</>}
      conSalir
    >
      <ContactoCondor mensaje="Hola, mi acceso al portal está en pausa y quiero regularizar el pago." />
      <SelectorEmpresa empresa={empresa} empresas={empresas} elegir={elegir} />
    </MarcoAcceso>
  );
}

/** Solo aparece si la persona tiene más de una empresa (y si `VARIAS_EMPRESAS` lo permite). */
function SelectorEmpresa({ empresa, empresas, elegir }: { empresa: Empresa; empresas: Empresa[]; elegir: (id: string) => void }) {
  if (!VARIAS_EMPRESAS || empresas.length < 2) return null;
  return (
    <label className="cli-empresa">
      <span>Empresa</span>
      <select className="campo" value={empresa.id} onChange={(e) => elegir(e.target.value)}>
        {empresas.map((e) => <option key={e.id} value={e.id}>{e.negocio}{e.estado === "pausada" ? " (en pausa)" : ""}</option>)}
      </select>
    </label>
  );
}

function DeEmpresa({ correo, empresa, empresas, elegir, revisarAcceso }: {
  correo: string; empresa: Empresa; empresas: Empresa[]; elegir: (id: string) => void; revisarAcceso: () => void;
}) {
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState(false);
  const id = empresa.id;
  const recargarResumen = useCallback(async () => {
    const { data, error: e } = await sb.rpc("cliente_resumen", { p_cliente: id });
    if (e) { if (e.code === "42501") revisarAcceso(); setError(true); return; }
    setError(false); setResumen(data as Resumen);
  }, [id, revisarAcceso]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void recargarResumen(); }, [recargarResumen]);

  const valor = useMemo(() => resumen && { empresa, empresas, resumen, elegir, revisarAcceso, recargarResumen }, [empresa, empresas, resumen, elegir, revisarAcceso, recargarResumen]);
  if (!valor) return error ? <SinAcceso error /> : cargando;
  return <EmpresaProvider value={valor}><PuertaTerminos arriba={<SelectorEmpresa empresa={empresa} empresas={empresas} elegir={elegir} />}><Paginas correo={correo} /></PuertaTerminos></EmpresaProvider>;
}

function Paginas({ correo }: { correo: string }) {
  const { empresa, empresas, resumen, elegir } = useEmpresa();
  const { search } = useLocation();
  const sinLeer = useNoLeidos(false, empresa.id);
  const pagos = empresa.puede_ver_pagos;
  const menu = useMemo<Grupo[]>(() => [
    { titulo: "Mi servicio", clave: "resumen", icono: "panel", entradas: [
      { a: RUTA.inicio, texto: "Inicio", icono: "panel" },
      { a: RUTA.proyecto, texto: "Proyecto", icono: "tablero" },
      { a: RUTA.reuniones, texto: "Reuniones", icono: "reuniones" },
      { a: RUTA.cotizaciones, texto: "Cotizaciones", icono: "documentos" },
      ...(pagos ? [/* El contrato (cláusula 5.3) nombra esta sección «Mi plan»: no cambiarle el nombre sin una versión nueva de los términos. */ { a: RUTA.pagos, texto: "Mi plan y pagos", icono: "boletas" } as Entrada] : []),
    ] },
    { titulo: "Ayuda", clave: "productos", icono: "contacto", entradas: [{ a: RUTA.hablar, texto: "Hablar con una persona", icono: "chat", insignia: sinLeer }] },
    { titulo: "Cuenta", clave: "biblioteca", icono: "ajustes", entradas: [{ a: RUTA.cuenta, texto: "Mi cuenta", icono: "ajustes" }] },
  ], [pagos, sinLeer]);
  const soloPagos = (n: React.ReactNode) => (pagos ? n : <Navigate to={RUTA.inicio} replace />);

  return (
    <Marco
      menu={menu} nombre={resumen.persona || correo.split("@")[0]} detalle={empresa.negocio} cuenta={RUTA.cuenta} sinLeer={sinLeer}
      arriba={<SelectorEmpresa empresa={empresa} empresas={empresas} elegir={elegir} />}
      afuera={<BotonHablar sinLeer={sinLeer} />}
    >
      <Suspense fallback={<div className="cuerpo"><p className="vacio">Cargando…</p></div>}>
        <Routes>
          <Route path="cliente/inicio" element={<Inicio sinLeer={sinLeer} />} />
          <Route path="cliente/proyecto" element={<Proyecto />} />
          <Route path="cliente/reuniones" element={<Reuniones />} />
          <Route path="cliente/cotizaciones" element={<Cotizaciones />} />
          <Route path="cliente/pagos" element={soloPagos(<Pagos />)} />
          <Route path="cliente/pago/resultado" element={soloPagos(<ResultadoPago />)} />
          <Route path="cliente/hablar" element={<Hablar />} />
          <Route path="cliente/cuenta" element={<MiCuenta />} />
          {/* Direcciones de antes: enlaces guardados y el retorno de Mercado Pago (que trae sus datos en la URL). */}
          <Route path="pago/resultado" element={<Navigate to={`/acceso/cliente/pago/resultado${search}`} replace />} />
          <Route path="plan" element={<Navigate to={RUTA.pagos} replace />} />
          <Route path="boletas" element={<Navigate to={RUTA.pagos} replace />} />
          <Route path="chat" element={<Navigate to={RUTA.hablar} replace />} />
          <Route path="solicitudes" element={<Navigate to={RUTA.hablar} replace />} />
          <Route path="cuenta" element={<Navigate to={RUTA.cuenta} replace />} />
          {/* Cualquier otra, incluidas todas las del equipo. */}
          <Route path="*" element={<Navigate to={RUTA.inicio} replace />} />
        </Routes>
      </Suspense>
    </Marco>
  );
}

/** Siempre a mano, en todas las páginas y también en el teléfono, donde el menú está plegado. */
function BotonHablar({ sinLeer }: { sinLeer: number }) {
  const { pathname } = useLocation();
  if (pathname.startsWith(RUTA.hablar)) return null;
  return (
    <Link to={RUTA.hablar} className="cli-hablar" aria-label={`Hablar con una persona del equipo${sinLeer ? `, ${sinLeer} sin leer` : ""}`}>
      {Ico.chat({ t: 18 })}<span>Hablar con una persona</span>{sinLeer > 0 && <em>{sinLeer > 99 ? "99+" : sinLeer}</em>}
    </Link>
  );
}
