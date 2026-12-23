// Service worker del Color Vowel Trainer (ammesso dalla decision-1).
// Strategia:
// - shell (index.html, manifest dei campioni): network-first con riserva in
//   cache. Cosi' un aggiornamento pubblicato arriva subito (il browser prende
//   il index.html nuovo, che registra il worker con una versione nuova) e i
//   dati del sito (localStorage) non si toccano; offline serve la copia.
// - audio/sa/*.mp3: cache-first, messi in cache alla PRIMA richiesta (non si
//   precaricano 3.7 MB al primo avvio; le parole gia' ascoltate suonano poi
//   senza rete, e la cache cresce con l'uso).
// - versione: il nome della cache porta la versione; all'activate le copie
//   vecchie si cancellano. La versione si cambia in index.html (APP_REV):
//   cambiarla cambia l'URL di registrazione, il worker si aggiorna e la
//   vecchia cache sparisce.
const CACHE = "cvg-shell-v1";
const SHELL = ["./", "./index.html", "./audio/manifest.json"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  const isShell = e.request.mode === "navigate" || url.pathname.endsWith("index.html") || url.pathname.endsWith("manifest.json");
  const isAudio = url.pathname.includes("/audio/");
  if (isShell) {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const cp = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, cp));
          return res;
        })
        .catch(() => caches.match(e.request).then((hit) => hit || caches.match("./index.html")))
    );
  } else if (isAudio) {
    e.respondWith(
      caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
        if (res.ok) {
          const cp = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, cp));
        }
        return res;
      }))
    );
  }
});
