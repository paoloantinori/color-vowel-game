"use strict";
// Harness: esegue lo script inline di index.html in una sandbox Node con stub
// minimi di document, localStorage e speechSynthesis. index.html resta l'unico
// file distribuito: qui lo si legge e lo si valuta, senza build ne' copie.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

function makeElement() {
  return {
    innerHTML: "", textContent: "", className: "", value: "",
    style: {}, dataset: {}, disabled: false, onclick: null,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    appendChild(child) { return child; },
    // il which-one delle coppie fa querySelectorAll(".pw") su pairsBody e
    // scrive textContent sui due risultati: servono due stub reali
    querySelectorAll(sel) {
      if (sel === ".pw") return [makeElement(), makeElement()];
      return [];
    },
    querySelector() { return null; },
    focus() {},
  };
}

function makeLocalStorage(seed) {
  const store = new Map(Object.entries(seed || {}));
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
    _dump: () => Object.fromEntries(store),
  };
}

// Carica il gioco in un contesto fresco. seed: contenuto iniziale di localStorage.
// Ritorna le interne dello script tramite __cvg (aggiunto in coda alla stessa
// valutazione, cosi' i binding lessicali restano in scope).
function loadGame(seed) {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) throw new Error("nessun blocco <script> trovato in index.html");
  const localStorage = makeLocalStorage(seed);
  const elements = {};
  const sandbox = {
    localStorage,
    __audioPlays: [],
    __audioPauses: [],
    console,
    setTimeout, clearTimeout, setInterval, clearInterval,
    Date, Math, JSON, Promise, Array, Object, String, Number, Boolean, Set, Map,
    document: {
      getElementById: (id) => elements[id] || (elements[id] = makeElement()),
      createElement: () => makeElement(),
      querySelectorAll: () => [],
      querySelector: () => null,
      body: makeElement(),
    },
    speechSynthesis: {
      _utterances: [],
      getVoices: () => [],
      speak(u) {
        sandbox.speechSynthesis._utterances.push(u);
        setTimeout(() => { if (u && u.onend) u.onend(); }, 10);
      },
      cancel() {},
      onvoiceschanged: null,
    },
    SpeechSynthesisUtterance: function SpeechSynthesisUtterance(text) { this.text = text; },
    // Audio stub: registra le riproduzioni per i test dei campioni e chiude
    // onended in modo asincrono come un elemento vero (le catene .then()).
    // Se src contiene "rotta" simula un file illeggibile (onerror al play).
    Audio: function Audio() {
      this.src = ""; this.onended = null; this.onerror = null; this.currentTime = 0;
      this.play = () => {
        sandbox.__audioPlays.push(this.src);
        setTimeout(() => {
          if (/rotta/.test(this.src)) { if (this.onerror) this.onerror(); }
          else if (this.onended) this.onended();
        }, 10);
        return Promise.resolve();
      };
      this.pause = () => { sandbox.__audioPauses.push(this.src); };
    },
    navigator: { language: "en-US" },
    confirm: () => true,
    // Math proprio: i test possono fissare Math.random senza toccare quello
    // globale (renderPairsItem sceglie le sottoprove col random)
    Math: Object.assign(Object.create(Math), {}),
    // fetch da "server statico": serve audio/manifest.json se esiste su disco
    fetch: (url) => {
      const manifestPath = path.join(__dirname, "..", "audio", "manifest.json");
      if (/audio\/manifest\.json$/.test(String(url)) && fs.existsSync(manifestPath)) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(JSON.parse(fs.readFileSync(manifestPath, "utf8"))),
        });
      }
      return Promise.resolve({ ok: false, json: () => Promise.resolve(null) });
    },
    window: { scrollTo() {}, _cb: null },
  };
  sandbox.window.document = sandbox.document;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  const exportHook = `
;globalThis.__cvg = {
  VOWELS, WORDS, PAIRS, EXTRA_IPA, SRS_DAYS, SESSION_LEN,
  PAIRS_TRIALS: typeof PAIRS_TRIALS !== "undefined" ? PAIRS_TRIALS : undefined,
  SCHWA_WORDS: typeof SCHWA_WORDS !== "undefined" ? SCHWA_WORDS : undefined,
  NEW_WORDS_CAP: typeof NEW_WORDS_CAP !== "undefined" ? NEW_WORDS_CAP : undefined,
  FIRST_CONTACT_MAX: typeof FIRST_CONTACT_MAX !== "undefined" ? FIRST_CONTACT_MAX : undefined,
  SCHEMA: typeof SCHEMA !== "undefined" ? SCHEMA : undefined,
  // S come getter: applyState/resetState riassegnano il binding e il
  // riferimento esportato deve seguirlo
  get S(){return S;},
  srsGet, srsAnswer, isDue, buildSession, shuffle, vOf, weekNum, vowelAccuracy,
  later: typeof later !== "undefined" ? later : undefined,
  stopAll: typeof stopAll !== "undefined" ? stopAll : undefined,
  touchDay: typeof touchDay !== "undefined" ? touchDay : undefined,
  todayStr: typeof todayStr !== "undefined" ? todayStr : undefined,
  startTraining, answer, endPairs, renderWeekChip, speak, resetState, startPairs, renderPairsItem,
  pairHasSamples: typeof pairHasSamples !== "undefined" ? pairHasSamples : undefined,
  SCHWA_DRILL: typeof SCHWA_DRILL !== "undefined" ? SCHWA_DRILL : undefined,
  startSchwa: typeof startSchwa !== "undefined" ? startSchwa : undefined,
  answerSchwa: typeof answerSchwa !== "undefined" ? answerSchwa : undefined,
  schwaQueueRef: typeof schwaQueue !== "undefined" ? () => schwaQueue : undefined,
  exitGame: typeof exitGame !== "undefined" ? exitGame : undefined,
  advanceTrain: typeof advanceTrain !== "undefined" ? advanceTrain : undefined,
  // binding riassegnati: esposti come getter
  get queue(){return queue;}, get qIdx(){return qIdx;}, get sess(){return sess;},
  get AUDIO_MANIFEST(){return AUDIO_MANIFEST;}, set AUDIO_MANIFEST(v){AUDIO_MANIFEST=v;},
  lastAudioSourceRef: typeof lastAudioSource !== "undefined" ? () => lastAudioSource : undefined,
  get pSess(){return pSess;}, set pSess(v){pSess=v;},
  get selContrast(){return selContrast;}, set selContrast(v){selContrast=v;},
  get pQueue(){return pQueue;}, set pQueue(v){pQueue=v;},
  get pIdx(){return pIdx;}, set pIdx(v){pIdx=v;},
  parseImportState: typeof parseImportState !== "undefined" ? parseImportState : undefined,
  applyState: typeof applyState !== "undefined" ? applyState : undefined,
};`;
  vm.runInContext(m[1] + exportHook, ctx, { filename: "index.html#script" });
  return { sandbox, localStorage, game: sandbox.__cvg };
}

module.exports = { loadGame, makeElement, makeLocalStorage };
