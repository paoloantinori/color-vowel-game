"use strict";
// Coerenza dei dati: vocali, liste di parole e coppie minime.
// Le categorie per parola si decidono contro cmudict in pron.test.js;
// qui la forma: liste ben fatte, coppie ben formate e coerenti con vOf.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

test("WORDS: ogni lista ha parole e ogni parola e' risolvibile a una vocale", () => {
  const { game } = loadGame();
  for (const ipa of Object.keys(game.WORDS)) {
    assert.ok(game.WORDS[ipa].length >= 20, `lista ${ipa} troppo corta`);
    for (const w of game.WORDS[ipa]) {
      assert.equal(typeof w, "string");
      assert.ok(w.length > 0);
      assert.ok(Object.keys(game.VOWELS).includes(ipa), `lista ${ipa} senza vocale corrispondente`);
    }
  }
});

test("WORDS: nessuna parola ripetuta dentro la stessa lista", () => {
  const { game } = loadGame();
  for (const ipa of Object.keys(game.WORDS)) {
    const words = game.WORDS[ipa].map((w) => w.toLowerCase()); // l'SRS usa chiavi in minuscolo: i doppioni vanno cercati cosi'
    const dup = words.filter((w, i) => words.indexOf(w) !== i);
    assert.deepEqual([...dup], [], `duplicati in ${ipa}`);
  }
});

test("WORDS: ogni parola sta in una sola lista (la sillaba accentata decide)", () => {
  const { game } = loadGame();
  const seen = new Map();
  for (const ipa of Object.keys(game.WORDS)) {
    for (const w of game.WORDS[ipa]) {
      const wl = w.toLowerCase();
      assert.ok(!seen.has(wl), `"${w}" sta sia in ${seen.get(wl)} sia in ${ipa}`);
      seen.set(wl, ipa);
    }
  }
});

test("EXTRA_IPA: solo parole che NON stanno nelle liste (niente voci morte)", () => {
  const { game } = loadGame();
  const inWords = new Set();
  for (const ws of Object.values(game.WORDS)) for (const w of ws) inWords.add(w.toLowerCase());
  const dead = Object.keys(game.EXTRA_IPA).filter((w) => inWords.has(w.toLowerCase()));
  assert.deepEqual([...dead], [], `voci EXTRA_IPA che ricalcano le liste (vOf le ignorerebbe): ${dead.join(",")}`);
});

test("PAIRS: chiavi valide e coppie ben formate", () => {
  const { game } = loadGame();
  for (const key of Object.keys(game.PAIRS)) {
    const [a, b] = key.split("|");
    assert.ok(Object.keys(game.VOWELS).includes(a), `vocale ${a} del contrasto ${key} inesistente`);
    assert.ok(Object.keys(game.VOWELS).includes(b), `vocale ${b} del contrasto ${key} inesistente`);
    assert.ok(game.PAIRS[key].pairs.length >= 6, `contrasto ${key} con troppo poche coppie`);
    for (const p of game.PAIRS[key].pairs) {
      assert.equal(p.length, 2, `coppia malformata in ${key}: ${JSON.stringify(p)}`);
      assert.ok(p[0] && p[1] && p[0] !== p[1], `coppia vuota o ripetuta in ${key}`);
    }
  }
});

test("PAIRS: le due parole di una coppia hanno le due vocali del contrasto", () => {
  const { game } = loadGame();
  for (const key of Object.keys(game.PAIRS)) {
    const [a, b] = key.split("|");
    for (const p of game.PAIRS[key].pairs) {
      for (const w of p) {
        const v = game.vOf(w);
        assert.ok(v, `"${w}" del contrasto ${key} non risolve a nessuna vocale: vOf non ha fallback`);
        assert.ok(v === a || v === b, `"${w}" e' ${v} ma sta nel contrasto ${key}`);
      }
    }
  }
});
