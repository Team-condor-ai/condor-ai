import type { ReactNode } from "react";
import { Document, Font, Image, Link, Page, Path, StyleSheet, Svg, Text, View, pdf } from "@react-pdf/renderer";
import { type Doc, type Item, type Suma, calcular, condicionesDe, conMoneda, enLista, fechaLarga, introDe, mesLargo, monto, nombreImpuesto, tituloDe } from "./tipos";
import { COLOR, foto, icono } from "./catalogo";
import { DENTRO_DE_ONE, NOMBRE_ONE, conSeccion, deBrochure, experienciaDe, hechosDe, lineaDe, partes, pctDe, planDe, valorDe } from "./propuesta";

/**
 * La cotización en PDF (A4). Todo sale de estas medidas, iguales en cada hoja:
 * portada con foto a sangre; en las demás, barra azul de 128 arriba con el título, barra azul de 48 abajo con el contacto, contenido entre 156 y 770.
 * El ancho útil se reparte en cuartos (tablas) o en 2, 3 o 4 recuadros iguales con 12 de separación.
 * Piezas: Tabla, Recuadros, Franja y Foto. Una sección nueva se arma con ellas, sin medidas propias.
 */
const F = "/condor/fuentes/";
Font.register({ family: "CotTexto", fonts: [{ src: F + "Inter-Regular.ttf", fontWeight: 400 }, { src: F + "Inter-SemiBold.ttf", fontWeight: 600 }] });
Font.register({ family: "CotTitulo", src: F + "InterDisplay-SemiBold.ttf" });
Font.registerHyphenationCallback((p) => [p]);

const AZUL = COLOR.one, AZUL2 = "#2A69FF", CLARO = "#EAF0FF", TINTA = "#12141A", GRIS = "#545864", LINEA = "#D9DEEA";
const HOJA = 595.2, ALTO = 841.5, MARGEN = 48, ANCHO = HOJA - MARGEN * 2, SEP = 12, CUARTO = ANCHO / 4;
const ARRIBA = 128, ABAJO = 48, INICIO = 156, UTIL = 612, R = 10, R2 = 24; // R: esquinas de recuadros, tablas y fotos. R2: las dos barras.
const parte = (n: number) => (ANCHO - SEP * (n - 1)) / n;
const CONDOR = "M8.71 0.24L156.14 92.39A6 6 0 0 1 157.74 93.75C166 104 174 122 174 142C174 170 162 198 146.08 220.74A0.8 0.8 0 0 1 145.9 220.93L114.06 247.02A3.43 3.43 0 0 1 108.8 243.13L119.44 222.41A1.24 1.24 0 0 0 117.52 221.01C103 233 93 246 78 247L38.8 251.15A6.13 6.13 0 0 1 35.06 240.17L119.38 181.35A1.6 1.6 0 0 0 119.24 178.72L37.52 133.04A3.6 3.6 0 0 1 39.87 126.41L117.54 140.31A0.42 0.42 0 0 0 117.75 139.51L40.02 109.13A9 9 0 0 1 36.34 106.4L10.19 79.27A5.21 5.21 0 0 1 15.95 71.09L117.49 110.21A0.41 0.41 0 0 0 117.85 109.47L23.95 49.7A9 9 0 0 1 20.62 45.81L-0.62 8.58A6.57 6.57 0 0 1 8.71 0.24ZM149.64 217.56C165.67 198 177.67 170 177.67 142C177.67 135 176.67 129 174.67 124L195.69 117.07A2 2 0 0 1 196.32 116.97L241 117C247 117 251 118 254 120.5C256.5 122.5 257.5 124.5 259 126C268 130 273.5 137 274.55 146.82A1.4 1.4 0 0 1 272.71 148.21L262.35 144.07A1.5 1.5 0 0 0 261.65 144.01L249.57 145.84A2.5 2.5 0 0 0 248.48 146.29L150.29 218.23A0.47 0.47 0 0 1 149.64 217.56Z";

const e = StyleSheet.create({
  hoja: { fontFamily: "CotTexto", fontSize: 9.2, lineHeight: 1.45, color: TINTA, paddingTop: INICIO, paddingBottom: ALTO - INICIO - UTIL - 1, paddingHorizontal: MARGEN },
  lead: { fontFamily: "CotTitulo", fontSize: 18, lineHeight: 1.28 },
  h: { fontFamily: "CotTitulo", fontSize: 13, lineHeight: 1.2, marginTop: 24, marginBottom: 10 },
  b: { fontWeight: 600 },
  gris: { color: GRIS },
  cab: { flexDirection: "row", height: 24, alignItems: "center", backgroundColor: AZUL, color: "#fff", fontSize: 8.2, fontWeight: 600, borderRadius: 8 },
  fila: { flexDirection: "row", alignItems: "center", borderBottomWidth: 0.8, borderBottomColor: LINEA, paddingVertical: 6 },
  celda: { paddingLeft: 10, paddingRight: 8 },
  caja: { backgroundColor: CLARO, padding: 13, borderRadius: R },
  chico: { fontSize: 7.8, color: GRIS, lineHeight: 1.4 },
});

function tamano(t: string, ancho: number, max: number, min: number) {
  const palabra = Math.max(...t.split(/\s+/).map((p) => p.length), 1);
  return Math.max(min, Math.min(max, ancho / (palabra * 0.58), Math.sqrt((ancho * 2.4) / Math.max(t.length, 1) / 0.56) * 4.6));
}
/** Inter Display junta tanto el 1 con el punto que $1.170 se lee $1170: el separador va en su propio texto. */
const Cifra = ({ x }: { x: string }) => <>{x.split(/(?<=\d)(?=\.)|(?<=\.)(?=\d)/).map((p, n) => <Text key={n} style={{ letterSpacing: p === "." ? 0.4 : 0.1 }}>{p}</Text>)}</>;
const Ave = ({ ancho, x, y, color = AZUL2 }: { ancho: number; x: number; y: number; color?: string }) => <Svg viewBox="-1.25 -0.75 276 252" style={{ position: "absolute", left: x, top: y, width: ancho, height: ancho * 0.913 }}><Path d={CONDOR} fill={color} /></Svg>;

/* ── Las dos barras ───────────────────────────────────────────────────── */
function Barras({ titulo, numero, empresa }: { titulo: string; numero: string; empresa: string }) {
  return <>
    <View fixed style={{ position: "absolute", top: 0, left: 0, width: HOJA, height: ARRIBA, backgroundColor: AZUL, borderBottomLeftRadius: R2, borderBottomRightRadius: R2, overflow: "hidden" }}>
      <Ave ancho={236} x={352} y={-46} />
      <Image src="/condor/cotizacion/logo-blanco.png" style={{ position: "absolute", left: MARGEN, top: 27, width: 96 }} />
      <Text style={{ position: "absolute", right: MARGEN, top: 31, width: 240, textAlign: "right", color: "#fff", fontSize: 8.6, fontWeight: 600, lineHeight: 1.2 }}>Cotización {numero}</Text>
      <Text style={{ position: "absolute", left: MARGEN, top: 74, width: ANCHO, color: "#fff", fontFamily: "CotTitulo", fontSize: 30, lineHeight: 1.1, letterSpacing: -0.7 }}>{titulo}</Text>
    </View>
    <View fixed style={{ position: "absolute", top: ALTO - ABAJO, left: 0, width: HOJA, height: ABAJO, backgroundColor: AZUL, borderTopLeftRadius: R2, borderTopRightRadius: R2, paddingHorizontal: MARGEN, flexDirection: "row", alignItems: "center", color: "#fff", fontSize: 8.2, lineHeight: 1.2 }}>
      <Text style={{ width: CUARTO, fontWeight: 600 }}>condorai.cl</Text><Text style={{ width: CUARTO }}>contacto@condorai.cl</Text><Text style={{ width: CUARTO * 0.8 }}>+56 9 7973 1483</Text><Text style={{ width: CUARTO * 1.2, textAlign: "right", fontWeight: 600, maxLines: 1, textOverflow: "ellipsis" }}>{empresa}</Text>
    </View>
  </>;
}
const Hoja = ({ d, numero, t, children }: { d: Doc; numero: string; t: string; children: ReactNode }) => <Page size="A4" style={e.hoja}><Barras titulo={t} numero={numero} empresa={d.empresa.trim() || "Empresa"} />{children}</Page>;

/** Portada: foto a sangre y corte en diagonal, como los brochures. */
function Portada({ d, numero }: { d: Doc; numero: string }) {
  const empresa = d.empresa.trim() || "Nombre de la empresa";
  const datos: [string, string][] = [["Preparada para", d.contacto.trim() || empresa], ["Fecha", fechaLarga(d.fecha)], ["Válida hasta", fechaLarga(d.valida_hasta)], ["Responsable", d.responsable.nombre || "Cóndor"]];
  const raya = (y: number) => <View style={{ position: "absolute", top: y, left: MARGEN, width: ANCHO, height: 0.8, backgroundColor: "#fff" }} />;
  const barra = { position: "absolute" as const, left: MARGEN, width: ANCHO, flexDirection: "row" as const, alignItems: "center" as const, fontSize: 8.2, lineHeight: 1.3 }, col = { width: CUARTO, paddingRight: 10 };
  return (
    <Page size="A4" style={{ fontFamily: "CotTexto", color: "#fff", backgroundColor: AZUL }}>
      <Image src={foto(d.portada)} style={{ position: "absolute", top: 0, left: 0, width: HOJA, height: 560, objectFit: "cover", objectPosition: "50% 30%" }} />
      <Image src="/condor/cotizacion/sombra.png" style={{ position: "absolute", top: 0, left: 0, width: HOJA, height: 170 }} />
      <Svg style={{ position: "absolute", top: 0, left: 0 }} width={HOJA} height={ALTO} viewBox={`0 0 ${HOJA} ${ALTO}`}>
        <Path d="M190 512 L595.3 450 L595.3 650 L190 650 Z" fill="#6F97FF" fillOpacity={0.55} />
        <Path d="M0 495 L595.3 538 L595.3 841.9 L0 841.9 Z" fill={AZUL} />
      </Svg>
      <View style={[barra, { top: 32, height: 18 }]}><View style={col}><Image src="/condor/cotizacion/logo-blanco.png" style={{ width: 90 }} /></View><Text style={col}>Propuesta comercial</Text><Text style={[col, { maxLines: 1, textOverflow: "ellipsis" }]}>{empresa}</Text><Text style={{ width: CUARTO, textAlign: "right" }}>{numero}</Text></View>
      {raya(58)}
      <View style={{ position: "absolute", left: MARGEN, width: ANCHO, bottom: 84 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
          {d.items.slice(0, 8).map((i) => <Image key={i.id} src={icono(i.clave)} style={{ width: 28, height: 28, marginRight: 8 }} />)}
          <Text style={{ fontSize: 13, fontWeight: 600, marginLeft: 2, flex: 1, lineHeight: 1.3 }}>{d.items.length > 3 ? `${d.items.length} servicios` : enLista(d.items.map((i) => i.nombre).filter(Boolean)) || " "}</Text>
        </View>
        <Text style={{ fontFamily: "CotTitulo", fontSize: tamano(empresa, ANCHO, 64, 26), lineHeight: 1.02, letterSpacing: -1.6 }}>{empresa}</Text>
        <View style={{ flexDirection: "row", marginTop: 32 }}>{datos.map(([a, b]) => <View key={a} style={col}><Text style={{ fontSize: 8, lineHeight: 1.3, marginBottom: 1 }}>{a}</Text><Text style={{ fontSize: 9, fontWeight: 600, lineHeight: 1.35 }}>{b}</Text></View>)}</View>
      </View>
      {raya(783)}
      <View style={[barra, { top: 793 }]}><Text style={col}>condorai.cl</Text><Text style={col}>contacto@condorai.cl</Text><Text style={col}>+56 9 7973 1483</Text></View>
    </Page>
  );
}

/* ── Piezas ───────────────────────────────────────────────────────────── */
const tope = (n: number, min: number, max: number) => Math.floor(Math.max(min, Math.min(max, n)));
type Col = [titulo: string, cuartos: number];
const Cabecera = ({ cols, der = 99 }: { cols: Col[]; der?: number }) => <View style={e.cab} minPresenceAhead={50}>{cols.map(([t, w], k) => <Text key={t} style={[e.celda, { width: w * CUARTO, textAlign: k >= der ? "right" : "left" }]}>{t}</Text>)}</View>;
function Tabla({ cols, filas, alto = 40 }: { cols: Col[]; filas: string[][]; alto?: number }) {
  return <View><Cabecera cols={cols} />{filas.map((f, n) => <View key={n} style={[e.fila, { minHeight: alto }]} wrap={false}>{f.map((x, k) => <Text key={k} style={[e.celda, { width: cols[k][1] * CUARTO }, k === 0 || k === cols.length - 1 ? e.b : e.gris]}>{x}</Text>)}</View>)}</View>;
}
/** Recuadros del mismo ancho y alto, en filas de n. */
function Recuadros({ n, alto, children }: { n: number; alto: number; children: ReactNode[] }) {
  const filas = Array.from({ length: Math.ceil(children.length / n) }, (_, k) => children.slice(k * n, k * n + n));
  return <View>{filas.map((f, k) => <View key={k} wrap={false} style={{ flexDirection: "row", marginTop: k ? SEP : 0 }}>{f.map((x, j) => <View key={j} style={[e.caja, { width: parte(n), minHeight: alto, marginLeft: j ? SEP : 0 }]}>{x}</View>)}</View>)}</View>;
}
const Textos = ({ x }: { x: string[] }) => <Recuadros n={x.length % 3 === 0 ? 3 : 2} alto={50}>{x.map((t, n) => <Text key={n}>{t}</Text>)}</Recuadros>;
/** Foto que toma el alto que sobra: así la hoja siempre termina en el mismo punto. */
const Foto = ({ src, y = "24%" }: { src: string; y?: string }) => <View style={{ flexGrow: 1, minHeight: 90, marginTop: 24, position: "relative", borderRadius: R + 4, overflow: "hidden" }}><Image src={src} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${y}` }} /></View>;
const Llena = ({ children }: { children: ReactNode }) => <View wrap={false} style={{ height: UTIL }}>{children}</View>;
const Servicio = ({ i }: { i: Item }) => <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }} minPresenceAhead={110}><Image src={icono(i.clave)} style={{ width: 26, height: 26, marginRight: 10 }} /><Text style={{ fontFamily: "CotTitulo", fontSize: 14 }}>{i.nombre}</Text></View>;

/* ── Resumen ──────────────────────────────────────────────────────────── */
function Resumen({ d }: { d: Doc }) {
  const uno = d.items.length === 1 ? d.items[0] : null, l = uno && lineaDe(uno.clave), imp = d.impuesto.modo === "mas" ? ` + ${nombreImpuesto(d)}` : "", hechos = hechosDe(d);
  const cuerpo = <>
    <Text style={{ fontWeight: 600, fontSize: 10.5, color: AZUL, marginBottom: 8 }}>{tituloDe(d)}</Text>
    <Text style={e.lead}>{(uno ? l?.lead ?? uno.desc : introDe(d)) || " "}</Text>
    {uno && introDe(d) ? <Text style={[e.gris, { marginTop: 8 }]}>{introDe(d)}</Text> : null}
    <View style={{ flexDirection: "row", marginTop: 22 }} wrap={false}>
      {hechos.map(([a, b], k) => { const v = imp && b.endsWith(imp); return <View key={a} style={{ width: parte(hechos.length), height: 74, marginLeft: k ? SEP : 0, padding: 12, borderRadius: R, backgroundColor: k ? CLARO : AZUL, color: k ? TINTA : "#fff" }}><Text style={{ fontSize: 8, lineHeight: 1.2, marginBottom: 5, color: k ? GRIS : "#fff" }}>{a}{v ? imp : ""}</Text><Text style={{ fontFamily: "CotTitulo", fontSize: 14, lineHeight: 1.2 }}><Cifra x={v ? b.slice(0, -imp.length) : b} /></Text></View>; })}
    </View>
  </>;
  if (uno) return <Llena>{cuerpo}
    <Foto src="/condor/pdf/bn/brochure.jpg" y="38%" />
    {l && <View style={{ flexDirection: "row", marginTop: 24 }}>{l.parr.slice(0, 2).map((p, k) => <Text key={k} style={[e.gris, { width: parte(2), marginLeft: k ? SEP : 0 }]}>{p}</Text>)}</View>}
  </Llena>;
  const lista = <View style={{ marginTop: 24 }}><Cabecera cols={[["Servicio", 1.5], ["En qué consiste", 2.5]]} />{d.items.map((i) => <View key={i.id} style={[e.fila, { minHeight: 46 }]} wrap={false}><View style={[e.celda, { width: 1.5 * CUARTO, flexDirection: "row", alignItems: "center" }]}><Image src={icono(i.clave)} style={{ width: 24, height: 24, marginRight: 9 }} /><Text style={[e.b, { flex: 1 }]}>{i.nombre || "Servicio"}{i.cantidad > 1 ? ` × ${i.cantidad}` : ""}</Text></View><Text style={[e.celda, e.gris, { width: 2.5 * CUARTO }]}>{i.desc || i.titulo}</Text></View>)}</View>;
  return d.items.length > 5 ? <>{cuerpo}{lista}</> : <Llena>{cuerpo}{lista}<Foto src="/condor/pdf/bn/brochure.jpg" y="38%" /></Llena>;
}

/* ── Entregas ─────────────────────────────────────────────────────────── */
function Entregas({ i, solo }: { i: Item; solo: boolean }) {
  const f = i.puntos.map((p) => partes(p, 3)), detallado = f.some((x) => x[1]);
  // Con un solo servicio las filas se reparten el alto de la hoja.
  const alto = tope((UTIL - 24 - (i.no.length ? 60 + Math.ceil(i.no.length / (i.no.length % 3 ? 2 : 3)) * 62 : 0)) / Math.max(f.length, 1), 36, 58);
  return <>
    {!solo && <Servicio i={i} />}
    {detallado ? <Tabla cols={[["Entrega", 1], ["En qué consiste", 2], ["Cantidad o frecuencia", 1]]} filas={f} alto={solo ? alto : 34} /> : i.puntos.length > 0 && <Textos x={i.puntos} />}
    {i.no.length > 0 && (solo ? <View wrap={false}><Text style={e.h}>No incluye</Text><Textos x={i.no} /></View> : <Text style={[e.gris, { marginTop: 8 }]}><Text style={{ fontWeight: 600, color: TINTA }}>No incluye: </Text>{i.no.join(". ")}.</Text>)}
  </>;
}
/** Cóndor One: las entregas de cada uno de sus cuatro servicios. */
const DentroDeOne = () => <Recuadros n={2} alto={(UTIL - SEP) / 2}>{DENTRO_DE_ONE.map((k) => <View key={k}>
  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 9 }}><Image src={icono(k)} style={{ width: 28, height: 28, marginRight: 9 }} /><View><Text style={{ fontFamily: "CotTitulo", fontSize: 13, lineHeight: 1.2 }}>{NOMBRE_ONE[k]}</Text><Text style={e.chico}>{deBrochure(k).titulo}</Text></View></View>
  {deBrochure(k).recibes.map(([a, b]) => <Text key={a} style={{ color: GRIS, fontSize: 8.7, lineHeight: 1.36, marginBottom: 4.2 }}><Text style={{ fontWeight: 600, color: TINTA }}>{a}. </Text>{b}</Text>)}
</View>)}</Recuadros>;

/* ── Plan de trabajo ──────────────────────────────────────────────────── */
function Gantt({ i }: { i: Item }) {
  const p = planDe(i), col = p.semanas + (p.previo ? 1 : 0), ancho = (ANCHO - CUARTO) / Math.max(col, 1), x = (s: number) => (s - (p.previo ? 0 : 1)) * ancho, H = 21;
  if (!p.semanas) return null;
  return <View style={{ marginBottom: 20 }} wrap={false}>
    <View style={e.cab}><Text style={[e.celda, { width: CUARTO }]}>Semana</Text>{Array.from({ length: col }, (_, n) => { const s = n + (p.previo ? 0 : 1); return <Text key={n} style={{ width: ancho, textAlign: "center" }}>{s === 0 ? "Previo" : s}</Text>; })}</View>
    {p.etapas.filter((y) => y.desde != null).map((y, k) => <View key={k} style={{ flexDirection: "row", height: H, borderBottomWidth: 0.8, borderBottomColor: LINEA, alignItems: "center" }}>
      <Text style={[e.celda, e.b, { width: CUARTO }]}>{y.nombre}</Text>
      <View style={{ width: ANCHO - CUARTO, height: H, position: "relative" }}>
        {Array.from({ length: col }, (_, n) => <View key={n} style={{ position: "absolute", left: n * ancho, top: 0, width: 0.8, height: H, backgroundColor: LINEA }} />)}
        <View style={{ position: "absolute", left: x(y.desde!), top: 4, height: H - 8.8, width: (Math.min(y.hasta, p.semanas) - y.desde! + 1) * ancho, borderRadius: 6, backgroundColor: y.desde === 0 || y.hasta === Infinity ? "#A9C2FF" : AZUL }} />
      </View>
    </View>)}
    <Text style={[e.chico, { marginTop: 6 }]}>Las semanas se cuentan desde que recibimos los contenidos y los accesos.</Text>
  </View>;
}
function Plan({ i, solo }: { i: Item; solo: boolean }) {
  const l = lineaDe(i.clave), p = planDe(i), alto = tope((UTIL - (p.semanas ? 61 + p.etapas.length * 21 : 0) - 24 - (l ? 72 : 0)) / Math.max(p.etapas.length, 1), 34, 56);
  return <>
    {!solo && <Servicio i={i} />}
    <Gantt i={i} />
    <Tabla alto={solo ? alto : 34} cols={[["Etapa", 1], ["Cóndor", 1.25], ["Tu empresa", 1], ["Plazo", 0.75]]} filas={p.etapas.map((x) => [x.nombre, x.condor, x.empresa, x.plazo])} />
    {l && solo && <View wrap={false}><Text style={[e.h, { marginTop: 18, marginBottom: 8 }]}>Para comenzar</Text><Text style={e.gris}>{l.traer.map((t) => t.replace(/\.$/, "")).join(". ")}.</Text></View>}
  </>;
}

/* ── Experiencia ──────────────────────────────────────────────────────── */
function Experiencia({ d }: { d: Doc }) {
  const x = experienciaDe(d);
  if (!x) return null;
  const k = x.caso;
  return <Llena>
    <Text style={{ fontWeight: 600, fontSize: 10.5, color: AZUL, marginBottom: 8 }}>{k.cliente}. {k.rubro.replace(" · ", ", ")}</Text>
    <Text style={e.lead}>{k.corto}</Text>
    <Foto src={k.foto} y="50%" />
    <View style={{ flexDirection: "row", marginTop: SEP }}>{k.metricas.map(([n, t], j) => <View key={t} style={{ width: parte(k.metricas.length), height: 80, marginLeft: j ? SEP : 0, padding: 13, borderRadius: R, backgroundColor: AZUL, color: "#fff" }}><Text style={{ fontFamily: "CotTitulo", fontSize: 26, lineHeight: 1.1 }}>{n}</Text><Text style={{ fontSize: 8.6, lineHeight: 1.3, marginTop: 4 }}>{t}</Text></View>)}</View>
    <Text style={[e.gris, { marginTop: 18 }]}>{k.resumen}</Text>
    <Text style={[e.h, { marginTop: 18 }]}>Qué hicimos</Text>
    <Recuadros n={k.hicimos.length === 3 ? 3 : 2} alto={76}>{k.hicimos.map((h) => <View key={h.t}><Text style={[e.b, { marginBottom: 2 }]}>{h.t}</Text><Text style={[e.gris, { fontSize: 8.4, lineHeight: 1.4 }]}>{h.d}</Text></View>)}</Recuadros>
    <Text style={[e.chico, { marginTop: 9 }]}>{k.periodo}</Text>
  </Llena>;
}

/* ── Inversión y condiciones ──────────────────────────────────────────── */
function Cuenta({ d, s, titulo }: { d: Doc; s: Suma; titulo: string }) {
  const mas = d.impuesto.modo === "mas", imp = nombreImpuesto(d);
  const f = [
    (s.descuento > 0 || mas) && ["Subtotal", monto(s.bruto, d.moneda)],
    s.descuento > 0 && [`Descuento ${pctDe(d.descuento!.pct)}`, "-" + monto(s.descuento, d.moneda)],
    s.descuento > 0 && mas && ["Neto", monto(s.neto, d.moneda)],
    mas && [`${imp} ${pctDe(d.impuesto.pct)}`, monto(s.impuesto, d.moneda)],
  ].filter(Boolean) as string[][];
  const r = { flexDirection: "row" as const, justifyContent: "space-between" as const, alignItems: "center" as const, paddingHorizontal: 10 };
  return <View style={{ width: CUARTO * 2, marginLeft: CUARTO * 2, marginTop: 6 }} wrap={false}>
    {f.map(([a, b]) => <View key={a} style={[r, { height: 20 }]}><Text style={e.gris}>{a}</Text><Text>{b}</Text></View>)}
    <View style={[r, { height: 32, marginTop: 4, backgroundColor: CLARO, borderRadius: 8 }]}><Text style={e.b}>{titulo}{d.impuesto.modo === "incluido" ? `, ${imp} incluido` : mas ? `, con ${imp}` : ""}</Text><Text style={{ fontWeight: 600, fontSize: 12.5, color: AZUL }}>{conMoneda(s.total, d.moneda)}</Text></View>
  </View>;
}

function Inversion({ d }: { d: Doc }) {
  const t = calcular(d), pauta = d.meses.some((m) => m.pauta.trim()), mas = d.impuesto.modo === "mas", der = { textAlign: "right" as const };
  const lineas = d.items.flatMap((i) => (i.incluido || d.conjunto ? [{ i, m: "", v: null as number | null }] : [i.mensual ? { i, m: "Mensual", v: i.mensual } : null, i.unico ? { i, m: "Pago único", v: i.unico } : null].filter(Boolean) as { i: Item; m: string; v: number | null }[]));
  const grande = [t.mensual.total > 0 && [valorDe(d, t.mensual), "Valor mensual"], t.unico.total > 0 && [valorDe(d, t.unico), "Pago único"]].filter(Boolean) as string[][];
  const larga = d.meses.length > 0 && lineas.length > 3, cond = condicionesDe(d), no = [...new Set(d.items.flatMap((i) => i.no))], w = [2, 0.6, 0.3, 0.55, 0.55].map((x) => x * CUARTO);
  return <>
    <View style={{ flexDirection: "row" }} wrap={false}>
      {(grande.length ? grande : [["Por definir", "Valor"]]).map(([v, s], k, x) => <View key={s} style={{ width: parte(x.length), height: 96, marginLeft: k ? SEP : 0, padding: 18, borderRadius: R + 4, backgroundColor: AZUL, color: "#fff", justifyContent: "space-between" }}><Text style={{ fontSize: 9.6, fontWeight: 600, lineHeight: 1.2 }}>{s}</Text><Text style={{ fontFamily: "CotTitulo", fontSize: x.length > 1 ? 22 : 40, lineHeight: 1 }}><Cifra x={v} /></Text></View>)}
    </View>
    <View style={{ marginTop: 20 }}>
      <Cabecera der={2} cols={[["Servicio", 2], ["Modalidad", 0.6], ["Cant.", 0.3], [mas ? "Valor neto" : "Valor", 0.55], [mas ? "Total neto" : "Total", 0.55]]} />
      {lineas.map(({ i, m, v }, n) => { const primera = !n || lineas[n - 1].i !== i; return <View key={i.id + m} wrap={false} style={[e.fila, { minHeight: 40 }]}>
        <View style={[e.celda, { width: w[0], flexDirection: "row", alignItems: "center" }]}><Image src={icono(i.clave)} style={{ width: 24, height: 24, marginRight: 9 }} /><View style={{ flex: 1 }}><Text style={e.b}>{i.nombre || "Servicio"}</Text>{primera && <Text style={e.chico}>{i.clave === "one" && conSeccion(d, "servicio") ? `Incluye ${enLista(DENTRO_DE_ONE.map((k) => NOMBRE_ONE[k].replace("Cóndor ", "")))}` : i.titulo}</Text>}</View></View>
        {v == null ? <Text style={[e.celda, e.b, der, { width: CUARTO * 2 }]}>{i.incluido ? "Incluido" : "En el valor conjunto"}</Text> : <><Text style={[e.celda, { width: w[1] }]}>{m}</Text><Text style={[e.celda, der, { width: w[2] }]}>{i.cantidad}</Text><Text style={[der, { width: w[3], paddingRight: 8 }]}>{monto(v, d.moneda)}</Text><Text style={[e.b, der, { width: w[4], paddingRight: 8 }]}>{monto(v * i.cantidad, d.moneda)}</Text></>}
      </View>; })}
    </View>
    {t.mensual.total > 0 && <Cuenta d={d} s={t.mensual} titulo="Total mensual" />}
    {t.unico.total > 0 && <Cuenta d={d} s={t.unico} titulo={t.mensual.total > 0 ? "Total pago único" : "Total"} />}
    {d.meses.length > 0 && <View wrap={d.meses.length > 14} break={larga}><Text style={[e.h, larga ? { marginTop: 0 } : {}]} minPresenceAhead={70}>Valor mes a mes</Text>
      <Tabla alto={26} cols={pauta ? [["Mes", 1], [`Servicio Cóndor${mas ? `, más ${nombreImpuesto(d)}` : ""}`, 1.5], ["Inversión en anuncios prevista", 1.5]] : [["Mes", 2], [`Servicio Cóndor${mas ? `, más ${nombreImpuesto(d)}` : ""}`, 2]]}
        filas={d.meses.map((m, n) => [n === d.meses.length - 1 && n > 0 ? "Desde " + mesLargo(m.mes).toLowerCase() : mesLargo(m.mes), m.valor != null ? conMoneda(m.valor, d.moneda) : "Por definir", ...(pauta ? [m.pauta.trim() || "Por definir"] : [])])} /></View>}
    {!d.detalle && no.length > 0 && <View wrap={false}><Text style={e.h}>No incluido en el valor</Text><Textos x={no} /></View>}
    <View wrap={cond.length > 14}><Text style={e.h}>Condiciones</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>{cond.map(([a, b], n) => <View key={n} style={{ width: parte(2), borderTopWidth: 0.8, borderTopColor: LINEA, paddingTop: 7, paddingBottom: 9 }} wrap={false}>{a ? <Text style={e.b}>{a}</Text> : null}<Text style={[e.gris, { fontSize: 8.6, lineHeight: 1.4 }]}>{b}</Text></View>)}</View></View>
  </>;
}

/* ── Aceptación ───────────────────────────────────────────────────────── */
const Firma = ({ t, nombre, cargo, rut }: { t: string; nombre?: string; cargo?: string; rut?: string }) => <View>
  <Text style={{ fontFamily: "CotTitulo", fontSize: 12, lineHeight: 1.25, height: 32 }}>{t}</Text>
  {([["Firma", ""], ["Nombre", nombre], ["Cargo", cargo], ["RUT", rut], ["Fecha", ""]]).map(([a, b]) => <View key={a} style={{ flexDirection: "row", alignItems: "flex-end", height: a === "Firma" ? 82 : 25, borderBottomWidth: 0.8, borderBottomColor: "#AEBBD9", paddingBottom: 4 }}><Text style={{ width: 48, color: GRIS, fontSize: 8.2 }}>{a}</Text><Text style={{ flex: 1 }}>{b || " "}</Text></View>)}
</View>;
function Aceptacion({ d, numero, enlace }: { d: Doc; numero: string; enlace?: string }) {
  const t = calcular(d), valor = [t.mensual.total > 0 && `${valorDe(d, t.mensual)} al mes`, t.unico.total > 0 && `${valorDe(d, t.unico)} en un pago único`].filter(Boolean).join(" y ");
  return <Llena>
    <Text style={e.lead}>{d.empresa.trim() || "La empresa"} acepta la cotización {numero}{valor ? ` por ${valor.replaceAll(" + ", "\u00a0+\u00a0")}` : ""}.</Text>
    <View style={{ marginTop: 22 }}><Tabla alto={30} cols={[["Lo que se acepta", 1], ["Detalle", 3]]} filas={[[d.items.length > 1 ? "Servicios" : "Servicio", enLista(d.items.map((i) => `${i.nombre || "Servicio"}${i.cantidad > 1 ? ` × ${i.cantidad}` : ""}`))], ...hechosDe(d)]} /></View>
    <View style={{ flexGrow: 1 }} />
    <View style={{ marginTop: 20 }}><Recuadros n={2} alto={236}>{[<Firma key="a" t={d.empresa.trim() || "Empresa"} nombre={d.contacto.trim()} cargo={d.cargo.trim()} />, <Firma key="b" t="CondorAI Capital Group SpA" nombre={d.responsable.nombre} rut="78.506.854-8" />]}</Recuadros></View>
    {enlace && <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: AZUL, color: "#fff", height: 56, paddingHorizontal: 18, marginTop: SEP, borderRadius: R + 4 }}>
      <Text style={{ fontWeight: 600, fontSize: 10.5 }}>También puedes aceptarla en línea</Text>
      <Link src={enlace} style={{ textDecoration: "none" }}><View style={{ backgroundColor: "#fff", width: CUARTO, height: 30, borderRadius: 15, justifyContent: "center" }}><Text style={{ fontWeight: 600, color: AZUL, textAlign: "center" }}>Revisar y aceptar</Text></View></Link>
    </View>}
  </Llena>;
}

export function DocumentoPdf({ d, numero, enlace }: { d: Doc; numero: string; enlace?: string }) {
  const solo = d.items.length === 1, entregas = d.items.filter((i) => i.puntos.length || i.no.length), plan = conSeccion(d, "plan") ? d.items.filter((i) => i.etapas?.length) : [];
  const hojas = ([
    ["Resumen", <Resumen d={d} />],
    d.detalle && entregas.length > 0 && ["Qué recibes", entregas.map((i) => <View key={i.id} style={{ marginBottom: solo ? 0 : 24 }} wrap={solo || i.puntos.length > 11}><Entregas i={i} solo={solo} /></View>)],
    d.detalle && conSeccion(d, "servicio") && d.items.some((i) => i.clave === "one") && ["Los cuatro servicios", <DentroDeOne />],
    plan.length > 0 && ["Plan de trabajo", plan.map((i) => <View key={i.id} style={{ marginBottom: solo ? 0 : 24 }} wrap={solo || i.etapas!.length > 8}><Plan i={i} solo={solo} /></View>)],
    experienciaDe(d) && ["Experiencia", <Experiencia d={d} />],
    ["Inversión y condiciones", <Inversion d={d} />],
    ["Aceptación", <Aceptacion d={d} numero={numero} enlace={enlace} />],
  ] as (false | null | [string, ReactNode])[]).filter((x) => !!x);
  return (
    <Document title={`${numero} ${tituloDe(d)}`} author="Cóndor" language="es">
      <Portada d={d} numero={numero} />
      {hojas.map(([t, x]) => <Hoja key={t} d={d} numero={numero} t={t}>{x}</Hoja>)}
    </Document>
  );
}

export const hacerPdf = (d: Doc, numero: string, enlace?: string) => pdf(<DocumentoPdf d={d} numero={numero} enlace={enlace} />).toBlob();
