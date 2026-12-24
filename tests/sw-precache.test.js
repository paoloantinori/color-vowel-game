"use strict";
// Incarico 8 punto A: il precarico dei campioni vive nel listener
// "message" (la pagina lo ordina a ogni caricamento), mette in cache SOLO
// risposte ok, salta i file gia' presenti e un file fallito non ferma i
// suoi vicini.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { abs, makeSw, makeFetch, fileRes, manifestRoutes } = require("./sw-realm.js");

const FILES = { a: "audio/sa/a.mp3", b: "audio/sa/b.mp3", c: "audio/sa/c.mp3",
                 g: "audio/gen/g.mp3", k: "audio/commons/k.mp3" };
const MANIFEST = () => ({
  words: {
    wa: { variants: [{ file: FILES.a }] },
    wb: { variants: [{ file: FILES.b }] },
    wc: { variants: [{ file: FILES.c }] },
    // TASK-24/16: le parole col campione Sounds American portano anche la
    // riserva generata e il file Commons per le coppie: il precarico
    // scarica entrambi
    wg: { variants: [{ file: FILES.a }], gen: { file: FILES.g }, commons: { file: FILES.k } },
  },
});

test("A: il messaggio della pagina precarica i file ok del manifest, non i 404", async () => {
  const fetchS = makeFetch(manifestRoutes(MANIFEST(), (u) =>
    u.endsWith("b.mp3") ? fileRes([2], { status: 404 }) : fileRes([1])
  ));
  const sw = makeSw(fetchS);
  await sw.sendMessage({ type: "cvg-precache" });
  const cached = sw.caches._cache("cvg-audio")._urls();
  assert.ok(cached.includes(abs(FILES.a)), `a deve essere in cache: ${cached}`);
  assert.ok(cached.includes(abs(FILES.c)), `c deve essere in cache: ${cached}`);
  assert.ok(cached.includes(abs(FILES.g)), `la riserva gen delle coppie va in cache (TASK-24): ${cached}`);
  assert.ok(cached.includes(abs(FILES.k)), `il file Commons delle coppie va in cache (TASK-16): ${cached}`);
  assert.ok(!cached.includes(abs(FILES.b)), `un 404 non deve restare servito per sempre: ${cached}`);
});

test("A: un file che fallisce in rete non ferma i suoi vicini", async () => {
  const fetchS = makeFetch(manifestRoutes(MANIFEST(), (u) =>
    u.endsWith("b.mp3") ? null : fileRes([1])
  ));
  const sw = makeSw(fetchS);
  await sw.sendMessage({ type: "cvg-precache" });
  const cached = sw.caches._cache("cvg-audio")._urls();
  assert.ok(cached.includes(abs(FILES.a)) && cached.includes(abs(FILES.c)),
    `b e' caduto ma a e c devono esserci: ${cached}`);
});

test("A: i file gia' in cache non si riscaricano", async () => {
  const fetchS = makeFetch(manifestRoutes(MANIFEST(), () => fileRes([1])));
  const sw = makeSw(fetchS);
  const c = await sw.caches.open("cvg-audio");
  await c.put(FILES.a, fileRes([9]));
  const callsBefore = fetchS.calls.length;
  await sw.sendMessage({ type: "cvg-precache" });
  const scaricatiDopo = fetchS.calls.slice(callsBefore).map((k) => k.url);
  assert.ok(!scaricatiDopo.includes(abs(FILES.a)), `a era in cache, non si riscarica: ${scaricatiDopo}`);
  assert.ok(scaricatiDopo.includes(abs(FILES.b)), `b mancava e si scarica: ${scaricatiDopo}`);
});

test("A: un messaggio di altro tipo non avvia nessun precarico", async () => {
  const fetchS = makeFetch(manifestRoutes(MANIFEST(), () => fileRes([1])));
  const sw = makeSw(fetchS);
  await sw.sendMessage({ type: "qualcos'altro" });
  assert.equal(fetchS.calls.length, 0, `nessun fetch atteso: ${fetchS.calls}`);
  assert.equal(sw.caches._cache("cvg-audio"), undefined);
});

test("A: la pagina passa la lista dei file: il manifest non si riscarica", async () => {
  // la pagina ha gia' scaricato e parsato il manifest (121 KB): passarlo
  // nel messaggio evita la seconda copia a ogni caricamento
  const fetchS = makeFetch(manifestRoutes(MANIFEST(), () => fileRes([1])));
  const sw = makeSw(fetchS);
  await sw.sendMessage({ type: "cvg-precache", files: [FILES.a, FILES.b] });
  const urls = fetchS.calls.map((c) => c.url);
  assert.ok(!urls.some((u) => u.endsWith("manifest.json")), `il worker non deve riscaricare il manifest: ${urls}`);
  const cached = sw.caches._cache("cvg-audio")._urls();
  assert.ok(cached.includes(abs(FILES.a)) && cached.includes(abs(FILES.b)), `i file passati finiscono in cache: ${cached}`);
});

test("code-review: il precarico gira dentro waitUntil del messaggio", async () => {
  // su una connessione lenta il browser termina il worker idle dopo
  // ~30s dal suo ultimo evento: senza waitUntil i file rimasti
  // aspettano il prossimo caricamento anche a scheda aperta
  const fetchS = makeFetch(manifestRoutes(MANIFEST(), () => fileRes([1])));
  const sw = makeSw(fetchS);
  await sw.sendMessage({ type: "cvg-precache" });
  assert.ok(sw.waitUntils.length >= 1, "la catena del precarico va passata a e.waitUntil");
});
