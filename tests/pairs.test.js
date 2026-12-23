"use strict";
// PARTE A (revisione coordinatore) + TASK-14: dentro una stessa prova di
// coppie le parole vengono dal file. Dal provino Kokoro OGNI parola di
// coppia ha un campione (Sounds American o generato), quindi la vecchia
// proprietà "coppia mista in sintesi" non esiste piu': ora entrambe le
// parole suonano dal proprio file. La preoccupazione originale (la voce
// diversa tra le due parole rivelerebbe la risposta: sa vs generato) resta
// VERA e passa a TASK-24, che imporrà la stessa sorgente per coppia.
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

test("TASK-14 coppia con parola generata (beat Kokoro, bit Sounds American): entrambe da file", async () => {
  const { game, sandbox } = await pairsGame();
  game.selContrast = "i|ɪ";
  game.pQueue = [{ a: "beat", b: "bit", key: "i|ɪ", recorded: game.pairHasSamples("beat", "bit") }];
  game.pIdx = 0;
  assert.equal(game.pQueue[0].recorded, true, "con TASK-14 ogni parola di coppia ha un campione");
  game.renderPairsItem();
  await new Promise((r) => setTimeout(r, 60)); // la seconda parola dopo la fine della prima
  assert.equal(sandbox.__audioPlays.length, 2, `servono due file: ${sandbox.__audioPlays}`);
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "niente sintesi quando entrambe hanno il file");
});

test("PARTE A coppia completa (fool e full entrambi con campione sa): entrambe da file", async () => {
  const { game, sandbox } = await pairsGame();
  game.selContrast = "u|ʊ";
  game.pQueue = [{ a: "fool", b: "full", key: "u|ʊ", recorded: game.pairHasSamples("fool", "full") }];
  game.pIdx = 0;
  assert.equal(game.pQueue[0].recorded, true, "entrambe Sounds American: coppia registrata");
  game.renderPairsItem();
  await new Promise((r) => setTimeout(r, 60)); // la seconda parte dopo la fine della prima
  assert.equal(sandbox.__audioPlays.length, 2, `servono due file: ${sandbox.__audioPlays}`);
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "niente sintesi per una coppia completa");
});

test("TASK-14 l'esposizione di una coppia con parola generata suona entrambi i file", async () => {
  const { game, sandbox } = await pairsGame();
  game.selContrast = "i|ɪ";
  game.pQueue = [];
  game.startPairs();
  await new Promise((r) => setTimeout(r, 60)); // due riproduzioni in catena
  assert.equal(sandbox.__audioPlays.length, 2, `esposizione con file: ${sandbox.__audioPlays}`);
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "entrambe dal file");
});

test("TASK-14 il trial 'quale parola' di una coppia con parola generata suona dal file", async () => {
  const { game, sandbox } = await pairsGame();
  game.selContrast = "i|ɪ";
  game.pQueue = [{ a: "beat", b: "bit", key: "i|ɪ", recorded: game.pairHasSamples("beat", "bit") }];
  game.pIdx = 0;
  sandbox.Math.random = () => 0.3; // < 0.6: sottoprova "quale parola hai sentito"
  game.renderPairsItem();
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(sandbox.__audioPlays.length, 1, `il bersaglio suona dal file: ${sandbox.__audioPlays}`);
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "niente sintesi per il bersaglio con file");
});
