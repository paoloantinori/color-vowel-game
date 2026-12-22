"use strict";
// Frasi-ancora e colori delle 10 categorie (TASK-4).
// Fonte delle frasi: Color Vowel Chart, organizer 2019 (Taylor & Thompson):
// green tea, silver pin, white tie, blue moon, wooden hook, gray day,
// red pepper, purple shirt, rose boat, turquoise toy, black cat,
// mustard cup, olive sock, auburn dog, brown cow. Le nostre 10 prendono
// quelle dei rispettivi suoni; /ɑ/ e /ɔ/ fusi usano OLIVE SOCK.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const ORGANIZER_2019 = {
  i: "GREEN TEA", "ɪ": "SILVER PIN", eɪ: "GRAY DAY", "ɛ": "RED PEPPER", "æ": "BLACK CAT",
  "ʌ": "MUSTARD CUP", "ɑ": "OLIVE SOCK", u: "BLUE MOON", "ʊ": "WOODEN HOOK", oʊ: "ROSE BOAT",
};
const BG = "#0d0d0d"; // sfondo della pagina

test("TASK-4 la griglia ha 10 categorie con le frasi dell'organizer 2019", () => {
  const { game } = loadGame();
  const keys = Object.keys(game.VOWELS);
  assert.equal(keys.length, 10, `categorie: ${keys.join(",")}`);
  for (const ipa of Object.keys(ORGANIZER_2019)) {
    assert.equal(game.VOWELS[ipa].color, ORGANIZER_2019[ipa], `frase-ancora di ${ipa}`);
  }
  assert.equal(game.VOWELS["ə"], undefined, "TAN BLANKET eliminato: lo schwa non ha colore");
});

test("TASK-4 la categoria unificata ha un solo pulsante, un colore, una frase, una scheda che spiega la fusione", () => {
  const { game } = loadGame();
  assert.equal(game.VOWELS["ɑ"].color, "OLIVE SOCK");
  assert.equal(game.VOWELS["ɔ"], undefined, "nessuna categoria separata per /ɔ/");
  const cue = game.VOWELS["ɑ"].cue;
  assert.ok(/cot|caught|fus/i.test(cue), `la scheda deve spiegare la fusione: "${cue}"`);
});

test("TASK-4 i 10 swatch sono tutti distinti e distinguibili dal fondo", () => {
  const { game } = loadGame();
  const swatches = Object.keys(game.VOWELS).map((ipa) => game.VOWELS[ipa].sw.toLowerCase());
  assert.equal(new Set(swatches).size, 10, "due categorie non possono condividere lo swatch");
  for (const sw of swatches) assert.notEqual(sw, BG, `swatch uguale al fondo: ${sw}`);
  const black = game.VOWELS["æ"].sw.toLowerCase(); // BLACK CAT deve restare visibile sul fondo scuro
  const b = parseInt(black.slice(1), 16);
  const r = (b >> 16) & 255, g = (b >> 8) & 255, bl = b & 255;
  assert.ok(r + g + bl > 0x30, `BLACK CAT troppo scuro per il fondo (${black})`);
});

test("TASK-4 l'ancora parlata di ogni categoria contiene la vocale della categoria", () => {
  // verifica meccanica parziale: l'ancora e il nome del colore non coincidono
  // con la vecchia forma sbagliata (bird/tan/bowl/pajamas) e la coppia
  // colore+oggetto della frase e' quella dell'organizer
  const { game } = loadGame();
  for (const ipa of Object.keys(game.VOWELS)) {
    const v = game.VOWELS[ipa];
    const [colorWord, objectWord] = v.color.split(" ");
    assert.equal(v.anchor, objectWord.toLowerCase(), `ancora di ${ipa}: la parola-oggetto della frase`);
    assert.notEqual(colorWord.toLowerCase(), v.anchor);
    assert.ok(!/bird|tan|bowl|pajamas/i.test(v.color), `frase vecchia rimasta: ${v.color}`);
  }
});
