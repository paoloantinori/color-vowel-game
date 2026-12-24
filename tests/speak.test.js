"use strict";
// TASK-13 + TASK-24: speak() suona SOLO il file del manifest; la sintesi del
// browser non esiste piu'. Un testo senza file mostra l'avviso visibile e
// nessun suono sostitutivo; un solo elemento Audio; stopAll lo ferma davvero.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const tick = () => new Promise((r) => setTimeout(r, 0)); // il fetch del manifest e' async
// NB: senza audio/ questi test FALLISCONO, non saltano: e' l'evidenza di merge
// (il parlato da file e' una feature di questo branch). audio.test.js invece
// salta perche' verifica solo l'integrita' dei file.

test("TASK-13 una parola del manifest suona dal file", async () => {
  const { game, sandbox } = loadGame();
  await tick(); // il manifest arriva da fetch
  game.speak("we");
  const file = game.AUDIO_MANIFEST && game.AUDIO_MANIFEST.we && game.AUDIO_MANIFEST.we.file;
  assert.ok(file, "we deve stare nel manifest (fixture audio/ presente)");
  assert.ok(sandbox.__audioPlays.some((src) => src.includes(file)), `suona ${file}: ${sandbox.__audioPlays}`);
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "niente sintesi: non esiste piu'");
  assert.equal(game.lastAudioSourceRef(), "sa", "we e' un campione Sounds American");
});

test("TASK-16 il badge distingue le tre fonti: Sounds American, Commons, generata", async () => {
  const { game } = loadGame();
  await tick();
  game.speak("we"); // campione Sounds American
  assert.equal(game.lastAudioSourceRef(), "sa");
  game.speak("week"); // registrazione umana da Wikimedia Commons
  assert.equal(game.lastAudioSourceRef(), "commons");
  game.speak("pudding"); // voce generata con Ava (mancava su Commons)
  assert.equal(game.lastAudioSourceRef(), "gen");
});

test("TASK-24 un testo fuori manifest: avviso visibile, nessun suono, nessuna sintesi", async () => {
  const { game, sandbox } = loadGame();
  await tick();
  const prima = sandbox.__audioPlays.length;
  const p = game.speak("xylophone");
  await p; // la promise si risolve subito: le catene non restano appese
  assert.equal(sandbox.__audioPlays.length, prima, "nessun file suonato");
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "nessuna voce sostitutiva");
  assert.equal(game.lastAudioSourceRef(), "", "il badge non mente");
  const alert = sandbox.document.getElementById("audioAlert");
  assert.ok(alert, "l'elemento dell'avviso esiste");
  assert.ok(alert.textContent.includes("xylophone"), `l'avviso nomina il testo: ${alert.textContent}`);
  assert.notEqual(alert.style.display, "none", "l'avviso e' visibile");
});

test("TASK-13 stopAll ferma anche l'elemento Audio", async () => {
  const { game, sandbox } = loadGame();
  await tick();
  game.speak("we");
  game.stopAll();
  assert.equal(sandbox.__audioPauses.length, 1, "l'elemento Audio va messo in pausa");
});
