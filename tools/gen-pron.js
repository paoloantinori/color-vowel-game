#!/usr/bin/env node
"use strict";
// Genera tests/fixtures/pron.json: la pronuncia ARPAbet (cmudict, licenza BSD)
// delle parole usate dall'app: liste WORDS, SCHWA_WORDS, coppie PAIRS, parole
// EXTRA_IPA e le parole delle frasi-ancora (colore + oggetto).
// La copia di cmudict sta in tools/.cache/ (ignorata da git).
// Uso: node tools/gen-pron.js   (scarica se manca la cache)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { loadGame } = require("../tests/harness.js");

const ROOT = path.join(__dirname, "..");
const CACHE = path.join(__dirname, ".cache");
const DICT = path.join(CACHE, "cmudict.dict");
const OUT = path.join(ROOT, "tests", "fixtures", "pron.json");
const URL = "https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict";

function ensureDict() {
  if (fs.existsSync(DICT)) return;
  fs.mkdirSync(CACHE, { recursive: true });
  process.stderr.write(`scarico ${URL}...\n`);
  execFileSync("curl", ["-fsSL", "-o", DICT, URL], { stdio: ["ignore", "ignore", "inherit"] });
}

function collectWords() {
  const { game } = loadGame();
  const words = new Set();
  for (const ipa of Object.keys(game.WORDS)) for (const w of game.WORDS[ipa]) words.add(w.toLowerCase());
  if (game.SCHWA_WORDS) for (const w of game.SCHWA_WORDS) words.add(w.toLowerCase());
  for (const key of Object.keys(game.PAIRS)) {
    for (const p of game.PAIRS[key].pairs) for (const w of p) words.add(w.toLowerCase());
  }
  for (const w of Object.keys(game.EXTRA_IPA || {})) words.add(w.toLowerCase());
  for (const ipa of Object.keys(game.VOWELS)) {
    for (const w of game.VOWELS[ipa].color.split(" ")) words.add(w.toLowerCase());
    words.add(game.VOWELS[ipa].anchor.toLowerCase());
  }
  return [...words].sort();
}

ensureDict();
const wanted = new Set(collectWords());
const out = {
  _source: "CMU Pronouncing Dictionary (cmusphinx/cmudict master). Licenza BSD-2-Clause: https://raw.githubusercontent.com/cmusphinx/cmudict/master/LICENSE",
  words: {},
};
let missing = [];
for (const line of fs.readFileSync(DICT, "utf8").split("\n")) {
  const m = line.match(/^(\S+)\s+(.*)$/);
  if (!m) continue;
  let w = m[1].toLowerCase();
  if (w.includes("(")) w = w.replace(/\(\d+\)$/, ""); // varianti: the(2) -> the
  if (!wanted.has(w)) continue; // solo le parole usate dall'app
  if (!Object.prototype.hasOwnProperty.call(out.words, w)) out.words[w] = [];
  out.words[w].push(m[2].trim().split(/\s+/));
}
missing = [...wanted].filter((w) => !out.words[w]);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out) + "\n");
console.log(`parole richieste: ${wanted.size}, trovate: ${wanted.size - missing.length}, mancanti: ${missing.length}`);
if (missing.length) {
  console.log("MANCANTI: " + missing.join(", "));
  process.exitCode = 1;
}
