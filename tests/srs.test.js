"use strict";
// SRS per parola: srsAnswer / srsGet / isDue e persistenza in localStorage cvg1.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const DAY = 86400000;

test("prima risposta corretta: livello 1, riveduta domani", () => {
  const { game } = loadGame();
  const before = Date.now();
  game.srsAnswer("cat", true);
  const e = game.srsGet("cat");
  assert.equal(e.seen, 1);
  assert.equal(e.ok, 1);
  assert.equal(e.lv, 1); // SRS_DAYS = [0,1,3,7,14,30]
  assert.ok(e.due >= before + 1 * DAY && e.due <= Date.now() + 1 * DAY);
});

test("risposte corrette ripetute: il livello sale e si ferma al massimo", () => {
  const { game } = loadGame();
  for (let i = 0; i < 10; i++) game.srsAnswer("dog", true);
  const e = game.srsGet("dog");
  assert.equal(e.lv, game.SRS_DAYS.length - 1);
  assert.ok(e.due > Date.now() + 29 * DAY); // ultimo gradino: 30 giorni
});

test("risposta sbagliata: scende di due livelli e torna subito (livello 0 = oggi)", () => {
  const { game } = loadGame();
  for (let i = 0; i < 4; i++) game.srsAnswer("dog", true); // lv 4
  const before = Date.now();
  game.srsAnswer("dog", false);
  const e = game.srsGet("dog");
  assert.equal(e.lv, 2);
  game.srsAnswer("dog", false);
  game.srsAnswer("dog", false); // scende ancora ma non sotto 0
  assert.equal(game.srsGet("dog").lv, 0);
  assert.ok(game.srsGet("dog").due <= Date.now());
  assert.ok(before <= Date.now());
  assert.ok(game.isDue("dog")); // sbagliata: riveduta subito
});

test("isDue: parola sconosciuta dovuta, parola futura no", () => {
  const { game } = loadGame();
  assert.equal(game.isDue("neverseen"), true);
  game.srsAnswer("soon", true); // lv 1, domani
  assert.equal(game.isDue("soon"), false);
});

test("le chiavi SRS sono minuscole: 'Cat' e 'cat' sono la stessa parola", () => {
  const { game } = loadGame();
  game.srsAnswer("Cat", true);
  assert.ok(game.srsGet("CAT"));
  assert.equal(game.srsGet("cat").seen, 1);
});

test("srsAnswer scrive in localStorage cvg1 e il reload lo riprende", () => {
  const first = loadGame();
  first.game.srsAnswer("bed", true);
  first.game.srsAnswer("bed", true); // lv 2, tra 3 giorni
  const saved = first.localStorage._dump().cvg1;
  assert.ok(saved && saved.includes('"bed"'), "cvg1 deve contenere la parola appena risposta");
  const second = loadGame({ cvg1: saved });
  const e = second.game.srsGet("bed");
  assert.equal(e.lv, 2);
  assert.equal(second.game.isDue("bed"), false);
});
