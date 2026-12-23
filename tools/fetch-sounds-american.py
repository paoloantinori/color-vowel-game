#!/usr/bin/env python3
"""Scarica i campioni per-parola di Sounds American in audio/sa/ e scrive
audio/manifest.json.

Le pagine delle vocali sono rese via JavaScript: serve un browser (Playwright).
Licenza CC BY-NC-ND 4.0: i file si salvano byte per byte, senza tagli ne'
ricodifica; l'attribuzione sta in audio/LICENSE.md.

Regole di educazione verso il sito: una richiesta alla volta, almeno un
secondo di pausa, User-Agent da browser (quello di Chromium va bene), niente
parallelismo. Ripetibile: non riscarica i file gia' presenti.

Uso: python3 tools/fetch-sounds-american.py
Esce con 0 se tutto bene, 2 se si e' fermato al tetto di 25 MB.
"""
import json
import os
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, "audio")
SA = os.path.join(AUDIO, "sa")
MANIFEST = os.path.join(AUDIO, "manifest.json")
PRON = os.path.join(ROOT, "tests", "fixtures", "pron.json")
BASE = "https://soundsamerican.net"
SIZE_CAP = 25 * 1024 * 1024
PAUSE_S = 1.1

# pagina -> categoria nostra: /ɑ/ e /ɔ/ confluiscono entrambe in ɑ (decision-2)
PAGE_MAP = {
    "vowel_sound_tense_i_as_in_be": "i",
    "vowel_sound_lax_i_as_in_it": "ɪ",
    "vowel_sound_ei_as_in_make": "eɪ",
    "vowel_sound_e_as_in_bed": "ɛ",
    "vowel_sound_ae_as_in_cat": "æ",
    "vowel_sound_schwa_as_in_ago": "ə",
    "vowel_sound_uh_as_in_us": "ʌ",
    "vowel_sound_a_as_in_got": "ɑ",
    "vowel_sound_o_as_in_on": "ɑ",
    "vowel_sound_tense_u_as_in_blue": "u",
    "vowel_sound_lax_u_as_in_put": "ʊ",
    "vowel_sound_oh_as_in_go": "oʊ",
}

# ARPAbet -> categorie: copia voluta di tests/pron.test.js (curatela e test
# restano indipendenti), qui serve solo per scegliere il default tra varianti
VOWEL_MAP = {"IY": "i", "IH": "ɪ", "EY": "eɪ", "EH": "ɛ", "AE": "æ", "AH": "ʌ",
             "UW": "u", "UH": "ʊ", "OW": "oʊ", "AA": "ɑ", "AO": "ɑ"}


def cmudict_categories():
    """word -> categoria cmudict della nostra fixture pron.json (o None)."""
    with open(PRON, encoding="utf-8") as f:
        words = json.load(f)["words"]
    out = {}
    for w, variants in words.items():
        phones = variants[0]
        s = next((p for p in phones if p.endswith("1")),
                 next((p for p in phones if p.endswith("2")), None))
        out[w] = VOWEL_MAP.get(s[:-1]) if s else None
    return out


def harvest_pages(browser):
    """Visita le 12 pagine delle vocali e raccoglie {word: [{hash,page,vowel}]}."""
    page = browser.new_page()
    page.goto(f"{BASE}/articles?tag=vowels", wait_until="networkidle", timeout=60000)
    slugs = sorted({l.strip("/").split("/")[-1] for l in page.eval_on_selector_all(
        "a[href*='/article/vowel_sound']", "els => els.map(e => e.getAttribute('href'))")
        if l.strip("/").split("/")[-1] in PAGE_MAP})
    print(f"pagine delle vocali: {len(slugs)}")
    words = {}
    for slug in slugs:
        url = f"{BASE}/article/{slug}"
        page.goto(url, wait_until="networkidle", timeout=60000)
        page.evaluate("""async () => {
          for (let y = 0; y <= document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); }
          await new Promise(r => setTimeout(r, 800));
        }""")
        # ogni parola con audio: pulsanti delle card E voci della lista delle
        # piu' comuni, tutte con data-audio-id
        entries = page.eval_on_selector_all(
            "[data-audio-id]",
            "els => els.map(e => ({h: e.getAttribute('data-audio-id'), w: e.textContent.trim()}))")
        seen_here, n = set(), 0
        for e in entries:
            w = e["w"].strip().lower()
            if not w or not e["h"] or (e["h"], w) in seen_here:
                continue
            seen_here.add((e["h"], w))
            words.setdefault(w, []).append({"hash": e["h"], "page": url, "vowel": PAGE_MAP[slug]})
            n += 1
        print(f"  {slug}: {n} parole")
        time.sleep(PAUSE_S)
    page.close()
    return words


def build_manifest(harvest, cmu):
    manifest_words = {}
    for word, variants in harvest.items():
        # default: la variante della pagina della vocale accentata (cmudict)
        ordered = sorted(variants, key=lambda v: 0 if cmu.get(word) == v["vowel"] else 1)
        uniq, seen = [], set()
        for v in ordered:
            if v["hash"] in seen:
                continue
            seen.add(v["hash"])
            uniq.append(v)
        manifest_words[word] = {
            "file": f"audio/sa/{uniq[0]['hash']}.mp3",
            "vowel": uniq[0]["vowel"],
            "page": uniq[0]["page"],
            "variants": [{"file": f"audio/sa/{v['hash']}.mp3", "vowel": v["vowel"], "page": v["page"]} for v in uniq],
        }
    return {
        "_license": "Campioni di Sounds American (https://soundsamerican.net), "
                    "licenza CC BY-NC-ND 4.0 (https://creativecommons.org/licenses/by-nc-nd/4.0/): "
                    "ridistribuiti senza modifiche. NON coperti dalla MIT del codice: vedi LICENSE.md in questa cartella.",
        "_source": BASE,
        "words": dict(sorted(manifest_words.items())),
    }


def download(browser, manifest):
    os.makedirs(SA, exist_ok=True)
    hashes = sorted({os.path.basename(v["file"])[:-4] for e in manifest["words"].values() for v in e["variants"]})
    todo = [h for h in hashes if not os.path.exists(os.path.join(SA, h + ".mp3"))]
    total = sum(os.path.getsize(os.path.join(SA, f)) for f in os.listdir(SA))
    print(f"file da scaricare: {len(todo)} (gia' presenti: {len(hashes) - len(todo)})")
    ctx = browser.new_context(user_agent=(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"))
    page = ctx.new_page()
    stopped = False
    for i, h in enumerate(todo):
        r = page.request.get(f"{BASE}/audio/words/{h}.mp3", timeout=30000)
        if r.ok:
            body = r.body()
            tmp = os.path.join(SA, h + ".mp3.part")
            with open(tmp, "wb") as f:
                f.write(body)
            os.replace(tmp, os.path.join(SA, h + ".mp3"))  # atomiche: niente file troncati
            total += len(body)
        else:
            print(f"  ERRORE {r.status} su {h}: mi fermo, non insisto")
            stopped = True
            break
        if (i + 1) % 25 == 0:
            print(f"  {i + 1}/{len(todo)} ({total // 1024} KB)")
        if total > SIZE_CAP:
            print(f"TETTO 25 MB RAGGIUNTO ({total // 1024} KB): mi fermo qui.")
            stopped = True
            break
        time.sleep(PAUSE_S)
    ctx.close()
    return stopped, total


def game_data():
    """WORDS/PAIRS/SCHWA_WORDS estratti da index.html tramite l'harness Node."""
    out = subprocess.check_output(
        ["node", "-e",
         'const {loadGame}=require("./tests/harness.js");const {game}=loadGame();'
         'console.log(JSON.stringify({WORDS:game.WORDS,PAIRS:game.PAIRS,SCHWA_WORDS:game.SCHWA_WORDS}))'],
        cwd=ROOT)
    return json.loads(out)


def coverage(manifest, game):
    """Rapporto: copertura delle liste WORDS, delle coppie e dello schwa."""
    have = manifest["words"]
    lines = ["== Copertura liste WORDS (30 per categoria)"]
    for ipa, ws in game["WORDS"].items():
        missing = [w for w in ws if w.lower() not in have]
        lines.append(f"  {ipa}: {30 - len(missing)}/30" + (f"  mancano: {', '.join(missing)}" if missing else ""))
    lines.append("== Copertura coppie minime (entrambe le parole)")
    for key, conf in game["PAIRS"].items():
        ok = [p for p in conf["pairs"] if p[0].lower() in have and p[1].lower() in have]
        lines.append(f"  {key}: {len(ok)}/{len(conf['pairs'])}")
        for p in conf["pairs"]:
            if p not in ok:
                assenti = [x for x in p if x.lower() not in have]
                lines.append(f"    incompleta: {p[0]}/{p[1]} ({', '.join(assenti)} senza campione)")
    lines.append("== Copertura SCHWA_WORDS")
    miss = [w for w in game["SCHWA_WORDS"] if w.lower() not in have]
    lines.append(f"  {len(game['SCHWA_WORDS']) - len(miss)}/{len(game['SCHWA_WORDS'])}"
                 + (f"  mancano: {', '.join(miss)}" if miss else ""))
    lines.append(f"== Totale manifest: {len(have)} parole")
    return "\n".join(lines)


def main():
    cmu = cmudict_categories()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        harvest = harvest_pages(browser)
        manifest = build_manifest(harvest, cmu)
        stopped, total = download(browser, manifest)
        browser.close()
    # se lo scarico si e' fermato, il manifest non deve citare file mai scaricati
    for w in list(manifest["words"].keys()):
        manifest["words"][w]["variants"] = [
            v for v in manifest["words"][w]["variants"]
            if os.path.exists(os.path.join(ROOT, v["file"]))]
        if not manifest["words"][w]["variants"]:
            del manifest["words"][w]
        elif manifest["words"][w]["file"] not in [v["file"] for v in manifest["words"][w]["variants"]]:
            d = manifest["words"][w]["variants"][0]
            manifest["words"][w]["file"] = d["file"]
            manifest["words"][w]["vowel"] = d["vowel"]
            manifest["words"][w]["page"] = d["page"]
    os.makedirs(AUDIO, exist_ok=True)
    with open(MANIFEST, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"manifest: {len(manifest['words'])} parole, {total // 1024} KB totali in audio/sa/")
    print()
    print(coverage(manifest, game_data()))
    sys.exit(2 if stopped else 0)


if __name__ == "__main__":
    main()
