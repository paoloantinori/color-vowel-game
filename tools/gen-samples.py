#!/usr/bin/env python3
"""Genera i campioni mancanti per il Color Vowel Game (TASK-14) con Kokoro.

Voce scelta da Paolo (provino in tools/.cache/ab/report-12.md): motore
mlx-audio, modello Kokoro (mlx-community/Kokoro-82M-bf16, Apache-2.0),
voce am_michael. Selezione del motore PER RICHIESTA (model: "mlx-audio"):
il motore predefinito del server resta omnivoice.

L'insieme da generare e' RICALCOLATO dal codice (index.html, non a mano):
a) parole delle liste di allenamento senza campione Sounds American
b) coppie minime: se anche una sola parola della coppia non ha il campione,
   si generano ENTRAMBE (una prova dovra' avere la stessa voce per le due)
c) parole di SCHWA_DRILL senza campione
d) le dieci frasi colore di VOWELS, sempre generate

Una richiesta alla volta, MAI in parallelo, timeout cliente 600 s. Nessuna
chiave. I file di audio/sa/ NON si toccano e NON si usano come riferimento.

Giudizio per file: durata 0.25-3 s, non silenzio, ritrascrizione con
/v1/audio/transcriptions; OK se coincide col testo oppure e' omofono in
cmudict (tests/fixtures/pron.json; /ɑ/ e /ɔ/ contano come uguali).
Diverge: fino a 3 tentativi variando SOLO la forma del testo (senza punto,
maiuscola, esclamativo, spazio prima del punto). Diverge ancora: si tiene il
tentativo migliore (prima uno non grave) e l'esito resta nel registro.

Riprendibile: i file con mp3 gia' presente in audio/gen/ si saltano; il
manifest e il registro si aggiornano a OGNI file (niente piu' tutto a fine
run). Registro persistente: tools/.cache/kokoro-gen-log.jsonl (gitignorato).

Uso:
  python3 tools/gen-samples.py --dry-run          # tutto l'insieme, sola lettura
  python3 tools/gen-samples.py --todo             # solo i mancanti, sola lettura
  python3 tools/gen-samples.py --reconcile        # bootstrap senza server
  python3 tools/gen-samples.py --transcribe-only  # riempe i giudizi pending
  python3 tools/gen-samples.py                    # genera i mancanti
"""
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, "index.html")
MANIFEST = os.path.join(ROOT, "audio", "manifest.json")
PRON = os.path.join(ROOT, "tests", "fixtures", "pron.json")
GEN_DIR = os.path.join(ROOT, "audio", "gen")
REGISTRY = os.path.join(ROOT, "tools", ".cache", "kokoro-gen-log.jsonl")
SPEECH = "http://127.0.0.1:3900/v1/audio/speech"
TRANS = "http://127.0.0.1:3900/v1/audio/transcriptions"
# la voce adottata dal provino 12: selezione per richiesta, il motore
# predefinito del server resta omnivoice
ENGINE = "mlx-audio"
MODEL = "mlx-community/Kokoro-82M-bf16"
VOICE = "am_michael"
DUR_MIN, DUR_MAX = 0.25, 3.0

# vocali accentate: AA e AO sono una categoria sola nel gioco (decision-2).
# Quarta copia della fusione: le gemelle sono tools/check-pairs.js,
# tests/pron.test.js e tools/fetch-sounds-american.py, ognuna con la propria
# nota incrociata: se cambi qui, cambia anche le altre tre
VOWEL_FUSIONS = {"AA": "AA", "AO": "AA"}


def extract():
    src = open(INDEX).read()
    manifest = json.load(open(MANIFEST))
    # copertura Sounds American: le voci col file in audio/sa/. Il manifest
    # contiene anche le voci sintetiche generate da questo script (che NON
    # contano come copertura, altrimenti l'insieme si auto-ridurrebbe)
    sa = {w for w, e in manifest["words"].items()
          if str(e.get("file", "")).startswith("audio/sa/")}

    # d) le dieci frasi colore di VOWELS, sempre generate
    phrases = sorted({c.lower() for c in re.findall(r'color:"([^"]+)"', src)})

    # a) parole delle liste di allenamento senza campione
    wblock = src[src.index("const WORDS={"):src.index("// Parole con sillaba")]
    vowels = {}
    for key, val in re.findall(r'"([^"]+)":\[(.*?)\],?\n', wblock):
        for w in re.findall(r'"([^"]+)"', val):
            vowels[w] = key
    training = sorted(w for w in vowels if w not in sa)

    # b) coppie minime: una sola mancante -> entrambe
    pblock = src[src.index("const PAIRS={"):src.index("const SRS_DAYS")]
    pair_words = {}
    for key, groups in re.findall(r'"([^"]+)":\{[^}]*pairs:\[(.*?)\]\}', pblock):
        for a, b in re.findall(r'\["([^"]+)","([^"]+)"\]', groups):
            if a not in sa or b not in sa:
                pair_words[a] = key.split("|")[0]
                pair_words[b] = key.split("|")[1]

    # c) SCHWA_DRILL senza campione
    sblock = src[src.index("const SCHWA_DRILL=["):src.index("let schwaQueue")]
    schwa = sorted({w for w in re.findall(r'\{w:"([^"]+)"', sblock) if w not in sa})

    return manifest, sa, vowels, phrases, training, pair_words, schwa


def norm(s):
    return [t for t in re.sub(r"[^a-z ]", " ", s.lower()).split()]


_PRON = json.load(open(PRON))["words"] if os.path.exists(PRON) else {}


def pron_of(w):
    return _PRON.get(w.lower())


def normalized_phones(phones):
    """Sequenza cmudict completa senza stress, con la fusione AA/AO:
    due parole sono omofone (per il gioco) se le sequenze coincidono."""
    out = []
    for p in phones:
        m = re.match(r"^([A-Z]+)[012]$", p)
        base = m.group(1) if m else p
        out.append(VOWEL_FUSIONS.get(base, base))
    return out


def same_pronunciation(a, b):
    """Omofonia secondo cmudict (fixture pron.json del repo): sequenza
    COMPLETA di phone (consonanti comprese), non solo la vocale accentata:
    bat e bad condividono AE1 ma non sono omofoni."""
    pa, pb = pron_of(a), pron_of(b)
    if not pa or not pb:
        return None  # non verificabile: il ritrascritto e' fuori dal fixture
    for p1 in pa:
        for p2 in pb:
            if normalized_phones(p1) == normalized_phones(p2):
                return True
    return False


def divergence_kind(expected_words, heard_words):
    """None se coincide o omofono; altrimenti 'grave' o 'altro'."""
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


def post_speech(text, timeout=600):
    """Una richiesta alla volta. Il server e' condiviso: un timeout puo'
    arrivare per carico di un altro agente, quindi UNA riprova con pausa;
    due timeout di fila sono il segnale di fermata dell'incarico."""
    body = json.dumps({
        "model": ENGINE, "voice": VOICE, "language": "en",
        "response_format": "wav", "input": text,
    }).encode()
    for attempt in range(2):
        req = urllib.request.Request(SPEECH, data=body,
                                     headers={"Content-Type": "application/json"}, method="POST")
        t0 = time.monotonic()
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read(), time.monotonic() - t0
        except (TimeoutError, urllib.error.URLError) as e:
            timed_out = isinstance(e, TimeoutError) or (isinstance(getattr(e, "reason", None), TimeoutError))
            if not timed_out:
                raise
            if attempt == 1:
                raise RuntimeError(
                    f"due richieste di fila in timeout ({text!r}): server sotto carico, "
                    "si ferma come da incarico; il run e' riprendibile") from e
            print("  timeout di rete, riprovo tra 30 s", flush=True)
            time.sleep(30)


def post_transcribe(audio_path):
    boundary = "----cvg-gen-samples"
    name = os.path.basename(audio_path)
    mime = "audio/mpeg" if name.endswith(".mp3") else "audio/wav"
    parts = (
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{name}\"\r\n"
        f"Content-Type: {mime}\r\n\r\n".encode()
        + open(audio_path, "rb").read()
        + f"\r\n--{boundary}\r\nContent-Disposition: form-data; name=\"model\"\r\n\r\nwhisper-1\r\n".encode()
        + f"--{boundary}\r\nContent-Disposition: form-data; name=\"language\"\r\n\r\nen\r\n".encode()
        + f"--{boundary}--\r\n".encode()
    )
    req = urllib.request.Request(TRANS, data=parts,
                                 headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
                                 method="POST")
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read().decode()).get("text", "")


def audio_ok(wav_path):
    import array
    import wave
    with wave.open(wav_path) as w:
        rate, frames = w.getframerate(), w.getnframes()
        raw = w.readframes(w.getnframes())
    secs = frames / rate
    if not (DUR_MIN <= secs <= DUR_MAX):
        return False, secs
    # RMS a mano sui campioni int16 (audioop e' rimosso in Python 3.13)
    samples = array.array("h")
    samples.frombytes(raw)
    rms = (sum(s * s for s in samples) // max(1, len(samples))) ** 0.5
    return rms > 300, secs


def variants_of(text):
    """Forme del testo per i retry: base, senza punto, maiuscola,
    esclamativo, e spazio prima del punto (il rimedio documentato per la
    fine troncata dalla dissolvenza, issue 245/116 del modello)."""
    bare = text.rstrip(".").strip()
    cap = bare[0].upper() + bare[1:] if bare else bare
    return [bare + ".", bare, cap, cap + "!", bare + " ."]


def slugify(text):
    # minuscolo: il gioco cerca le voci con String(text).toLowerCase(), la
    # chiave del manifest e il nome del file devono seguirlo (PAIRS porta
    # "Luke" con la maiuscola e il lookup lo farebbe morire in sintesi)
    return text.lower().replace(" ", "_")


def generate_one(text, wav_path):
    """Genera e verifica, con retry di forma. Ritorna (tentativi, audio):
    audio e' la mappa variante -> byte, cosi' la scelta del migliore si fa
    riscrivendo il wav localmente, senza una nuova richiesta al server."""
    expected = norm(text)
    attempts = []
    audio = {}
    for variant in variants_of(text):
        data, secs_gen = post_speech(variant)
        audio[variant] = data
        open(wav_path, "wb").write(data)
        ok_audio, secs = audio_ok(wav_path)
        heard = post_transcribe(wav_path) if ok_audio else ""
        kind = divergence_kind(expected, norm(heard)) if ok_audio else "audio fuori range o silenzio"
        attempts.append({"variant": variant, "secs": round(secs, 2), "heard": heard.strip(),
                         "kind": kind})
        if kind is None:
            break
    return attempts, audio


_REGISTRY_ROWS = None


def load_registry():
    global _REGISTRY_ROWS
    if _REGISTRY_ROWS is None:
        _REGISTRY_ROWS = {}
        if os.path.exists(REGISTRY):
            for line in open(REGISTRY):
                line = line.strip()
                if line:
                    row = json.loads(line)
                    _REGISTRY_ROWS[row["slug"]] = row
    return _REGISTRY_ROWS


def save_registry(slug, row):
    rows = load_registry()
    rows[slug] = row  # anche in memoria: la guardia del loop resta fresca
    os.makedirs(os.path.dirname(REGISTRY), exist_ok=True)
    tmp = REGISTRY + ".tmp"
    with open(tmp, "w") as f:
        for s in sorted(rows):
            f.write(json.dumps(rows[s], ensure_ascii=False) + "\n")
    os.replace(tmp, REGISTRY)


def meta_for(item, slug):
    return {"file": f"audio/gen/{slug}.mp3", "vowel": item["vowel"],
            "synthetic": True, "engine": ENGINE, "model": MODEL,
            "voice": VOICE, "page": None}


def update_manifest_word(manifest, item, slug):
    meta = meta_for(item, slug)
    # chiave minuscola: il gioco cerca con String(text).toLowerCase()
    key = item["text"].lower()
    if item["has_sa"]:
        # il campo gen si AGGIUNGE all'entry Sounds American esistente: il
        # file sa resta il predefinito (sostituire l'entry cancellerebbe il
        # campione originale) e il generato vive a parte per le coppie di
        # TASK-24
        manifest["words"].setdefault(key, {})
        manifest["words"][key]["gen"] = dict(meta)
    else:
        manifest["words"][key] = dict(meta, variants=[dict(meta)])
    tmp = MANIFEST + ".tmp"
    with open(tmp, "w") as f:
        json.dump(manifest, f, indent=1, ensure_ascii=False)
        f.write("\n")
    os.replace(tmp, MANIFEST)


def main():
    dry = "--dry-run" in sys.argv
    todo = "--todo" in sys.argv
    transcribe_only = "--transcribe-only" in sys.argv
    recon = "--reconcile" in sys.argv  # solo bootstrap: nessuna richiesta al server
    manifest, sa, vowels, phrases, training, pair_words, schwa = extract()

    items = []
    for w in training:
        items.append({"text": w, "vowel": vowels[w], "has_sa": False, "why": "allenamento"})
    for w, v in sorted(pair_words.items()):
        item = {"text": w, "vowel": v, "has_sa": w in sa, "why": "coppia"}
        if not any(i["text"] == w for i in items):
            items.append(item)
    for w in schwa:
        items.append({"text": w, "vowel": None, "has_sa": False, "why": "schwa"})
    for p in phrases:
        items.append({"text": p, "vowel": None, "has_sa": False, "why": "frase"})

    print(f"insieme: {len(items)} testi "
          f"(allenamento {len(training)}, coppie {len(pair_words)}, schwa {len(schwa)}, frasi {len(phrases)})")
    missing = [i for i in items if not os.path.exists(os.path.join(GEN_DIR, slugify(i["text"]) + ".mp3"))]
    missing_texts = {i["text"] for i in missing}
    print(f"mp3 mancanti: {len(missing)} su {len(items)}")
    if dry or todo:
        shown = missing if todo else items
        for i in shown:
            stato = "MANCA" if i["text"] in missing_texts else "ok"
            print(f"  [{i['why']:11s}] {i['text']}  sa={i['has_sa']}  {stato}")
        return 0

    os.makedirs(GEN_DIR, exist_ok=True)
    reg = load_registry()
    t_start = time.monotonic()

    for i, item in enumerate(items):
        text, slug = item["text"], slugify(item["text"])
        key = text.lower()
        gen_rel = f"audio/gen/{slug}.mp3"
        mp3 = os.path.join(GEN_DIR, slug + ".mp3")
        if os.path.exists(mp3):
            # reconcile senza server: voce nel manifest e riga di registro
            if manifest["words"].get(key, {}).get("file") != gen_rel \
                    and manifest["words"].get(key, {}).get("gen", {}).get("file") != gen_rel:
                update_manifest_word(manifest, item, slug)
                print(f"[{i+1}/{len(items)}] {text}: mp3 presente, voce manifest riconciliata", flush=True)
            if slug not in reg:
                save_registry(slug, {"slug": slug, "text": text,
                                     "why": item["why"], "has_sa": item["has_sa"],
                                     "attempts": [], "chosen": None,
                                     "judgement": None, "pending_verification": True})
                print(f"[{i+1}/{len(items)}] {text}: registro avviato, giudizio pending", flush=True)
            continue
        if transcribe_only or recon:
            continue
        wav = os.path.join(GEN_DIR, slug + ".wav")
        attempts, audio = generate_one(text, wav)
        best = next((a for a in attempts if a["kind"] is None), None)
        if best is None:
            # tengo il tentativo migliore: prima di tutto un tentativo che non
            # sia "grave" (vocale accentata diversa), altrimenti il primo;
            # i byte sono gia' in memoria, nessuna nuova richiesta al server
            best = next((a for a in attempts
                         if a["kind"] and "grave" not in a["kind"]), attempts[0])
        used = best["variant"]
        open(wav, "wb").write(audio[used])
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav,
                        "-ac", "1", "-ar", "24000", "-b:a", "64k", mp3], check=True)
        os.remove(wav)
        update_manifest_word(manifest, item, slug)
        save_registry(slug, {"slug": slug, "text": text,
                             "why": item["why"], "has_sa": item["has_sa"],
                             "attempts": attempts, "chosen": best["variant"],
                             "judgement": best["kind"], "pending_verification": False,
                             "done_at": time.strftime("%Y-%m-%dT%H:%M:%S")})
        line = f"[{i+1}/{len(items)}] {text!r}: testo={used!r}"
        for a in attempts:
            line += f" | {a['heard']!r} ({a['kind'] or 'OK'}, {a['secs']}s)"
        print(line, flush=True)

    if transcribe_only:
        # solo lettura: ritrascrive i file con giudizio pending (server attivo)
        for i, item in enumerate(items):
            slug = slugify(item["text"])
            row = reg.get(slug)
            mp3 = os.path.join(GEN_DIR, slug + ".mp3")
            if not row or not row.get("pending_verification") or not os.path.exists(mp3):
                continue
            heard = post_transcribe(mp3)
            kind = divergence_kind(norm(item["text"]), norm(heard))
            save_registry(slug, dict(row, attempts=[
                {"variant": "(file esistente)", "heard": heard.strip(), "kind": kind,
                 "secs": None}], chosen=None, judgement=kind,
                pending_verification=False, done_at=time.strftime("%Y-%m-%dT%H:%M:%S")))
            print(f"[{slug}] ritrascritto: {heard.strip()!r} -> {kind or 'OK'}", flush=True)
        return 0

    print(f"\nfine: {time.monotonic() - t_start:.0f}s totali")
    return 0


if __name__ == "__main__":
    sys.exit(main())
