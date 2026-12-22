"use strict";
// La vocale di ogni parola e' decisa da cmudict (licenza BSD), non a occhio:
// tests/fixtures/pron.json e' generato da tools/gen-pron.js e va rigenerato
// quando cambiano le parole dell'app.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { loadGame } = require("./harness.js");

const PRON = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "pron.json"), "utf8")).words;
// ARPAbet -> 10 categorie: AA e AO insieme (decision-2), AH con stress 1/2 e' /ʌ/
const MAP = { IY: "i", IH: "ɪ", EY: "eɪ", EH: "ɛ", AE: "æ", AH: "ʌ", UW: "u", UH: "ʊ", OW: "oʊ", AA: "ɑ", AO: "ɑ" };

function stressedPhone(phones) {
  return phones.find((p) => /1$/.test(p)) || phones.find((p) => /2$/.test(p)) || null;
}
function category(word) {
  const entry = PRON[word.toLowerCase()];
  assert.ok(entry, `"${word}" manca in tests/fixtures/pron.json (rigenera: node tools/gen-pron.js)`);
  const s = stressedPhone(entry[0]); // decide la prima pronuncia
  return s ? MAP[s.replace(/[0-9]/g, "")] || null : null;
}

test("TASK-3 ogni parola delle liste sta nella categoria della sua vocale accentata", () => {
  const { game } = loadGame();
  for (const ipa of Object.keys(game.WORDS)) {
    assert.equal(game.WORDS[ipa].length, 30, `la lista ${ipa} ha ${game.WORDS[ipa].length} parole, non 30`);
    for (const w of game.WORDS[ipa]) {
      assert.equal(category(w), ipa, `"${w}" secondo cmudict e' ${category(w)}, non ${ipa}`);
    }
  }
});

test("TASK-3 le frasi-ancora contengono la vocale della loro categoria", () => {
  const { game } = loadGame();
  for (const ipa of Object.keys(game.VOWELS)) {
    for (const w of game.VOWELS[ipa].color.split(" ")) {
      assert.equal(category(w), ipa, `"${w}" della frase ${game.VOWELS[ipa].color} non e' ${ipa}`);
    }
    assert.equal(category(game.VOWELS[ipa].anchor), ipa, `l'ancora "${game.VOWELS[ipa].anchor}" non e' ${ipa}`);
  }
});

test("TASK-3 le SCHWA_WORDS hanno davvero una sillaba debole", () => {
  const { game } = loadGame();
  for (const w of game.SCHWA_WORDS) {
    const entry = PRON[w.toLowerCase()];
    assert.ok(entry, `"${w}" manca in pron.json`);
    assert.ok(entry[0].some((p) => /[A-Z]{2}0$/.test(p)), `"${w}" non ha sillabe deboli`);
  }
});
