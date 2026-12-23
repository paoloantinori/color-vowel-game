"use strict";
// TASK-22: l'esercizio dello schwa. I dati dell'app si ricontrollano contro
// cmudict come fa pron.test.js; il gioco ha SRS e statistiche propri.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { loadGame } = require("./harness.js");

const FIX = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "schwa.json"), "utf8")).words;
const PRON = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", "pron.json"), "utf8")).words;
const VOWEL = /^[A-Z]+[0-9]$/;

const tick = () => new Promise((r) => setTimeout(r, 0));
// indici delle sillabe deboli secondo cmudict: AH0 (schwa pieno) e ER0
// (schwa con r), come in gen-schwa.py; si re-deriva qui per controverificare
// il generatore, non si condivide con lui
const deboli = (vows) => vows.map((p, i) => ((p === "AH0" || p === "ER0") ? i : -1)).filter((i) => i >= 0);

test("TASK-22 i dati dell'app coincidono col fixture generato da cmudict", async () => {
  const { game } = loadGame();
  await tick();
  assert.equal(game.SCHWA_DRILL.length, Object.keys(FIX).length, "parole dell'app = fixture");
  for (const d of game.SCHWA_DRILL) {
    const f = FIX[d.w];
    assert.ok(f, `${d.w} manca nel fixture`);
    assert.deepEqual([...d.s], f.sylls, `${d.w}: sillabe`);
    assert.deepEqual([...d.sw], f.schwas, `${d.w}: indici schwa`);
    assert.equal(d.st, f.stress, `${d.w}: accento`);
  }
});

test("TASK-22 il fixture torna a cmudict: vocali, AH0, accento, campione", () => {
  for (const [w, f] of Object.entries(FIX)) {
    const phones = PRON[w][0];
    const vows = phones.filter((p) => VOWEL.test(p));
    assert.equal(f.sylls.length, vows.length, `${w}: ${f.sylls.length} pezzi contro ${vows.length} vocali`);
    assert.deepEqual(f.schwas, deboli(vows), `${w}: schwa`);
    assert.equal(f.stress, vows.findIndex((p) => p.endsWith("1")), `${w}: accento`);
    assert.ok(f.file && fs.existsSync(path.join(__dirname, "..", f.file)), `${w}: campione`);
    // ogni pronuncia alternativa mantiene le deboli (AH0 o ER0) dove sono
    for (const vs of PRON[w]) {
      const v2 = vs.filter((p) => VOWEL.test(p));
      assert.deepEqual(deboli(v2), deboli(vows), `${w}: pronuncia alternativa ${vs.join(" ")} sposta le deboli`);
    }
  }
});

test("TASK-22 almeno 20 parole, tutte col campione registrato nel manifest", async () => {
  const { game } = loadGame();
  await tick();
  assert.ok(game.SCHWA_DRILL.length >= 20, `sono ${game.SCHWA_DRILL.length}`);
  for (const d of game.SCHWA_DRILL) {
    assert.ok(game.AUDIO_MANIFEST[d.w], `${d.w} senza campione: la sintesi non riduce le vocali`);
  }
});

test("TASK-22 SRS e statistiche propri nello stato, il resto non si tocca", async () => {
  const { game, sandbox } = loadGame();
  await tick();
  sandbox.Math.random = () => 0.9;
  game.startSchwa();
  const before = { srs: { ...game.S.srs }, vowels: { ...game.S.vowels } };
  const d = game.schwaQueue[0];
  game.answerSchwa(d, d.sw[0]); // risposta giusta
  assert.equal(game.S.schwa.att, 1, "statistica propria");
  assert.equal(game.S.schwa.srs[d.w].seen, 1, "SRS proprio");
  assert.equal(game.S.schwa.srs[d.w].lv, 1, "sale di livello");
  assert.deepEqual({ ...game.S.srs }, before.srs, "l'SRS delle parole non cambia");
  assert.deepEqual(Object.keys(game.S.vowels), Object.keys(before.vowels), "le statistiche vocaliche non cambiano");
});

test("TASK-22 la sessione rispetta la scadenza e rifiuta le sillabe sbagliate", async () => {
  const { game, sandbox } = loadGame();
  await tick();
  // tutto visto tranne due parole
  const st = game.S;
  st.schwa = { srs: {}, att: 0, ok: 0 };
  for (const d of game.SCHWA_DRILL.slice(2)) {
    st.schwa.srs[d.w] = { lv: 2, due: Date.now() + 86400000, seen: 1, ok: 1 };
  }
  sandbox.Math.random = () => 0.9;
  game.startSchwa();
  const q = game.schwaQueue;
  assert.ok(q.length <= 10, "sessione corta");
  const d = q[0];
  const wrong = d.s.findIndex((_, i) => !d.sw.includes(i));
  game.answerSchwa(d, wrong);
  assert.equal(game.S.schwa.srs[d.w].lv, 0, "lo sbaglio abbatte il livello");
  assert.equal(game.S.schwa.att, 1);
});

test("/simplify: una sola riproduzione della parola nel feedback, non due", async () => {
  const { game, sandbox } = loadGame();
  await tick();
  sandbox.Math.random = () => 0.9;
  game.startSchwa();
  await tick();
  const d = game.schwaQueue[0];
  const prima = sandbox.__audioPlays.length;
  game.answerSchwa(d, d.sw[0]); // risposta giusta
  await new Promise((r) => setTimeout(r, 40));
  const delFile = sandbox.__audioPlays.slice(prima).filter((s) => s === game.AUDIO_MANIFEST[d.w].file);
  assert.equal(delFile.length, 1, `il riascolto parte una volta sola, non ${delFile.length}: ${delFile}`);
});

test("code-review: dopo la risposta il click sulla parola non uccide la catena", async () => {
  // il drill avanza alla fine del riascolto: un click sulla parola DURANTE
  // il riascolto farebbe partire un speak nuovo che aumenta l'epoca e la
  // catena non arriverebbe mai alla parola successiva (Avanti e' nascosto
  // nelle risposte giuste: sessione bloccata). Il click va disinnescato.
  const { game, sandbox } = loadGame();
  await tick();
  sandbox.Math.random = () => 0.9;
  game.startSchwa();
  await tick();
  const wd = sandbox.document.getElementById("schwaWord");
  assert.equal(typeof wd.onclick, "function", "prima della risposta si puo' riascoltare");
  game.answerSchwa(game.schwaQueue[0], game.schwaQueue[0].sw[0]);
  assert.equal(wd.onclick, null, "dopo la risposta il click sulla parola e' disinnescato");
});
