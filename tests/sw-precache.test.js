"use strict";
// Incarico 8 punto A: il precarico dei campioni vive nel listener
// "message" (la pagina lo ordina a ogni caricamento), mette in cache SOLO
// risposte ok, salta i file gia' presenti e un file fallito non ferma i
// suoi vicini.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { abs, makeSw, makeFetch, fileRes, manifestRoutes } = require("./sw-realm.js");

const FILES = { a: "audio/sa/a.mp3", b: "audio/sa/b.mp3", c: "audio/sa/c.mp3" };
const MANIFEST = () => ({
  words: {
    wa: { variants: [{ file: FILES.a }] },
    wb: { variants: [{ file: FILES.b }] },
    wc: { variants: [{ file: FILES.c }] },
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
