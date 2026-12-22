"use strict";
// Stato salvato: versione dello schema, migrazione da v1.0, esporta/importa/azzera.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

// Uno stato v1.0 realistico: niente campo versione, statistiche per le 12
// vocali tra cui schwa, SRS per parola, storico coppie con il contrasto /ɑ|-/ɔ/.
function v1Fixture() {
  const now = Date.now();
  return {
    srs: {
      we: { lv: 3, due: now + 500000, seen: 7, ok: 6 },
      gone: { lv: 1, due: now - 500, seen: 2, ok: 1 },
      boss: { lv: 2, due: now + 900000, seen: 4, ok: 3 },
      water: { lv: 0, due: now - 100, seen: 1, ok: 0 },
      the: { lv: 1, due: now + 86400000, seen: 3, ok: 2 },
    },
    vowels: {
      i: { att: 12, ok: 9, recent: [1, 0, 1, 1, 0, 1, 1] },
      "ɔ": { att: 5, ok: 3, recent: [1, 0, 1] },
      "ɑ": { att: 8, ok: 6, recent: [0, 1, 1] },
      "ə": { att: 20, ok: 15, recent: [1, 1, 0, 1] },
    },
    pairs: { "i|ɪ": { att: 10, ok: 7 }, "ɑ|ɔ": { att: 6, ok: 3 }, "u|ʊ": { att: 2, ok: 2 } },
    settings: { showIpa: true, hardMode: true, prodEnabled: true, targets: ["i", "ɪ", "ə", "ɔ", "ɑ"] },
    week: { num: 50, sessions: 3, days: ["2026-12-20", "2026-12-21"] },
  };
}

function loadV1() {
  return loadGame({ cvg1: JSON.stringify(v1Fixture()) });
}

test("TASK-10 lo stato migrato ha versione 2", () => {
  const { game } = loadV1();
  assert.equal(game.S.v, 2);
});

test("TASK-10 la migrazione fonde le statistiche di /ɑ/ e /ɔ/ nella categoria unica", () => {
  const { game } = loadV1();
  const merged = game.S.vowels["ɑ"];
  assert.ok(merged, "manca la categoria fusa");
  assert.equal(merged.att, 13); // 8 + 5
  assert.equal(merged.ok, 9); // 6 + 3
  assert.equal(merged.recent.slice(-3).join(""), "101"); // ultime 3 della serie di /ɔ/
  assert.equal(game.S.vowels["ɔ"], undefined, "la chiave /ɔ/ non deve esistere piu'");
});

test("TASK-10 la migrazione archivia le statistiche dello schwa fuori dalla griglia", () => {
  const { game } = loadV1();
  assert.equal(game.S.vowels["ə"], undefined, "lo schwa non alimenta la griglia");
  assert.deepEqual({ ...game.S.archived.schwaVowels }, { att: 20, ok: 15, recent: [1, 1, 0, 1] });
});

test("TASK-10 i progressi SRS delle parole restano parola per parola", () => {
  const { game } = loadV1();
  assert.deepEqual({ ...game.srsGet("we") }, v1Fixture().srs.we);
  assert.deepEqual({ ...game.srsGet("gone") }, v1Fixture().srs.gone);
  assert.deepEqual({ ...game.srsGet("boss") }, v1Fixture().srs.boss);
});

test("TASK-10 lo storico coppie sopravvive tranne il contrasto rimosso", () => {
  const { game } = loadV1();
  assert.deepEqual({ ...game.S.pairs["i|ɪ"] }, { att: 10, ok: 7 });
  assert.deepEqual({ ...game.S.pairs["u|ʊ"] }, { att: 2, ok: 2 });
  assert.equal(game.S.pairs["ɑ|ɔ"], undefined, "lo storico del contrasto rimosso non deve rompere la schermata");
});

test("TASK-10 i target migrano: /ɔ/ entra nella categoria fusa, lo schwa esce", () => {
  const { game } = loadV1();
  const t = game.S.settings.targets;
  assert.ok(t.includes("ɑ") && !t.includes("ɔ") && !t.includes("ə"), `target migrati: ${t.join(",")}`);
  assert.equal(new Set(t).size, t.length, "niente duplicati dopo la fusione");
  assert.equal(game.S.settings.hardMode, true, "le altre impostazioni restano");
});

test("TASK-10 la settimana sopravvive alla migrazione", () => {
  const { game } = loadV1();
  assert.deepEqual({ ...game.S.week }, { num: 50, sessions: 3, days: ["2026-12-20", "2026-12-21"] });
});

test("TASK-10 uno stato parziale si ripara ai valori di default", () => {
  const { game } = loadGame({ cvg1: '{"srs":{"x":{"lv":1,"due":0,"seen":1,"ok":1}}}' });
  assert.equal(game.S.v, 2);
  assert.deepEqual(game.S.week, { num: 0, sessions: 0, days: [] });
  assert.equal(game.S.settings.showIpa, true);
  assert.ok(game.S.settings.targets.length >= 10);
});

test("TASK-10 un cvg1 rotto o assente produce uno stato nuovo", () => {
  const broken = loadGame({ cvg1: "{non json" });
  assert.equal(broken.game.S.v, 2);
  assert.deepEqual({ ...broken.game.S.srs }, {});
});

test("TASK-10 parseImportState accetta solo JSON con SRS, applyState lo applica e lo migra", () => {
  const { game } = loadGame();
  assert.equal(game.parseImportState("{rotto"), null);
  assert.equal(game.parseImportState('{"niente_srs":1}'), null);
  const parsed = game.parseImportState(JSON.stringify(v1Fixture()));
  assert.ok(parsed && parsed.srs.we);
  game.applyState(parsed);
  assert.equal(game.S.v, 2, "l'import di uno stato v1.0 passa dalla migrazione");
  assert.equal(game.S.vowels["ɑ"].att, 13);
  assert.equal(game.S.pairs["ɑ|ɔ"], undefined);
});
