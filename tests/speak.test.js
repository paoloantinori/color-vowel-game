"use strict";
// TASK-13: speak() suona il file del manifest quando c'e', altrimenti la
// sintesi; un solo elemento Audio; stopAll lo ferma davvero.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const tick = () => new Promise((r) => setTimeout(r, 0)); // il fetch del manifest e' async
// NB: senza audio/ questi test FALLISCONO, non saltano: e' l'evidenza di merge
// (il parlato da file e' una feature di questo branch). audio.test.js invece
// salta perche' verifica solo l'integrita' dei file.

test("TASK-13 una parola del manifest suona dal file, non dalla sintesi", async () => {
  const { game, sandbox } = loadGame();
  await tick(); // il manifest arriva da fetch
  game.speak("we");
  const file = game.AUDIO_MANIFEST && game.AUDIO_MANIFEST.we && game.AUDIO_MANIFEST.we.file;
  assert.ok(file, "we deve stare nel manifest (fixture audio/ presente)");
  assert.ok(sandbox.__audioPlays.some((src) => src.includes(file)), `suona ${file}: ${sandbox.__audioPlays}`);
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "niente sintesi per una parola registrata");
  assert.equal(game.lastAudioSourceRef(), "rec");
});

test("TASK-13 una parola fuori manifest va alla sintesi vocale", async () => {
  const { game, sandbox } = loadGame();
  await tick();
  const prima = sandbox.__audioPlays.length;
  // week era fuori manifest prima di TASK-14 (aveva il campione generato);
  // serve una parola che nessun insieme del gioco copre
  game.speak("xylophone");
  assert.equal(sandbox.__audioPlays.length, prima, "nessun file suonato");
  assert.equal(sandbox.speechSynthesis._utterances.length, 1);
  assert.equal(sandbox.speechSynthesis._utterances[0].text, "xylophone");
  assert.equal(game.lastAudioSourceRef(), "syn");
});

test("TASK-13 stopAll ferma anche l'elemento Audio", async () => {
  const { game, sandbox } = loadGame();
  await tick();
  game.speak("we");
  game.stopAll();
  assert.equal(sandbox.__audioPauses.length, 1, "l'elemento Audio va messo in pausa");
});
