#!/usr/bin/env python3
"""Scarica da Wikimedia Commons le pronunce En-us dell'insieme del gioco.

Regola (brief-16): una parola va su Commons solo se esiste File:En-us-<parola>.ogg
con licenza libera che permette derivati e ridistribuzione (CC BY, CC BY-SA,
CC0, pubblico dominio); qualunque altra cosa = mancante.

- Originali .ogg in tools/.cache/commons/ (fuori dal repo)
- Nel repo: audio/commons/<parola>.mp3 (mono, loudnorm: opera derivata)
- Registro: tools/.cache/commons/registro.json (titolo, pagina, autore,
  licenza, url licenza, per parola)
- Riprendibile: salta le parole con mp3 e voce di registro gia' presenti

Educatia verso il rate limit (correzioni del coordinatore):
- User-Agent onesto, non un browser contraffatto
- metadati IN BLOCCO: una chiamata API ogni 50 titoli
- download uno alla volta con 10 s di pausa fissa; su 429 si rispetta
  l'header Retry-After se c'e', altrimenti 120 s; due 429 di fila sullo
  stesso file fermano il run (il coordinatore decide se aggiungere un
  contatto nello User-Agent)

Uso:  python3 tools/fetch-commons.py [--todo]
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, "index.html")
CACHE = os.path.join(ROOT, "tools", ".cache", "commons")
OUTDIR = os.path.join(ROOT, "audio", "commons")
REGISTRY = os.path.join(CACHE, "registro.json")
API = "https://commons.wikimedia.org/w/api.php"
UA = {"User-Agent": "pronunciation-audio-fetch/1.0 (python-urllib; one-off download of En-us pronunciation files)"}
FREE_LICENSES = re.compile(r"^(cc by(?!-nc|-nd)|cc0|public domain)", re.I)
LICENSE_URLS = {
    "cc by-sa 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
    "cc by-sa 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
    "cc by 3.0": "https://creativecommons.org/licenses/by/3.0/",
    "cc by 4.0": "https://creativecommons.org/licenses/by/4.0/",
    "cc0": "https://creativecommons.org/publicdomain/zero/1.0/",
}


def extract_set():
    """L'insieme del gioco ricalcolato dal codice: parole di allenamento
    senza Sounds American + parole delle coppie non interamente Sounds
    American (entrambe se una manca). Le frasi colore non si cercano su
    Commons: le copre Ava.
    GEMELLA di extract() in tools/gen-samples.py (stesse regex su
    WORDS/PAIRS): se cambi il formato di index.html, cambia entrambe."""
    manifest = json.load(open(os.path.join(ROOT, "audio", "manifest.json")))
    sa = {w for w, e in manifest["words"].items()
          if str(e.get("file", "")).startswith("audio/sa/")}
    src = open(INDEX).read()
    wblock = src[src.index("const WORDS={"):src.index("// Parole con sillaba")]
    vowels = {}
    for key, val in re.findall(r'"([^"]+)":\[(.*?)\],?\n', wblock):
        for w in re.findall(r'"([^"]+)"', val):
            vowels[w] = key
    training = sorted(w for w in vowels if w not in sa)
    pblock = src[src.index("const PAIRS={"):src.index("const SRS_DAYS")]
    pair_words = {}
    for key, groups in re.findall(r'"([^"]+)":\{[^}]*pairs:\[(.*?)\]\}', pblock):
        for a, b in re.findall(r'\["([^"]+)","([^"]+)"\]', groups):
            if a not in sa or b not in sa:
                pair_words[a] = key.split("|")[0]
                pair_words[b] = key.split("|")[1]
    return training, pair_words


def api(params):
    params = dict(params, format="json")
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())


def parse_page(p):
    if "imageinfo" not in p:
        return None
    ii = p["imageinfo"][0]
    ext = ii.get("extmetadata", {})
    license_name = (ext.get("LicenseShortName", {}) or {}).get("value", "") or ""
    if not FREE_LICENSES.match(license_name):
        return None  # licenza non libera = mancante
    lic_url = (ext.get("LicenseUrl", {}) or {}).get("value", "") or LICENSE_URLS.get(license_name.lower().strip(), "")
    artist = re.sub(r"<[^>]+>", "", (ext.get("Artist", {}) or {}).get("value", "") or "").strip()
    return {"titolo": p.get("title"), "url_file": ii.get("url"),
            "pagina": "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(p.get("title", "").replace(" ", "_")),
            "autore": artist, "licenza": license_name, "licenza_url": lic_url}


def fetch_meta_bulk(words):
    """Metadati in blocco: una chiamata API ogni 50 titoli. Ritorna
    {parola: meta | None}."""
    out = {}
    # MediaWiki distingue solo la prima lettera: la parola va in minuscolo
    titles = {w: f"File:En-us-{w.lower()}.ogg" for w in words}
    by_title = {t: w for w, t in titles.items()}
    batch = list(titles.values())
    for i in range(0, len(batch), 50):
        chunk = batch[i:i + 50]
        d = api({"action": "query", "prop": "imageinfo",
                 "iiprop": "url|extmetadata", "titles": "|".join(chunk)})
        for p in d.get("query", {}).get("pages", {}).values():
            w = by_title.get(p.get("title"))
            if w:
                out[w] = parse_page(p)
        time.sleep(2)
    return out


def download(url, path):
    """Un file alla volta: su 429 rispetta Retry-After (o 120 s); due 429
    di fila sullo stesso file fermano il run. Scrive su .part e pubblica
    solo il file completo: un download interrotto non lascia mezzi file."""
    consecutive = 0
    while True:
        req = urllib.request.Request(url, headers=UA)
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            tmp = path + ".part"
            open(tmp, "wb").write(data)
            os.replace(tmp, path)
            return True
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            consecutive += 1
            if consecutive >= 2:
                raise RuntimeError(
                    "due 429 di fila sullo stesso file: fermata come da "
                    "istruzioni; il run riprende dal punto") from e
            wait = int(e.headers.get("Retry-After") or 120)
            print(f"  429: attendo {wait}s (Retry-After)" if e.headers.get("Retry-After")
                  else f"  429: attendo {wait}s", flush=True)
            time.sleep(wait)


def main():
    training, pair_words = extract_set()
    words = sorted(set(training) | set(pair_words))
    print(f"parole da coprire (allenamento+coppie): {len(words)}")

    reg = json.load(open(REGISTRY)) if os.path.exists(REGISTRY) else {}
    os.makedirs(CACHE, exist_ok=True)
    os.makedirs(OUTDIR, exist_ok=True)

    da_fare = [w for w in words
               if not (w in reg and os.path.exists(os.path.join(OUTDIR, w + ".mp3")))]
    print(f"gia' coperte: {len(words) - len(da_fare)}; da fare: {len(da_fare)}")

    metas = fetch_meta_bulk(da_fare) if da_fare else {}

    mancanti = []
    for i, w in enumerate(da_fare):
        meta = metas.get(w)
        if not meta:
            mancanti.append(w)
            reg.pop(w, None)
            print(f"[{i+1}/{len(da_fare)}] {w}: MANCANTE (o licenza non libera)", flush=True)
            continue
        ogg = os.path.join(CACHE, w + ".ogg")
        if not os.path.exists(ogg):
            download(meta["url_file"], ogg)
            time.sleep(10)  # pausa fissa tra i file
        # opera derivata: conversione mono mp3 con loudnorm (dichiarata in LICENSE)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", ogg,
                        "-af", "loudnorm", "-ar", "24000", "-ac", "1", "-b:a", "64k",
                        os.path.join(OUTDIR, w + ".mp3")], check=True)
        reg[w] = meta
        json.dump(reg, open(REGISTRY, "w"), indent=1, ensure_ascii=False)
        print(f"[{i+1}/{len(da_fare)}] {w}: OK {meta['licenza']} ({meta['autore'][:40]})", flush=True)

    coperte = sum(1 for w in words if w in reg)
    print(f"\nCommons copre {coperte}/{len(words)}; mancanti ({len(mancanti)}): {mancanti}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
