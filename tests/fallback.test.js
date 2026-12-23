"use strict";
// TASK-15 rilievo: il fallback su errore del file e' la continuazione della
// STESSA pronuncia. La promise originale si risolve solo quando la sintesi
// di riserva ha finito; uno stopAll nel frattempo la uccide.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const tick = () => new Promise((r) => setTimeout(r, 0));

test("il fallback in sintesi parte subito ma la promise si risolve a fine sintesi", async () => {
  const { game, sandbox } = loadGame();
  await tick();
  game.AUDIO_MANIFEST = { we: { file: "audio/sa/rotta.mp3" } };
  const synthStart = { t: 0 };
  sandbox.speechSynthesis.speak = function (u) { synthStart.t = Date.now(); sandbox.speechSynthesis._utterances.push(u.text); };
  let risolta = false;
  const p = game.speak("we").then(() => { risolta = true; });
  await new Promise((r) => setTimeout(r, 30)); // onerror del file + avvio sintesi
  assert.equal(risolta, false, "la promise non si risolve finche' la sintesi non finisce");
  sandbox.speechSynthesis._utterances.forEach((u) => u.onend && u.onend());
  await p;
  assert.equal(sandbox.speechSynthesis._utterances[0].text, "we");
});

test("un file in errore dentro una catena: la parola dopo parte solo dopo la sintesi di riserva", async () => {
  const { game, sandbox } = loadGame();
  game.AUDIO_MANIFEST = { we: { file: "audio/sa/rotta.mp3" } };
  const ordine = [];
  sandbox.speechSynthesis.speak = function (u) { sandbox.speechSynthesis._utterances.push(u.text); ordine.push("syn:" + u.text); };
  sandbox.Audio.prototype.play = function () { ordine.push("file:" + this.src); const e = this.onerror; if (e) setTimeout(e, 5); return Promise.resolve(); };
  game.speak("we").then(() => game.speak("b"));
  await new Promise((r) => setTimeout(r, 60));
  const idxFile = ordine.findIndex((x) => x.startsWith("file:"));
  const idxSyn = ordine.findIndex((x) => x.startsWith("syn:"));
  assert.ok(idxFile >= 0 && idxSyn > idxFile, `ordine: ${ordine.join(" -> ")}`);
  assert.ok(!ordine.some((x) => x.startsWith("syn:b") || x === "file:audio/sa/b.mp3"), "b non parte prima della fine della sintesi di riserva");
});
