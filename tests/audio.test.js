"use strict";
// Integrita' di audio/: ogni file citato dal manifest esiste, non e' vuoto e
// sembra un mp3 (ID3v2 o frame sync). E il manifest non cita file assenti.
// Se audio/ manca del tutto (per esempio un worktree senza i binari) il test
// salta con un motivo esplicito: la presenza in pagina e' della suite browser.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

const AUDIO = path.join(__dirname, "..", "audio");

function looksMp3(buf) {
  if (buf.length < 3) return false;
  const id3 = buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33; // "ID3"
  const sync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0; // frame sync MPEG
  return id3 || sync;
}

test("TASK-12 manifest: file citati esistenti, non vuoti, mp3 validi", { skip: !fs.existsSync(AUDIO) && "audio/ assente: lanciare tools/fetch-sounds-american.py" }, () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(AUDIO, "manifest.json"), "utf8"));
  const words = Object.keys(manifest.words || {});
  assert.ok(words.length >= 300, `manifest troppo povero: ${words.length} parole`);
  const problemi = [];
  for (const w of words) {
    for (const v of manifest.words[w].variants) {
      const f = path.join(__dirname, "..", v.file);
      if (!fs.existsSync(f)) { problemi.push(`${w}: ${v.file} mancante`); continue; }
      const st = fs.statSync(f);
      if (st.size === 0) { problemi.push(`${w}: ${v.file} vuoto`); continue; }
      if (!looksMp3(fs.readFileSync(f).subarray(0, 3))) problemi.push(`${w}: ${v.file} non inizia come mp3`);
    }
  }
  assert.deepEqual(problemi, [], problemi.join(" | "));
});

test("TASK-12 ogni parola del manifest ha un default coerente con le varianti", { skip: !fs.existsSync(AUDIO) && "audio/ assente" }, () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(AUDIO, "manifest.json"), "utf8"));
  for (const [w, e] of Object.entries(manifest.words)) {
    // TASK-16: le tre fonti hanno contratti diversi. Sintetiche (Ava):
    // file, engine, voice. Commons: file, vowel, e l'attribuzione nel campo
    // commons. Sounds American: il contratto originale (file, vowel, page).
    if (e.synthetic) {
      assert.ok(e.file && e.engine && e.voice, `${w}: marcatura sintetica incompleta (${JSON.stringify(e).slice(0, 80)})`);
    } else if (e.commons) {
      assert.ok(e.file && e.commons.autore && e.commons.licenza, `${w}: attribuzione commons incompleta (${JSON.stringify(e).slice(0, 80)})`);
    } else {
      assert.ok(e.file && e.vowel && e.page, `${w}: campo mancante (${JSON.stringify(e).slice(0, 80)})`);
    }
    assert.ok(e.variants.some((v) => v.file === e.file), `${w}: il default non e' tra le varianti`);
    assert.ok(fs.existsSync(path.join(__dirname, "..", e.file)), `${w}: file default assente`);
  }
});
