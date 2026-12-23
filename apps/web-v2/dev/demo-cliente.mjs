/**
 * El portal del cliente en modo demo: imita las funciones de 20261225c–e sobre los datos de mentira.
 * No es la seguridad del portal (esa se prueba con las migraciones reales en supabase/pruebas): es para verlo andar.
 *
 *   cliente@demo.cl   Tecnobox, encargada de pagos
 *   cliente2@demo.cl  Tecnobox sin ver pagos + Planeta Shop viéndolos (selector de empresa)
 *   cliente3@demo.cl  Delta Force, con el acceso en pausa
 */
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const nuevo = () => crypto.randomUUID();
const sinAcceso = { status: 403, cuerpo: { code: "42501", message: "No tienes acceso a esta información." } };
const bien = (cuerpo) => ({ status: 200, cuerpo });

export function prepararClientes(datos) {
  for (const c of datos.clientes) c.acceso_pausado ??= false;
  const [a, , b, p] = datos.clientes;
  Object.assign(a, { linea: "sites" }); Object.assign(b, { linea: "crm" }); Object.assign(p, { linea: "sites", acceso_pausado: true });
  const m = (n, cliente, email, nombre, cargo, puede_ver_pagos) => ({ id: uid(700 + n), user_id: uid(710 + n), cliente_id: cliente.id, email, nombre, cargo, activo: true, puede_ver_pagos, tiene_2fa: n === 1, ultimo_ingreso: null, creado_en: new Date().toISOString() });
  datos.cliente_usuarios = [m(1, a, "cliente@demo.cl", "Carmen Reyes", "Gerenta", true), m(2, a, "cliente2@demo.cl", "Pablo Soto", "Marketing", false), m(3, b, "cliente2@demo.cl", "Pablo Soto", null, true), m(4, p, "cliente3@demo.cl", "Luis Rojas", null, true)];
  const h = (n, cliente_id, titulo, estado, detalle, fecha) => ({ id: uid(720 + n), cliente_id, titulo, estado, detalle, fecha, orden: n, creado_en: new Date().toISOString() });
  datos.cliente_hitos = [h(1, a.id, "Diseño aprobado", "listo", null, "2026-11-20"), h(2, a.id, "Catálogo cargado", "listo", "120 productos con foto y precio.", "2026-12-05"), h(3, a.id, "Pasarela de pago", "en_curso", "Estamos probando los pagos con tarjeta.", null), h(4, a.id, "Publicación", "pendiente", null, "2027-01-15"), h(5, b.id, "Reunión de partida", "en_curso", null, null)];
  datos.cliente_entregables = [{ id: uid(740), cliente_id: a.id, titulo: "Manual de marca", archivo: "manual-de-marca.pdf", ruta: `${a.id}/manual.pdf`, tipo: "application/pdf", bytes: 2400000, creado_en: new Date().toISOString() }];
  datos.chat_conversaciones = []; datos.chat_mensajes ??= [];
  datos.terminos_aceptaciones ??= []; datos.cancelaciones ??= [];
  datos.reuniones[0].cliente_id = a.id;
  datos.cotizaciones_demo = [{ id: uid(750), cliente_id: a.id, numero: "COT-0007", estado: "enviada", servicios: ["Sitio web", "Mantención"], valida_hasta: "2027-01-10", aceptada_en: null, token: "demo" }];
  const v = conversacion(datos, a.id);
  datos.chat_mensajes.push({ id: uid(760), cliente_id: a.id, conversacion_id: v, de_equipo: true, autor: "Equipo demo", texto: "¡Hola! Ya está cargado el catálogo. ¿Lo revisan y nos cuentan?", adjunto_ruta: null, adjunto_nombre: null, adjunto_tipo: null, adjunto_bytes: null, pedido_estado: null, pedido_responsable: null, leido_en: null, creado_en: new Date(Date.now() - 3600000).toISOString() });
}

const membresias = (quien, datos) => datos.cliente_usuarios.filter((m) => m.activo && m.email === quien.email.toLowerCase());
const vigente = (datos, id) => { const c = datos.clientes.find((x) => x.id === id); return c && !c.archivado && !c.acceso_pausado; };
export const esDe = (quien, datos, id) => quien?.aal === "aal2" && vigente(datos, id) && membresias(quien, datos).some((m) => m.cliente_id === id);
export const vePagos = (quien, datos, id) => esDe(quien, datos, id) && membresias(quien, datos).some((m) => m.cliente_id === id && m.puede_ver_pagos);

function conversacion(datos, cliente_id) {
  let v = datos.chat_conversaciones.find((x) => x.cliente_id === cliente_id && x.estado === "abierta");
  if (!v) datos.chat_conversaciones.push(v = { id: nuevo(), cliente_id, asunto: "Hablar con el equipo", estado: "abierta", creado_en: new Date().toISOString() });
  return v.id;
}
const solo = (o, ...ks) => Object.fromEntries(ks.map((k) => [k, o[k] ?? null]));

/** Responde una función del portal, o null si no es una de estas. */
export function rpcCliente(f, a, quien, datos) {
  const equipo = quien?.rol === "staff";
  if (f === "mi_rol") return bien(!quien ? "ninguno" : equipo ? "equipo" : datos.cliente_usuarios.some((m) => m.activo && m.email === quien.email.toLowerCase()) ? "cliente" : "ninguno");
  if (f === "cliente_personas") return equipo ? bien(datos.cliente_usuarios.filter((m) => m.cliente_id === a.p_cliente)) : sinAcceso;
  if (f === "chat_bandeja") {
    if (!equipo) return sinAcceso;
    return bien(datos.clientes.filter((c) => !c.archivado).map((c) => {
      const ms = datos.chat_mensajes.filter((m) => m.cliente_id === c.id), u = ms.at(-1);
      return { cliente_id: c.id, negocio: c.negocio, nombre: c.nombre, email: c.email, ultimo_texto: u?.texto ?? null, ultimo_de_equipo: u?.de_equipo ?? null, ultimo_en: u?.creado_en ?? null,
        sin_leer: ms.filter((m) => !m.de_equipo && !m.leido_en).length, pedidos_abiertos: ms.filter((m) => ["nueva", "en_curso"].includes(m.pedido_estado)).length, conversacion_id: null, acceso_pausado: c.acceso_pausado };
    }));
  }
  if (f === "chat_conversacion_activa") return equipo || esDe(quien, datos, a.p_cliente) ? bien(conversacion(datos, a.p_cliente)) : sinAcceso;
  if (f === "chat_marcar_leida") {
    const v = datos.chat_conversaciones.find((x) => x.id === a.p_conversacion);
    if (!v || !(equipo || esDe(quien, datos, v.cliente_id))) return sinAcceso;
    const ms = datos.chat_mensajes.filter((m) => m.conversacion_id === v.id && m.de_equipo !== equipo && !m.leido_en);
    ms.forEach((m) => { m.leido_en = new Date().toISOString(); });
    return bien(ms.length);
  }
  if (!["mis_empresas", "aceptar_terminos", "solicitar_cancelacion"].includes(f) && !/^cliente_(resumen|cobros|pagos|avance|archivos|reuniones|cotizaciones|guardar_telefono)$/.test(f)) return null;
  if (quien?.aal !== "aal2") return sinAcceso;
  if (f === "mis_empresas") return bien(membresias(quien, datos).map((m) => {
    const ok = vigente(datos, m.cliente_id);
    return { id: m.cliente_id, negocio: datos.clientes.find((c) => c.id === m.cliente_id).negocio, estado: ok ? "activa" : "pausada", puede_ver_pagos: ok && m.puede_ver_pagos };
  }));

  const id = a.p_cliente, c = datos.clientes.find((x) => x.id === id), paga = vePagos(quien, datos, id);
  if (!esDe(quien, datos, id)) return sinAcceso;
  if (!paga && ["cliente_cobros", "cliente_pagos", "aceptar_terminos", "solicitar_cancelacion"].includes(f)) return sinAcceso;
  const suyos = (t) => (datos[t] ?? []).filter((x) => x.cliente_id === id);
  if (f === "cliente_resumen") {
    const t = suyos("terminos_aceptaciones").at(-1), k = suyos("cancelaciones").at(-1);
    return bien({ ...solo(c, "id", "negocio", "linea", "plan", "concepto", "moneda", "web_url", "telefono"), persona: membresias(quien, datos).find((m) => m.cliente_id === id).nombre, puede_ver_pagos: paga, proximo_cobro: paga ? c.proximo_cobro ?? null : null,
      terminos: t ? solo(t, "version", "servicio", "pais", "aceptado_en") : null, cancelacion: k ? solo(k, "solicitada_en", "termina_el", "entregado_en") : null });
  }
  if (f === "cliente_cobros") return bien(suyos("cobros").filter((x) => x.estado !== "anulado").map((x) => solo(x, "id", "numero", "tipo", "titulo", "monto", "moneda", "estado", "proximo_cobro")));
  if (f === "cliente_pagos") return bien(suyos("pagos").map((x) => ({ ...solo(x, "id", "cobro_id", "tipo", "detalle", "monto", "estado", "fecha", "creado_en", "metodo", "periodo"), moneda: datos.cobros.find((q) => q.id === x.cobro_id)?.moneda ?? c.moneda, operacion: x.mp_id ?? null, reembolsado: x.mp_refunded_amount ?? 0 })));
  if (f === "cliente_avance") return bien(suyos("cliente_hitos").map((x) => solo(x, "id", "titulo", "detalle", "estado", "fecha")));
  if (f === "cliente_archivos") return bien(suyos("cliente_entregables").map((x) => solo(x, "id", "titulo", "archivo", "ruta", "tipo", "bytes", "creado_en")));
  if (f === "cliente_reuniones") return bien(suyos("reuniones").map((x) => solo(x, "id", "titulo", "fecha_hora", "duracion_min", "meet_url")));
  if (f === "cliente_cotizaciones") return bien(suyos("cotizaciones_demo").map((x) => ({ ...solo(x, "id", "numero", "estado", "servicios", "valida_hasta", "aceptada_en"), token: paga ? x.token : null })));
  if (f === "cliente_guardar_telefono") { c.telefono = String(a.p_telefono ?? "").trim() || null; return bien(c.telefono); }
  const ahora = new Date().toISOString();
  if (f === "aceptar_terminos") { datos.terminos_aceptaciones.push({ id: nuevo(), cliente_id: id, email: quien.email, version: a.p_version, servicio: a.p_servicio, pais: a.p_pais, huella: a.p_huella, aceptado_en: ahora }); return bien(ahora); }
  const k = { id: datos.cancelaciones.length + 1, cliente_id: id, canal: "portal", motivo: a.p_motivo, solicitada_en: ahora, termina_el: ahora.slice(0, 10), registrada_por: quien.email, confirmada_en: ahora, entregado_en: null, anulada_en: null };
  datos.cancelaciones.push(k);
  return bien(k);
}
