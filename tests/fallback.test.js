"use strict";
// TASK-24: il file che non si carica NON ha piu' la riserva in sintesi.
// Quel che resta: l'avviso visibile all'utente, la promise che si risolve
// (le catene delle sessioni proseguono senza audio) e lo stopAll che
// uccide la catena come prima. Deterministico: onerror sincrono nel play.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const tick = () => new Promise((r) => setTimeout(r, 0));

async function gameConFileRotto(opts = {}) {
  const g = loadGame();
  await tick();
  g.game.AUDIO_MANIFEST = { we: { file: "audio/sa/rotta.mp3" } };
  const ordine = [];
  g.sandbox.Audio = function () {
    this.src = ""; this.onended = null; this.onerror = null;
    this.play = () => {
      ordine.push("file:" + this.src);
      if (opts.asyncError) setTimeout(() => { if (this.onerror) this.onerror(); }, 10);
      else this.onerror(); // errore immediato: il file "rotto" e' illeggibile subito
      return Promise.resolve();
    };
    this.pause = () => { ordine.push("pause:" + this.src); };
  };
  return { game: g.game, sandbox: g.sandbox, ordine };
}

test("TASK-24 file in errore: avviso visibile, NESSUNA riserva in sintesi", async () => {
  const { game, sandbox, ordine } = await gameConFileRotto();
  await game.speak("we");
  assert.deepEqual(ordine, ["file:audio/sa/rotta.mp3"], "una sola prova di file, niente altro");
  assert.equal(sandbox.speechSynthesis._utterances.length, 0, "la sintesi del browser non esiste piu'");
  const alert = sandbox.document.getElementById("audioAlert");
  assert.ok(alert.textContent.includes("we"), `l'avviso nomina la parola: ${alert.textContent}`);
  assert.notEqual(alert.style.display, "none", "l'avviso e' visibile");
  assert.equal(game.lastAudioSourceRef(), "", "il badge resta vuoto: niente suonato");
});

test("TASK-24 la promise del file rotto si risolve comunque: la catena prosegue", async () => {
  const { game } = await gameConFileRotto();
  let risolta = false;
  const p = game.speak("we").then(() => { risolta = true; });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(risolta, true, "risolta subito: chi await non resta appeso senza audio");
  await p;
});

test("TASK-24 stopAll durante il file: la catena muore come sempre", async () => {
  const { game, ordine } = await gameConFileRotto({ asyncError: true });
  let risolta = false;
  game.speak("we").then(() => { risolta = true; });
  game.stopAll();
  await new Promise((r) => setTimeout(r, 30));
  assert.equal(risolta, false, "lo stop uccide la catena: contratto invariato");
  assert.ok(ordine.some((x) => x.startsWith("pause:")), "l'elemento Audio viene fermato");
  // la promise resta volutamente irrisolta: nessun await su di essa
});
