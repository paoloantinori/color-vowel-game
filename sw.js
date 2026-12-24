// Service worker del Color Vowel Trainer (ammesso dalla decision-1).
//
// Due cache:
// - "cvg-shell-<v>": shell dell'app (index.html, manifest dei campioni) in
//   network-first con riserva. Gli aggiornamenti pubblicati arrivano subito
//   e i dati del sito (localStorage) non si toccano; offline serve la copia.
// - "cvg-audio": campioni mp3 in cache-first, nome FISSO (senza versione):
//   non si svuota a ogni revisione (3.7 MB di file immutabili). Cache alla
//   prima richiesta + precarico in sottofondo di tutto il manifest.
// La <v> della shell deriva dal parametro v dell'URL di registrazione
// (index.html registra "sw.js?v=APP_REV"): cambiare APP_REV cambia il nome
// della cache shell, all'activate le vecchie si buttano, l'audio resta
// perche' ha il nome fisso.
const SHELL_CACHE = "cvg-shell-" + new URL(self.location.href).searchParams.get("v");
const AUDIO_CACHE = "cvg-audio";
const MANIFEST_URL = "./audio/manifest.json";
const SHELL = ["./", "./index.html", MANIFEST_URL];

// in cache SOLO risposte ok: un 404 o un portale prigioniero resterebbero
// serviti per sempre dal ramo cache-first dell'audio o dalla riserva shell.
// Una put fallita (quota, realistica per i 3.7 MB di audio su iOS) non deve
// diventare una rejection non gestita: il campione suona lo stesso, resta
// non cachato e offline quella parola mostra l'avviso senza suono (TASK-24)
function cacheIfOk(name, key, res) {
  if (!res.ok) return Promise.resolve();
  const cp = res.clone();
  return caches.open(name).then((c) => c.put(key, cp)).catch(() => {});
}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== SHELL_CACHE && k !== AUDIO_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// precarico di tutti i campioni citati dal manifest. La pagina lo ordina a
// OGNI caricamento con un postMessage (navigator.serviceWorker.ready nel
// index.html): il browser puo' terminare il worker a meta' lavoro e
// riordinare e' l'unico modo per riprendere. Se la pagina gli passa la
// lista dei file (li ha gia' scaricati col suo manifest) il worker non
// riscarica la sua copia da 121 KB. Non vive in un waitUntil dell'activate
// (che morirebbe col worker): le catene girano da sole, un file che fallisce
// si salta e si riprova al prossimo caricamento.
self.addEventListener("message", (e) => {
  const d = e.data;
  if (!d || d.type !== "cvg-precache") return;
  const files = Array.isArray(d.files) && d.files.length
    ? Promise.resolve([...new Set(d.files)])
    : fetch(MANIFEST_URL)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("manifest non ok"))))
        .then((m) => [...new Set(Object.values(m.words).flatMap((w) => [
          // la STESSA espansione vive nel postMessage di index.html
          // (se cambi qui, cambia anche quella)
          ...(w.variants || []).map((v) => v.file),
          ...(w.gen ? [w.gen.file] : []), // riserve generate delle coppie (TASK-24)
          ...(w.commons ? [w.commons.file] : []), // file Commons delle coppie (TASK-16)
        ]))]);
  const chain = files
    .then((list) => caches.open(AUDIO_CACHE).then((c) => c.keys().then((ks) => {
      // con la cache piena 334 lookup uno alla volta sono lavoro sprecato:
      // una sola lettura delle chiavi e si scarica solo il mancante
      const have = new Set(ks.map((r) => r.url));
      const todo = list.filter((f) => !have.has(new URL(f, self.location.href).href));
      // un file per volta: 334 richieste in parallelo intaserebbero la rete
      const one = (f) => fetch(f).then((res) => cacheIfOk(AUDIO_CACHE, f, res)).catch(() => {});
      return todo.reduce((p, f) => p.then(() => one(f)), Promise.resolve());
    })))
    .catch(() => {}); // senza lista ne' manifest niente precarico: le richieste live cachano da sole
  // waitUntil qui (non nell'activate, che il brief vieta): tiene il worker
  // vivo finche' il batch non finisce, altrimenti su una rete lenta il
  // timer idle del browser lo terminerebbe a meta' coda
  e.waitUntil(chain);
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  const isShell = e.request.mode === "navigate" || url.pathname.endsWith("index.html") || url.pathname.endsWith("manifest.json");
  const isAudio = url.pathname.includes("/audio/");
  if (isShell) {
    // network-first: gli aggiornamenti della pagina arrivano
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          cacheIfOk(SHELL_CACHE, e.request, res);
          return res;
        })
        .catch(() => caches.match(e.request).then((hit) => hit || caches.match(SHELL[1])))
    );
  } else if (isAudio) {
    e.respondWith(handleAudio(e.request));
  }
});

// Safari/iOS chiede i file audio con l'header Range e si aspetta 206:
// rispondere 200 intero dalla cache fa fallire la riproduzione. Con un
// Range si serve sempre lo slice di una risposta INTERA: dalla cache, o
// dalla rete con una richiesta SENZA Range (messa in cache se ok, cosi'
// i 206 successivi non passano piu' dalla rete).
async function handleAudio(req) {
  const range = req.headers && req.headers.get && req.headers.get("range");
  // solo una specifica singola canonica bytes=N-M (o bytes=N-) si serve a
  // fette: tutto il resto (suffisso bytes=-N, multipla, invertita, Bytes=)
  // si IGNORA e si serve il file intero, come RFC 9110 per le specifiche
  // che non si sanno soddisfare; un 416 li romperebbe davvero
  const m = range ? /^bytes=(\d+)-(\d*)$/.exec(range) : null;
  const start = m ? Number(m[1]) : 0;
  const end = m ? (m[2] ? Number(m[2]) : Infinity) : 0;
  if (!m || end < start) return serveFull(req);
  let full = await caches.match(req);
  if (!full) {
    const res = await fetch(new Request(req.url)); // nuova richiesta GET, senza Range
    if (!res.ok) return res;
    cacheIfOk(AUDIO_CACHE, req, res); // clona dentro: res resta leggibile
    full = res;
  }
  const buf = await full.arrayBuffer();
  const len = buf.byteLength;
  const stop = Math.min(end, len - 1);
  if (start >= len) {
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + len } });
  }
  const slice = buf.slice(start, stop + 1);
  return new Response(slice, {
    status: 206,
    headers: {
      "Content-Type": full.headers.get("Content-Type") || "audio/mpeg",
      "Content-Length": String(slice.byteLength),
      "Content-Range": "bytes " + start + "-" + stop + "/" + len,
      "Accept-Ranges": "bytes",
    },
  });
}

async function serveFull(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  cacheIfOk(AUDIO_CACHE, req, res);
  return res;
}
