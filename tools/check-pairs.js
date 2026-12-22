#!/usr/bin/env node
"use strict";
// Verifica le coppie minime candidate contro cmudict: stessa sequenza ARPAbet
// tranne la vocale a stress primario, che deve dare le due categorie del
// contrasto. Uso diagnostico: node tools/check-pairs.js
const pron = require("../tests/fixtures/pron.json").words;
const MAP = { IY: "i", IH: "ɪ", EY: "eɪ", EH: "ɛ", AE: "æ", AH: "ʌ", UW: "u", UH: "ʊ", OW: "oʊ", AA: "ɑ", AO: "ɑ" };
const strip = (p) => p.replace(/[0-9]/g, "");
const cat = (w) => {
  const v = pron[w];
  if (!v) return "MISSING";
  const s = v[0].find((p) => /1$/.test(p)) || v[0].find((p) => /2$/.test(p));
  return s ? MAP[strip(s)] || "OUT:" + strip(s) : null;
};
function strict(a, b) {
  const pa = pron[a] && pron[a][0], pb = pron[b] && pron[b][0];
  if (!pa || !pb) return "MISSING " + a + "/" + b;
  if (pa.length !== pb.length) return `len ${a}=[${pa.join(" ")}] vs ${b}=[${pb.join(" ")}]`;
  const d = [];
  for (let i = 0; i < pa.length; i++) if (pa[i] !== pb[i]) d.push(i);
  if (d.length !== 1) return `differiscono in ${d.length} posizioni: ${a} vs ${b}`;
  const i = d[0];
  if (!(/[12]$/.test(pa[i]) && /[12]$/.test(pb[i]))) return `la differenza non e' la vocale accentata: ${a}[${pa[i]}] ${b}[${pb[i]}]`;
  return null;
}
const P = {
  "i|ɪ": [["beat", "bit"], ["sheep", "ship"], ["seat", "sit"], ["feet", "fit"], ["deep", "dip"], ["cheek", "chick"], ["seek", "sick"], ["peak", "pick"], ["eat", "it"], ["heat", "hit"]],
  "u|ʊ": [["pool", "pull"], ["fool", "full"], ["luke", "look"], ["cooed", "could"], ["wood", "wooed"], ["soot", "suit"], ["hood", "who'd"], ["nook", "nuke"]],
  "ɛ|æ": [["bet", "bat"], ["bed", "bad"], ["set", "sat"], ["send", "sand"], ["met", "mat"], ["said", "sad"], ["beg", "bag"], ["pen", "pan"], ["ten", "tan"], ["head", "had"], ["dead", "dad"]],
  "ʌ|ɑ": [["cut", "cot"], ["luck", "lock"], ["duck", "dock"], ["cup", "cop"], ["bus", "boss"], ["mum", "mom"], ["hut", "hot"], ["gun", "gone"], ["done", "don"], ["shut", "shot"]],
  "æ|ʌ": [["cat", "cut"], ["hat", "hut"], ["bat", "but"], ["cap", "cup"], ["back", "buck"], ["pack", "puck"], ["mad", "mud"], ["rag", "rug"], ["bad", "bud"], ["fan", "fun"], ["ham", "hum"], ["match", "much"]],
};
for (const [key, pairs] of Object.entries(P)) {
  const [A, B] = key.split("|");
  console.log(`\n== ${key} (${pairs.length} coppie)`);
  for (const [a, b] of pairs) {
    const bad = strict(a, b);
    const ca = cat(a), cb = cat(b);
    const ok = !bad && ca === A && cb === B;
    console.log(` ${ok ? "OK " : "BAD"} ${a}/${b} [${ca},${cb}] ${bad || ""}`);
  }
}
