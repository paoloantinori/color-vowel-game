"use strict";
// PARTE A (revisione coordinatore): dentro una stessa prova di coppie le
// parole vengono dalla STESSA fonte.Registrata solo se entrambe le parole
// della coppia hanno un campione, altrimenti entrambe in sintesi: la
// differenza di voce tra le due parole rivelerebbe la risposta.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const tick = () => new Promise((r) => setTimeout(r, 0));

async function pairsGame() {
  const g = loadGame();
  await tick(); // il manifest arriva da fetch
  g.sandbox.Math.random = () => 0.9; // sempre sottoprova "stessa/diversa vocale"
  g.game.pSess = { att: 0, ok: 0 };
  return g;
}

test("PARTE A coppia mista (beat senza campione, bit con): nessun file suona", async () => {
  const { game, sandbox } = await pairsGame();
  game.selContrast = "i|ɪ";
  game.pQueue = [{ a: "beat", b: "bit", key: "i|ɪ", recorded: game.pairHasSamples("beat", "bit") }];
  game.pIdx = 0;
  game.renderPairsItem();
  assert.equal(sandbox.__audioPlays.length, 0, `file suonato in una coppia mista: ${sandbox.__audioPlays}`);
  assert.ok(sandbox.speechSynthesis._utterances.length >= 1, "le parole devono suonare in sintesi");
});

test("PARTE A coppia completa (fool e full entrambi con campione): entrambe da file", async () => {
  const { game, sandbox } = await pairsGame();
  game.selContrast = "u|ʊ";
  game.pQueue = [{ a: "fool", b: "full", key: "u|ʊ", recorded: game.pairHasSamples("fool", "full") }];
  game.pIdx = 0;
  game.renderPairsItem();
  await new Promise((r) => setTimeout(r, 60)); // la seconda parte dopo la fine della prima
  assert.equal(sandbox.__audioPlays.length, 2, `servono due file: ${sandbox.__audioPlays}`);
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "niente sintesi per una coppia completa");
});

test("PARTE A l'esposizione di una coppia mista non suona file", async () => {
  const { game, sandbox } = await pairsGame();
  game.selContrast = "i|ɪ";
  game.pQueue = [];
  game.startPairs();
  await new Promise((r) => setTimeout(r, 30)); // la catena speak().then()
  assert.equal(sandbox.__audioPlays.length, 0, `esposizione mista con file: ${sandbox.__audioPlays}`);
  assert.equal(sandbox.speechSynthesis._utterances.length, 2, "entrambe in sintesi");
});

test("PARTE A il trial 'quale parola' di una coppia mista non suona file", async () => {
  const { game, sandbox } = await pairsGame();
  game.selContrast = "i|ɪ";
  game.pQueue = [{ a: "beat", b: "bit", key: "i|ɪ", recorded: game.pairHasSamples("beat", "bit") }];
  game.pIdx = 0;
  sandbox.Math.random = () => 0.3; // < 0.6: sottoprova "quale parola hai sentito"
  game.renderPairsItem();
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(sandbox.__audioPlays.length, 0, `il bersaglio di una coppia mista non deve usare file: ${sandbox.__audioPlays}`);
  assert.ok(sandbox.speechSynthesis._utterances.length >= 1, "il bersaglio deve suonare in sintesi");
});
