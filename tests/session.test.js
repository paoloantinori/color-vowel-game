"use strict";
// buildSession: costruzione della sessione di allenamento.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const DAY = 86400000;

// Segna una parola come gia' vista con scadenza relativa (ms, negativo = scaduta).
function seen(game, word, { lv = 1, dueIn = -1000, seen: n = 3 } = {}) {
  game.S.srs[word.toLowerCase()] = { lv, due: Date.now() + dueIn, seen: n, ok: Math.max(0, n - 1) };
}

test("la sessione rispetta le vocali obiettivo", () => {
  const { game } = loadGame();
  game.S.settings.targets = ["i", "ɪ"];
  const items = game.buildSession();
  assert.equal(items.length, game.SESSION_LEN);
  for (const it of items) assert.ok(["i", "ɪ"].includes(it.ipa), `parola fuori target: ${it.word}/${it.ipa}`);
});

test("stato senza nulla in scadenza: la sessione resta piena di ripassi futuri", () => {
  const { game } = loadGame();
  for (const ipa of Object.keys(game.WORDS)) {
    for (const w of game.WORDS[ipa]) seen(game, w, { dueIn: DAY });
  }
  const items = game.buildSession();
  assert.equal(items.length, game.SESSION_LEN, "con 360 parole viste la sessione deve essere piena");
  for (const it of items) assert.ok(game.srsGet(it.word), "niente di mai visto quando tutto e' gia' stato visto");
});
