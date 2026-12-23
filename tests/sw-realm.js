"use strict";
// Realm minimale per valutare sw.js fuori dal browser: la Function riceve
// gli stub di self, caches, fetch e location, e i listener che sw.js
// registra restano guidabili con eventi finti (install, activate, message,
// fetch). Le chiavi delle cache si normalizzano a URL assoluta perche' il
// worker mescola richieste (con .url) e stringhe relative del manifest.
const fs = require("fs");
const path = require("path");

const ORIGIN = "http://x.test";
const abs = (u) => new URL(u, ORIGIN + "/").href;

function makeCache() {
  const store = new Map();
  return {
    async match(k) { const r = store.get(abs(typeof k === "string" ? k : k.url)); return r ? r.clone() : undefined; },
    async put(k, res) { store.set(abs(typeof k === "string" ? k : k.url), res); },
    async keys() { return [...store.keys()].map((u) => ({ url: u })); },
    _urls() { return [...store.keys()]; },
  };
}

function makeCaches() {
  const named = new Map();
  return {
    async open(name) { if (!named.has(name)) named.set(name, makeCache()); return named.get(name); },
    async keys() { return [...named.keys()]; },
    async delete(name) { return named.delete(name); },
    // CacheStorage.match: cerca in tutte le cache, la prima che ha la chiave vince
    async match(k) {
      for (const c of named.values()) {
        const hit = await c.match(k);
        if (hit) return hit;
      }
      return undefined;
    },
    _cache(name) { return named.get(name); },
  };
}

// fetch stub: routes(urlAbs) torna una Response, oppure null/throw per un
// fallimento di rete. Registra ogni chiamata con l'eventuale Range visto.
function makeFetch(routes) {
  const calls = [];
  const f = (input) => {
    const url = typeof input === "string" ? abs(input) : abs(input.url);
    const range = input && input.headers && input.headers.get ? input.headers.get("range") : null;
    calls.push({ url, range });
    const r = routes(url);
    if (!r) return Promise.reject(new Error("rete giu': " + url));
    return Promise.resolve(r);
  };
  f.calls = calls;
  return f;
}

function makeSw(fetchImpl) {
  const listeners = {};
  // un vero URL come location: al fetch handler servono href (per la <v>
  // della cache shell) e origin (per filtrare le richieste)
  const swUrl = new URL(ORIGIN + "/sw.js?v=1");
  const self = {
    location: swUrl,
    skipWaiting() {},
    clients: { claim() {} },
    addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
  };
  const cachesApi = makeCaches();
  const src = fs.readFileSync(path.join(__dirname, "..", "sw.js"), "utf8");
  // sw.js gira con i soli globali che usa: niente window, niente vm
  new Function("self", "caches", "fetch", "location", "Response", "Request", "URL", src)(
    self, cachesApi, fetchImpl, self.location, Response, Request, URL
  );
  const fire = (type, ev) => { (listeners[type] || []).forEach((fn) => fn(ev)); return ev; };
  const waitUntils = [];
  return {
    self,
    caches: cachesApi,
    fire,
    waitUntils,
    // il precarico deve girare dentro e.waitUntil del messaggio (mantiene
    // il worker vivo fino alla fine): il test registra le promise e da'
    // il tempo dei microtask alle catene
    async sendMessage(data) {
      fire("message", { data, waitUntil: (p) => waitUntils.push(p) });
      await new Promise((r) => setTimeout(r, 30));
    },
    async fireFetch(request) {
      let responded = null;
      fire("fetch", { request, respondWith: (p) => { responded = p; }, waitUntil() {} });
      if (!responded) throw new Error("nessun respondWith per " + request.url);
      return await responded;
    },
  };
}

// richiesta GET con la sola intestazione che al worker interessa leggere
function req(url, { mode = "no-cors", range = null } = {}) {
  return { url: abs(url), method: "GET", mode, headers: { get: (n) => (n && String(n).toLowerCase() === "range" ? range : null) } };
}

function fileRes(bytes, { status = 200, type = "audio/mpeg" } = {}) {
  return new Response(new Uint8Array(bytes), { status, headers: { "Content-Type": type } });
}

function jsonRes(obj) { return new Response(JSON.stringify(obj), { status: 200, headers: { "Content-Type": "application/json" } }); }

function manifestRoutes(manifest, routes) {
  return (u) => (u.endsWith("manifest.json") ? jsonRes(manifest) : routes(u));
}

module.exports = { ORIGIN, abs, makeSw, makeFetch, makeCaches, req, fileRes, jsonRes, manifestRoutes };
