"use strict";
// Incarico 8 punto B: il dispositivo bersaglio e' un iPhone e Safari chiede
// i file audio con l'header Range aspettandosi 206; un worker che risponde
// 200 intero dalla cache fa fallire la riproduzione su iOS.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { abs, makeSw, makeFetch, req, fileRes } = require("./sw-realm.js");

const A = "audio/sa/a.mp3";
const BYTES = Array.from({ length: 250 }, (_, i) => i); // 250 byte, valori = offset

// worker con a.mp3 gia' in cache: la rete non serve (e se venisse usata i
// test con fetchCheUrlama lo fanno scoppiare)
function swWithCachedFile(fetchImpl) {
  const sw = makeSw(fetchImpl);
  return sw.caches.open("cvg-audio").then((c) => c.put(A, fileRes(BYTES))).then(() => sw);
}
const urlillaSeChiamata = makeFetch(() => { throw new Error("rete inattesa"); });

test("B: bytes=0-1 su file in cache torna 206 con 2 byte e Content-Range", async () => {
  const sw = await swWithCachedFile(urlillaSeChiamata);
  const res = await sw.fireFetch(req(A, { range: "bytes=0-1" }));
  assert.equal(res.status, 206, "Safari si aspetta 206");
  const body = new Uint8Array(await res.arrayBuffer());
  assert.equal(body.byteLength, 2, "2 byte chiesti, 2 byte serviti");
  assert.deepEqual([...body], [0, 1], "la fetta parte dall'offset giusto");
  assert.equal(res.headers.get("Content-Range"), "bytes 0-1/250");
  assert.equal(res.headers.get("Content-Length"), "2");
  assert.equal(res.headers.get("Accept-Ranges"), "bytes");
  assert.equal(res.headers.get("Content-Type"), "audio/mpeg");
});

test("B: bytes=100-199 serve la fetta giusta", async () => {
  const sw = await swWithCachedFile(urlillaSeChiamata);
  const res = await sw.fireFetch(req(A, { range: "bytes=100-199" }));
  assert.equal(res.status, 206);
  const body = [...new Uint8Array(await res.arrayBuffer())];
  assert.equal(body.length, 100);
  assert.deepEqual(body, BYTES.slice(100, 200));
  assert.equal(res.headers.get("Content-Range"), "bytes 100-199/250");
});

test("B: bytes=0- senza fine serve tutto il file con 206", async () => {
  const sw = await swWithCachedFile(urlillaSeChiamata);
  const res = await sw.fireFetch(req(A, { range: "bytes=0-" }));
  assert.equal(res.status, 206);
  const body = new Uint8Array(await res.arrayBuffer());
  assert.equal(body.byteLength, 250);
  assert.equal(res.headers.get("Content-Range"), "bytes 0-249/250");
});

test("B: inizio oltre la fine: 416 con Content-Range bytes */lunghezza", async () => {
  const sw = await swWithCachedFile(urlillaSeChiamata);
  const res = await sw.fireFetch(req(A, { range: "bytes=500-" }));
  assert.equal(res.status, 416);
  assert.equal(res.headers.get("Content-Range"), "bytes */250");
});

test("B: file non in cache: scarica dalla rete SENZA Range, caches e risponde 206", async () => {
  const fetchS = makeFetch((u) => (u.endsWith(".mp3") ? fileRes(BYTES) : null));
  const sw = makeSw(fetchS); // cache vuota: parte dalla rete
  const res = await sw.fireFetch(req(A, { range: "bytes=0-1" }));
  assert.equal(res.status, 206);
  assert.equal(new Uint8Array(await res.arrayBuffer()).byteLength, 2);
  const scaricato = fetchS.calls.find((c) => c.url === abs(A));
  assert.ok(scaricato, "il file intero deve arrivare dalla rete");
  assert.equal(scaricato.range, null, "la richiesta di rete non deve portare il Range del client");
  const cached = sw.caches._cache("cvg-audio")._urls();
  assert.ok(cached.includes(abs(A)), `la risposta intera va in cache: ${cached}`);
});

test("B: senza header Range il ramo audio resta cache-first 200 intero", async () => {
  const sw = await swWithCachedFile(urlillaSeChiamata);
  const res = await sw.fireFetch(req(A));
  assert.equal(res.status, 200);
  assert.equal(new Uint8Array(await res.arrayBuffer()).byteLength, 250);
});

test("B: Range non supportato (suffisso, multi, invertito) si IGNORA: 200 intero", async () => {
  // RFC 9110: chi non sa servire una specifica Range la ignora e serve
  // tutto; rispondere 416 rompe chi la manda davvero (downloader in ripresa)
  for (const bad of ["bytes=-500", "bytes=0-1,5-9", "bytes=100-50", "Bytes=0-1"]) {
    const sw = await swWithCachedFile(urlillaSeChiamata);
    const res = await sw.fireFetch(req(A, { range: bad }));
    assert.equal(res.status, 200, `${bad} va ignorato, non rifiutato`);
    assert.equal(new Uint8Array(await res.arrayBuffer()).byteLength, 250, `${bad}: corpo intero`);
  }
});

test("code-review: una put in cache fallita (quota) non rompe la risposta", async () => {
  const fetchS = makeFetch(() => fileRes(BYTES));
  const sw = makeSw(fetchS); // cache vuota: la risposta passa dalla rete
  const c = await sw.caches.open("cvg-audio");
  const putOriginale = c.put.bind(c);
  c.put = async () => { throw new Error("quota superata"); };
  const res = await sw.fireFetch(req(A));
  assert.equal(res.status, 200, "la risposta arriva comunque");
  assert.equal(new Uint8Array(await res.arrayBuffer()).byteLength, 250);
  c.put = putOriginale;
  // lascia emergere una eventuale rejection non gestita: con il catch
  // dentro cacheIfOk non ce n'e' e il test resta verde
  await new Promise((r) => setTimeout(r, 50));
});
