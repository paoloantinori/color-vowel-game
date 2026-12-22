"use strict";
// Coerenza dei dati: vocali, liste di parole e coppie minime.
// I test {todo} documentano difetti noti il cui fix sta in altri task del
// backlog: devono diventare test veri quando quel task viene fatto.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

// Copia di vOf (index.html) senza il fallback silenzioso su "ə": qui serve
// distinguere "risolta" da "sconosciuta". Tienila allineata a vOf: il test
// "nota a vOf" le incrocia per accorgersi se divergono.
function wordToVowel(game, word) {
  const w = word.toLowerCase();
  for (const ipa of Object.keys(game.WORDS)) {
    if (game.WORDS[ipa].some((x) => x.toLowerCase() === w)) return ipa;
  }
  return game.EXTRA_IPA[word] || game.EXTRA_IPA[w] || null;
}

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

test("WORDS: nessuna parola ripetuta dentro la stessa lista", { todo: 'violato oggi: "late" compare due volte nella lista eɪ; il fix tocca le liste di parole, fuori dal perimetro di TASK-7' }, () => {
  const { game } = loadGame();
  for (const ipa of Object.keys(game.WORDS)) {
    const words = game.WORDS[ipa].map((w) => w.toLowerCase()); // l'SRS keys in minuscolo: i doppioni vanno cercati cosi'
    const dup = words.filter((w, i) => words.indexOf(w) !== i);
    assert.deepEqual([...dup], [], `duplicati in ${ipa}`);
  }
});

test("WORDS: ogni parola sta in una sola lista (la sillaba accentata decide)", { todo: "violato oggi da 24 parole presenti in due liste: e' TASK-3, che riassegna le parole ambigue" }, () => {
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

test("PAIRS: ogni parola di ogni coppia e' nota a vOf (liste o EXTRA_IPA)", () => {
  const { game } = loadGame();
  for (const key of Object.keys(game.PAIRS)) {
    for (const p of game.PAIRS[key].pairs) {
      for (const w of p) {
        const v = wordToVowel(game, w);
        assert.ok(v, `"${w}" del contrasto ${key} non risolve a nessuna vocale`);
        assert.equal(game.vOf(w), v, `vOf e wordToVowel divergono su "${w}": allineare la copia in data.test.js`);
      }
    }
  }
});

test("PAIRS: le due parole di una coppia hanno le due vocali del contrasto", { todo: "violato oggi da gun/gone e bus/boss nel contrasto ʌ|ɑ (gone e boss sono ɔ): TASK-5 ricostruisce le coppie" }, () => {
  const { game } = loadGame();
  for (const key of Object.keys(game.PAIRS)) {
    const [a, b] = key.split("|");
    for (const p of game.PAIRS[key].pairs) {
      for (const w of p) {
        const v = wordToVowel(game, w);
        assert.ok(v === a || v === b, `"${w}" e' ${v} ma sta nel contrasto ${key}`);
      }
    }
  }
});
