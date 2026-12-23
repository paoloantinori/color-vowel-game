"use strict";
// TASK-15: il service worker si registra solo su http(s) e mai da file://,
// e la registrazione non rompe il caricamento quando manca l'API.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

test("TASK-15 senza serviceWorker nel navigatore la pagina carica lo stesso", () => {
  // la harness non definisce navigator.serviceWorker: se il codice fosse
  // privo di guardia, loadGame qui lancerebbe
  const { game } = loadGame();
  assert.equal(game.S.v, 2);
});

test("TASK-15 sw.js e manifest.webmanifest esistono e dichiarano la cache", () => {
  const fs = require("fs");
  const path = require("path");
  const sw = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
  assert.ok(/caches\.open/.test(sw) && /activate/.test(sw), "il worker apre cache e pulisce le vecchie");
  assert.ok(/audio/.test(sw), "mette in cache i campioni");
  const mf = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "manifest.webmanifest"), "utf8"));
  assert.equal(mf.display, "standalone");
  for (const i of mf.icons) assert.ok(fs.existsSync(path.join(__dirname, "..", i.src)), `icona ${i.src} mancante`);
});
