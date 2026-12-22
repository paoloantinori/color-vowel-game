#!/usr/bin/env node
"use strict";
// Verifica le coppie minime contro cmudict: stessa sequenza ARPAbet tranne la
// vocale a stress primario, che deve dare le due categorie del contrasto.
// Diagnostico manuale: node tools/check-pairs.js
// Le coppie le carica da index.html via harness: nessuna copia da mantenere.
// NOTA: la mappa ARPAbet qui e' volutamente una copia di quella in
// tests/pron.test.js (stessa scelta dietro alla quale c'e' un perche'):
// il test e lo strumento di curatela restano indipendenti, cosi' un errore
// in una mappa non valida l'altra.
const pron = require("../tests/fixtures/pron.json").words;
const { loadGame } = require("../tests/harness.js");
const MAP = { IY: "i", IH: "ɪ", EY: "eɪ", EH: "ɛ", AE: "æ", AH: "ʌ", UW: "u", UH: "ʊ", OW: "oʊ", AA: "ɑ", AO: "ɑ" };
const strip = (p) => p.replace(/[0-9]/g, "");
const cat = (w) => {
  const v = pron[w.toLowerCase()]; // le chiavi di pron.json sono minuscole
  if (!v) return "MISSING";
  const s = v[0].find((p) => /1$/.test(p)) || v[0].find((p) => /2$/.test(p));
  return s ? MAP[strip(s)] || "OUT:" + strip(s) : null;
};
function strict(a, b) {
  const pa = pron[a.toLowerCase()] && pron[a.toLowerCase()][0];
  const pb = pron[b.toLowerCase()] && pron[b.toLowerCase()][0];
  if (!pa || !pb) return "MISSING " + a + "/" + b;
  if (pa.length !== pb.length) return `len ${a}=[${pa.join(" ")}] vs ${b}=[${pb.join(" ")}]`;
  const d = [];
  for (let i = 0; i < pa.length; i++) if (pa[i] !== pb[i]) d.push(i);
  if (d.length !== 1) return `differiscono in ${d.length} posizioni: ${a} vs ${b}`;
  const i = d[0];
  if (!(/[12]$/.test(pa[i]) && /[12]$/.test(pb[i]))) return `la differenza non e' la vocale accentata: ${a}[${pa[i]}] ${b}[${pb[i]}]`;
  return null;
}
const { game } = loadGame();
for (const [key, conf] of Object.entries(game.PAIRS)) {
  const [A, B] = key.split("|");
  console.log(`\n== ${key} (${conf.pairs.length} coppie)`);
  for (const [a, b] of conf.pairs) {
    const bad = strict(a, b);
    const ca = cat(a), cb = cat(b);
    const ok = !bad && ca === A && cb === B;
    console.log(` ${ok ? "OK " : "BAD"} ${a}/${b} [${ca},${cb}] ${bad || ""}`);
  }
}
