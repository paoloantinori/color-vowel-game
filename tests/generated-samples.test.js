"use strict";
// TASK-14/16: ogni testo riproducibile dal gioco ha un file, e le fonti sono
// tre: Sounds American (audio/sa/), Wikimedia Commons (audio/commons/,
// attribuzione obbligatoria), voci generate con edge-tts Ava (audio/gen/,
// non pubblicabili cosi'). L'insieme si ricalcola dal codice (index.html)
// con la stessa logica di tools/gen-samples.py. Le coppie suonano dalla
// STESSA fonte (entrambe sa, entrambe commons, entrambe generata).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "audio", "manifest.json"), "utf8"));
const license = fs.readFileSync(path.join(ROOT, "audio", "LICENSE.md"), "utf8");
const GEN_DIR = path.join(ROOT, "audio", "gen");
const COM_DIR = path.join(ROOT, "audio", "commons");

// TASK-16 Kokoro sparisce: nessun riferimento nel repo distribuito
test("TASK-16 Kokoro non esiste piu' nel codice e nel manifest", () => {
  assert.ok(!/kokoro/i.test(src), "Kokoro ancora citato in index.html");
  for (const [w, e] of Object.entries(manifest.words)) {
    assert.ok(!/kokoro/i.test(JSON.stringify(e)), `${w}: voce manifest ancora Kokoro`);
    for (const v of e.variants || []) {
      assert.ok(!/kokoro/i.test(JSON.stringify(v)), `${w}: variant ancora Kokoro`);
    }
    if (e.gen) assert.ok(!/kokoro/i.test(JSON.stringify(e.gen)), `${w}: gen ancora Kokoro`);
  }
  assert.ok(!/kokoro/i.test(license), "Kokoro ancora citato in LICENSE.md");
  assert.ok(!/mlx-audio|am_michael/i.test(src), "vecchio motore ancora citato in index.html");
});

const block = (start, end) => {
  const a = src.indexOf(start);
  const b = src.indexOf(end);
  assert.ok(a >= 0 && b > a, `blocco non trovato in index.html: ${start} .. ${end}`);
  return src.slice(a, b);
};
const quoted = (s) => [...s.matchAll(/"([^"]+)"/g)].map((m) => m[1]);

// le dieci frasi colore di VOWELS
const PHRASES = [...new Set([...src.matchAll(/color:"([^"]+)"/g)].map((m) => m[1].toLowerCase()))];
assert.equal(PHRASES.length, 10, `le dieci frasi colore, ho ${PHRASES.length}: ${PHRASES.join(", ")}`);

// parole delle liste di allenamento senza campione Sounds American
const wblock = block("const WORDS={", "// Parole con sillaba");
const TRAINING = [];
for (const [, list] of wblock.matchAll(/:\[(.*?)\],?\n/g)) {
  for (const w of quoted(list)) TRAINING.push(w);
}

// coppie minime: le due parole SEMPRE dalla stessa fonte
const PAIR_WORDS = [];
for (const [, groups] of block("const PAIRS={", "const SRS_DAYS").matchAll(/pairs:\[(.*?)\]\}/g)) {
  for (const [, a, b] of groups.matchAll(/\["([^"]+)","([^"]+)"\]/g)) PAIR_WORDS.push([a, b]);
}
assert.ok(PAIR_WORDS.length >= 40, `le coppie minime, ho ${PAIR_WORDS.length}`);

// le parole di SCHWA_DRILL senza campione
const SCHWA = [...new Set([...block("const SCHWA_DRILL=[", "let schwaQueue").matchAll(/\{w:"([^"]+)"/g)].map((m) => m[1]))];

const slug = (t) => t.replace(/ /g, "_");
const isSa = (e) => String(e.file || "").startsWith("audio/sa/");
const hasCommons = (e) => !!e.commons;
const hasGenerated = (e) => !!e.gen;
// sorgente condivisa di una coppia: "sa" | "commons" | "gen" | null
const pairSourceOf = (ea, eb) => {
  if (isSa(ea) && isSa(eb)) return "sa";
  if (hasCommons(ea) && hasCommons(eb)) return "commons";
  if (hasGenerated(ea) && hasGenerated(eb)) return "gen";
  return null;
};
const fileOfSource = (e, source) =>
  source === "sa" ? e.file : (source === "commons" ? e.commons.file : e.gen.file);

test("TASK-16 le dieci frasi colore hanno il file generato (Ava) marcato", () => {
  for (const p of PHRASES) {
    const e = manifest.words[p];
    assert.ok(e, `${p}: manca nel manifest`);
    assert.ok(hasGenerated(e) && e.gen.engine === "edge-tts" && e.gen.voice === "en-US-AvaNeural",
      `${p}: marcatura Ava incompleta: ${JSON.stringify(e.gen || e)}`);
    assert.ok(fs.existsSync(path.join(ROOT, e.file)), `${p}: file mancante ${e.file}`);
    assert.ok(e.file.startsWith("audio/gen/"), `${p}: le frasi devono venire da audio/gen/`);
  }
});

test("TASK-16 ogni parola di allenamento ha un file (sa, commons o generato)", () => {
  for (const w of TRAINING) {
    const e = manifest.words[w];
    assert.ok(e, `${w}: nessuna voce nel manifest`);
    const has = isSa(e) || hasCommons(e) || hasGenerated(e);
    assert.ok(has && e.file, `${w}: nessuna sorgente: ${JSON.stringify(e).slice(0, 80)}`);
    assert.ok(fs.existsSync(path.join(ROOT, e.file)), `${w}: file mancante ${e.file}`);
    if (hasCommons(e)) {
      // ogni file Commons porta autore, licenza e pagina nel manifest
      // (licenza_url e' opzionale: public domain non ha un url standard)
      assert.ok(e.commons.autore && e.commons.licenza && e.commons.pagina,
        `${w}: attribuzione Commons incompleta`);
      const inLicense = new RegExp(`^\\| ${w} \\|`, "m").test(license);
      assert.ok(inLicense, `${w}: manca nella tabella Commons di LICENSE.md`);
    }
  }
});

test("TASK-16 le coppie suonano dalla stessa sorgente (sa, commons o generata)", () => {
  const conta = { sa: 0, commons: 0, gen: 0, mista: 0 };
  for (const [a, b] of PAIR_WORDS) {
    const ea = manifest.words[a.toLowerCase()], eb = manifest.words[b.toLowerCase()];
    assert.ok(ea && eb, `coppia ${a}/${b}: voci mancanti`);
    const source = pairSourceOf(ea, eb);
    conta[source || "mista"]++;
    assert.ok(source, `coppia ${a}/${b} senza sorgente comune: ${ea.file} contro ${eb.file}`);
    for (const [w, e] of [[a, ea], [b, eb]]) {
      const f = fileOfSource(e, source);
      assert.ok(f && fs.existsSync(path.join(ROOT, f)), `${w}: file mancante per la sorgente ${source}`);
    }
  }
  assert.equal(conta.mista, 0, `coppie miste: ${conta.mista}`);
});

test("TASK-16 le parole di SCHWA_DRILL hanno un file", () => {
  for (const w of SCHWA) {
    const e = manifest.words[w];
    assert.ok(e && e.file && fs.existsSync(path.join(ROOT, e.file)),
      `${w}: nessun file: ${JSON.stringify(e).slice(0, 80)}`);
  }
});

test("TASK-24 la sintesi del browser non esiste piu' nel codice del gioco", () => {
  assert.ok(!/speechSynthesis/.test(src), "speechSynthesis ricomparso in index.html");
  assert.ok(!/SpeechSynthesisUtterance/.test(src), "SpeechSynthesisUtterance ricomparso");
  assert.ok(!/forceSynth/.test(src), "forceSynth ricomparso");
});

test("TASK-23 la scheda dei suoni suona la frase colore, non l'ancora", () => {
  assert.equal((src.match(/speak\('\$\{v\.color\}'\)/g) || []).length, 3,
    "le tre chiamate della scheda devono passare la frase colore");
  assert.ok(!/speak\('\$\{v\.anchor\}'\)/.test(src), "una chiamata suona ancora la sola ancora");
});

test("TASK-16 ogni voce del manifest ha variants e file esistenti (precarico)", () => {
  for (const [w, e] of Object.entries(manifest.words)) {
    assert.ok(Array.isArray(e.variants) && e.variants.length >= 1,
      `${w}: il precarico fa variants.map, l'entry deve avere variants`);
    for (const v of e.variants) {
      assert.ok(fs.existsSync(path.join(ROOT, v.file)), `${w}: file del precarico mancante ${v.file}`);
    }
    for (const f of [e.commons, e.gen]) {
      if (f) assert.ok(fs.existsSync(path.join(ROOT, f.file)), `${w}: file sorgente mancante ${f.file}`);
    }
  }
  // mp3 mono: TUTTI i file generati e commons (una spawn ffprobe ciascuno, ~50 ms)
  for (const dir of [GEN_DIR, COM_DIR]) {
    for (const f of fs.readdirSync(dir).filter((n) => n.endsWith(".mp3"))) {
      const out = require("node:child_process").execFileSync(
        "ffprobe", ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels",
                    "-of", "csv=p=0", path.join(dir, f)], { encoding: "utf8" });
      assert.equal(out.trim(), "1", `${dir}/${f}: i campioni devono essere mono`);
    }
  }
});

test("TASK-16 LICENSE.md: ogni file Commons ha autore e licenza nella tabella", () => {
  const commons = Object.entries(manifest.words)
    .filter(([, e]) => hasCommons(e));
  assert.ok(commons.length >= 40, `file commons nel manifest, ho ${commons.length}`);
  for (const [w, e] of commons) {
    const row = new RegExp(`^\\| ${w} \\|`, "m").test(license)
      && license.includes(e.commons.autore) && license.includes(e.commons.licenza);
    assert.ok(row, `${w}: riga LICENSE.md incompleta (autore o licenza)`);
  }
});
