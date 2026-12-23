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
const SHELL = ["./", "./index.html", "./audio/manifest.json"];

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
// riordinare e' l'unico modo per riprendere. Non vive in un waitUntil
// dell'activate (che morirebbe col worker): le catene girano da sole, un
// file che fallisce si salta e si riprova al prossimo caricamento, e in
// cache finiscono SOLO risposte ok (un 404 resterebbe servito per sempre
// dal ramo cache-first qua sotto).
self.addEventListener("message", (e) => {
  if (!e.data || e.data.type !== "cvg-precache") return;
  fetch("audio/manifest.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("manifest non ok"))))
    .then((m) => {
      const files = [...new Set(Object.values(m.words).flatMap((w) => w.variants.map((v) => v.file)))];
      return caches.open(AUDIO_CACHE).then((c) => {
        // un file per volta: 334 richieste in parallelo intaserebbero la rete
        const one = (f) => c.match(f).then((hit) => {
          if (hit) return;                     // gia' in cache: si salta
          return fetch(f).then((res) => {
            if (res.ok) return c.put(f, res);  // mai in cache un non-ok
          }).catch(() => {});                  // un fallimento non ferma i vicini
        });
        return files.reduce((chain, f) => chain.then(() => one(f)), Promise.resolve());
      });
    })
    .catch(() => {}); // senza manifest niente precarico: le richieste live cachano da sole
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  const isShell = e.request.mode === "navigate" || url.pathname.endsWith("index.html") || url.pathname.endsWith("manifest.json");
  const isAudio = url.pathname.includes("/audio/");
  if (isShell) {
    // network-first: gli aggiornamenti della pagina arrivano; MAI in cache
    // risposte non-ok (un portale prigioniero o un 404 sovrascriverebbero la
    // buona copia e l'app morirebbe offline)
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res.ok) {
            const cp = res.clone();
            caches.open(SHELL_CACHE).then((c) => c.put(e.request, cp));
          }
          return res;
        })
        .catch(() => caches.match(e.request).then((hit) => hit || caches.match("./index.html")))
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
  if (!range) {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) {
      const cp = res.clone();
      caches.open(AUDIO_CACHE).then((c) => c.put(req, cp));
    }
    return res;
  }
  let full = await caches.match(req);
  if (!full) {
    const res = await fetch(new Request(req.url)); // nuova richiesta GET, senza Range
    if (!res.ok) return res;
    const cached = res.clone(); // put disturba il body: si mette in cache il clone
    caches.open(AUDIO_CACHE).then((c) => c.put(req.url, cached));
    full = res;
  }
  const buf = await full.arrayBuffer();
  const len = buf.byteLength;
  const m = /bytes=(\d+)-(\d*)/.exec(range);
  const start = m ? Number(m[1]) : 0;
  const end = Math.min(m && m[2] ? Number(m[2]) : len - 1, len - 1);
  if (!m || start >= len) {
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + len } });
  }
  const slice = buf.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    headers: {
      "Content-Type": full.headers.get("Content-Type") || "audio/mpeg",
      "Content-Length": String(slice.byteLength),
      "Content-Range": "bytes " + start + "-" + end + "/" + len,
      "Accept-Ranges": "bytes",
    },
  });
}
