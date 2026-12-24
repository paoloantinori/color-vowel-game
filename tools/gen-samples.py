#!/usr/bin/env python3
"""Assegna le fonti audio e genera i file Ava (edge-tts) mancanti (TASK-14, brief-16).

Regola delle fonti (decisione di Paolo dopo l'ascolto dell'incarico 15):
1. Parola di allenamento senza Sounds American: Commons se esiste il file
   En-us con licenza libera, altrimenti Ava.
2. Coppia minima: le due parole SEMPRE dalla stessa fonte. Entrambe Sounds
   American, altrimenti entrambe Commons se entrambe esistono, altrimenti
   entrambe Ava. Una parola puo' avere piu' file (uno per fonte).
3. Frasi colore: Ava.

Ava = edge-tts --voice en-US-AvaNeural, solo il testo, un file per parola
in audio/gen/ (mono mp3, stesso loudnorm dei Commons: volumi coerenti).
Manifest: ogni voce puo' portare file (predefinito: sa > commons > ava),
commons {file + attribuzione} e gen {file + marcatura synthetic}. Il
registro persistente tools/.cache/ava-gen-log.jsonl conserva testo,
ritrascrizione e giudizio per ogni file generato.

Uso:
  python3 tools/gen-samples.py --todo          # sola lettura: cosa manca
  python3 tools/gen-samples.py --sources      # sola lettura: assegnazione
  python3 tools/gen-samples.py                # genera i Ava mancanti + manifest
"""
import json
import os
import re
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, "index.html")
MANIFEST = os.path.join(ROOT, "audio", "manifest.json")
PRON = os.path.join(ROOT, "tests", "fixtures", "pron.json")
GEN_DIR = os.path.join(ROOT, "audio", "gen")
COMMONS_DIR = os.path.join(ROOT, "audio", "commons")
COMMONS_REG = os.path.join(ROOT, "tools", ".cache", "commons", "registro.json")
REGISTRY = os.path.join(ROOT, "tools", ".cache", "ava-gen-log.jsonl")
TRANS = "http://127.0.0.1:3900/v1/audio/transcriptions"
VOICE = "en-US-AvaNeural"
ENGINE = "edge-tts"
DUR_MIN, DUR_MAX = 0.25, 4.0

VOWEL_FUSIONS = {"AA": "AA", "AO": "AA"}  # decision-2: /ɑ/ e /ɔ/ una categoria


def extract():
    src = open(INDEX).read()
    manifest = json.load(open(MANIFEST))
    sa = {w for w, e in manifest["words"].items()
          if str(e.get("file", "")).startswith("audio/sa/")}

    phrases = sorted({c.lower() for c in re.findall(r'color:"([^"]+)"', src)})

    wblock = src[src.index("const WORDS={"):src.index("// Parole con sillaba")]
    vowels = {}
    for key, val in re.findall(r'"([^"]+)":\[(.*?)\],?\n', wblock):
        for w in re.findall(r'"([^"]+)"', val):
            vowels[w] = key
    training = sorted(w for w in vowels if w not in sa)

    pblock = src[src.index("const PAIRS={"):src.index("const SRS_DAYS")]
    pairs = []
    for key, groups in re.findall(r'"([^"]+)":\{[^}]*pairs:\[(.*?)\]\}', pblock):
        for a, b in re.findall(r'\["([^"]+)","([^"]+)"\]', groups):
            pairs.append((key, a, b))
    return manifest, sa, vowels, phrases, training, pairs


def assign(sa, training, pairs, manifest):
    """La mappa delle fonti. Ritorna (words_ava, pair_source) dove:
    - words_ava: testi che devono avere un file Ava (parole + frasi)
    - pair_source: {(a,b): "sa"|"commons"|"ava"} per ogni coppia.
    La copertura Commons viene dal registro E dal manifest stesso: su un
    clone pulito (registro gitignorato assente) il manifest committato e'
    l'unica fonte dell'attribuzione, senza di che la riscrittura la perderebbe."""
    reg = json.load(open(COMMONS_REG)) if os.path.exists(COMMONS_REG) else {}
    commons = {w.lower() for w in reg} | {
        w for w, e in manifest["words"].items() if e.get("commons")}

    words_ava = set()
    pair_source = {}
    for key, a, b in pairs:
        ea, eb = a.lower(), b.lower()
        if ea in sa and eb in sa:
            pair_source[(a, b)] = "sa"
        elif ea in commons and eb in commons:
            pair_source[(a, b)] = "commons"
        else:
            pair_source[(a, b)] = "ava"
            words_ava.add(a)
            words_ava.add(b)
    for w in training:
        if w.lower() not in commons:
            words_ava.add(w)
    return words_ava, pair_source


def norm(s):
    return [t for t in re.sub(r"[^a-z ]", " ", s.lower()).split()]


_PRON = json.load(open(PRON))["words"] if os.path.exists(PRON) else {}


def pron_of(w):
    return _PRON.get(w.lower())


def normalized_phones(phones):
    out = []
    for p in phones:
        m = re.match(r"^([A-Z]+)[012]$", p)
        base = m.group(1) if m else p
        out.append(VOWEL_FUSIONS.get(base, base))
    return out


def same_pronunciation(a, b):
    pa, pb = pron_of(a), pron_of(b)
    if not pa or not pb:
        return None
    for p1 in pa:
        for p2 in pb:
            if normalized_phones(p1) == normalized_phones(p2):
                return True
    return False


def divergence_kind(expected_words, heard_words):
    if len(expected_words) != len(heard_words):
        return "altro (lunghezza diversa)"
    kinds = []
    for e, h in zip(expected_words, heard_words):
        if e == h:
            continue
        same = same_pronunciation(e, h)
        if same is True:
            continue
        if same is False:
            kinds.append("grave (vocale accentata differente secondo cmudict)")
        else:
            kinds.append("altro (pronuncia del ritrascritto non nel cmudict del repo)")
    return "; ".join(kinds) if kinds else None


def post_transcribe(path):
    import urllib.request
    boundary = "----cvg-gen-samples"
    name = os.path.basename(path)
    mime = "audio/mpeg" if name.endswith(".mp3") else "audio/wav"
    parts = (
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{name}\"\r\n"
        f"Content-Type: {mime}\r\n\r\n".encode()
        + open(path, "rb").read()
        + f"\r\n--{boundary}\r\nContent-Disposition: form-data; name=\"model\"\r\n\r\nwhisper-1\r\n".encode()
        + f"--{boundary}\r\nContent-Disposition: form-data; name=\"language\"\r\n\r\nen\r\n".encode()
        + f"--{boundary}--\r\n".encode()
    )
    req = urllib.request.Request(TRANS, data=parts,
                                 headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
                                 method="POST")
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read().decode()).get("text", "")


def audio_ok(path):
    """Durata e RMS leggendo l'mp3 con ffmpeg (edge-tts scrive mp3, non wav)."""
    import array
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "csv=p=0", path], capture_output=True, text=True)
    if not d.stdout.strip():
        return False, None  # file assente o illeggibile: non e' audio valido
    if not (DUR_MIN <= secs <= DUR_MAX):
        return False, secs
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-"],
                         capture_output=True).stdout
    samples = array.array("h")
    samples.frombytes(raw)
    rms = (sum(s * s for s in samples) // max(1, len(samples))) ** 0.5
    return rms > 300, secs


def variants_of(text):
    bare = text.rstrip(".").strip()
    cap = bare[0].upper() + bare[1:] if bare else bare
    return [bare + ".", bare, cap, cap + "!", bare + " ."]


def slugify(text):
    return text.lower().replace(" ", "_")


def load_registry():
    rows = {}
    if os.path.exists(REGISTRY):
        for line in open(REGISTRY):
            line = line.strip()
            if line:
                row = json.loads(line)
                rows[row["slug"]] = row
    return rows


def save_registry(slug, row):
    rows = load_registry()
    rows[slug] = row
    os.makedirs(os.path.dirname(REGISTRY), exist_ok=True)
    tmp = REGISTRY + ".tmp"
    with open(tmp, "w") as f:
        for s in sorted(rows):
            f.write(json.dumps(rows[s], ensure_ascii=False) + "\n")
    os.replace(tmp, REGISTRY)


def synth_to_mp3(variant, out_mp3):
    """edge-tts + conversione mono con loudnorm: la pipeline UNA (come i
    Commons: volumi coerenti)."""
    raw = out_mp3 + ".raw.mp3"
    r = subprocess.run(["uvx", "edge-tts", "--voice", VOICE, "--text", variant,
                        "--write-media", raw], capture_output=True, text=True)
    if r.returncode != 0:
        if os.path.exists(raw):
            os.remove(raw)
        return r  # il chiamante salta la variante
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw,
                    "-af", "loudnorm", "-ar", "24000", "-ac", "1", "-b:a", "64k", out_mp3],
                   check=True)
    os.remove(raw)
    return r


def generate_ava(text, mp3_path):
    """Genera con edge-tts, verifica durata/silenzio/ritrascrizione, con
    retry di sola forma del testo. Ritorna (tentativi)."""
    expected = norm(text)
    attempts = []
    for variant in variants_of(text):
        r = synth_to_mp3(variant, mp3_path)
        if r.returncode != 0:
            attempts.append({"variant": variant, "secs": None, "heard": "",
                             "kind": f"edge-tts fallito: {r.stderr.strip()[:80]}"})
            continue
        ok_audio, secs = audio_ok(mp3_path)
        heard = post_transcribe(mp3_path) if ok_audio else ""
        kind = divergence_kind(expected, norm(heard)) if ok_audio else "audio fuori range o silenzio"
        attempts.append({"variant": variant, "secs": round(secs, 2) if secs else None,
                         "heard": heard.strip(), "kind": kind})
        if kind is None:
            break
        time.sleep(0.5)
    return attempts


def strip_stale_entries(manifest, sa):
    """Toglie le voci vecchie (Kokoro/gen/commons) che l'assegnazione delle
    fonti qui sotto riscrive da zero: le SA ripartono pulite."""
    for w, e in list(manifest["words"].items()):
        # le voci vecchie (tutte sintetiche o provenienti da run precedenti)
        # si riscrivono da zero secondo le fonti assegnate
        if e.get("synthetic") or "gen" in e or "commons" in e:
            if w not in sa:
                manifest["words"].pop(w)
            else:
                manifest["words"][w] = {"file": e["file"], "vowel": e.get("vowel"),
                                        "page": e.get("page"),
                                        "variants": e.get("variants", [{"file": e["file"]}])}


def main():
    show_sources = "--sources" in sys.argv
    todo = "--todo" in sys.argv
    manifest, sa, vowels, phrases, training, pairs = extract()
    commons_reg = json.load(open(COMMONS_REG)) if os.path.exists(COMMONS_REG) else {}
    words_ava, pair_source = assign(sa, training, pairs, manifest)
    all_ava = sorted(words_ava) + phrases

    from collections import Counter
    conta_coppie = Counter(pair_source.values())
    print(f"coppie: {dict(conta_coppie)}")
    print(f"file Ava da generare: {len(words_ava)} parole + {len(phrases)} frasi")
    if show_sources:
        for (a, b), s in sorted(pair_source.items()):
            print(f"  [{s:7s}] {a} / {b}")
        return 0

    os.makedirs(GEN_DIR, exist_ok=True)
    mancanti = [t for t in all_ava if not os.path.exists(os.path.join(GEN_DIR, slugify(t) + ".mp3"))]
    print(f"mp3 Ava mancanti: {len(mancanti)} su {len(all_ava)}")
    if todo:
        for t in mancanti:
            print(f"  MANCA {t}")
        return 0

    reg = load_registry()
    for i, text in enumerate(all_ava):
        slug = slugify(text)
        mp3 = os.path.join(GEN_DIR, slug + ".mp3")
        if os.path.exists(mp3):
            if slug not in reg:
                save_registry(slug, {"slug": slug, "text": text, "attempts": [],
                                     "judgement": None, "pending_verification": True})
            continue
        attempts = generate_ava(text, mp3)
        best = next((a for a in attempts if a["kind"] is None), None)
        if best is None:
            best = next((a for a in attempts if a["kind"] and "grave" not in a["kind"]), attempts[0])
            # il file resta dall'ultimo tentativo: rigenera col prescelto
            # (la pipeline e' quella unica di synth_to_mp3)
            synth_to_mp3(best["variant"], mp3)
        save_registry(slug, {"slug": slug, "text": text, "attempts": attempts,
                             "chosen": best["variant"], "judgement": best["kind"],
                             "pending_verification": False,
                             "done_at": time.strftime("%Y-%m-%dT%H:%M:%S")})
        line = f"[{i+1}/{len(all_ava)}] {text!r}: testo={best['variant']!r}"
        for a in attempts:
            line += f" | {a['heard']!r} ({a['kind'] or 'OK'})"
        print(line, flush=True)

    # manifest: riassegna le fonti
    strip_stale_entries(manifest, sa)
    for text in sorted(set(training) | {w for p in pairs for w in (p[1], p[2])} | set(phrases)):
        key = text.lower()
        slug = slugify(text)
        e = manifest["words"].setdefault(key, {})  # update_manifest puo' averla tolta
        # campo commons (attribuzione)
        c = commons_reg.get(text) or commons_reg.get(key)
        if c:
            e["commons"] = {"file": f"audio/commons/{slug}.mp3",
                            "autore": c["autore"], "licenza": c["licenza"],
                            "licenza_url": c["licenza_url"], "pagina": c["pagina"],
                            "titolo": c["titolo"]}
        # campo gen (Ava)
        if os.path.exists(os.path.join(GEN_DIR, slug + ".mp3")) and (text in words_ava or text in phrases):
            e["gen"] = {"file": f"audio/gen/{slug}.mp3", "synthetic": True,
                        "engine": ENGINE, "voice": VOICE}
        # predefinito: sa > commons > ava
        if key not in sa:
            if "commons" in e:
                e["file"] = e["commons"]["file"]
                e["variants"] = [{"file": e["commons"]["file"]}]
                e.pop("synthetic", None)
                e["vowel"] = e.get("vowel") or vowels.get(text)
                e["page"] = e.get("page")
            elif e.get("gen"):
                e["file"] = e["gen"]["file"]
                e["variants"] = [{"file": e["gen"]["file"]}]
                e["synthetic"] = True
                e["engine"] = ENGINE
                e["voice"] = VOICE
                e["vowel"] = e.get("vowel") or vowels.get(text)
                e["page"] = None
            # ne' commons ne' gen: la voce resta senza predefinito, la
            # prossima esecuzione genera il file che manca
    tmp = MANIFEST + ".tmp"
    with open(tmp, "w") as f:
        json.dump(manifest, f, indent=1, ensure_ascii=False)
        f.write("\n")
    os.replace(tmp, MANIFEST)
    print("manifest aggiornato")
    return 0


if __name__ == "__main__":
    sys.exit(main())
