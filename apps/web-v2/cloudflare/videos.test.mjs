import assert from "node:assert/strict";
import { test } from "node:test";
import { leerRango, responderVideo } from "./videos.mjs";

const VIDEO = Uint8Array.from({ length: 1000 }, (_, i) => i % 251);

function pedir(cabeceras = {}, { conTamano = true, method = "GET", status = 200 } = {}) {
  const env = {
    ASSETS: {
      async fetch(request) {
        assert.equal(request.headers.get("Range"), null, "Assets no debe recibir Range");
        const headers = { "Content-Type": "video/mp4", ETag: '"v1"' };
        if (conTamano) headers["Content-Length"] = "1000";
        return new Response(status === 200 && method === "GET" ? VIDEO : null, { status, headers });
      },
    },
  };
  return responderVideo(new Request("https://x.test/a.mp4", { method, headers: cabeceras }), env);
}
const bytes = async (r) => new Uint8Array(await r.arrayBuffer());

for (const conTamano of [true, false]) {
  const caso = conTamano ? "con Content-Length" : "sin Content-Length";
  for (const [rango, desde, hasta] of [
    ["bytes=0-1", 0, 1],
    ["bytes=0-", 0, 999],
    ["bytes=0-999", 0, 999],
    ["bytes=300-499", 300, 499],
    ["bytes=900-5000", 900, 999],
    ["bytes=-10", 990, 999],
    ["bytes=-5000", 0, 999],
  ]) {
    test(`${rango} ${caso}`, async () => {
      const r = await pedir({ Range: rango }, { conTamano });
      assert.equal(r.status, 206);
      assert.equal(r.headers.get("Content-Range"), `bytes ${desde}-${hasta}/1000`);
      assert.equal(r.headers.get("Content-Length"), String(hasta - desde + 1));
      assert.equal(r.headers.get("X-Content-Type-Options"), "nosniff");
      assert.deepEqual(await bytes(r), VIDEO.slice(desde, hasta + 1));
    });
  }

  test(`fuera del archivo ${caso}`, async () => {
    const r = await pedir({ Range: "bytes=1000-" }, { conTamano });
    assert.equal(r.status, 416);
    assert.equal(r.headers.get("Content-Range"), "bytes */1000");
  });

  for (const rango of ["bytes=0-1,5-6", "bytes=9-3", "bytes=-", "otra=0-1"]) {
    test(`se ignora ${rango} ${caso}`, async () => {
      const r = await pedir({ Range: rango }, { conTamano });
      assert.equal(r.status, 200);
      assert.equal(r.headers.get("Content-Range"), null);
      assert.equal((await bytes(r)).length, 1000);
    });
  }
}

test("sin Range entrega todo y anuncia los tramos", async () => {
  const r = await pedir();
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("Accept-Ranges"), "bytes");
  assert.equal((await bytes(r)).length, 1000);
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
