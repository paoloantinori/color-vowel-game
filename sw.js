// Service worker del Color Vowel Trainer (ammesso dalla decision-1).
//
// Due cache:
// - "cvg-shell-<v>": shell dell'app (index.html, manifest dei campioni) in
//   network-first con riserva. Gli aggiornamenti pubblicati arrivano subito
//   e i dati del sito (localStorage) non si toccano; offline serve la copia.
// - "cvg-audio-<v>": campioni mp3 in cache-first, NON si svuota a ogni
//   revisione (3.7 MB di file immutabili). Cache alla prima richiesta +
//   precache in sottofondo di tutto il manifest, uno alla volta, saltando
//   i presenti.
// La <v> deriva dal parametro v dell'URL di registrazione (index.html
// registra "sw.js?v=APP_REV"): cambiare APP_REV cambia i nomi delle cache,
// all'activate le vecchie si buttano, l'audio resta perche' ha il nome fisso.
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

// precache di tutti i campioni citati dal manifest, in sottofondo (fuori da
// waitUntil), uno alla volta, saltando i presenti: la pagina resta reattiva
self.addEventListener("activate", (e) => {
  e.waitUntil(
    fetch("audio/manifest.json")
      .then((r) => r.json())
      .then((m) => {
        const files = [...new Set(Object.values(m.words).flatMap((w) => w.variants.map((v) => v.file)))];
        return caches.open(AUDIO_CACHE).then((c) =>
          files.reduce(
            (chain, f) => chain.then(() => c.match(f).then((hit) => hit || fetch(f).then((res) => c.put(f, res)))),
            Promise.resolve()
          )
        );
      })
      .catch(() => {})
  );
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
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        if (res.ok) {
          const cp = res.clone();
          caches.open(AUDIO_CACHE).then((c) => c.put(e.request, cp));
        }
        return res;
      }))
    );
  }
});
