#!/usr/bin/env python3
"""Genera tests/fixtures/schwa.json per l'esercizio sullo schwa (TASK-22).

Regole (dalla consegna):
- parole con campione registrato nel manifest (la sintesi non riduce le
  vocali in modo affidabile);
- sillabazione e posizione di schwa/accento da cmudict: il numero di sillabe
  e' il numero di vocali ARPAbet, lo schwa e' AH0, l'accento e' la vocale
  con stress 1;
- escluse le parole con pronunce alternative che spostano schwa o accento;
- la divisione grafica in sillabe e' scritta a mano nella tabella SYLLS qui
  sotto: il test Node ricontrolla che i pezzi siano tanti quante le vocali
  di cmudict e che gli indici coincidano.

Uso: python3 tools/gen-schwa.py
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRON = os.path.join(ROOT, "tests", "fixtures", "pron.json")
MANIFEST = os.path.join(ROOT, "audio", "manifest.json")
OUT = os.path.join(ROOT, "tests", "fixtures", "schwa.json")

VOWEL = re.compile(r"^[A-Z]+[0-9]$")

# divisione grafica scritta a mano: quante sillabe, dove cade lo schwa
# (l'indice AH0 tra le vocali) e dove l'accento primario
SYLLS = {
    "about":     ["a", "bout"],      # AH0 | B AW1 T
    "again":     ["a", "gain"],      # AH0 | G EH1 N
    "against":   ["a", "gainst"],    # AH0 | G EH1 N S T
    "children":  ["chil", "dren"],   # CH IH1 L | D R AH0 N
    "family":    ["fam", "i", "ly"], # F AE1 | M AH0 | L IY0
    "moment":    ["mo", "ment"],     # M OW1 | M AH0 N T
    "police":    ["po", "lice"],     # P AH0 | L IY1 S
    "problem":   ["prob", "lem"],    # P R AA1 | B L AH0 M
    "second":    ["sec", "ond"],     # S EH1 | K AH0 N D
    "suppose":   ["sup", "pose"],    # S AH0 | P OW1 Z
    "tomorrow":  ["to", "mor", "row"],  # T AH0 | M AA1 | R OW0
    "woman":     ["wom", "an"],      # W UH1 | M AH0 N
    "ago":       ["a", "go"],        # AH0 | G OW1
    "alone":     ["a", "lone"],      # AH0 | L OW1 N
    "away":      ["a", "way"],       # AH0 | W EY1
    "happen":    ["hap", "pen"],     # HH AE1 | P AH0 N
    "listen":    ["lis", "ten"],     # L IH1 | S AH0 N
    "little":    ["lit", "tle"],     # L IH1 | T AH0 L
    "open":      ["o", "pen"],       # OW1 | P AH0 N
    "people":    ["peo", "ple"],     # P IY1 | P AH0 L
    "promise":   ["prom", "ise"],    # P R AA1 | M AH0 S
    "reason":    ["rea", "son"],     # R IY1 | Z AH0 N
    "idea":      ["i", "de", "a"],   # AY0 | D IY1 | AH0
    "together":  ["to", "geth", "er"],  # T AH0 | G EH1 | DH ER0
}


def vowels_of(phones):
    return [p for p in phones if VOWEL.match(p)]


def main():
    pron = json.load(open(PRON, encoding="utf-8"))["words"]
    manifest = json.load(open(MANIFEST, encoding="utf-8"))["words"]
    out = {"_source": "cmudict + audio/manifest.json di Sounds American; vedi tools/gen-schwa.py",
           "words": {}}
    scartate = []
    for w, sylls in SYLLS.items():
        if sylls is None or w not in manifest or w not in pron:
            scartate.append(f"{w}: fuori (monosillaba o senza campione/pronuncia)")
            continue
        variants = pron[w]
        infos = []
        for vs in variants:
            vows = vowels_of(vs)
            infos.append({
                "n": len(vows),
                # deboli: AH0 (schwa pieno) e ER0 (schwa con r, come in "together")
                "schwas": [i for i, p in enumerate(vows) if p in ("AH0", "ER0")],
                "stress": next((i for i, p in enumerate(vows) if p.endswith("1")), -1),
            })
        a = infos[0]
        if a["n"] < 2 or not a["schwas"]:
            scartate.append(f"{w}: senza AH0 o monosillaba")
            continue
        if not all(i["schwas"] == a["schwas"] and i["stress"] == a["stress"] for i in infos):
            scartate.append(f"{w}: pronunce alternative spostano schwa/accento")
            continue
        if len(sylls) != a["n"]:
            scartate.append(f"{w}: {len(sylls)} pezzi scritti a mano contro {a['n']} vocali cmudict")
            continue
        out["words"][w] = {
            "sylls": sylls,
            "schwas": a["schwas"],
            "stress": a["stress"],
            "file": manifest[w]["file"],
        }
    json.dump(out, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(OUT, "a", encoding="utf-8").write("\n")
    print(f"fixture: {len(out['words'])} parole")
    for s in scartate:
        print("  scartata", s)
    if len(out["words"]) < 20:
        print("SERVONO ALTRE PAROLE: aggiungere a SYLLS")
        sys.exit(1)


if __name__ == "__main__":
    main()
