import type { ReactNode } from "react";
import { Document, Font, Image, Link, Page, Path, StyleSheet, Svg, Text, View, pdf } from "@react-pdf/renderer";
import { type Doc, type Item, type Suma, calcular, condicionesDe, conMoneda, enLista, fechaLarga, introDe, mesLargo, monto, nombreImpuesto, tituloDe } from "./tipos";
import { COLOR, foto, icono } from "./catalogo";
import { DENTRO_DE_ONE, NOMBRE_ONE, conSeccion, deBrochure, experienciaDe, hechosDe, lineaDe, partes, pctDe, planDe, valorDe } from "./propuesta";

/**
 * La cotización en PDF (A4). Una sola rejilla de cuatro columnas (COL) para todo: barras, títulos, tablas y datos.
 * La barra de arriba y la de abajo son el mismo componente en todas las hojas, portada incluida.
 * Cada sección abre hoja con su número y su título; los rótulos van en la primera columna y el contenido en las otras tres.
 */
const F = "/condor/fuentes/";
Font.register({ family: "CotTexto", fonts: [{ src: F + "Inter-Regular.ttf", fontWeight: 400 }, { src: F + "Inter-SemiBold.ttf", fontWeight: 600 }] });
Font.register({ family: "CotTitulo", src: F + "InterDisplay-SemiBold.ttf" });
Font.registerHyphenationCallback((p) => [p]);

const TINTA = "#151517", GRIS = "#5A5D67", LINEA = "#E2E3E8", MARGEN = 46, ANCHO = 503.2, COL = ANCHO / 4, ROTULO = COL;
const mezcla = (hex: string, con: string, p: number) => {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex), b = n(con);
  return "#" + a.map((v, i) => Math.round(v * p + b[i] * (1 - p)).toString(16).padStart(2, "0")).join("");
};

const e = StyleSheet.create({
  hoja: { fontFamily: "CotTexto", fontSize: 9, lineHeight: 1.5, color: TINTA, paddingTop: 92, paddingBottom: 74, paddingHorizontal: MARGEN },
  barra: { position: "absolute", left: MARGEN, width: ANCHO, flexDirection: "row", fontSize: 7.8, lineHeight: 1.3 },
  h1: { fontFamily: "CotTitulo", lineHeight: 1.06, letterSpacing: -1.1 },
  sub: { fontSize: 10.5, color: GRIS, marginTop: 9 },
  lead: { fontFamily: "CotTitulo", fontSize: 17, lineHeight: 1.3, letterSpacing: -0.1 },
  b: { fontWeight: 600 },
  gris: { color: GRIS },
  bloque: { flexDirection: "row", borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 11, marginTop: 20 },
  rotulo: { width: ROTULO, paddingRight: 14, fontWeight: 600 },
  th: { fontSize: 8, color: GRIS, paddingRight: 12 },
  fila: { flexDirection: "row", borderBottomWidth: 0.7, borderBottomColor: LINEA, paddingVertical: 7.5 },
  celda: { paddingRight: 12 },
  chico: { fontSize: 7.8, color: GRIS, lineHeight: 1.45 },
});

/** Tamaño de título que hace caber la palabra más larga y no pasa de tres líneas. */
function tamano(t: string, ancho: number, max: number, min: number) {
  const palabra = Math.max(...t.split(/\s+/).map((p) => p.length), 1);
  return Math.max(min, Math.min(max, ancho / (palabra * 0.58), Math.sqrt((ancho * 2.4) / Math.max(t.length, 1) / 0.56) * 4.6));
}

/** Inter Display junta tanto el 1 con el punto que $1.170 se lee $1170: el separador va en su propio texto, sin ese ajuste. */
const Cifra = ({ x }: { x: string }) => <>{x.split(/(?<=\d)(?=\.)|(?<=\.)(?=\d)/).map((p, n) => <Text key={n} style={{ letterSpacing: p === "." ? 0.4 : 0.2 }}>{p}</Text>)}</>;

/** Barra de arriba y de abajo: misma altura, mismas columnas y mismo tamaño en todas las hojas. */
function Barras({ d, numero, s, blanco = false }: { d: Doc; numero: string; s: string; blanco?: boolean }) {
  const color = blanco ? "#fff" : TINTA, raya = blanco ? "#ffffff" : TINTA, col = { width: COL, paddingRight: 12 };
  return <>
    <View fixed style={[e.barra, { top: 32, color, alignItems: "center", height: 18 }]}>
      <View style={col}><Image src={`/condor/cotizacion/logo-${blanco ? "blanco" : "negro"}.png`} style={{ width: 84 }} /></View>
      <Text style={col}>Propuesta comercial</Text>
      <Text style={[col, { maxLines: 1, textOverflow: "ellipsis" }]}>{d.empresa.trim() || "Empresa"}</Text>
      <Text style={{ width: COL, textAlign: "right" }}>{numero}</Text>
    </View>
    <View fixed style={{ position: "absolute", top: 58, left: MARGEN, width: ANCHO, height: 0.8, backgroundColor: raya }} />
    <View fixed style={{ position: "absolute", top: 783, left: MARGEN, width: ANCHO, height: 0.8, backgroundColor: raya }} />
    <View fixed style={[e.barra, { top: 792, color }]}>
      <Text style={col}>condorai.cl</Text>
      <Text style={{ width: COL * 2, paddingRight: 12 }}>CondorAI Capital Group SpA, RUT 78.506.854-8</Text>
      <Text style={{ width: COL, textAlign: "right" }}>{s}</Text>
    </View>
  </>;
}

function Portada({ d, numero }: { d: Doc; numero: string }) {
  const c = COLOR[d.portada], empresa = d.empresa.trim() || "Nombre de la empresa";
  const datos: [string, string][] = [["Preparada para", d.contacto.trim() || empresa], ["Fecha", fechaLarga(d.fecha)], ["Válida hasta", fechaLarga(d.valida_hasta)], ["Responsable", d.responsable.nombre || "Cóndor"]];
  return (
    <Page size="A4" style={{ fontFamily: "CotTexto", color: "#fff", backgroundColor: c }}>
      <Image src={foto(d.portada)} style={{ position: "absolute", top: 0, left: 0, width: 595.2, height: 560, objectFit: "cover", objectPosition: "50% 30%" }} />
      <Image src="/condor/cotizacion/sombra.png" style={{ position: "absolute", top: 0, left: 0, width: 595.2, height: 170 }} />
      <Svg style={{ position: "absolute", top: 0, left: 0 }} width={595.2} height={841.5} viewBox="0 0 595.2 841.5">
        <Path d="M190 512 L595.3 450 L595.3 650 L190 650 Z" fill={mezcla(c, "#FFFFFF", 0.7)} fillOpacity={0.62} />
        <Path d="M0 495 L595.3 538 L595.3 841.9 L0 841.9 Z" fill={c} />
      </Svg>
      <Barras d={d} numero={numero} s="Portada" blanco />
      <View style={{ position: "absolute", left: MARGEN, width: ANCHO, bottom: 84 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
          {d.items.slice(0, 8).map((i) => <Image key={i.id} src={icono(i.clave)} style={{ width: 26, height: 26, marginRight: 7 }} />)}
          <Text style={{ fontSize: 12.5, fontWeight: 600, marginLeft: 4, flex: 1, lineHeight: 1.3 }}>{d.items.length > 3 ? `${d.items.length} servicios` : enLista(d.items.map((i) => i.nombre).filter(Boolean)) || " "}</Text>
        </View>
        <Text style={{ fontFamily: "CotTitulo", fontSize: tamano(empresa, ANCHO, 64, 26), lineHeight: 1.02, letterSpacing: -1.8 }}>{empresa}</Text>
        <View style={{ flexDirection: "row", marginTop: 32 }}>
          {datos.map(([a, b]) => <View key={a} style={{ width: COL, paddingRight: 12 }}><Text style={{ fontSize: 7.8, marginBottom: 2 }}>{a}</Text><Text style={{ fontSize: 9, fontWeight: 600, lineHeight: 1.35 }}>{b}</Text></View>)}
        </View>
      </View>
    </Page>
  );
}

const Hoja = ({ d, numero, s, children }: { d: Doc; numero: string; s: string; children: ReactNode }) => <Page size="A4" style={e.hoja}><Barras d={d} numero={numero} s={s} />{children}</Page>;

const Bloque = ({ t, children, corte = false, primero = false }: { t: string; children: ReactNode; corte?: boolean; primero?: boolean }) => <View style={[e.bloque, primero ? { marginTop: 0 } : {}]} wrap={corte}><Text style={e.rotulo}>{t}</Text><View style={{ flex: 1 }}>{children}</View></View>;
function Tabla({ cols, filas }: { cols: [string, number][]; filas: string[][] }) {
  const ultima = cols.length - 1;
  return <View>
    <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 6 }} minPresenceAhead={50}>{cols.map(([t, w]) => <Text key={t} style={[e.th, { width: w * COL }]}>{t}</Text>)}</View>
    {filas.map((f, n) => <View key={n} style={e.fila} wrap={false}>{f.map((x, k) => <Text key={k} style={[e.celda, { width: cols[k][1] * COL }, k === 0 || k === ultima ? e.b : e.gris]}>{x}</Text>)}</View>)}
  </View>;
}

const Lista = ({ x }: { x: string[] }) => <View>{x.map((t, n) => <Text key={n} style={{ borderTopWidth: n ? 0.7 : 0, borderTopColor: LINEA, paddingTop: n ? 5.5 : 0, paddingBottom: 5.5 }}>{t}</Text>)}</View>;
const Doble = ({ x }: { x: string[] }) => <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{x.map((t, n) => <Text key={n} style={{ width: "50%", paddingRight: 14, paddingBottom: 6 }}>{t}</Text>)}</View>;
/** Apertura de sección: el número en la primera columna, el título en las otras tres. */
const Titulo = ({ t, sub, n }: { t: string; sub?: string; n: number }) => { const fs = tamano(t, COL * 3, 38, 25); return <View style={{ flexDirection: "row", marginBottom: 30 }}>
  <Text style={[e.h1, { width: COL, fontSize: fs, color: GRIS }]}>{n}</Text>
  <View style={{ width: COL * 3 }}><Text style={[e.h1, { fontSize: fs }]}>{t}</Text>{sub ? <Text style={e.sub}>{sub}</Text> : null}</View></View>; };

const Subtitulo = ({ i, n }: { i: Item; n: number }) => <View style={{ flexDirection: "row", alignItems: "center", marginTop: n ? 26 : 0, marginBottom: 12 }} minPresenceAhead={110}><Image src={icono(i.clave)} style={{ width: 24, height: 24, marginRight: 10 }} /><View><Text style={{ fontFamily: "CotTitulo", fontSize: 14, lineHeight: 1.25 }}>{i.nombre}</Text>{i.titulo ? <Text style={[e.gris, { fontSize: 8.6 }]}>{i.titulo}</Text> : null}</View></View>;

/* ── Resumen ──────────────────────────────────────────────────────────── */
function Resumen({ d, n, indice }: { d: Doc; n: number; indice: string[] }) {
  const uno = d.items.length === 1 ? d.items[0] : null, l = uno && lineaDe(uno.clave), c = COLOR[d.portada], hechos = hechosDe(d);
  return <>
    <Titulo n={n} t={tituloDe(d)} sub={introDe(d) || undefined} />
    <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 11 }} wrap={false}>
      {hechos.map(([a, b], k) => <View key={a} style={{ width: COL, paddingRight: 8 }}><Text style={{ fontSize: 8, color: GRIS, marginBottom: 3 }}>{a}</Text><Text style={{ fontFamily: "CotTitulo", fontSize: 12.5, lineHeight: 1.25, letterSpacing: 0, color: k ? TINTA : c }}><Cifra x={b} /></Text></View>)}
    </View>
    {uno ? <Bloque t="El servicio">
      <Text style={e.lead}>{l?.lead ?? uno.desc}</Text>
      {l && <View style={{ flexDirection: "row", marginTop: 13 }}>{l.parr.slice(0, 2).map((p, k) => <Text key={k} style={{ width: "50%", color: GRIS, paddingRight: k ? 0 : 9, paddingLeft: k ? 9 : 0 }}>{p}</Text>)}</View>}
    </Bloque> : <Bloque t="Servicios" corte>
      {d.items.map((i, k) => <View key={i.id} wrap={false} style={{ flexDirection: "row", paddingTop: k ? 10 : 0, paddingBottom: 10, borderTopWidth: k ? 0.7 : 0, borderTopColor: LINEA }}>
        <Image src={icono(i.clave)} style={{ width: 26, height: 26, marginRight: 12 }} /><View style={{ flex: 1 }}><Text style={{ fontWeight: 600, fontSize: 10.5 }}>{i.nombre || "Servicio"}{i.cantidad > 1 ? ` × ${i.cantidad}` : ""}</Text><Text style={e.gris}>{i.desc || i.titulo}</Text></View></View>)}
    </Bloque>}
    <Bloque t="Contenido">{indice.map((t, k) => k > 0 && <View key={t} style={{ flexDirection: "row", borderTopWidth: k > 1 ? 0.7 : 0, borderTopColor: LINEA, paddingTop: k > 1 ? 5 : 0, paddingBottom: 5 }}><Text style={[e.gris, { width: 22 }]}>{k + 1}</Text><Text style={e.b}>{t}</Text></View>)}</Bloque>
  </>;
}

/* ── Entregas ─────────────────────────────────────────────────────────── */
function Entregas({ i, solo, n, cap }: { i: Item; solo: boolean; n: number; cap: number }) {
  const f = i.puntos.map((p) => partes(p, 3)), detallado = f.some((x) => x[1]);
  return <>
    {solo ? <Titulo n={cap} t="Qué recibes" /> : <Subtitulo i={i} n={n} />}
    {detallado ? <Tabla cols={[["Entrega", 1], ["En qué consiste", 2], ["Cantidad o frecuencia", 1]]} filas={f} /> : <View style={{ borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 8 }}><Lista x={i.puntos} /></View>}
    {i.no.length > 0 && (solo ? <Bloque t="No incluye"><Lista x={i.no} /></Bloque> : <Text style={{ color: GRIS, marginTop: 8 }}><Text style={{ fontWeight: 600, color: TINTA }}>No incluye: </Text>{i.no.join(". ")}.</Text>)}
  </>;
}

/** Cóndor One: las entregas de cada uno de sus cuatro servicios. */
function DentroDeOne({ cap }: { cap: number }) {
  return <>
    <Titulo n={cap} t="Los servicios" />
    {DENTRO_DE_ONE.map((k) => <View key={k} style={[e.bloque, { marginTop: 0, paddingBottom: 13, borderTopWidth: 0.7 }]} wrap={false}>
      <View style={{ width: ROTULO, paddingRight: 10 }}><Image src={icono(k)} style={{ width: 24, height: 24, marginBottom: 6 }} /><Text style={{ fontWeight: 600, fontSize: 10 }}>{NOMBRE_ONE[k]}</Text><Text style={e.chico}>{deBrochure(k).titulo}</Text></View>
      <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap" }}>{deBrochure(k).recibes.map(([a, b]) => <View key={a} style={{ width: "50%", paddingRight: 14, paddingBottom: 6 }}><Text style={{ color: GRIS, fontSize: 8.2, lineHeight: 1.42 }}><Text style={{ fontWeight: 600, color: TINTA }}>{a}. </Text>{b}</Text></View>)}</View>
    </View>)}
  </>;
}

/* ── Plan de trabajo ──────────────────────────────────────────────────── */
function Gantt({ i }: { i: Item }) {
  const p = planDe(i), c = COLOR[i.clave] ?? COLOR.one, col = p.semanas + (p.previo ? 1 : 0), ancho = (ANCHO - ROTULO) / Math.max(col, 1), x = (s: number) => (s - (p.previo ? 0 : 1)) * ancho;
  if (!p.semanas) return null;
  return <View style={{ marginBottom: 20 }} wrap={false}>
    <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 6 }}><Text style={{ width: ROTULO, fontSize: 8, color: GRIS }}>Semana</Text>{Array.from({ length: col }, (_, n) => { const s = n + (p.previo ? 0 : 1); return <Text key={n} style={{ width: ancho, fontSize: 8, color: GRIS, paddingLeft: 4 }}>{s === 0 ? "Previo" : s}</Text>; })}</View>
    {p.etapas.filter((y) => y.desde != null).map((y, k) => <View key={k} style={{ flexDirection: "row", height: 22, borderBottomWidth: 0.7, borderBottomColor: LINEA, alignItems: "center" }}>
      <Text style={{ width: ROTULO, fontWeight: 600 }}>{y.nombre}</Text>
      <View style={{ width: ANCHO - ROTULO, height: 22, position: "relative" }}>
        {Array.from({ length: col }, (_, n) => <View key={n} style={{ position: "absolute", left: n * ancho, top: 0, width: 0.7, height: 22, backgroundColor: LINEA }} />)}
        <View style={{ position: "absolute", left: x(y.desde!) + 3, top: 5, height: 12, width: (Math.min(y.hasta, p.semanas) - y.desde! + 1) * ancho - 6, backgroundColor: y.desde === 0 ? "#B9BDC8" : y.hasta === Infinity ? mezcla(c, "#FFFFFF", 0.35) : c }} />
      </View>
    </View>)}
    <Text style={[e.chico, { marginTop: 7 }]}>Las semanas se cuentan desde que recibimos los contenidos y los accesos.</Text>
  </View>;
}
function Plan({ i, solo, n, cap }: { i: Item; solo: boolean; n: number; cap: number }) {
  const l = lineaDe(i.clave);
  return <>
    {solo ? <Titulo n={cap} t="Plan de trabajo" /> : <Subtitulo i={i} n={n} />}
    <Gantt i={i} />
    <Tabla cols={[["Etapa", 1], ["Cóndor", 1], ["Tu empresa", 1], ["Plazo", 1]]} filas={planDe(i).etapas.map((x) => [x.nombre, x.condor, x.empresa, x.plazo])} />
    {l && solo && <Bloque t="Para comenzar"><Doble x={l.traer} /></Bloque>}
  </>;
}

/* ── Experiencia ──────────────────────────────────────────────────────── */
function Experiencia({ d, cap }: { d: Doc; cap: number }) {
  const x = experienciaDe(d), c = COLOR[d.portada];
  if (!x) return null;
  const k = x.caso;
  return <>
    <Titulo n={cap} t={k.corto} sub={`${k.cliente}. ${k.rubro.replace(" · ", ", ")}`} />
    <View style={{ height: 96, overflow: "hidden" }}><Image src={k.foto} style={{ width: ANCHO, height: 96, objectFit: "cover" }} /></View>
    <Bloque t="Resultados"><View style={{ flexDirection: "row" }}>{k.metricas.map(([n, t]) => <View key={t} style={{ flex: 1, paddingRight: 12 }}><Text style={{ fontFamily: "CotTitulo", fontSize: 26, lineHeight: 1.1, letterSpacing: -0.6, color: c }}>{n}</Text><Text style={{ marginTop: 3 }}>{t}</Text></View>)}</View></Bloque>
    <Bloque t="La empresa"><Text>{k.resumen}</Text></Bloque>
    <Bloque t="Qué hicimos">{k.hicimos.map((h, n) => <View key={h.t} style={{ paddingTop: n ? 7 : 0, paddingBottom: 7, borderTopWidth: n ? 0.7 : 0, borderTopColor: LINEA }}><Text style={e.b}>{h.t}</Text><Text style={e.gris}>{h.d}</Text></View>)}</Bloque>
    <Text style={[e.chico, { marginTop: 8 }]}>{k.periodo}</Text>
  </>;
}

/* ── Inversión ────────────────────────────────────────────────────────── */
function Cuenta({ d, s, titulo }: { d: Doc; s: Suma; titulo: string }) {
  const c = COLOR[d.portada], mas = d.impuesto.modo === "mas", imp = nombreImpuesto(d);
  const f = [
    (s.descuento > 0 || mas) && ["Subtotal", monto(s.bruto, d.moneda)],
    s.descuento > 0 && [`Descuento ${pctDe(d.descuento!.pct)}`, "-" + monto(s.descuento, d.moneda)],
    s.descuento > 0 && mas && ["Neto", monto(s.neto, d.moneda)],
    mas && [`${imp} ${pctDe(d.impuesto.pct)}`, monto(s.impuesto, d.moneda)],
  ].filter(Boolean) as string[][];
  return <View style={{ marginTop: 14, marginLeft: "50%" }} wrap={false}>
    {f.map(([a, b]) => <View key={a} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 }}><Text style={e.gris}>{a}</Text><Text>{b}</Text></View>)}
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 9, marginTop: 5 }}>
      <Text style={e.b}>{titulo}{d.impuesto.modo === "incluido" ? `, ${imp} incluido` : mas ? `, con ${imp}` : ""}</Text><Text style={{ fontWeight: 600, fontSize: 13, color: c }}>{conMoneda(s.total, d.moneda)}</Text>
    </View>
  </View>;
}

function Inversion({ d, cap }: { d: Doc; cap: number }) {
  const t = calcular(d), pauta = d.meses.some((m) => m.pauta.trim()), base = d.meses[0]?.valor, c = COLOR[d.portada], num = { textAlign: "right" as const, paddingRight: 0 };
  const lineas = d.items.flatMap((i) => (i.incluido || d.conjunto ? [{ i, m: "", v: null as number | null }] : [i.mensual ? { i, m: "Mensual", v: i.mensual } : null, i.unico ? { i, m: "Pago único", v: i.unico } : null].filter(Boolean) as { i: Item; m: string; v: number | null }[]));
  const grande = [t.mensual.total > 0 && [valorDe(d, t.mensual), "al mes"], t.unico.total > 0 && [valorDe(d, t.unico), "pago único"]].filter(Boolean) as string[][];
  return <>
    <Titulo n={cap} t="Inversión" />
    <View style={{ borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 14, paddingBottom: 34, flexDirection: "row" }} wrap={false}>
      <Text style={e.rotulo}>Valor</Text>
      {grande.map(([v, s]) => <View key={s} style={{ marginRight: 26 }}><Text style={{ fontFamily: "CotTitulo", fontSize: grande.length > 1 ? 21 : 43, lineHeight: 1.05, letterSpacing: grande.length > 1 ? 0.1 : -0.3, color: c }}><Cifra x={v} /></Text><Text style={{ fontSize: 10, color: GRIS, marginTop: 3 }}>{s}</Text></View>)}
      {!grande.length && <Text style={e.lead}>Valor por definir</Text>}
    </View>
    <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 6 }}><Text style={[e.th, { width: "50%" }]}>Servicio</Text><Text style={[e.th, { width: "14%" }]}>Modalidad</Text><Text style={[e.th, num, { width: "8%" }]}>Cant.</Text><Text style={[e.th, num, { width: "14%" }]}>Valor{d.impuesto.modo === "mas" ? " neto" : ""}</Text><Text style={[e.th, num, { width: "14%" }]}>Total{d.impuesto.modo === "mas" ? " neto" : ""}</Text></View>
    {lineas.map(({ i, m, v }, n) => <View key={i.id + m} wrap={false} style={{ borderBottomWidth: 0.7, borderBottomColor: LINEA, paddingVertical: 9 }}>
      <View style={{ flexDirection: "row" }}>
        <View style={{ width: "50%", paddingRight: 12 }}><Text style={{ fontWeight: 600, fontSize: 10 }}>{i.nombre || "Servicio"}</Text>{(!n || lineas[n - 1].i !== i) && <Text style={[e.gris, { fontSize: 8.4 }]}>{i.titulo}</Text>}</View>
        {v == null ? <Text style={[e.b, num, { width: "50%" }]}>{i.incluido ? "Incluido" : "En el valor conjunto"}</Text> : <><Text style={{ width: "14%" }}>{m}</Text><Text style={[num, { width: "8%" }]}>{i.cantidad}</Text><Text style={[num, { width: "14%" }]}>{monto(v, d.moneda)}</Text><Text style={[e.b, num, { width: "14%" }]}>{monto(v * i.cantidad, d.moneda)}</Text></>}
      </View>
      {i.clave === "one" && conSeccion(d, "servicio") && (!n || lineas[n - 1].i !== i) && <View style={{ marginTop: 7 }}>{DENTRO_DE_ONE.map((k) => <View key={k} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 3 }}><Image src={icono(k)} style={{ width: 13, height: 13, marginRight: 7 }} /><Text style={{ flex: 1 }}>{NOMBRE_ONE[k]}</Text><Text style={e.gris}>Incluido</Text></View>)}</View>}
    </View>)}
    {t.mensual.total > 0 && <Cuenta d={d} s={t.mensual} titulo="Total mensual" />}
    {t.unico.total > 0 && <Cuenta d={d} s={t.unico} titulo={t.mensual.total > 0 ? "Total pago único" : "Total"} />}

    {d.meses.length > 0 && <View style={{ marginTop: 26 }} wrap={d.meses.length > 14}>
      <Text style={{ fontFamily: "CotTitulo", fontSize: 14, marginBottom: 9 }} minPresenceAhead={70}>Valor mes a mes</Text>
      <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 6 }}><Text style={[e.th, { width: "25%" }]}>Mes</Text><Text style={[e.th, { width: "25%" }]}>Servicio Cóndor{d.impuesto.modo === "mas" ? `, más ${nombreImpuesto(d)}` : ""}</Text>{pauta && <Text style={[e.th, { width: "50%" }]}>Inversión en anuncios prevista</Text>}</View>
      {d.meses.map((m, n) => { const cambia = n > 0 && m.valor != null && base != null && m.valor !== base; return <View key={n} style={[e.fila, { paddingVertical: 7 }]} wrap={false}>
        <Text style={{ width: "25%", fontWeight: cambia ? 600 : 400 }}>{n === d.meses.length - 1 && n > 0 ? "Desde " + mesLargo(m.mes).toLowerCase() : mesLargo(m.mes)}</Text>
        <Text style={{ width: "25%", fontWeight: 600, color: cambia ? c : TINTA }}>{m.valor != null ? conMoneda(m.valor, d.moneda) : "Por definir"}</Text>{pauta && <Text style={{ width: "50%" }}>{m.pauta.trim() || "Por definir"}</Text>}</View>; })}
    </View>}
    {(d.items.length === 1 || !d.detalle) && d.items.some((i) => i.no.length) && <Bloque t="No incluido en el valor"><Doble x={[...new Set(d.items.flatMap((i) => i.no))]} /></Bloque>}
  </>;
}

/* ── Condiciones y aceptación ─────────────────────────────────────────── */
const Firma = ({ t, nombre, cargo }: { t: string; nombre?: string; cargo?: string }) => <View style={{ width: "47%" }}>
  <View style={{ height: 62 }}><Text style={{ fontWeight: 600, fontSize: 10, lineHeight: 1.35 }}>{t}</Text></View>
  {([["Firma", ""], ["Nombre", nombre ?? ""], ["Cargo", cargo ?? ""], ["RUT", ""], ["Fecha", ""]]).map(([a, b]) => <View key={a} style={{ flexDirection: "row", borderTopWidth: a === "Firma" ? 1 : 0, borderTopColor: TINTA, borderBottomWidth: a === "Firma" ? 0 : 0.7, borderBottomColor: LINEA, paddingTop: 5, paddingBottom: 5 }}><Text style={{ width: 52, color: GRIS, fontSize: 8 }}>{a}</Text><Text style={{ flex: 1 }}>{b || " "}</Text></View>)}
</View>;

function Condiciones({ d, cap }: { d: Doc; cap: number }) {
  return <>
    <Titulo n={cap} t="Condiciones" />
    {condicionesDe(d).map(([a, b], n) => <View key={n} wrap={false} style={{ flexDirection: "row", borderTopWidth: n ? 0.7 : 1, borderTopColor: n ? LINEA : TINTA, paddingTop: 11, paddingBottom: 13 }}><Text style={e.rotulo}>{a || " "}</Text><Text style={{ width: COL * 3, fontSize: 10 }}>{b}</Text></View>)}
  </>;
}

function Aceptacion({ d, numero, enlace, cap }: { d: Doc; numero: string; enlace?: string; cap: number }) {
  const t = calcular(d), valor = [t.mensual.total > 0 && `${valorDe(d, t.mensual)} al mes`, t.unico.total > 0 && `${valorDe(d, t.unico)} en un pago único`].filter(Boolean).join(" y ");
  return <>
    <Titulo n={cap} t="Aceptación" />
    <Bloque t="Acuerdo" primero><Text style={e.lead}>{d.empresa.trim() || "La empresa"} acepta la cotización {numero}{valor ? ` por ${valor}` : ""}.</Text></Bloque>
    <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 54 }} wrap={false}><Firma t={d.empresa.trim() || "Empresa"} nombre={d.contacto.trim()} cargo={d.cargo.trim()} /><Firma t="CondorAI Capital Group SpA" nombre={d.responsable.nombre} /></View>
    {enlace && <View style={{ marginTop: 34 }}><Bloque t="En línea"><Text>También puedes revisarla y aceptarla desde tu computador o tu celular.</Text>
      <Link src={enlace} style={{ textDecoration: "none", marginTop: 10 }}><View style={{ backgroundColor: COLOR[d.portada], width: COL, paddingVertical: 9 }}><Text style={{ fontWeight: 600, color: "#fff", textAlign: "center" }}>Revisar y aceptar</Text></View></Link></Bloque></View>}
    <Bloque t="Preguntas"><Text>contacto@condorai.cl</Text><Text>WhatsApp +56 9 7973 1483</Text></Bloque>
  </>;
}

export function DocumentoPdf({ d, numero, enlace }: { d: Doc; numero: string; enlace?: string }) {
  const h = { d, numero }, solo = d.items.length === 1;
  const entregas = d.items.filter((i) => i.puntos.length || i.no.length);
  const plan = conSeccion(d, "plan") ? d.items.filter((i) => i.etapas?.length) : [];
  const hojas = ([
    ["Resumen", (n, x) => <Resumen d={d} n={n} indice={x} />],
    d.detalle && entregas.length > 0 && ["Qué recibes", (n) => <>{!solo && <Titulo n={n} t="Qué recibes" />}{entregas.map((i, k) => <View key={i.id}><Entregas i={i} solo={solo} n={k} cap={n} /></View>)}</>],
    d.detalle && conSeccion(d, "servicio") && d.items.some((i) => i.clave === "one") && ["Los servicios", (n) => <DentroDeOne cap={n} />],
    plan.length > 0 && ["Plan de trabajo", (n) => <>{!solo && <Titulo n={n} t="Plan de trabajo" />}{plan.map((i, k) => <View key={i.id}><Plan i={i} solo={solo} n={k} cap={n} /></View>)}</>],
    experienciaDe(d) && ["Experiencia", (n) => <Experiencia d={d} cap={n} />],
    ["Inversión", (n) => <Inversion d={d} cap={n} />],
    ["Condiciones", (n) => <Condiciones d={d} cap={n} />],
    ["Aceptación", (n) => <Aceptacion {...h} enlace={enlace} cap={n} />],
  ] as (false | null | [string, (n: number, indice: string[]) => ReactNode])[]).filter((x) => !!x);
  const indice = hojas.map(([t]) => t);
  return (
    <Document title={`${numero} ${tituloDe(d)}`} author="Cóndor" language="es">
      <Portada {...h} />
      {hojas.map(([t, f], n) => <Hoja key={t} {...h} s={`${n + 1}   ${t}`}>{f(n + 1, indice)}</Hoja>)}
    </Document>
  );
}

export const hacerPdf = (d: Doc, numero: string, enlace?: string) => pdf(<DocumentoPdf d={d} numero={numero} enlace={enlace} />).toBlob();
