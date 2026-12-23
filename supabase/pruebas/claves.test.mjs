/**
 * Ninguna contraseña cambia sin un código 2FA verificado justo antes.
 *
 * Corren de verdad: las migraciones (Postgres local) y las Edge Functions `cambiar-clave` y `crear-acceso`.
 * Supabase Auth es una imitación que sigue su código público (github.com/supabase/auth, api/user.go, admin.go y mfa.go):
 * mismas reglas de aal2, mismo orden de escrituras y una sola transacción por llamada. Lo que solo se puede comprobar
 * con un Supabase real está anotado en docs/DASHBOARD_CLIENTES.md.
 */
import { test, describe, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { PASOS, aplicar, baseComoProduccion, datosAntes, datosDespues, E, P } from "./base.mjs";

const FALSO = "data:text/javascript," + encodeURIComponent("export const createClient = (...a) => globalThis.__crear(...a);");
registerHooks({ resolve: (e, c, sig) => e.startsWith("https://esm.sh/") ? { url: FALSO, shortCircuit: true } : sig(e, c) });
let db, handler;
globalThis.Deno = { env: { get: (k) => ({ SUPABASE_URL: "http://falso", SUPABASE_ANON_KEY: "anon", SUPABASE_SERVICE_ROLE_KEY: "servicio" })[k] }, serve: (h) => { handler = h; } };
const fn = {};
for (const f of ["cambiar-clave", "crear-acceso"]) { await import(`../functions/${f}/index.ts`); fn[f] = handler; }

const CODIGO = "482913", ORIGINAL = "clave-original-1", NUEVA = "clave-nueva-secreta-2";
const q = async (sql, p) => (await db.query(sql, p)).rows;
const uno = async (sql, p) => (await q(sql, p))[0];
const enTx = async (f) => { await db.exec("begin"); try { const r = await f(); await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); throw e; } };

/* ── Supabase Auth de mentira ─────────────────────────────────────────────────────────────────── */
const token = (s) => "Bearer x." + Buffer.from(JSON.stringify(s)).toString("base64url") + ".x";
const leer = (a) => { try { return JSON.parse(Buffer.from(a.split(".")[1], "base64url").toString()); } catch { return {}; } };
/** Una sesión nueva: con clave, o con el enlace/código que llega al correo (recuperación). Siempre nace en aal1. */
async function entrar(persona, metodo = "password") {
  const { id } = await uno("insert into auth.sessions (user_id, aal) values ($1, 'aal1') returning id", [persona.id]);
  await q("insert into auth.mfa_amr_claims values ($1, $2, clock_timestamp(), clock_timestamp())", [id, metodo]);
  return { sub: persona.id, email: persona.email, role: "authenticated", session_id: id, aal: "aal1" };
}
/** challenge + verify (mfa.go): si el código es malo el desafío queda sin verificar. */
async function verificar(s, codigo) {
  const f = await uno("select id from auth.mfa_factors where user_id = $1 and factor_type = 'totp' order by (status = 'verified') desc", [s.sub]);
  const c = await uno("insert into auth.mfa_challenges (factor_id) values ($1) returning id", [f.id]);
  if (codigo !== CODIGO) return { error: { code: "mfa_verification_failed", message: "Invalid TOTP code entered" } };
  await enTx(async () => {
    await q("update auth.mfa_challenges set verified_at = clock_timestamp() where id = $1", [c.id]);
    await q("update auth.mfa_factors set status = 'verified' where id = $1 and status <> 'verified'", [f.id]);
    await q("insert into auth.mfa_amr_claims values ($1, 'totp', clock_timestamp(), clock_timestamp()) on conflict (session_id, authentication_method) do update set updated_at = excluded.updated_at", [s.session_id]);
    await q("update auth.sessions set aal = 'aal2' where id = $1", [s.session_id]);
  });
  s.aal = "aal2"; return { error: null };
}
const conMfa = async (id) => (await q("select 1 from auth.mfa_factors where user_id = $1 and status = 'verified'", [id])).length > 0;
/** PUT /user (user.go): con 2FA activo exige aal2, pero no que sea reciente. */
async function putUser(s, { password, data }) {
  if (password && await conMfa(s.sub) && s.aal !== "aal2") throw new Error("insufficient_aal");
  await enTx(async () => {
    if (password) {
      await q("update auth.users set encrypted_password = $2 where id = $1", [s.sub, "hash:" + password]);
      await q("delete from auth.sessions where user_id = $1 and id <> $2", [s.sub, s.session_id]);
    }
    if (data) await q("update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}') || $2 where id = $1", [s.sub, data]);
  });
}
/** PUT /admin/users/{id} (admin.go): primero la clave, después los metadatos, todo en una transacción. */
let rechazo = null; // para simular que Auth no acepta la clave
async function adminUpdate(id, c) {
  if (rechazo) return { error: rechazo };
  try {
    await enTx(async () => {
      if (c.password) { await q("update auth.users set encrypted_password = $2 where id = $1", [id, "hash:" + c.password]); await q("delete from auth.sessions where user_id = $1", [id]); }
      if (c.app_metadata) await q("update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}') || $2 where id = $1", [id, c.app_metadata]);
      if (c.user_metadata) await q("update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}') || $2 where id = $1", [id, c.user_metadata]);
    });
    return { error: null };
  } catch (e) { return { error: { message: e.message, code: "unexpected_failure" } }; }
}
const clave = async (p) => (await uno("select encrypted_password c from auth.users where id = $1", [p.id])).c;

/** Lo mínimo de supabase-js que usan las dos funciones, contra la base de verdad. */
function tabla(t) {
  const w = [], v = []; let insertar = null, unica = false;
  const correr = async () => {
    try {
      if (insertar) { const k = Object.keys(insertar); return { data: await q(`insert into public.${t} (${k}) values (${k.map((_, i) => "$" + (i + 1))}) returning *`, Object.values(insertar)), error: null }; }
      const r = await q(`select * from public.${t} ${w.length ? "where " + w.join(" and ") : ""}`, v);
      return { data: unica ? r[0] ?? null : r, error: null };
    } catch (error) { return { data: null, error }; }
  };
  const c = new Proxy({}, { get: (_, m) => m === "then" ? (ok, no) => correr().then(ok, no) : (...a) => {
    if (m === "eq" || m === "ilike") { v.push(a[1]); w.push(`${a[0]} ${m === "eq" ? "=" : "ilike"} $${v.length}`); }
    if (m === "insert") insertar = a[0];
    if (m === "maybeSingle") unica = true;
    return c;
  } });
  return c;
}
const llamadasLog = [];
globalThis.__crear = (_u, llave, o) => {
  const s = leer(o?.global?.headers?.Authorization ?? "");
  return {
    from: (t) => { assert.equal(llave, "servicio"); return tabla(t); },
    rpc: async (f, a) => {
      const k = Object.keys(a);
      try { return { data: (await enTx(async () => { await db.exec(`set local role ${llave === "servicio" ? "service_role" : "authenticated"}`); return uno(`select public.${f}(${k.map((x, i) => `${x} => $${i + 1}`)}) r`, Object.values(a)); })).r, error: null }; }
      catch (error) { return { data: null, error }; }
    },
    auth: {
      // Como Auth: el token deja de servir cuando su sesión se cerró.
      getUser: async () => ({ data: { user: (await uno("select u.id, u.email from auth.users u join auth.sessions s on s.user_id = u.id where s.id = $1", [s.session_id ?? null])) ?? null } }),
      signInWithPassword: async ({ email, password }) => {
        const u = await uno("select id, email from auth.users where email = $1 and encrypted_password = $2", [email, "hash:" + password]);
        return u ? { data: { session: await entrar(u) } } : { data: { session: null }, error: { message: "Invalid login credentials" } };
      },
      signOut: async () => ({}),
      admin: {
        listUsers: async () => ({ data: { users: await q("select id, email, raw_user_meta_data user_metadata from auth.users") } }),
        createUser: async (u) => ({ data: { user: await uno("insert into auth.users (email, encrypted_password, raw_user_meta_data) values ($1, $2, $3) returning id, email", [u.email, "hash:" + u.password, u.user_metadata]) }, error: null }),
        updateUserById: adminUpdate,
        deleteUser: async (id) => { await q("delete from auth.users where id = $1", [id]); return { error: null }; },
        mfa: {
          listFactors: async ({ userId }) => ({ data: { factors: await q("select id from auth.mfa_factors where user_id = $1", [userId]) } }),
          deleteFactor: async ({ id }) => { try { await q("delete from auth.mfa_factors where id = $1", [id]); return { error: null }; } catch (error) { return { error }; } },
        },
      },
    },
  };
};

/* ── Lo que hace el portal ────────────────────────────────────────────────────────────────────── */
const pedir = (s) => enTx(async () => {
  await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(s)]); await db.exec("set local role authenticated");
  return (await uno("select public.pedir_confirmacion_2fa() r")).r;
});
const llamar = async (f, s, body) => { const r = await fn[f](new Request("http://falso/" + f, { method: "POST", headers: { Authorization: token(s) }, body: JSON.stringify(body) })); return { s: r.status, ...(await r.json()) }; };
const confirmar = async (s, codigo = CODIGO) => { assert.equal(await pedir(s), "ok"); return verificar(s, codigo); };
const abierta = async (p) => { const s = await entrar(p); await verificar(s, CODIGO); return s; };
const restablecer = { email: P.beto.email, rol: "cliente", accion: "restablecer", cliente_id: E.A };

before(async () => {
  db = await baseComoProduccion(); await datosAntes(db);
  for (const f of PASOS) { await aplicar(db, f); if (f.startsWith("20261225e")) await datosDespues(db); }
  for (const m of ["log", "error", "warn"]) { const o = console[m]; console[m] = (...a) => { llamadasLog.push(a.join(" ")); if (process.env.VER) o(...a); }; }
});
beforeEach(async () => {
  await db.exec("set session_replication_role = replica; delete from auth.mfa_challenges; delete from auth.mfa_factors; delete from auth.mfa_amr_claims; delete from auth.sessions; delete from public.permisos_sensibles; delete from public.confirmaciones_2fa;");
  await q("update auth.users set encrypted_password = $1, raw_app_meta_data = '{}', raw_user_meta_data = '{\"cambiar_clave\": true}'", ["hash:" + ORIGINAL]);
  await db.exec("set session_replication_role = origin");
  for (const p of [P.ana, P.beto, P.equipo]) await q("insert into auth.mfa_factors (user_id, status, factor_type) values ($1, 'verified', 'totp')", [p.id]);
});

describe("cambiar la contraseña propia", () => {
  for (const [quien, p] of [["cliente", P.ana], ["equipo", P.equipo]]) {
    test(`${quien} · sesión sin 2FA (aal1): bloqueado por la función, por Auth y al pedir la confirmación`, async () => {
      const s = await entrar(p);
      assert.equal((await llamar("cambiar-clave", s, { clave: NUEVA })).s, 403);
      await assert.rejects(putUser(s, { password: NUEVA }), /insufficient_aal/);
      await assert.rejects(pedir(s), /2 pasos/);
      assert.equal(await clave(p), "hash:" + ORIGINAL);
    });
    test(`${quien} · sesión abierta con 2FA pero sin confirmar ahora: bloqueado por la función y por llamada directa a Auth`, async () => {
      const s = await abierta(p);
      const r = await llamar("cambiar-clave", s, { clave: NUEVA }); assert.deepEqual([r.s, r.motivo], [403, "falta_confirmacion"]);
      await assert.rejects(putUser(s, { password: NUEVA }), /código de 2 pasos/);
      assert.equal(await clave(p), "hash:" + ORIGINAL);
    });
    test(`${quien} · código válido: cambia, y cierra todas las sesiones`, async () => {
      const s = await abierta(p), otra = await abierta(p);
      assert.equal((await confirmar(s)).error, null);
      assert.deepEqual(await llamar("cambiar-clave", s, { clave: NUEVA }), { s: 200, ok: true });
      assert.equal(await clave(p), "hash:" + NUEVA);
      assert.equal((await llamar("cambiar-clave", otra, { clave: "otra-mas-1234" })).s, 401);
      assert.equal((await uno("select raw_user_meta_data m from auth.users where id = $1", [p.id])).m.cambiar_clave, false);
    });
  }
  test("código incorrecto: no cambia, y pedir la confirmación sin verificarla tampoco sirve", async () => {
    const s = await abierta(P.ana);
    assert.equal((await confirmar(s, "111111")).error.code, "mfa_verification_failed");
    assert.equal((await llamar("cambiar-clave", s, { clave: NUEVA })).motivo, "falta_confirmacion");
    assert.equal(await clave(P.ana), "hash:" + ORIGINAL);
  });
  test("un código verificado ANTES de pedir la confirmación no cuenta", async () => {
    const s = await abierta(P.ana); await verificar(s, CODIGO); await pedir(s);
    assert.equal((await llamar("cambiar-clave", s, { clave: NUEVA })).motivo, "falta_confirmacion");
  });
  test("confirmación vencida: pide un código nuevo", async () => {
    const s = await abierta(P.ana); await confirmar(s);
    await db.exec("update public.confirmaciones_2fa set pedida_en = now() - interval '3 minutes'");
    const r = await llamar("cambiar-clave", s, { clave: NUEVA }); assert.deepEqual([r.s, r.motivo], [403, "confirmacion_vencida"]); assert.match(r.error, /venció/);
  });
  test("cada confirmación sirve una sola vez", async () => {
    const s = await abierta(P.equipo); await confirmar(s);
    assert.equal((await llamar("crear-acceso", s, restablecer)).s, 200);
    assert.equal((await llamar("crear-acceso", s, restablecer)).motivo, "falta_confirmacion");
  });
  test("la confirmación de una sesión no sirve en otra, ni para otra persona", async () => {
    const s = await abierta(P.ana), otra = await abierta(P.ana); await confirmar(s);
    assert.equal((await llamar("cambiar-clave", otra, { clave: NUEVA })).motivo, "falta_confirmacion");
    assert.deepEqual((await uno("select public.emitir_permiso($1, $2, 'cambiar_clave', $2) r", [s.session_id, P.beto.id])).r, { error: "falta_confirmacion" });
  });
  test("cinco códigos incorrectos: espera, aunque los haya probado directo contra Auth; a los 15 minutos vuelve", async () => {
    const s = await abierta(P.ana);
    for (let i = 0; i < 5; i++) await verificar(s, "000000");
    assert.equal(await pedir(s), "demasiados_intentos");
    assert.equal(await pedir(await abierta(P.beto)), "ok");
    await db.exec("update auth.mfa_challenges set created_at = now() - interval '16 minutes'");
    assert.equal(await pedir(s), "ok");
  });
  test("reglas de la clave: corta, conocida, demasiado larga o igual a la actual", async () => {
    const s = await abierta(P.ana);
    for (const c of ["corta", "condor-inicio-2026", "x".repeat(73), ""]) assert.equal((await llamar("cambiar-clave", s, { clave: c })).s, 400);
    await confirmar(s);
    assert.match((await llamar("cambiar-clave", s, { clave: ORIGINAL })).error, /distinta/);
  });
});

describe("el equipo cambia la clave de otra persona", () => {
  test("sin confirmar con SU código: bloqueado, y nada queda escrito", async () => {
    const s = await abierta(P.equipo), antes = (await q("select 1 from public.admins")).length;
    for (const b of [restablecer, { email: "nueva@prueba.test", rol: "cliente", accion: "crear", cliente_id: E.A }, { email: "nueva@prueba.test", rol: "equipo", accion: "crear" }, { email: P.beto.email, accion: "reiniciar_2fa" }]) {
      const r = await llamar("crear-acceso", s, b); assert.deepEqual([r.s, r.motivo], [403, "falta_confirmacion"], JSON.stringify(b));
    }
    assert.equal((await q("select 1 from auth.users where email = 'nueva@prueba.test'")).length, 0);
    assert.equal((await q("select 1 from public.admins")).length, antes);
    assert.equal(await clave(P.beto), "hash:" + ORIGINAL); assert.ok(await conMfa(P.beto.id));
  });
  test("sesión aal1: bloqueado", async () => assert.equal((await llamar("crear-acceso", await entrar(P.equipo), restablecer)).s, 403));
  test("con su código: entrega una temporal y queda registrado quién fue", async () => {
    const s = await abierta(P.equipo); await confirmar(s);
    const r = await llamar("crear-acceso", s, restablecer); assert.equal(r.s, 200);
    assert.equal(await clave(P.beto), "hash:" + r.clave);
    const p = await uno("select accion, actor, objetivo, usado_en from public.permisos_sensibles"); assert.deepEqual([p.accion, p.actor, p.objetivo], ["cambiar_clave", P.equipo.id, P.beto.id]); assert.ok(p.usado_en);
  });
  test("el código que confirma la persona afectada no le sirve al equipo", async () => {
    const s = await abierta(P.equipo); await confirmar(await abierta(P.beto));
    assert.equal((await llamar("crear-acceso", s, restablecer)).motivo, "falta_confirmacion");
  });
  test("un cliente con su código confirmado no obtiene permiso sobre otra cuenta ni para reiniciar un 2FA", async () => {
    for (const [accion, objetivo] of [["cambiar_clave", P.beto.id], ["reiniciar_2fa", P.ana.id], ["crear_acceso", null]]) {
      const s = await abierta(P.ana); await confirmar(s);
      assert.deepEqual((await uno("select public.emitir_permiso($1, $2, $3, $4) r", [s.session_id, P.ana.id, accion, objetivo])).r, { error: "no_autorizado" });
    }
  });
  test("la API de administración sin permiso, con uno ajeno, vencido o usado: bloqueada", async () => {
    const permiso = async (accion, objetivo, extra = "") => (await uno(`insert into public.permisos_sensibles (accion, actor, objetivo${extra && ", vence_en"}) values ($1, $2, $3${extra}) returning id`, [accion, P.equipo.id, objetivo])).id;
    const malos = [undefined, "no-es-uuid", crypto.randomUUID(), await permiso("cambiar_clave", P.ana.id), await permiso("reiniciar_2fa", P.beto.id), await permiso("cambiar_clave", P.beto.id, ", now() - interval '1 second'")];
    for (const id of malos) assert.match((await adminUpdate(P.beto.id, { password: NUEVA, app_metadata: { permiso_clave: id } })).error.message, /2 pasos/, String(id));
    const bueno = await permiso("cambiar_clave", P.beto.id);
    assert.equal((await adminUpdate(P.beto.id, { password: NUEVA, app_metadata: { permiso_clave: bueno } })).error, null);
    assert.ok((await adminUpdate(P.beto.id, { password: "otra-mas-1234" })).error, "el permiso anterior sigue en los metadatos, pero ya se usó");
    assert.equal(await clave(P.beto), "hash:" + NUEVA);
  });
});

describe("recuperación de contraseña (enlace o código al correo)", () => {
  test("cuenta con 2FA: el enlace deja la sesión en aal1 y no alcanza", async () => {
    const s = await entrar(P.ana, "recovery");
    await assert.rejects(putUser(s, { password: NUEVA }), /insufficient_aal/);
    assert.equal((await llamar("cambiar-clave", s, { clave: NUEVA })).s, 403);
  });
  test("cuenta con 2FA: enlace y código de la app al entrar tampoco, si no confirma en el momento", async () => {
    const s = await entrar(P.ana, "recovery"); await verificar(s, CODIGO);
    await assert.rejects(putUser(s, { password: NUEVA }), /2 pasos/);
    assert.equal(await clave(P.ana), "hash:" + ORIGINAL);
  });
  test("cuenta SIN 2FA: Auth lo permitiría; la base lo bloquea hasta que active su 2FA y confirme", async () => {
    await db.exec(`delete from auth.mfa_factors where user_id = '${P.nadie.id}'`);
    const s = await entrar(P.nadie, "recovery");
    await assert.rejects(putUser(s, { password: NUEVA }), /2 pasos/);
    await q("insert into auth.mfa_factors (user_id, status, factor_type) values ($1, 'unverified', 'totp')", [P.nadie.id]);
    await verificar(s, CODIGO); assert.equal(s.aal, "aal2");
    await assert.rejects(putUser(s, { password: NUEVA }), /2 pasos/);
    await confirmar(s); assert.equal((await llamar("cambiar-clave", s, { clave: NUEVA })).s, 200);
  });
  test("quien olvidó su clave: entra con el código del correo, confirma con su app y la cambia", async () => {
    const s = await entrar(P.ana, "otp"); await verificar(s, CODIGO); await confirmar(s);
    assert.equal((await llamar("cambiar-clave", s, { clave: NUEVA })).s, 200);
  });
});

describe("una sesión abierta no puede cambiar de app autenticadora para confirmarse sola", () => {
  test("no borra su 2FA activo; sí un intento a medias", async () => {
    await assert.rejects(q("delete from auth.mfa_factors where user_id = $1", [P.ana.id]), /solo lo reinicia el equipo/);
    const f = await uno("insert into auth.mfa_factors (user_id, status, factor_type) values ($1, 'unverified', 'totp') returning id", [P.ana.id]);
    await assert.rejects(q("update auth.mfa_factors set status = 'verified' where id = $1", [f.id]), /ya tiene su 2FA/);
    await q("delete from auth.mfa_factors where id = $1", [f.id]);
  });
  test("el equipo lo reinicia con su código, y la persona puede activar otro", async () => {
    const s = await abierta(P.equipo); await confirmar(s);
    assert.deepEqual(await llamar("crear-acceso", s, { email: P.beto.email, accion: "reiniciar_2fa" }), { s: 200, ok: true, borrados: 1 });
    await q("insert into auth.mfa_factors (user_id, status, factor_type) values ($1, 'verified', 'totp')", [P.beto.id]);
  });
  test("emergencia por SQL (documentada): reinicia el 2FA de quien quedó afuera", async () => {
    await q("insert into public.permisos_sensibles (accion, actor, objetivo) select 'reiniciar_2fa', id, id from auth.users where email = $1", [P.equipo.email]);
    await q("delete from auth.mfa_factors where user_id = (select id from auth.users where email = $1)", [P.equipo.email]);
    assert.equal(await conMfa(P.equipo.id), false);
  });
  test("borrar una cuenta completa sigue funcionando", async () => {
    const { id } = await uno("insert into auth.users (email) values ('temporal@prueba.test') returning id");
    await q("insert into auth.mfa_factors (user_id, status, factor_type) values ($1, 'verified', 'totp')", [id]);
    await q("delete from auth.users where id = $1", [id]);
  });
});

describe("no se rompe ni se filtra nada", () => {
  test("lo que no es la contraseña se sigue guardando (entrar, metadatos, correo confirmado)", async () => {
    await putUser(await abierta(P.ana), { data: { tema: "oscuro" } });
    await q("update auth.users set last_sign_in_at = now(), email_confirmed_at = now(), encrypted_password = encrypted_password where id = $1", [P.ana.id]);
  });
  test("desde el navegador no se leen ni se fabrican permisos", async () => {
    const s = await abierta(P.ana);
    for (const rol of ["anon", "authenticated"]) for (const sql of ["select * from public.permisos_sensibles", "select * from public.confirmaciones_2fa", `insert into public.permisos_sensibles (accion, actor, objetivo) values ('cambiar_clave', '${P.ana.id}', '${P.ana.id}')`, `select public.emitir_permiso('${s.session_id}', '${P.ana.id}', 'cambiar_clave', '${P.ana.id}')`])
      await assert.rejects(enTx(async () => { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(s)]); await db.exec("set local role " + rol); await q(sql); }), /permission denied/, sql);
  });
  test("si Auth rechaza la clave: mensaje claro, la anterior sigue sirviendo y no se escribe en el log", async () => {
    const s = await abierta(P.ana);
    try {
      for (const [code, patron] of [["weak_password", /débil/], ["unexpected_failure", /No se pudo cambiar/]]) {
        rechazo = { code, message: "rechazada: " + NUEVA }; await confirmar(s);
        const r = await llamar("cambiar-clave", s, { clave: NUEVA }); assert.match(r.error, patron); assert.ok(!r.error.includes(NUEVA));
      }
    } finally { rechazo = null; }
    assert.equal(await clave(P.ana), "hash:" + ORIGINAL); assert.ok(!llamadasLog.some((l) => l.includes(NUEVA)));
  });
  test("ni claves ni códigos en los logs de las funciones ni en ninguna tabla pública", async () => {
    const s = await abierta(P.equipo); await confirmar(s); const r = await llamar("crear-acceso", s, restablecer);
    const a = await abierta(P.ana); await confirmar(a); await llamar("cambiar-clave", a, { clave: NUEVA });
    const secretos = [NUEVA, ORIGINAL, CODIGO, r.clave];
    assert.ok(llamadasLog.length > 0);
    for (const x of secretos) assert.ok(!llamadasLog.some((l) => l.includes(x)));
    for (const { t } of await q("select relname::text t from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'")) {
      const { txt } = await uno(`select coalesce(string_agg(x::text, ' '), '') txt from public."${t}" x`);
      for (const x of secretos) assert.ok(!txt.includes(x), t);
    }
  });
});
