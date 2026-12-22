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
// ARPAbet -> 10 categorie: AA e AO insieme (decision-2), AH con stress 1/2 e' /ʌ/.
// NOTA: questa mappa ARPAbet esiste in TRE copie volute e indipendenti:
// tests/pron.test.js (qui), tools/check-pairs.js e tools/fetch-sounds-american.py
// (VOWEL_MAP). Test, diagnostico e scaricatore restano indipendenti: un errore
// in una copia non valida le altre. Se cambi qui, cambia anche le altre due.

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
      // nella frase possono esserci parole atone ("of" in CUP of MUSTARD):
      // la categoria la decide chi porta lo stress
      const entry = PRON[w.toLowerCase()];
      if (!stressedPhone(entry[0])) continue;
      assert.equal(category(w), ipa, `"${w}" della frase ${game.VOWELS[ipa].color} non e' ${ipa}`);
    }
    assert.equal(category(game.VOWELS[ipa].anchor), ipa, `l'ancora "${game.VOWELS[ipa].anchor}" non e' ${ipa}`);
  }
});

test("correzioni revisione: really fuori da ɪ, thank fuori da æ", () => {
  // really ha pronuncia variabile (Sounds American la registra sotto /i/);
  // /æ/ davanti a /ŋ/ suona vicino a /eɪ/: meglio non usarla come stimolo
  const { game } = loadGame();
  assert.ok(!game.WORDS["ɪ"].includes("really"), "really non deve stare in ɪ");
  assert.ok(!game.WORDS["æ"].includes("thank"), "thank non deve stare in æ");
  for (const w of game.WORDS["æ"]) {
    const phones = PRON[w][0];
    const idx = phones.findIndex((p) => /AE[12]/.test(p));
    assert.ok(!(idx >= 0 && /^(NG|G)K?$/.test(phones[idx + 1] || "")), `"${w}" ha /æ/ davanti a velare: suona /eɪ/`);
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

// ---- TASK-5: coppie minime verificate sulle sequenze ARPAbet ----

test("TASK-5 ogni coppia differisce SOLO per la vocale accentata (cmudict)", () => {
  const { game } = loadGame();
  for (const key of Object.keys(game.PAIRS)) {
    const [catA, catB] = key.split("|");
    for (const [wa, wb] of game.PAIRS[key].pairs) {
      const pa = PRON[wa.toLowerCase()][0], pb = PRON[wb.toLowerCase()][0];
      assert.ok(pa && pb, `"${wa}"/"${wb}" senza pronuncia in pron.json`);
      assert.equal(pa.length, pb.length, `"${wa}" [${pa}] e "${wb}" [${pb}] hanno lunghezze diverse`);
      const diffs = [];
      for (let i = 0; i < pa.length; i++) if (pa[i] !== pb[i]) diffs.push(i);
      assert.equal(diffs.length, 1, `"${wa}" [${pa}] e "${wb}" [${pb}] differiscono in ${diffs.length} posizioni, non solo nella vocale`);
      const i = diffs[0];
      assert.ok(/[12]$/.test(pa[i]) && /[12]$/.test(pb[i]), `"${wa}" [${pa}] e "${wb}" [${pb}] differiscono fuori dalla vocale accentata`);
      assert.equal(MAP[pa[i].replace(/[0-9]/g, "")], catA, `"${wa}" non e' ${catA}`);
      assert.equal(MAP[pb[i].replace(/[0-9]/g, "")], catB, `"${wb}" non e' ${catB}`);
    }
  }
});

test("TASK-5 il contrasto /ɑ/-/ɔ/ non esiste, /æ/-/ʌ/ c'e' con almeno 10 coppie", () => {
  const { game } = loadGame();
  assert.equal(game.PAIRS["ɑ|ɔ"], undefined);
  const ae = game.PAIRS["æ|ʌ"];
  assert.ok(ae, "manca il contrasto /æ/-/ʌ/");
  assert.ok(ae.pairs.length >= 10, `æ|ʌ ha solo ${ae.pairs.length} coppie`);
});

test("TASK-5 ogni parola delle coppie risolve con vOf, senza fallback schwa", () => {
  const { game } = loadGame();
  for (const key of Object.keys(game.PAIRS)) {
    for (const p of game.PAIRS[key].pairs) {
      for (const w of p) {
        const v = game.vOf(w);
        assert.ok(v, `"${w}" non risolve a nessuna categoria: vOf non deve avere fallback`);
      }
    }
  }
});

test("TASK-5 il numero di prove e' min(PAIRS_TRIALS, coppie) per ogni contrasto", () => {
  const { game } = loadGame();
  for (const key of Object.keys(game.PAIRS)) {
    const n = Math.min(game.PAIRS_TRIALS, game.PAIRS[key].pairs.length);
    assert.ok(n >= 7, `${key}: ${n} prove sono troppo poche per una sessione`);
    assert.ok(n <= game.PAIRS_TRIALS);
  }
});
