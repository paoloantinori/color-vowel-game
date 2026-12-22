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

// ---- TASK-1: mescolamento per un utente nuovo ----

test("TASK-1 stato vuoto con 12 vocali obiettivo: almeno 4 vocali diverse in sessione", () => {
  const { game } = loadGame();
  const items = game.buildSession();
  const distinct = new Set(items.map((x) => x.ipa)).size;
  assert.ok(
    distinct >= 4,
    `la sessione ha solo ${distinct} vocali (${[...new Set(items.map((x) => x.ipa))].join(",")}): si vince indovinando sempre lo stesso colore`,
  );
});

test("TASK-1 blocco iniziale di una vocale nuova: al massimo 5 parole, poi un'altra vocale", () => {
  const { game } = loadGame();
  const items = game.buildSession();
  const fresh = game.S.settings.targets[0]; // con stato vuoto la prima vocale obiettivo e' nuova
  let leading = 0;
  while (leading < items.length && items[leading].ipa === fresh) leading++;
  assert.ok(leading <= 5, `il blocco iniziale di ${fresh} e' lungo ${leading}, non al massimo 5`);
  assert.ok(items.length < 6 || items[5].ipa !== fresh, `subito dopo il blocco arriva un'altra vocale, non ancora ${fresh}`);
});

test("TASK-1 con ripassi in scadenza: tetto alle parole mai viste e precedenza ai ripassi", () => {
  const { game } = loadGame();
  const reviews = game.WORDS["ɪ"].slice(0, 10);
  reviews.forEach((w, i) => seen(game, w, { lv: 1, dueIn: -2000 - i, seen: 3 + i }));
  const items = game.buildSession();
  const inSession = new Set(items.map((x) => x.word.toLowerCase()));
  const reviewsIn = reviews.filter((w) => inSession.has(w.toLowerCase())).length;
  const neverSeen = items.filter((x) => !game.srsGet(x.word)).length;
  assert.ok(reviewsIn >= 7, `solo ${reviewsIn} ripassi in scadenza su ${items.length} item: devono avere la precedenza`);
  assert.ok(neverSeen <= 7, `${neverSeen} parole mai viste: quando ci sono ripassi il tetto e' 7`);
});
