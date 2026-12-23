/**
 * Corre las Edge Functions reales con un Supabase y un Mercado Pago de mentira (en memoria): no sale nada a la red.
 * Lo que se prueba es quién puede llamarlas. La regla `cliente_ve_pagos` de verdad se prueba en rls.test.mjs.
 */
import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const FALSO = "data:text/javascript," + encodeURIComponent("export const createClient = (...a) => globalThis.__crear(...a);");
registerHooks({ resolve: (e, c, sig) => e.startsWith("https://esm.sh/") ? { url: FALSO, shortCircuit: true } : sig(e, c) });

let handler, bd, aMercadoPago;
globalThis.Deno = {
  env: { get: (k) => ({ SUPABASE_URL: "http://falso", SUPABASE_ANON_KEY: "anon", SUPABASE_SERVICE_ROLE_KEY: "servicio", MP_ACCESS_TOKEN: "mp" })[k] },
  serve: (h) => { handler = h; },
};
const cargar = async (f) => { await import(`../functions/${f}/index.ts`); return handler; };
const fn = {};
for (const f of ["crear-pago", "verificar-pago", "crear-acceso", "gestionar-suscripcion", "revelar-credencial", "cerebro-token", "crear-plan-suscripcion", "enviar-correos", "cambiar-clave"]) fn[f] = await cargar(f);

const token = (u, aal) => "Bearer x." + Buffer.from(JSON.stringify({ sub: u, aal })).toString("base64url") + ".x";
const leer = (h) => { try { return JSON.parse(Buffer.from(h.split(".")[1], "base64url").toString()); } catch { return {}; } };

function consulta(tabla) {
  const filtros = []; let op = "leer", datos = null, uno = false, tope = Infinity;
  const correr = () => {
    const filas = (bd[tabla] ??= []);
    if (op === "insertar") { const n = { id: `n${filas.length}`, ...datos }; filas.push(n); return { data: uno ? n : [n], error: null }; }
    const r = filas.filter((f) => filtros.every((x) => x(f))).slice(0, tope);
    if (op === "cambiar") r.forEach((f) => Object.assign(f, datos));
    return { data: uno ? r[0] ?? null : r, error: null };
  };
  const q = new Proxy({}, { get: (_, m) => {
    if (m === "then") return (ok, no) => Promise.resolve(correr()).then(ok, no);
    return (...a) => {
      if (m === "eq") filtros.push((f) => (f[a[0]] ?? (a[0] === "archivado" ? false : undefined)) === a[1]);
      if (m === "neq") filtros.push((f) => f[a[0]] !== a[1]);
      if (m === "ilike") filtros.push((f) => String(f[a[0]] ?? "").toLowerCase() === a[1].toLowerCase());
      if (m === "limit") tope = a[0];
      if (m === "insert" || m === "upsert") { op = "insertar"; datos = a[0]; }
      if (m === "update") { op = "cambiar"; datos = a[0]; }
      if (m === "single" || m === "maybeSingle") uno = true;
      return q;
    };
  } });
  return q;
}
globalThis.__crear = (_u, clave, o) => {
  const s = leer(o?.global?.headers?.Authorization ?? "");
  const yo = bd.usuarios.find((u) => u.id === s.sub);
  return {
    auth: {
      getUser: async () => ({ data: { user: yo ?? null } }),
      admin: {
        listUsers: async () => ({ data: { users: bd.usuarios } }),
        createUser: async (u) => { const n = { id: "u" + bd.usuarios.length, ...u }; bd.usuarios.push(n); return { data: { user: n }, error: null }; },
        updateUserById: async (id, c) => { assert.equal(c.app_metadata?.permiso_clave, "permiso"); Object.assign(bd.usuarios.find((u) => u.id === id), c); return { error: null }; },
        deleteUser: async (id) => { bd.usuarios = bd.usuarios.filter((u) => u.id !== id); return { error: null }; },
        mfa: { listFactors: async () => ({ data: { factors: [] } }), deleteFactor: async () => ({ error: null }) },
      },
    },
    from: (t) => { assert.equal(clave, "servicio", "las tablas se leen con service_role"); return consulta(t); },
    rpc: async (f, a) => {
      if (f === "emitir_permiso") { assert.equal(clave, "servicio"); return { data: { permiso: "permiso" }, error: null }; } // la regla se prueba en claves.test.mjs
      assert.equal(clave, "anon", `${f} se pregunta con la sesión de la persona, no con service_role`);
      assert.equal(f, "cliente_ve_pagos");
      const m = bd.cliente_usuarios.find((x) => x.user_id === s.sub && x.cliente_id === a.c);
      const c = bd.clientes.find((x) => x.id === a.c);
      return { data: s.aal === "aal2" && Boolean(m?.puede_ver_pagos) && !c.archivado && !c.acceso_pausado, error: null };
    },
  };
};
globalThis.fetch = async (url) => {
  url = String(url);
  assert.match(url, /^https:\/\/api\.mercadopago\.com\//);
  aMercadoPago.push(url);
  const r = url.includes("/users/me") ? { id: 1, site_id: "MLC" } : url.includes("/v1/payments/") ? { id: 9, status: "approved", external_reference: PAGO_A, transaction_amount: 100, currency_id: "CLP" } : { id: "p1", init_point: "https://mp.test/pagar" };
  return new Response(JSON.stringify(r), { status: 200 });
};

const A = "aaaaaaaa-0000-4000-8000-000000000001", B = "aaaaaaaa-0000-4000-8000-000000000002";
const COBRO_A = "bbbbbbbb-0000-4000-8000-000000000001", COBRO_B = "bbbbbbbb-0000-4000-8000-000000000002", PAGO_A = "cccccccc-0000-4000-8000-000000000001";
beforeEach(() => {
  aMercadoPago = [];
  bd = {
    usuarios: [["eq", "equipo"], ["ana", "ana"], ["beto", "beto"], ["carla", "carla"], ["sola", "sola"]].map(([id, n]) => ({ id, email: `${n}@prueba.test`, password: "original" })),
    admins: [{ email: "equipo@prueba.test" }],
    clientes: [{ id: A, email: "ana@prueba.test", moneda: "CLP" }, { id: B, email: "b@prueba.test", moneda: "CLP" }],
    cliente_usuarios: [
      { id: "1", user_id: "ana", cliente_id: A, puede_ver_pagos: true }, { id: "2", user_id: "beto", cliente_id: A, puede_ver_pagos: false },
      { id: "3", user_id: "carla", cliente_id: B, puede_ver_pagos: true }],
    cobros: [{ id: COBRO_A, cliente_id: A, tipo: "unico", monto: 100, moneda: "CLP", estado: "pendiente", numero: 1 }, { id: COBRO_B, cliente_id: B, tipo: "unico", monto: 100, moneda: "CLP", estado: "pendiente", numero: 1 }],
    pagos: [{ id: PAGO_A, cliente_id: A, cobro_id: COBRO_A, monto: 100, estado: "pendiente", tipo: "unico" }],
  };
});
const llamar = async (f, quien, body, aal = "aal2", metodo = "POST") => {
  const r = await fn[f](new Request("http://falso/" + f, { method: metodo, headers: { Authorization: token(quien, aal) }, body: metodo === "GET" ? undefined : JSON.stringify(body) }));
  return { s: r.status, ...(await r.json()) };
};

describe("crear-pago", () => {
  test("el encargado paga un cobro de su empresa", async () => assert.equal((await llamar("crear-pago", "ana", { cobro_id: COBRO_A })).init_point, "https://mp.test/pagar"));
  test("quien no ve pagos, y quien es de otra empresa, reciben lo mismo que si no existiera", async () => {
    for (const [q, c] of [["beto", COBRO_A], ["ana", COBRO_B], ["carla", COBRO_A], ["ana", "no-existe"], ["sola", COBRO_A]]) assert.deepEqual(await llamar("crear-pago", q, { cobro_id: c }), { s: 404, error: "cobro no encontrado" });
    assert.deepEqual(aMercadoPago, []);
  });
  test("mandar cliente_id, monto o tipo no sirve de atajo ni crea cobros", async () => {
    assert.equal((await llamar("crear-pago", "ana", { cobro_id: COBRO_B, cliente_id: A })).s, 404);
    for (const b of [{ tipo: "mensual", monto: 1 }, { tipo: "setup", cliente_id: A }, {}]) assert.equal((await llamar("crear-pago", "ana", b)).s, 400);
    assert.equal(bd.cobros.length, 2);
  });
  test("empresa en pausa o archivada: no", async () => {
    bd.clientes[0].acceso_pausado = true; assert.equal((await llamar("crear-pago", "ana", { cobro_id: COBRO_A })).s, 404);
    bd.clientes[0].acceso_pausado = false; bd.clientes[0].archivado = true; assert.equal((await llamar("crear-pago", "ana", { cobro_id: COBRO_A })).s, 404);
  });
  test("el equipo sigue cobrando por cobro o por cliente", async () => {
    assert.equal((await llamar("crear-pago", "eq", { cobro_id: COBRO_B })).s, 200);
    assert.equal((await llamar("crear-pago", "eq", { cliente_id: B, cobro_id: COBRO_B })).s, 200);
  });
});

test("verificar-pago: solo el encargado de esa empresa o el equipo", async () => {
  assert.equal((await llamar("verificar-pago", "beto", { payment_id: "9" })).s, 403);
  assert.equal((await llamar("verificar-pago", "carla", { payment_id: "9" })).s, 403);
  assert.equal(bd.pagos[0].estado, "pendiente");
  assert.equal((await llamar("verificar-pago", "ana", { payment_id: "9" })).estado, "pagado");
  assert.equal((await llamar("verificar-pago", "eq", { payment_id: "9" })).s, 200);
});

test("sin el código de 2 pasos ninguna responde, tampoco al equipo", async () => {
  for (const f of Object.keys(fn)) {
    if (f === "enviar-correos") continue; // pide RESEND_API_KEY antes de mirar la sesión
    const r = await llamar(f, "eq", { cobro_id: COBRO_A, payment_id: "9", email: "x@prueba.test", proveedor: "x", accion: f === "gestionar-suscripcion" ? "pausar" : "crear" }, "aal1");
    assert.equal(r.s, 403, f); assert.match(r.error, /2 pasos/, f);
  }
  assert.equal((await llamar("crear-pago", "ana", { cobro_id: COBRO_A }, "aal1")).s, 403);
});

test("funciones del equipo: un cliente con 2FA recibe 403", async () => {
  for (const f of ["crear-acceso", "gestionar-suscripcion", "revelar-credencial", "cerebro-token", "crear-plan-suscripcion"]) assert.equal((await llamar(f, "ana", { email: "x@prueba.test", rol: "equipo", accion: "crear" })).s, 403, f);
});

describe("crear-acceso", () => {
  const de = (e) => bd.usuarios.find((u) => u.email === e);
  test("persona nueva: cuenta + membresía, sin pagos salvo que se pida", async () => {
    const r = await llamar("crear-acceso", "eq", { email: "Nueva@prueba.test", rol: "cliente", accion: "crear", cliente_id: A, nombre: "Nueva" });
    assert.ok(r.clave); assert.equal(r.nuevo, true);
    const m = bd.cliente_usuarios.at(-1); assert.deepEqual([m.user_id, m.cliente_id, m.puede_ver_pagos, m.creado_por], [de("nueva@prueba.test").id, A, false, "equipo@prueba.test"]);
  });
  test("persona que ya entra a otra empresa: se suma y NO se le cambia la clave", async () => {
    const r = await llamar("crear-acceso", "eq", { email: "carla@prueba.test", rol: "cliente", accion: "crear", cliente_id: A, puede_ver_pagos: false });
    assert.equal(r.clave, null); assert.equal(de("carla@prueba.test").password, "original"); assert.equal(bd.cliente_usuarios.length, 4);
  });
  test("repetida, empresa archivada, correo del equipo y cliente→equipo: error y nada cambia", async () => {
    bd.clientes[1].archivado = true;
    for (const [b, s] of [[{ email: "beto@prueba.test", cliente_id: A }, 409], [{ email: "x@prueba.test", cliente_id: B }, 404], [{ email: "equipo@prueba.test", cliente_id: A }, 400], [{ email: "beto@prueba.test", rol: "equipo" }, 400], [{ email: "sola@prueba.test", cliente_id: A, accion: "restablecer" }, 404]])
      assert.equal((await llamar("crear-acceso", "eq", { rol: "cliente", accion: "crear", ...b })).s, s, b.email);
    assert.equal(bd.cliente_usuarios.length, 3); assert.equal(bd.admins.length, 1); assert.ok(bd.usuarios.every((u) => u.password === "original"));
  });
  test("restablecer: clave nueva para quien es de la empresa", async () => {
    assert.ok((await llamar("crear-acceso", "eq", { email: "beto@prueba.test", rol: "cliente", accion: "restablecer", cliente_id: A })).clave);
    assert.notEqual(de("beto@prueba.test").password, "original"); assert.equal(bd.cliente_usuarios.length, 3);
  });
  test("quitar: borra la cuenta solo si no le queda ninguna empresa, y nunca una del equipo", async () => {
    assert.equal((await llamar("crear-acceso", "eq", { email: "ana@prueba.test", accion: "quitar" })).quitado, false); assert.ok(de("ana@prueba.test"));
    assert.equal((await llamar("crear-acceso", "eq", { email: "sola@prueba.test", accion: "quitar" })).quitado, true); assert.equal(de("sola@prueba.test"), undefined);
    assert.equal((await llamar("crear-acceso", "eq", { email: "equipo@prueba.test", accion: "quitar" })).s, 400);
  });
  test("portal anterior (sin cliente_id): usa la ficha con ese correo", async () => {
    const r = await llamar("crear-acceso", "eq", { email: "b@prueba.test", rol: "cliente", accion: "crear" });
    assert.ok(r.clave); assert.deepEqual([bd.cliente_usuarios.at(-1).cliente_id, bd.cliente_usuarios.at(-1).puede_ver_pagos], [B, true]);
    assert.equal((await llamar("crear-acceso", "eq", { email: "desconocida@prueba.test", rol: "cliente", accion: "crear" })).s, 404);
  });
});
