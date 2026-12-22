import { Document, Font, Image, Link, Page, Path, Defs, LinearGradient, Stop, StyleSheet, Svg, Text, View, pdf } from "@react-pdf/renderer";
import { type Doc, type Suma, calcular, condicionesDe, conMoneda, fechaLarga, introDe, mesLargo, monto, nombreImpuesto, tituloDe } from "./tipos";
import { COLOR, foto, icono } from "./catalogo";

/**
 * La cotización en PDF (A4). Portada de la familia de los brochures (foto en blanco y negro + franja del color de
 * la línea) y hoja interior de la cotización que Max aprobó para Delta Force: alcance, valor, mes a mes, condiciones.
 * El texto se reparte solo entre las hojas; los bloques que no se deben cortar llevan `wrap={false}`.
 * Sin número de página: `render` hace desaparecer el pie en el navegador (ver documentos/marca.tsx).
 */
const F = "/condor/fuentes/";
Font.register({ family: "CotTexto", fonts: [{ src: F + "Inter-Regular.ttf", fontWeight: 400 }, { src: F + "Inter-SemiBold.ttf", fontWeight: 600 }] });
Font.register({ family: "CotTitulo", src: F + "InterDisplay-ExtraBold.ttf" });
Font.registerHyphenationCallback((p) => [p]);

const TINTA = "#151517", GRIS = "#62656F", LINEA = "#E2E3E8";
const mezcla = (hex: string, con: string, p: number) => {
  const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = n(hex), b = n(con);
  return "#" + a.map((v, i) => Math.round(v * p + b[i] * (1 - p)).toString(16).padStart(2, "0")).join("");
};

const e = StyleSheet.create({
  hoja: { fontFamily: "CotTexto", fontSize: 9.5, lineHeight: 1.5, color: TINTA, paddingTop: 84, paddingBottom: 62, paddingHorizontal: 46 },
  cab: { position: "absolute", top: 36, left: 46, right: 46, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: LINEA, paddingBottom: 13 },
  pie: { position: "absolute", bottom: 28, left: 46, right: 46, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: GRIS },
  h1: { fontFamily: "CotTitulo", fontSize: 25, lineHeight: 1.12, letterSpacing: -0.9 },
  h2: { fontFamily: "CotTitulo", fontSize: 14, lineHeight: 1.2, letterSpacing: -0.35, marginTop: 24, marginBottom: 8 },
  b: { fontWeight: 600 },
  fila: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: LINEA, paddingVertical: 11, alignItems: "flex-start" },
  th: { fontSize: 8, color: GRIS },
});

/** Tamaño de título que hace caber la palabra más larga y no pasa de tres líneas. */
function tamano(t: string, ancho: number, max: number, min: number) {
  const palabra = Math.max(...t.split(/\s+/).map((p) => p.length), 1);
  return Math.max(min, Math.min(max, ancho / (palabra * 0.58), Math.sqrt((ancho * 2.4) / Math.max(t.length, 1) / 0.56) * 4.6));
}

function Portada({ d, numero }: { d: Doc; numero: string }) {
  const c = COLOR[d.portada], empresa = d.empresa.trim() || "Nombre de la empresa";
  const nombres = d.items.map((i) => i.nombre).filter(Boolean);
  return (
    <Page size="A4" style={{ fontFamily: "CotTexto", color: "#fff", backgroundColor: "#0C0C0D" }}>
      <Image src={foto(d.portada)} style={{ position: "absolute", top: 0, left: 0, width: 595.2, height: 640, objectFit: "cover", objectPosition: "50% 30%" }} />
      {/* La sombra es una imagen: react-pdf ignora la opacidad en los degradados. */}
      <Image src="/condor/cotizacion/sombra.png" style={{ position: "absolute", top: 0, left: 0, width: 595.2, height: 150 }} />
      <Svg style={{ position: "absolute", top: 0, left: 0 }} width={595.2} height={841.5} viewBox="0 0 595.2 841.5">
        <Defs>
          <LinearGradient id="franja" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={mezcla(c, "#FFFFFF", 0.88)} /><Stop offset="0.45" stopColor={c} /><Stop offset="1" stopColor={mezcla(c, "#000000", 0.6)} /></LinearGradient>
        </Defs>
        <Path d="M0 620 L595.3 530 L595.3 841.9 L0 841.9 Z" fill={mezcla(c, "#FFFFFF", 0.62)} fillOpacity={0.6} />
        <Path d="M0 576 L595.3 622 L595.3 841.9 L0 841.9 Z" fill="url(#franja)" />
      </Svg>
      <View style={{ position: "absolute", top: 36, left: 42, right: 42, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Image src="/condor/cotizacion/logo-blanco.png" style={{ width: 104 }} />
        <Text style={{ fontSize: 10, fontWeight: 600 }}>Cotización</Text>
      </View>
      <View style={{ position: "absolute", left: 42, right: 42, bottom: 28 }}>
        <View style={{ flexDirection: "row", marginBottom: 13 }}>
          {d.items.slice(0, 8).map((i) => <Image key={i.id} src={icono(i.clave)} style={{ width: 32, height: 32, marginRight: 7 }} />)}
        </View>
        <Text style={{ fontFamily: "CotTitulo", fontSize: tamano(empresa, 511, 46, 22), lineHeight: 1.04, letterSpacing: -1.6 }}>{empresa}</Text>
        <Text style={{ fontSize: 11.5, lineHeight: 1.45, marginTop: 9, maxWidth: 440 }}>{nombres.join(", ") || " "}</Text>
        <View style={{ flexDirection: "row", justifyContent: "space-between", borderTopWidth: 0.7, borderTopColor: "#FFFFFF99", marginTop: 17, paddingTop: 10, fontSize: 9 }}>
          <Text>{numero} · {fechaLarga(d.fecha)}</Text><Text>condorai.cl</Text>
        </View>
      </View>
    </Page>
  );
}

function Precio({ v, m, sub }: { v: number; m: string; sub: string }) {
  return <View style={{ alignItems: "flex-end", marginBottom: 3 }}><Text style={{ fontWeight: 600, fontSize: 11, lineHeight: 1.3 }}>{monto(v, m)}</Text><Text style={{ fontSize: 8, color: GRIS, lineHeight: 1.3 }}>{sub}</Text></View>;
}

function Total({ s, d, titulo, sub, chico }: { s: Suma; d: Doc; titulo: string; sub: string; chico?: boolean }) {
  const partes = [
    s.descuento > 0 && `${monto(s.bruto, d.moneda)} menos ${String(d.descuento!.pct).replace(".", ",")} % de descuento`,
    d.impuesto.modo === "mas" && `Neto ${monto(s.neto, d.moneda)} más ${nombreImpuesto(d)} ${monto(s.impuesto, d.moneda)}`,
    d.impuesto.modo === "incluido" && `${nombreImpuesto(d)} incluido`,
  ].filter(Boolean) as string[];
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
      <View style={{ flex: 1, paddingRight: 14 }}>
        <Text style={{ fontWeight: 600, fontSize: chico ? 10 : 12 }}>{titulo}</Text>
        {partes.map((p) => <Text key={p} style={{ fontSize: 8.5, color: "#C3C5CD" }}>{p}</Text>)}
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={{ fontFamily: "CotTitulo", fontSize: chico ? 17 : 27, lineHeight: 1.15, letterSpacing: chico ? -0.3 : -0.6 }}>{monto(s.total, d.moneda)}</Text>
        <Text style={{ fontSize: 8.5, color: "#C3C5CD" }}>{d.moneda} {sub}</Text>
      </View>
    </View>
  );
}

const Punto = ({ t, c }: { t: string; c: string }) => (
  <View style={{ flexDirection: "row", marginBottom: 4, paddingRight: 12 }} wrap={false}>
    <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c, marginTop: 5, marginRight: 8 }} /><Text style={{ flex: 1 }}>{t}</Text>
  </View>
);
const mitades = (x: string[]) => { const m = Math.ceil(x.length / 2); return [x.slice(0, m), x.slice(m)]; };

export function DocumentoPdf({ d, numero, enlace }: { d: Doc; numero: string; enlace?: string }) {
  const t = calcular(d), c = COLOR[d.portada], pauta = d.meses.some((m) => m.pauta.trim());
  const base = d.meses[0]?.valor;
  const conDetalle = d.detalle && d.items.some((i) => i.puntos.length || i.no.length);
  return (
    <Document title={`${numero} ${tituloDe(d)}`} author="Cóndor" language="es">
      <Portada d={d} numero={numero} />
      <Page size="A4" style={e.hoja}>
        <View style={e.cab} fixed>
          <Image src="/condor/cotizacion/logo-negro.png" style={{ width: 92 }} />
          <View style={{ alignItems: "flex-end", fontSize: 8, lineHeight: 1.4 }}><Text style={e.b}>Cotización {numero}</Text><Text style={{ color: GRIS }}>Válida hasta el {fechaLarga(d.valida_hasta)}</Text></View>
        </View>
        <View style={e.pie} fixed><Text>CondorAI Capital Group SpA · RUT 78.506.854-8</Text><Text>contacto@condorai.cl · +56 9 7973 1483</Text></View>

        <Text style={e.h1}>{tituloDe(d)}</Text>
        {introDe(d) ? <Text style={{ fontSize: 10.5, color: GRIS, marginTop: 7, maxWidth: 420 }}>{introDe(d)}</Text> : null}
        {d.contacto.trim() ? <Text style={{ marginTop: 7 }}>Preparada para <Text style={e.b}>{d.contacto.trim()}</Text>{d.cargo.trim() ? `, ${d.cargo.trim()}` : ""}</Text> : null}

        <View style={{ borderTopWidth: 1, borderTopColor: TINTA, marginTop: 20 }}>
          {d.items.map((i) => (
            <View key={i.id} style={e.fila} wrap={false}>
              <Image src={icono(i.clave)} style={{ width: 30, height: 30, marginRight: 13 }} />
              <View style={{ flex: 1, paddingRight: 18 }}>
                <Text style={{ fontWeight: 600, fontSize: 11.5, lineHeight: 1.35 }}>{i.nombre || "Servicio"}{i.cantidad > 1 ? ` × ${i.cantidad}` : ""}</Text>
                <Text style={{ color: GRIS }}>{(conDetalle && d.items.length > 4 ? i.titulo : i.desc) || i.titulo}</Text>
              </View>
              {!d.conjunto && <View style={{ width: 118, alignItems: "flex-end" }}>
                {i.incluido ? <Text style={e.b}>Incluido</Text> : <>
                  {i.mensual ? <Precio v={i.mensual * i.cantidad} m={d.moneda} sub="mensual" /> : null}
                  {i.unico ? <Precio v={i.unico * i.cantidad} m={d.moneda} sub="pago único" /> : null}
                  {i.cantidad > 1 ? <Text style={{ fontSize: 8, color: GRIS }}>{monto((i.unico || i.mensual || 0), d.moneda)} cada uno</Text> : null}
                </>}
              </View>}
            </View>
          ))}
        </View>

        <View style={{ backgroundColor: TINTA, color: "#fff", borderRadius: 11, paddingVertical: 15, paddingHorizontal: 20, marginTop: 17 }} wrap={false}>
          {t.mensual.total > 0 && <Total s={t.mensual} d={d} titulo="Valor mensual" sub="al mes" />}
          {t.mensual.total > 0 && t.unico.total > 0 && <View style={{ borderTopWidth: 0.7, borderTopColor: "#FFFFFF33", marginVertical: 11 }} />}
          {t.unico.total > 0 && <Total s={t.unico} d={d} titulo={t.mensual.total > 0 ? "Pago único" : "Valor total"} sub="pago único" chico={t.mensual.total > 0} />}
          {t.mensual.total + t.unico.total === 0 && <Text style={e.b}>Valor por definir</Text>}
        </View>

        {d.meses.length > 0 && <View>
          <Text style={e.h2} minPresenceAhead={60}>Mes a mes</Text>
          <View style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: TINTA, paddingBottom: 5 }}>
            <Text style={[e.th, { width: "34%" }]}>Mes</Text><Text style={[e.th, { width: "33%" }]}>Servicio Cóndor</Text>{pauta && <Text style={[e.th, { width: "33%" }]}>Inversión en anuncios prevista</Text>}
          </View>
          {d.meses.map((m, n) => {
            const cambia = n > 0 && m.valor != null && base != null && m.valor !== base;
            return <View key={n} style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: LINEA, paddingVertical: 6.5, backgroundColor: cambia ? mezcla(c, "#FFFFFF", 0.08) : "#fff" }} wrap={false}>
              <Text style={{ width: "34%", fontWeight: cambia ? 600 : 400, paddingLeft: cambia ? 6 : 0 }}>{n === d.meses.length - 1 && d.meses.length > 1 ? "Desde " + mesLargo(m.mes).toLowerCase() : mesLargo(m.mes)}</Text>
              <Text style={{ width: "33%", fontWeight: 600 }}>{m.valor != null ? conMoneda(m.valor, d.moneda) : "Por definir"}</Text>
              {pauta && <Text style={{ width: "33%", fontWeight: m.pauta.trim() ? 600 : 400, color: m.pauta.trim() ? TINTA : GRIS }}>{m.pauta.trim() || "Por definir"}</Text>}
            </View>;
          })}
        </View>}

        {conDetalle && <View>
          {d.items.filter((i) => i.puntos.length || i.no.length).map((i, n) => (
            <View key={i.id} style={{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: LINEA }} wrap={false}>
              {n === 0 && <Text style={[e.h2, { marginTop: 12, marginBottom: 12 }]}>Qué incluye</Text>}
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 9 }}>
                <Image src={icono(i.clave)} style={{ width: 24, height: 24, marginRight: 10 }} />
                <View><Text style={{ fontWeight: 600, fontSize: 11.5, lineHeight: 1.3 }}>{i.nombre}</Text>{i.titulo ? <Text style={{ color: GRIS, fontSize: 9, lineHeight: 1.3 }}>{i.titulo}</Text> : null}</View>
              </View>
              <View style={{ flexDirection: "row" }}>{mitades(i.puntos).map((m, n) => <View key={n} style={{ width: "50%" }}>{m.map((p, k) => <Punto key={k} t={p} c={COLOR[i.clave] ?? COLOR.one} />)}</View>)}</View>
              {i.no.length > 0 && <Text style={{ color: GRIS, fontSize: 8.8, marginTop: 4 }}><Text style={{ fontWeight: 600, color: TINTA }}>No incluye: </Text>{i.no.join(". ")}.</Text>}
            </View>
          ))}
        </View>}

        <View wrap={false}>
          <Text style={e.h2}>Condiciones</Text>
          <View style={{ flexDirection: "row" }}>{mitades(condicionesDe(d)).map((m, n) => <View key={n} style={{ width: "50%" }}>{m.map((p, k) => <Punto key={k} t={p} c={c} />)}</View>)}</View>
          <View style={{ marginTop: 20 }}>
          {enlace && <Link src={enlace} style={{ textDecoration: "none", color: "#fff", alignSelf: "flex-start" }}><View style={{ backgroundColor: c, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 17 }}><Text style={{ fontWeight: 600, color: "#fff" }}>Revisar y aceptar en línea</Text></View></Link>}
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 44 }}>
            {[[d.responsable.nombre || "Cóndor", d.responsable.nombre ? "Cóndor" : "condorai.cl"], [d.empresa || "Empresa", "Nombre, firma y fecha"]].map(([a, b], n) => <View key={n} style={{ width: "46%", borderTopWidth: 1, borderTopColor: TINTA, paddingTop: 6 }}><Text style={e.b}>{a}</Text><Text style={{ color: GRIS, fontSize: 8.5 }}>{b}</Text></View>)}
          </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

export const hacerPdf = (d: Doc, numero: string, enlace?: string) => pdf(<DocumentoPdf d={d} numero={numero} enlace={enlace} />).toBlob();
