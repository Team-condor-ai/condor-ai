import type { ReactNode } from "react";
import { Document, Font, Image, Link, Page, Path, StyleSheet, Svg, Text, View, pdf } from "@react-pdf/renderer";
import { type Doc, type Item, type Suma, calcular, condicionesDe, conMoneda, enLista, fechaLarga, introDe, mesLargo, monto, nombreImpuesto, tituloDe } from "./tipos";
import { COLOR, foto, icono } from "./catalogo";
import { DENTRO_DE_ONE, NOMBRE_ONE, conSeccion, deBrochure, experienciaDe, hechosDe, lineaDe, partes, pctDe, planDe, valorDe } from "./propuesta";

/**
 * La cotización en PDF (A4), con el sistema de los brochures: portada, resumen, entregas, plan de trabajo, experiencia,
 * inversión, condiciones y aceptación. Cada sección abre hoja; si crece, sigue en la siguiente con su encabezado.
 * Rejilla: margen 46 y una columna de rótulos de 122 a la izquierda, igual que los brochures.
 */
const F = "/condor/fuentes/";
Font.register({ family: "CotTexto", fonts: [{ src: F + "Inter-Regular.ttf", fontWeight: 400 }, { src: F + "Inter-SemiBold.ttf", fontWeight: 600 }] });
Font.register({ family: "CotTitulo", src: F + "InterDisplay-SemiBold.ttf" });
Font.registerHyphenationCallback((p) => [p]);

const TINTA = "#151517", GRIS = "#5A5D67", LINEA = "#E2E3E8", ANCHO = 503, ROTULO = 122;
const mezcla = (hex: string, con: string, p: number) => {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex), b = n(con);
  return "#" + a.map((v, i) => Math.round(v * p + b[i] * (1 - p)).toString(16).padStart(2, "0")).join("");
};

const e = StyleSheet.create({
  hoja: { fontFamily: "CotTexto", fontSize: 9, lineHeight: 1.5, color: TINTA, paddingTop: 92, paddingBottom: 66, paddingHorizontal: 46 },
  cab: { position: "absolute", top: 34, left: 46, right: 46, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  h1: { fontFamily: "CotTitulo", fontSize: 27, lineHeight: 1.12, letterSpacing: -0.7 },
  sub: { fontSize: 10.5, color: GRIS, marginTop: 7, maxWidth: 400 },
  lead: { fontFamily: "CotTitulo", fontSize: 14.5, lineHeight: 1.36, letterSpacing: -0.2 },
  b: { fontWeight: 600 },
  gris: { color: GRIS },
  bloque: { flexDirection: "row", borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 11, marginTop: 20 },
  rotulo: { width: ROTULO, paddingRight: 14, fontWeight: 600 },
  th: { fontSize: 8, color: GRIS, paddingRight: 12 },
  fila: { flexDirection: "row", borderBottomWidth: 0.7, borderBottomColor: LINEA, paddingVertical: 8.5 },
  celda: { paddingRight: 12 },
  chico: { fontSize: 7.8, color: GRIS, lineHeight: 1.45 },
});

/** Tamaño de título que hace caber la palabra más larga y no pasa de tres líneas. */
function tamano(t: string, ancho: number, max: number, min: number) {
  const palabra = Math.max(...t.split(/\s+/).map((p) => p.length), 1);
  return Math.max(min, Math.min(max, ancho / (palabra * 0.58), Math.sqrt((ancho * 2.4) / Math.max(t.length, 1) / 0.56) * 4.6));
}

function Portada({ d, numero }: { d: Doc; numero: string }) {
  const c = COLOR[d.portada], empresa = d.empresa.trim() || "Nombre de la empresa";
  const datos: [string, string][] = [["Cotización", numero], ["Fecha", fechaLarga(d.fecha)], ["Válida hasta", fechaLarga(d.valida_hasta)], ["Responsable", d.responsable.nombre || "Cóndor"]];
  return (
    <Page size="A4" style={{ fontFamily: "CotTexto", color: "#fff", backgroundColor: c }}>
      <Image src={foto(d.portada)} style={{ position: "absolute", top: 0, left: 0, width: 595.2, height: 600, objectFit: "cover", objectPosition: "50% 30%" }} />
      <Image src="/condor/cotizacion/sombra.png" style={{ position: "absolute", top: 0, left: 0, width: 595.2, height: 150 }} />
      <Svg style={{ position: "absolute", top: 0, left: 0 }} width={595.2} height={841.5} viewBox="0 0 595.2 841.5">
        <Path d="M190 562 L595.3 500 L595.3 700 L190 700 Z" fill={mezcla(c, "#FFFFFF", 0.7)} fillOpacity={0.62} />
        <Path d="M0 545 L595.3 588 L595.3 841.9 L0 841.9 Z" fill={c} />
      </Svg>
      <View style={{ position: "absolute", top: 36, left: 46, right: 46, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Image src="/condor/cotizacion/logo-blanco.png" style={{ width: 104 }} />
        <Text style={{ fontSize: 9.5, fontWeight: 600 }}>Propuesta comercial</Text>
      </View>
      <View style={{ position: "absolute", left: 46, right: 46, bottom: 34 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
          {d.items.slice(0, 8).map((i) => <Image key={i.id} src={icono(i.clave)} style={{ width: 28, height: 28, marginRight: 7 }} />)}
          <Text style={{ fontSize: 12.5, fontWeight: 600, marginLeft: 4, flex: 1, lineHeight: 1.3 }}>{d.items.length > 3 ? `${d.items.length} servicios` : enLista(d.items.map((i) => i.nombre).filter(Boolean)) || " "}</Text>
        </View>
        <Text style={{ fontFamily: "CotTitulo", fontSize: tamano(empresa, ANCHO, 50, 24), lineHeight: 1.05, letterSpacing: -1.4 }}>{empresa}</Text>
        <View style={{ flexDirection: "row", borderTopWidth: 0.7, borderTopColor: mezcla(c, "#FFFFFF", 0.45), marginTop: 26, paddingTop: 11 }}>
          {datos.map(([a, b]) => <View key={a} style={{ width: "25%", paddingRight: 10 }}><Text style={{ fontSize: 7.8, color: mezcla(c, "#FFFFFF", 0.16), marginBottom: 2 }}>{a}</Text><Text style={{ fontSize: 9, fontWeight: 600, lineHeight: 1.35 }}>{b}</Text></View>)}
        </View>
      </View>
    </Page>
  );
}

/** El pie lleva el nombre de la sección: `render` con el número de página hace desaparecer el pie en el navegador. */
function Hoja({ d, numero, s, children }: { d: Doc; numero: string; s: string; children: ReactNode }) {
  return (
    <Page size="A4" style={e.hoja}>
      <View style={e.cab} fixed>
        <Image src="/condor/cotizacion/logo-negro.png" style={{ width: 84 }} />
        <Text style={{ fontSize: 8 }}><Text style={e.gris}>Cotización {numero}, </Text><Text style={e.b}>{d.empresa.trim() || "Empresa"}</Text></Text>
      </View>
      <Text fixed style={{ position: "absolute", bottom: 30, left: 46, width: 400, fontSize: 7.5, color: GRIS }}>CondorAI Capital Group SpA, RUT 78.506.854-8</Text>
      <Text fixed style={{ position: "absolute", bottom: 30, right: 46, width: 200, fontSize: 7.5, fontWeight: 600, textAlign: "right" }}>{s}</Text>
      {children}
    </Page>
  );
}

const Bloque = ({ t, children, corte = false }: { t: string; children: ReactNode; corte?: boolean }) => <View style={e.bloque} wrap={corte}><Text style={e.rotulo}>{t}</Text><View style={{ flex: 1 }}>{children}</View></View>;
/** Captura real dentro de una ventana de navegador, como en los brochures. */
const Ventana = ({ src, dom, ancho, alto }: { src: string; dom: string; ancho: number; alto: number }) => (
  <View style={{ width: ancho, borderRadius: 6, backgroundColor: "#fff", borderWidth: 0.7, borderColor: "#D5D7DE", overflow: "hidden" }}>
    <View style={{ height: 15, flexDirection: "row", alignItems: "center", paddingLeft: 8, backgroundColor: "#F3F4F6" }}>{[0, 1, 2].map((n) => <View key={n} style={{ width: 3.6, height: 3.6, borderRadius: 2, backgroundColor: "#C3C6CF", marginRight: 3 }} />)}<Text style={{ fontSize: 6.5, color: GRIS, marginLeft: 5 }}>{dom}</Text></View>
    <Image src={src} style={{ width: ancho - 1.4, height: alto - 15, objectFit: "cover", objectPosition: "50% 0%" }} />
  </View>
);

function Tabla({ cols, filas, c }: { cols: [string, string][]; filas: string[][]; c: string }) {
  const ultima = cols.length - 1;
  return <View>
    <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 6 }} minPresenceAhead={50}>{cols.map(([t, w]) => <Text key={t} style={[e.th, { width: w }]}>{t}</Text>)}</View>
    {filas.map((f, n) => <View key={n} style={e.fila} wrap={false}>{f.map((x, k) => <Text key={k} style={[e.celda, { width: cols[k][1] }, k === 0 ? e.b : k === ultima ? { fontWeight: 600, color: c } : {}]}>{x}</Text>)}</View>)}
  </View>;
}

const Lista = ({ x }: { x: string[] }) => <View>{x.map((t, n) => <Text key={n} style={{ borderTopWidth: n ? 0.7 : 0, borderTopColor: LINEA, paddingTop: n ? 5.5 : 0, paddingBottom: 5.5 }}>{t}</Text>)}</View>;
const Doble = ({ x }: { x: string[] }) => <View style={{ flexDirection: "row", flexWrap: "wrap" }}>{x.map((t, n) => <Text key={n} style={{ width: "50%", paddingRight: 14, paddingBottom: 6 }}>{t}</Text>)}</View>;
const Titulo = ({ t, sub, i }: { t: string; sub?: string; i?: Item }) => <View style={{ marginBottom: 20 }}>
  {i && <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 9 }}><Image src={icono(i.clave)} style={{ width: 20, height: 20, marginRight: 8 }} /><Text style={{ fontWeight: 600, fontSize: 10 }}>{i.nombre}</Text></View>}
  <Text style={e.h1}>{t}</Text>{sub ? <Text style={e.sub}>{sub}</Text> : null}</View>;

const Subtitulo = ({ i, n }: { i: Item; n: number }) => <View style={{ flexDirection: "row", alignItems: "center", marginTop: n ? 26 : 0, marginBottom: 12 }} minPresenceAhead={110}><Image src={icono(i.clave)} style={{ width: 24, height: 24, marginRight: 10 }} /><View><Text style={{ fontFamily: "CotTitulo", fontSize: 14, lineHeight: 1.25 }}>{i.nombre}</Text>{i.titulo ? <Text style={[e.gris, { fontSize: 8.6 }]}>{i.titulo}</Text> : null}</View></View>;

/* ── Resumen ──────────────────────────────────────────────────────────── */
function Resumen({ d }: { d: Doc }) {
  const uno = d.items.length === 1 ? d.items[0] : null, l = uno && lineaDe(uno.clave), c = COLOR[d.portada], hechos = hechosDe(d);
  return <>
    <Titulo t={tituloDe(d)} sub={introDe(d) || undefined} />
    <View style={{ flexDirection: "row", backgroundColor: mezcla(c, "#FFFFFF", 0.07), borderRadius: 8, paddingVertical: 15, paddingHorizontal: 16 }} wrap={false}>
      {hechos.map(([a, b], n) => <View key={a} style={{ flex: n ? 1 : 1.35, paddingRight: 10 }}><Text style={{ fontSize: 8, color: GRIS, marginBottom: 3 }}>{a}</Text><Text style={{ fontWeight: 600, fontSize: n ? 10.5 : 13, lineHeight: 1.3, color: n ? TINTA : c }}>{b}</Text></View>)}
    </View>
    {uno ? <Bloque t="El servicio">
      <Text style={e.lead}>{l?.lead ?? uno.desc}</Text>
      {l && <Text style={{ color: GRIS, marginTop: 9 }}>{l.parr[0]}</Text>}
      {l && <Text style={{ color: GRIS, marginTop: 7 }}>{l.parr[1]}</Text>}
    </Bloque> : <Bloque t="Servicios" corte>
      {d.items.map((i, n) => <View key={i.id} wrap={false} style={{ flexDirection: "row", paddingTop: n ? 10 : 0, paddingBottom: 10, borderTopWidth: n ? 0.7 : 0, borderTopColor: LINEA }}>
        <Image src={icono(i.clave)} style={{ width: 28, height: 28, marginRight: 12 }} /><View style={{ flex: 1 }}><Text style={{ fontWeight: 600, fontSize: 10.5 }}>{i.nombre || "Servicio"}{i.cantidad > 1 ? ` × ${i.cantidad}` : ""}</Text><Text style={e.gris}>{i.desc || i.titulo}</Text></View></View>)}
    </Bloque>}
    {uno && l?.foto?.img && l.foto.web && <View style={{ marginTop: 22 }} wrap={false}>
      <View style={{ backgroundColor: c, borderRadius: 9, height: 178, alignItems: "center", paddingTop: 20, overflow: "hidden" }}><Ventana src={l.foto.img} dom={l.foto.web} ancho={410} alto={258} /></View>
      <Text style={[e.chico, { marginTop: 6 }]}>{l.foto.cap}</Text>
    </View>}
    <Bloque t="Contacto">
      <View style={{ flexDirection: "row" }}>
        {([["Preparada para", [d.contacto.trim() || d.empresa, d.cargo.trim(), d.contacto.trim() ? d.empresa : ""]], ["Preparada por", [d.responsable.nombre || "Cóndor", d.responsable.nombre ? "Cóndor" : "", "contacto@condorai.cl", "+56 9 7973 1483"]]] as [string, string[]][]).map(([t, x]) => <View key={t} style={{ width: "50%", paddingRight: 12 }}><Text style={{ fontSize: 8, color: GRIS }}>{t}</Text>{x.filter(Boolean).map((y, n) => <Text key={y} style={n ? e.gris : e.b}>{y}</Text>)}</View>)}
      </View>
    </Bloque>
  </>;
}

/* ── Entregas ─────────────────────────────────────────────────────────── */
function Entregas({ i, solo, n }: { i: Item; solo: boolean; n: number }) {
  const c = COLOR[i.clave] ?? COLOR.one, f = i.puntos.map((p) => partes(p, 3)), detallado = f.some((x) => x[1]);
  return <>
    {solo ? <Titulo t="Qué recibes" i={i} /> : <Subtitulo i={i} n={n} />}
    {detallado ? <Tabla c={c} cols={[["Entrega", "24%"], ["En qué consiste", "50%"], ["Cantidad o frecuencia", "26%"]]} filas={f} /> : <View style={{ borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 8 }}><Lista x={i.puntos} /></View>}
    {i.no.length > 0 && (solo ? <Bloque t="No incluye"><Lista x={i.no} /></Bloque> : <Text style={{ color: GRIS, marginTop: 8 }}><Text style={{ fontWeight: 600, color: TINTA }}>No incluye: </Text>{i.no.join(". ")}.</Text>)}
  </>;
}

/** Cóndor One: las entregas de cada uno de sus cuatro servicios. */
function DentroDeOne() {
  return <>
    <Titulo t="El detalle de cada servicio" />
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
  return <View style={{ marginBottom: 26 }} wrap={false}>
    <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 6 }}><Text style={{ width: ROTULO, fontSize: 8, color: GRIS }}>Semana</Text>{Array.from({ length: col }, (_, n) => { const s = n + (p.previo ? 0 : 1); return <Text key={n} style={{ width: ancho, fontSize: 8, color: GRIS, paddingLeft: 4 }}>{s === 0 ? "Previo" : s}</Text>; })}</View>
    {p.etapas.filter((y) => y.desde != null).map((y, k) => <View key={k} style={{ flexDirection: "row", height: 25, borderBottomWidth: 0.7, borderBottomColor: LINEA, alignItems: "center" }}>
      <Text style={{ width: ROTULO, fontWeight: 600 }}>{y.nombre}</Text>
      <View style={{ width: ANCHO - ROTULO, height: 25, position: "relative" }}>
        {Array.from({ length: col }, (_, n) => <View key={n} style={{ position: "absolute", left: n * ancho, top: 0, width: 0.7, height: 25, backgroundColor: LINEA }} />)}
        <View style={{ position: "absolute", left: x(y.desde!) + 3, top: 6, height: 13, width: (Math.min(y.hasta, p.semanas) - y.desde! + 1) * ancho - 6, borderRadius: 3, backgroundColor: y.desde === 0 ? "#B9BDC8" : y.hasta === Infinity ? mezcla(c, "#FFFFFF", 0.35) : c }} />
      </View>
    </View>)}
    <Text style={[e.chico, { marginTop: 7 }]}>Las semanas se cuentan desde que recibimos los contenidos y los accesos.</Text>
  </View>;
}
function Plan({ i, solo, n }: { i: Item; solo: boolean; n: number }) {
  const c = COLOR[i.clave] ?? COLOR.one, l = lineaDe(i.clave);
  return <>
    {solo ? <Titulo t="Plan de trabajo" /> : <Subtitulo i={i} n={n} />}
    <Gantt i={i} />
    <Tabla c={c} cols={[["Etapa", "20%"], ["Cóndor", "33%"], ["Tu empresa", "28%"], ["Plazo", "19%"]]} filas={planDe(i).etapas.map((x) => [x.nombre, x.condor, x.empresa, x.plazo])} />
    {l && solo && <Bloque t="Para comenzar"><Doble x={l.traer} /></Bloque>}
  </>;
}

/* ── Experiencia ──────────────────────────────────────────────────────── */
function Experiencia({ d }: { d: Doc }) {
  const x = experienciaDe(d), c = COLOR[d.portada];
  if (!x) return null;
  if ("paginas" in x) return <>
    <Titulo t="Páginas que hemos hecho" />
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>{x.paginas.slice(0, 4).map((w) => <View key={w.t} style={{ width: 243, marginBottom: 24 }} wrap={false}><Ventana src={w.img} dom={w.web} ancho={243} alto={187} /><Text style={{ fontWeight: 600, fontSize: 10.5, marginTop: 9 }}>{w.t}</Text><Text style={e.gris}>{w.d}</Text></View>)}</View>
  </>;
  const k = x.caso;
  return <>
    <Titulo t={k.corto} sub={`${k.cliente}. ${k.rubro.replace(" · ", ", ")}`} />
    <View style={{ height: 124, borderRadius: 8, overflow: "hidden" }}><Image src={k.foto} style={{ width: ANCHO, height: 124, objectFit: "cover" }} /></View>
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
  return <View style={{ marginTop: 14, marginLeft: "42%" }} wrap={false}>
    {f.map(([a, b]) => <View key={a} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 }}><Text style={e.gris}>{a}</Text><Text>{b}</Text></View>)}
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 9, marginTop: 5 }}>
      <Text style={e.b}>{titulo}{d.impuesto.modo === "incluido" ? `, ${imp} incluido` : mas ? `, con ${imp}` : ""}</Text><Text style={{ fontWeight: 600, fontSize: 13, color: c }}>{conMoneda(s.total, d.moneda)}</Text>
    </View>
  </View>;
}

function Inversion({ d }: { d: Doc }) {
  const t = calcular(d), pauta = d.meses.some((m) => m.pauta.trim()), base = d.meses[0]?.valor, c = COLOR[d.portada], num = { textAlign: "right" as const, paddingRight: 0 };
  const lineas = d.items.flatMap((i) => (i.incluido || d.conjunto ? [{ i, m: "", v: null as number | null }] : [i.mensual ? { i, m: "Mensual", v: i.mensual } : null, i.unico ? { i, m: "Pago único", v: i.unico } : null].filter(Boolean) as { i: Item; m: string; v: number | null }[]));
  const grande = [t.mensual.total > 0 && [valorDe(d, t.mensual), "al mes"], t.unico.total > 0 && [valorDe(d, t.unico), "pago único"]].filter(Boolean) as string[][];
  return <>
    <Titulo t="Inversión" />
    <View style={{ borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 14, paddingBottom: 26, flexDirection: "row" }} wrap={false}>
      {grande.map(([v, s]) => <View key={s} style={{ marginRight: 40 }}><Text style={{ fontFamily: "CotTitulo", fontSize: grande.length > 1 ? 24 : 34, lineHeight: 1.1, letterSpacing: -0.5, color: c }}>{v}</Text><Text style={{ fontSize: 10, color: GRIS, marginTop: 3 }}>{s}</Text></View>)}
      {!grande.length && <Text style={e.lead}>Valor por definir</Text>}
    </View>
    <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 6 }}><Text style={[e.th, { width: "42%" }]}>Servicio</Text><Text style={[e.th, { width: "16%" }]}>Modalidad</Text><Text style={[e.th, num, { width: "8%" }]}>Cant.</Text><Text style={[e.th, num, { width: "17%" }]}>Valor{d.impuesto.modo === "mas" ? " neto" : ""}</Text><Text style={[e.th, num, { width: "17%" }]}>Total{d.impuesto.modo === "mas" ? " neto" : ""}</Text></View>
    {lineas.map(({ i, m, v }, n) => <View key={i.id + m} wrap={false} style={{ borderBottomWidth: 0.7, borderBottomColor: LINEA, paddingVertical: 9 }}>
      <View style={{ flexDirection: "row" }}>
        <View style={{ width: "42%", paddingRight: 12 }}><Text style={{ fontWeight: 600, fontSize: 10 }}>{i.nombre || "Servicio"}</Text>{(!n || lineas[n - 1].i !== i) && <Text style={[e.gris, { fontSize: 8.4 }]}>{i.titulo}</Text>}</View>
        {v == null ? <Text style={[e.b, num, { width: "58%" }]}>{i.incluido ? "Incluido" : "En el valor conjunto"}</Text> : <><Text style={{ width: "16%" }}>{m}</Text><Text style={[num, { width: "8%" }]}>{i.cantidad}</Text><Text style={[num, { width: "17%" }]}>{monto(v, d.moneda)}</Text><Text style={[e.b, num, { width: "17%" }]}>{monto(v * i.cantidad, d.moneda)}</Text></>}
      </View>
      {i.clave === "one" && conSeccion(d, "servicio") && (!n || lineas[n - 1].i !== i) && <View style={{ marginTop: 7 }}>{DENTRO_DE_ONE.map((k) => <View key={k} style={{ flexDirection: "row", alignItems: "center", paddingVertical: 3 }}><Image src={icono(k)} style={{ width: 13, height: 13, marginRight: 7 }} /><Text style={{ flex: 1 }}>{NOMBRE_ONE[k]}</Text><Text style={e.gris}>Incluido</Text></View>)}</View>}
    </View>)}
    {t.mensual.total > 0 && <Cuenta d={d} s={t.mensual} titulo="Total mensual" />}
    {t.unico.total > 0 && <Cuenta d={d} s={t.unico} titulo={t.mensual.total > 0 ? "Total pago único" : "Total"} />}

    {d.meses.length > 0 && <View style={{ marginTop: 26 }}>
      <Text style={{ fontFamily: "CotTitulo", fontSize: 14, marginBottom: 9 }} minPresenceAhead={70}>Valor mes a mes</Text>
      <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 6 }}><Text style={[e.th, { width: "34%" }]}>Mes</Text><Text style={[e.th, { width: "33%" }]}>Servicio Cóndor{d.impuesto.modo === "mas" ? `, más ${nombreImpuesto(d)}` : ""}</Text>{pauta && <Text style={[e.th, { width: "33%" }]}>Inversión en anuncios prevista</Text>}</View>
      {d.meses.map((m, n) => { const cambia = n > 0 && m.valor != null && base != null && m.valor !== base; return <View key={n} style={[e.fila, { paddingVertical: 7 }]} wrap={false}>
        <Text style={{ width: "34%", fontWeight: cambia ? 600 : 400 }}>{n === d.meses.length - 1 && n > 0 ? "Desde " + mesLargo(m.mes).toLowerCase() : mesLargo(m.mes)}</Text>
        <Text style={{ width: "33%", fontWeight: 600, color: cambia ? c : TINTA }}>{m.valor != null ? conMoneda(m.valor, d.moneda) : "Por definir"}</Text>{pauta && <Text style={{ width: "33%" }}>{m.pauta.trim() || "Por definir"}</Text>}</View>; })}
    </View>}
    {(d.items.length === 1 || !d.detalle) && d.items.some((i) => i.no.length) && <Bloque t="No incluido en el valor"><Doble x={[...new Set(d.items.flatMap((i) => i.no))]} /></Bloque>}
  </>;
}

/* ── Condiciones y aceptación ─────────────────────────────────────────── */
const Firma = ({ t, nombre, cargo }: { t: string; nombre?: string; cargo?: string }) => <View style={{ width: "47%" }}>
  <View style={{ height: 62 }}><Text style={{ fontWeight: 600, fontSize: 10, lineHeight: 1.35 }}>{t}</Text></View>
  {([["Firma", ""], ["Nombre", nombre ?? ""], ["Cargo", cargo ?? ""], ["RUT", ""], ["Fecha", ""]]).map(([a, b]) => <View key={a} style={{ flexDirection: "row", borderTopWidth: a === "Firma" ? 1 : 0, borderTopColor: TINTA, borderBottomWidth: a === "Firma" ? 0 : 0.7, borderBottomColor: LINEA, paddingTop: 5, paddingBottom: 5 }}><Text style={{ width: 52, color: GRIS, fontSize: 8 }}>{a}</Text><Text style={{ flex: 1 }}>{b || " "}</Text></View>)}
</View>;

function Cierre({ d, numero, enlace }: { d: Doc; numero: string; enlace?: string }) {
  const t = calcular(d), x = condicionesDe(d), valor = [t.mensual.total > 0 && `${valorDe(d, t.mensual)} al mes`, t.unico.total > 0 && `${valorDe(d, t.unico)} en un pago único`].filter(Boolean).join(" y ");
  const c = COLOR[d.portada];
  return <>
    <Titulo t="Condiciones y aceptación" />
    <View style={{ borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 12, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>{x.map(([a, b], n) => <View key={n} style={{ width: "47%", marginBottom: 11 }} wrap={false}>{a ? <Text style={e.b}>{a}</Text> : null}<Text style={[e.gris, { fontSize: 8.6 }]}>{b}</Text></View>)}</View>
    <View wrap={false}>
      <View style={{ borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 12, marginTop: 9, marginBottom: 20 }}><Text style={e.lead}>{d.empresa.trim() || "La empresa"} acepta la cotización {numero}{valor ? ` por ${valor}` : ""}.</Text></View>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Firma t={d.empresa.trim() || "Empresa"} nombre={d.contacto.trim()} cargo={d.cargo.trim()} /><Firma t="CondorAI Capital Group SpA" nombre={d.responsable.nombre} /></View>
      {enlace && <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#0D0F14", color: "#fff", borderRadius: 8, paddingVertical: 14, paddingHorizontal: 18, marginTop: 24 }}>
        <View><Text style={{ fontWeight: 600, fontSize: 11 }}>También puedes aceptarla en línea</Text><Text style={{ color: "#B9BDC8", fontSize: 8.4 }}>contacto@condorai.cl, WhatsApp +56 9 7973 1483</Text></View>
        <Link src={enlace} style={{ textDecoration: "none" }}><View style={{ backgroundColor: c, borderRadius: 14, paddingVertical: 7, paddingHorizontal: 16 }}><Text style={{ fontWeight: 600, color: "#fff" }}>Revisar y aceptar</Text></View></Link>
      </View>}
    </View>
  </>;
}

export function DocumentoPdf({ d, numero, enlace }: { d: Doc; numero: string; enlace?: string }) {
  const h = { d, numero }, solo = d.items.length === 1;
  const entregas = d.items.filter((i) => i.puntos.length || i.no.length);
  const plan = conSeccion(d, "plan") ? d.items.filter((i) => i.etapas?.length) : [];
  return (
    <Document title={`${numero} ${tituloDe(d)}`} author="Cóndor" language="es">
      <Portada {...h} />
      <Hoja {...h} s="Resumen"><Resumen d={d} /></Hoja>
      {d.detalle && entregas.length > 0 && <Hoja {...h} s="Qué recibes">{!solo && <Titulo t="Qué recibes" />}{entregas.map((i, n) => <View key={i.id}><Entregas i={i} solo={solo} n={n} /></View>)}</Hoja>}
      {d.detalle && conSeccion(d, "servicio") && d.items.some((i) => i.clave === "one") && <Hoja {...h} s="Detalle de los servicios"><DentroDeOne /></Hoja>}
      {plan.length > 0 && <Hoja {...h} s="Plan de trabajo">{!solo && <Titulo t="Plan de trabajo" />}{plan.map((i, n) => <View key={i.id}><Plan i={i} solo={solo} n={n} /></View>)}</Hoja>}
      {experienciaDe(d) && <Hoja {...h} s="Experiencia"><Experiencia d={d} /></Hoja>}
      <Hoja {...h} s="Inversión"><Inversion d={d} /></Hoja>
      <Hoja {...h} s="Condiciones y aceptación"><Cierre {...h} enlace={enlace} /></Hoja>
    </Document>
  );
}

export const hacerPdf = (d: Doc, numero: string, enlace?: string) => pdf(<DocumentoPdf d={d} numero={numero} enlace={enlace} />).toBlob();
