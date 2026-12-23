"use strict";
// TASK-15 rilievo: il fallback su errore del file suona la sintesi per la
// STESSA parola (il badge dice la verita'), la promise originale si risolve
// solo a fine sintesi di riserva, e lo stopAll durante la riserva uccide
// tutto senza far partire nulla. Deterministico: onerror sincrono nel play,
// onend della sintesi solo a mano.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const tick = () => new Promise((r) => setTimeout(r, 0));

async function gameConFileRotto() {
  const g = loadGame();
  await tick();
  g.game.AUDIO_MANIFEST = { we: { file: "audio/sa/rotta.mp3" } };
  const ordine = [];
  g.sandbox.Audio = function () {
    this.src = ""; this.onended = null; this.onerror = null;
    this.play = () => {
      ordine.push("file:" + this.src);
      this.onerror(); // errore sincrono: il file "rotta" e' illeggibile subito
      return Promise.resolve();
    };
    this.pause = () => { ordine.push("pause:" + this.src); };
  };
  g.sandbox.speechSynthesis.speak = function (u) {
    ordine.push("syn:" + u.text);
    // niente onend automatico: lo scatta il test quando vuole
    g.sandbox.speechSynthesis._pending = g.sandbox.speechSynthesis._pending || [];
    g.sandbox.speechSynthesis._pending.push(u);
  };
  return { game: g.game, sandbox: g.sandbox, ordine };
}

test("file in errore: la riserva in sintesi parte per la stessa parola", async () => {
  const { game, sandbox, ordine } = await gameConFileRotto();
  game.AUDIO_MANIFEST = { we: { file: "audio/sa/rotta.mp3" } };
  game.speak("we");
  assert.deepEqual(ordine, ["file:audio/sa/rotta.mp3", "pause:audio/sa/rotta.mp3", "syn:we"], "onerror -> pausa file -> riserva in sintesi");
});

test("la promise originale si risolve solo a fine sintesi di riserva", async () => {
  const { game, sandbox, ordine } = await gameConFileRotto();
  game.AUDIO_MANIFEST = { we: { file: "audio/sa/rotta.mp3" } };
  let risolta = false;
  game.speak("we").then(() => { risolta = true; });
  await new Promise((r) => setTimeout(r, 30));
  // la sintesi finta e' ancora in corsa: niente risoluzione
  assert.equal(risolta, false, "la promise non si risolve finche' la sintesi suona");
  // faccio finire la sintesi: ora si risolve
  sandbox.speechSynthesis._pending.forEach((u) => u.onend && u.onend());
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(risolta, true, "risolta a fine sintesi di riserva");
});

test("stopAll durante la riserva: la promise non si risolve (catena morta)", async () => {
  const { game, sandbox, ordine } = await gameConFileRotto();
  game.AUDIO_MANIFEST = { we: { file: "audio/sa/rotta.mp3" } };
  let risolta = false;
  const p = game.speak("we").then(() => { risolta = true; });
  await new Promise((r) => setTimeout(r, 20)); // la riserva e' partita
  game.stopAll();
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(risolta, false, "lo stop uccide anche la riserva: catena morta");
  assert.deepEqual(ordine.filter((x) => x.startsWith("syn")), ["syn:we"], "una sola sintesi");
});
