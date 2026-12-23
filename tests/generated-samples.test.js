"use strict";
// TASK-14: ogni testo riproducibile dal gioco ha un file. L'insieme si
// ricalcola dal codice (index.html) con la stessa logica di
// tools/gen-samples.py, e per ogni voce generate il manifest porta la
// marcatura sintetica con motore, modello e voce (AC2). La voce adottata e'
// Kokoro am_michael (provino 12, scelta di Paolo).
// Lo schwa e le coppie vivono nello stesso index.html: niente fonti esterne.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "audio", "manifest.json"), "utf8"));
const GEN_DIR = path.join(ROOT, "audio", "gen");

const block = (start, end) => {
  const a = src.indexOf(start);
  const b = src.indexOf(end);
  assert.ok(a >= 0 && b > a, `blocco non trovato in index.html: ${start} .. ${end}`);
  return src.slice(a, b);
};
const quoted = (s) => [...s.matchAll(/"([^"]+)"/g)].map((m) => m[1]);

// d) le dieci frasi colore di VOWELS
const PHRASES = [...new Set([...src.matchAll(/color:"([^"]+)"/g)].map((m) => m[1].toLowerCase()))];
assert.equal(PHRASES.length, 10, `le dieci frasi colore, ho ${PHRASES.length}: ${PHRASES.join(", ")}`);

// a) parole delle liste di allenamento senza campione Sounds American
const wblock = block("const WORDS={", "// Parole con sillaba");
const TRAINING = [];
for (const [, list] of wblock.matchAll(/:\[(.*?)\],?\n/g)) {
  for (const w of quoted(list)) TRAINING.push(w);
}

// b) coppie minime: se anche una sola parola della coppia non ha il campione,
// ENTRAMBE devono avere un file generato (una prova, una voce)
const PAIR_WORDS = [];
for (const [, groups] of block("const PAIRS={", "const SRS_DAYS").matchAll(/pairs:\[(.*?)\]\}/g)) {
  for (const [, a, b] of groups.matchAll(/\["([^"]+)","([^"]+)"\]/g)) PAIR_WORDS.push([a, b]);
}
assert.ok(PAIR_WORDS.length >= 40, `le coppie minime, ho ${PAIR_WORDS.length}`);

// c) le parole di SCHWA_DRILL senza campione
const SCHWA = [...new Set([...block("const SCHWA_DRILL=[", "let schwaQueue").matchAll(/\{w:"([^"]+)"/g)].map((m) => m[1]))];

const slug = (t) => t.replace(/ /g, "_");
// la voce adottata dal provino 12: Kokoro am_michael via mlx-audio
const synMeta = (e) => e && e.synthetic === true && e.engine === "mlx-audio"
  && e.model === "mlx-community/Kokoro-82M-bf16" && e.voice === "am_michael"
  && e.file;

test("TASK-14 le dieci frasi colore hanno il file generato e marcato sintetico", () => {
  for (const p of PHRASES) {
    const e = manifest.words[p];
    assert.ok(e, `${p}: manca nel manifest`);
    assert.ok(synMeta(e), `${p}: marcatura sintetica incompleta: ${JSON.stringify(e)}`);
    assert.ok(fs.existsSync(path.join(ROOT, e.file)), `${p}: file mancante ${e.file}`);
    assert.ok(e.file.startsWith("audio/gen/"), `${p}: le frasi devono venire da audio/gen/`);
  }
});

test("TASK-14 ogni parola di allenamento ha il campione Sounds American o il file generato", () => {
  for (const w of TRAINING) {
    const e = manifest.words[w];
    assert.ok(e, `${w}: nessuna voce nel manifest`);
    assert.ok(e.file && (e.file.startsWith("audio/sa/") || synMeta(e)),
      `${w}: serviva sa o generato marcato: ${JSON.stringify(e).slice(0, 80)}`);
    assert.ok(fs.existsSync(path.join(ROOT, e.file)), `${w}: file mancante ${e.file}`);
  }
});

test("TASK-14 nelle coppie con una parola senza campione ENTRAMBE hanno il file generato", () => {
  for (const [a, b] of PAIR_WORDS) {
    // lookup minuscolo, come fa il gioco con String(text).toLowerCase()
    const ea = manifest.words[a.toLowerCase()], eb = manifest.words[b.toLowerCase()];
    const mista = !ea || !eb;
    for (const [w, e] of [[a, ea], [b, eb]]) {
      assert.ok(e, `${w}: nessuna voce nel manifest (coppia ${a}/${b})`);
      if (mista) {
        // la parola senza campione Sounds American suona dal generato come
        // default; quella col campione lo conserva e il generato sta in .gen
        if (e.file && e.file.startsWith("audio/sa/")) {
          assert.ok(synMeta(e.gen), `${w}: il generato di riserva per le coppie manca: ${JSON.stringify(e.gen)}`);
        } else {
          assert.ok(synMeta(e), `${w}: richiede il file generato come predefinito: ${JSON.stringify(e)}`);
        }
      }
      const f = e.file || (e.gen && e.gen.file);
      assert.ok(f && fs.existsSync(path.join(ROOT, f)), `${w}: file mancante ${f}`);
    }
  }
});

test("TASK-14 le parole di SCHWA_DRILL hanno il campione Sounds American o il file generato", () => {
  for (const w of SCHWA) {
    const e = manifest.words[w];
    assert.ok(e, `${w}: nessuna voce nel manifest`);
    assert.ok(e.file && (e.file.startsWith("audio/sa/") || synMeta(e)),
      `${w}: serviva sa o generato marcato: ${JSON.stringify(e).slice(0, 80)}`);
    assert.ok(fs.existsSync(path.join(ROOT, e.file)), `${w}: file mancante ${e.file}`);
  }
});

test("TASK-14 ogni voce generate vive in audio/gen/ come mp3 mono, e il precarico non si rompe", () => {
  for (const [w, e] of Object.entries(manifest.words)) {
    assert.ok(Array.isArray(e.variants) && e.variants.length >= 1,
      `${w}: il precarico fa variants.map, l'entry deve avere variants`);
    for (const v of e.variants) {
      assert.ok(fs.existsSync(path.join(ROOT, v.file)), `${w}: file del precarico mancante ${v.file}`);
    }
    if (e.gen) {
      assert.ok(synMeta(e.gen), `${w}: la riserva generata deve essere marcata`);
      assert.ok(fs.existsSync(path.join(ROOT, e.gen.file)), `${w}: file gen mancante ${e.gen.file}`);
    }
  }
  // mp3 mono: TUTTI i file generati, non solo un campione
  for (const f of fs.readdirSync(GEN_DIR).filter((n) => n.endsWith(".mp3"))) {
    const out = require("node:child_process").execFileSync(
      "ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels",
                  "-of", "csv=p=0", path.join(GEN_DIR, f)], { encoding: "utf8" });
    assert.equal(out.trim(), "1", `${f}: i campioni generati devono essere mono`);
  }
});
