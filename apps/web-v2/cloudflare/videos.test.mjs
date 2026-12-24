import assert from "node:assert/strict";
import { test } from "node:test";
import { PARTE as MB, leerRango, responderVideo } from "./videos.mjs";

// Pieza propia de Workers que Node no trae.
globalThis.FixedLengthStream = class extends TransformStream {
  constructor() {
    super();
  }
};

const TOTAL = 3 * MB + 1000;
const VIDEO = Uint8Array.from({ length: TOTAL }, (_, i) => i % 251);

function pedir(cabeceras = {}, { method = "GET", status = 200, ruta = "/a.mp4" } = {}) {
  const env = {
    ASSETS: {
      async fetch(request) {
        assert.equal(request.headers.get("Range"), null, "Assets no debe recibir Range");
        const parte = /^\/tramos\/a\.mp4\/(\d+)\.bin$/.exec(new URL(request.url).pathname);
        if (parte) {
          const i = Number(parte[1]);
          assert.ok(i * MB < TOTAL, "no debe pedir partes inexistentes");
          return new Response(VIDEO.slice(i * MB, (i + 1) * MB));
        }
        const cuerpo = new URL(request.url).pathname === "/chico.mp4" ? VIDEO.slice(0, 1000) : VIDEO;
        // Sin Content-Length, como puede ocurrir en producción.
        return new Response(status === 200 && request.method === "GET" ? cuerpo : null, {
          status,
          headers: { "Content-Type": "video/mp4", ETag: '"v1"' },
        });
      },
    },
  };
  const request = new Request("https://x.test" + ruta, { method, headers: cabeceras });
  return responderVideo(request, env, { "/a.mp4": TOTAL, "/chico.mp4": 1000 });
}
const bytes = async (r) => new Uint8Array(await r.arrayBuffer());
const fin = TOTAL - 1;

for (const [rango, desde, hasta] of [
  ["bytes=0-1", 0, 1],
  ["bytes=0-", 0, fin],
  [`bytes=0-${fin}`, 0, fin],
  ["bytes=300-499", 300, 499],
  [`bytes=0-${MB - 1}`, 0, MB - 1],
  [`bytes=0-${MB}`, 0, MB],
  [`bytes=${MB}-${2 * MB}`, MB, 2 * MB],
  [`bytes=${MB + 7}-${3 * MB + 9}`, MB + 7, 3 * MB + 9],
  ["bytes=5-", 5, fin],
  [`bytes=${fin}-`, fin, fin],
  [`bytes=${fin - 9}-${TOTAL * 2}`, fin - 9, fin],
  ["bytes=-10", fin - 9, fin],
  [`bytes=-${TOTAL * 2}`, 0, fin],
]) {
  test(rango, async () => {
    const r = await pedir({ Range: rango });
    assert.equal(r.status, 206);
    assert.equal(r.headers.get("Content-Range"), `bytes ${desde}-${hasta}/${TOTAL}`);
    assert.equal(r.headers.get("Content-Length"), String(hasta - desde + 1));
    assert.equal(r.headers.get("X-Content-Type-Options"), "nosniff");
    assert.ok(Buffer.from(await bytes(r)).equals(Buffer.from(VIDEO.subarray(desde, hasta + 1))));
  });
}

test("fuera del archivo", async () => {
  const r = await pedir({ Range: `bytes=${TOTAL}-` });
  assert.equal(r.status, 416);
  assert.equal(r.headers.get("Content-Range"), `bytes */${TOTAL}`);
});

for (const rango of ["bytes=0-1,5-6", "bytes=9-3", "bytes=-", "otra=0-1"]) {
  test(`se ignora ${rango}`, async () => {
    const r = await pedir({ Range: rango });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get("Content-Range"), null);
    assert.equal((await bytes(r)).length, TOTAL);
  });
}

test("un video chico sale del original", async () => {
  const r = await pedir({ Range: "bytes=10-19" }, { ruta: "/chico.mp4" });
  assert.equal(r.headers.get("Content-Range"), "bytes 10-19/1000");
  assert.deepEqual(await bytes(r), VIDEO.slice(10, 20));
});

test("un video que no está en la lista se entrega completo", async () => {
  assert.equal((await pedir({ Range: "bytes=0-1" }, { ruta: "/otro.mp4" })).status, 200);
});

test("sin Range entrega todo y anuncia los tramos", async () => {
  const r = await pedir();
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("Accept-Ranges"), "bytes");
  assert.equal((await bytes(r)).length, TOTAL);
});

test("If-Range: tramo si no cambió, completo si cambió", async () => {
  assert.equal((await pedir({ Range: "bytes=0-1", "If-Range": '"v1"' })).status, 206);
  assert.equal((await pedir({ Range: "bytes=0-1", "If-Range": '"v0"' })).status, 200);
});

test("HEAD, 304 y 404 no se convierten en tramos", async () => {
  assert.equal((await pedir({ Range: "bytes=0-1" }, { method: "HEAD" })).status, 200);
  assert.equal((await pedir({ Range: "bytes=0-1" }, { status: 304 })).status, 304);
  assert.equal((await pedir({ Range: "bytes=0-1" }, { status: 404 })).status, 404);
});

test("archivo vacío", () => assert.equal(leerRango("bytes=0-1", 0), "fuera"));
