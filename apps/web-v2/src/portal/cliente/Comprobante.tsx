import { Document, Page, Text, View } from "@react-pdf/renderer";
import { fecha } from "../lib/supabase";
import { Cabecera, EMPRESA, P, Pie, T, hoja, plataPdf } from "../documentos/marca";
import { conceptoDe, folioDe } from "./pago";
import type { PagoCliente } from "./tipos";

/**
 * El comprobante que se descarga.
 *
 * SE LLAMA COMPROBANTE Y NO BOLETA, A PROPÓSITO
 * ---------------------------------------------------------------------------
 * Una boleta electrónica la emite el SII y lleva folio timbrado. Esto es un
 * comprobante de pago: sirve para respaldo y rendición, pero llamarlo boleta
 * haría creer al cliente que ya tiene su documento tributario. Cuando el SII
 * esté integrado, este componente se reemplaza por el DTE real.
 *
 * PARA QUIÉN ESTÁ DISEÑADO (22-ago-2026)
 * ---------------------------------------------------------------------------
 * No para el cliente: para el CONTADOR del cliente. Este PDF se archiva, se
 * imprime en blanco y negro y se adjunta a una rendición. De ahí salen las
 * tres reglas del diseño:
 *
 *   1. Lo primero que se ve es cuánto y si está pagado, no el membrete.
 *   2. Todo lo verificable —medio, número de operación, fechas— va junto, en
 *      monoespaciada, para poder cotejarlo contra la cartola sin buscarlo.
 *   3. Nada depende del color para entenderse. Impreso en gris sigue completo.
 */

/** Fila etiqueta/valor del bloque de verificación. El valor va monoespaciado
 *  porque son datos que alguien va a comparar carácter por carácter. */
function Verif({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={{ flexDirection: "row", marginBottom: 3 }}>
      <Text style={{ width: "38%", color: T.suave, fontSize: P.etiqueta }}>{etiqueta}</Text>
      <Text style={{ width: "62%", fontFamily: "InterMono", fontSize: P.etiqueta, color: T.tinta }}>
        {valor}
      </Text>
    </View>
  );
}

/** A nombre de quién sale. El correo es el de quien lo descarga. */
export type Titular = { negocio: string | null; plan: string | null; email: string };

export function Comprobante({ c, p }: { c: Titular; p: PagoCliente }) {
  const moneda = p.moneda;
  const monto = p.monto ?? 0;
  const reembolso = Number(p.reembolsado);
  const anulado = p.estado === "anulado";
  const parcial = reembolso > 0 && reembolso < monto;
  const estado = anulado
    ? "Anulado"
    : reembolso >= monto && reembolso > 0
      ? "Reembolsado"
      : parcial
        ? "Reembolso parcial"
        : "Pagado";
  // El rojo de la marca está reservado justo para esto.
  const alerta = anulado || reembolso > 0;
  const acento = alerta ? T.rojo : T.azul;
  const fechaPago = p.fecha ?? p.creado_en;

  return (
    <Document
      title={`Comprobante ${folioDe(p)}`}
      author={EMPRESA.nombre}
      subject={`${conceptoDe(p)} · ${plataPdf(monto, moneda)}`}
      creator={EMPRESA.web}
    >
      <Page size="A4" style={hoja.pagina}>
        <Cabecera tipo="COMPROBANTE DE PAGO" folio={folioDe(p)} />

        {/* Titular y cifra. La cifra pesa más que el membrete: es lo que
            alguien busca cuando abre este archivo entre otros veinte. */}
        <View style={[hoja.fila, { alignItems: "flex-start", marginBottom: 20 }]}>
          <View style={{ width: "52%" }}>
            <Text style={hoja.h1}>Comprobante de pago</Text>
            <Text style={{ color: T.suave }}>Emitido el {fecha(fechaPago)}</Text>
          </View>
          <View
            style={{
              width: "42%",
              borderWidth: 1,
              borderColor: alerta ? T.rojo : T.selloBd,
              backgroundColor: alerta ? "#FDF2F2" : T.selloBg,
              borderRadius: 4,
              paddingVertical: 11,
              paddingHorizontal: 13,
            }}
          >
            <Text style={[hoja.etiqueta, { color: acento }]}>
              {alerta ? "Monto del pago" : "Total pagado"}
            </Text>
            <Text
              style={{
                fontFamily: "InterDisplay",
                fontWeight: 600,
                fontSize: P.cifra,
                color: acento,
                lineHeight: 1.2,
                marginTop: 3,
                marginBottom: 2,
              }}
            >
              {plataPdf(monto, moneda)}
            </Text>
            <Text style={{ fontSize: P.etiqueta, color: acento }}>
              {estado}
              {parcial ? ` · ${plataPdf(reembolso, moneda)} devueltos` : ""}
            </Text>
          </View>
        </View>

        {/* Quién a quién */}
        <View style={hoja.caja}>
          <View style={hoja.fila}>
            <View style={{ width: "48%" }}>
              <Text style={hoja.etiqueta}>Emisor</Text>
              <Text style={hoja.dato}>{EMPRESA.legal}</Text>
              {EMPRESA.rut ? <Text>RUT {EMPRESA.rut}</Text> : null}
              <Text>{EMPRESA.correo}</Text>
            </View>
            <View style={{ width: "48%" }}>
              <Text style={hoja.etiqueta}>Cliente</Text>
              <Text style={hoja.dato}>{c.negocio || "—"}</Text>
              <Text>{c.email}</Text>
            </View>
          </View>
        </View>

        {/* Detalle */}
        <Text style={hoja.h2}>Detalle</Text>
        <View style={hoja.th}>
          <Text style={[hoja.thTxt, { width: "70%" }]}>CONCEPTO</Text>
          <Text style={[hoja.thTxt, hoja.num, { width: "30%" }]}>MONTO</Text>
        </View>
        <View style={hoja.tr}>
          <View style={{ width: "70%" }}>
            <Text>{conceptoDe(p)}</Text>
            <Text style={{ fontSize: P.legal, color: T.suave }}>
              {p.tipo === "mensual" ? "Cobro mensual" : "Pago único"}
              {p.periodo ? ` · período ${fecha(p.periodo)}` : ""}
              {c.plan ? ` · plan ${c.plan}` : ""}
            </Text>
          </View>
          <Text style={[hoja.num, { width: "30%" }]}>{plataPdf(monto, moneda)}</Text>
        </View>

        <View style={hoja.total}>
          <Text style={{ marginRight: 14, color: T.suave }}>
            {alerta ? "Monto del pago" : "Total pagado"}
          </Text>
          <Text
            style={{
              fontFamily: "InterMono",
              fontWeight: 700,
              fontSize: P.h2,
              color: T.navy,
            }}
          >
            {plataPdf(monto, moneda)}
          </Text>
        </View>
        {parcial ? (
          <View style={[hoja.fila, { justifyContent: "flex-end", marginTop: 4 }]}>
            <Text style={{ marginRight: 14, color: T.suave, fontSize: P.legal }}>Reembolsado</Text>
            <Text style={{ fontFamily: "InterMono", fontSize: P.legal, color: T.rojo }}>
              −{plataPdf(reembolso, moneda)}
            </Text>
          </View>
        ) : null}

        {/* La firma del documento: todo lo cotejable, junto y monoespaciado. */}
        <Text style={hoja.h2}>Verificación</Text>
        <View style={[hoja.caja, { marginBottom: 0 }]}>
          <Verif etiqueta="Folio" valor={folioDe(p)} />
          <Verif etiqueta="Medio de pago" valor={p.metodo || "Mercado Pago"} />
          {p.operacion ? <Verif etiqueta="N.° de operación" valor={p.operacion} /> : null}
          <Verif etiqueta="Fecha de pago" valor={fecha(fechaPago)} />
          <Verif etiqueta="Estado" valor={estado.toUpperCase()} />
        </View>

        <Text style={[hoja.legal, { marginTop: 18 }]}>
          Documento de respaldo emitido por {EMPRESA.nombre} para fines de
          rendición y control interno. No constituye boleta ni factura
          electrónica ante el Servicio de Impuestos Internos, y no reemplaza al
          documento tributario correspondiente.
        </Text>

        <Pie />
      </Page>
    </Document>
  );
}
