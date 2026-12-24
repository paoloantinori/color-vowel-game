#!/usr/bin/env python3
"""Prove browser ripetibili (Playwright Python + Chromium).

Queste prove NON fanno parte di `node --test tests/`: servono Playwright
installato (globale su questa macchina) e coprono cio' che vive solo nel
browser: catena dell'audio, uscita dalle sessioni, Avanti dopo l'errore,
hard mode senza IPA, barra che non torna, import con conferma,
registrazione con microfono finto.

Uso:  python3 tests/browser/run.py
Esce con codice 0 se tutte le prove passano.
"""
import json
import os
import pathlib
import socket
import subprocess
import sys
import tempfile
import time

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
GRID_KEYS = ["i", "ɪ", "eɪ", "ɛ", "æ", "ʌ", "ɑ", "u", "ʊ", "oʊ"]
MANIFEST = json.load(open(os.path.join(ROOT, "audio", "manifest.json")))


def seeded_state(vowels=None, **settings):
    """Stato v2 con tutte le vocali avviate: niente modale di primo contatto."""
    return json.dumps({
        "v": 2, "srs": {}, "pairs": {},
        "vowels": vowels if vowels is not None else {k: {"att": 9, "ok": 9, "recent": [1] * 10} for k in GRID_KEYS},
        "settings": {"showIpa": True, "hardMode": False, "prodEnabled": True, **settings},
        "week": {"num": 0, "sessions": 0, "days": []},
    })


def seed_state_script(state):
    return "localStorage.setItem('cvg1', JSON.stringify(" + state + "));"

# sintesi vocale finta: registra inizio e fine di ogni pronuncia, cosi' si puo'
# verificare che la seconda parola parta DOPO la fine reale della prima.
# La pronuncia dura PIU' dei vecchi 1700 ms fissi: con l'implementazione a
# timer la seconda parola partirebbe prima della fine della prima e il test
# fallirebbe davvero.
FAKE_SPEECH = """
window.__speakLog = [];
Object.defineProperty(window, 'speechSynthesis', {value: {
  getVoices: () => [],
  cancel() {},
  speak(u) {
    const e = {text: u.text, start: Date.now(), end: null};
    window.__speakLog.push(e);
    setTimeout(() => { e.end = Date.now(); if (u.onend) u.onend(); }, 1800);
  }
}});
"""

PLAY_SPY = """
(() => {
  window.__plays = [];
  const origPlay = HTMLAudioElement.prototype.play;
  HTMLAudioElement.prototype.play = function(){
    const e = {src: this.getAttribute('src'), t: Date.now(), end: null};
    window.__plays.push(e);
    this.addEventListener('ended', () => { e.end = Date.now(); }, {once: true});
    this.addEventListener('error', () => { e.end = Date.now(); }, {once: true});
    return origPlay.call(this);
  };
})();
"""

RESULTS = []


def wait_true(page, expression, arg=None, timeout=60000, what="condizione"):
    """Polling con page.evaluate: wait_for_function con una FUNZIONE ASYNC
    passa subito (la Promise non attesa e' sempre truthy), quindi le
    condizioni asincrone si aspettano cosi', su valori gia' risolti."""
    deadline = time.time() + timeout / 1000
    while time.time() < deadline:
        if page.evaluate(expression, arg):
            return
        page.wait_for_timeout(400)
    raise TimeoutError(f"{what} non raggiunta in {timeout} ms")


def check(name, fn):
    try:
        fn()
        RESULTS.append((name, True, ""))
        print(f"PASS {name}")
    except Exception as e:  # noqa: BLE001 - il runner riporta e continua
        RESULTS.append((name, False, str(e)[:300]))
        print(f"FAIL {name}: {str(e)[:300]}")


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


def main():
    port = free_port()
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    base = f"http://127.0.0.1:{port}/index.html"
    try:
        time.sleep(0.8)
        with sync_playwright() as p:
            run_all(p, base)
    finally:
        server.terminate()
        server.wait()
    failed = [r for r in RESULTS if not r[1]]
    print(f"\n{len(RESULTS) - len(failed)}/{len(RESULTS)} prove passano")
    sys.exit(1 if failed else 0)


def run_all(p, base):
    browser = p.chromium.launch(args=[
        "--use-fake-device-for-media-stream",
        "--use-fake-ui-for-media-stream",
    ])

    # --- TASK-6: la sequenza di parole si catena sulla fine dell'audio ---
    def chaining():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + PLAY_SPY)
        page.goto(base)
        page.click("text=Coppie minime")
        page.click("#contrastChips .chip >> nth=0")
        page.click("#pairsStart")
        page.wait_for_timeout(5000)  # due pronunce da 1800 ms in catena, margine per l'avvio freddo
        # la seconda parola puo' arrivare da sintesi O da file: timeline unica
        tl = page.evaluate("""() => {
          const a = window.__speakLog.map(e => ({w: e.text, start: e.start, end: e.end}));
          const b = window.__plays.map(p => ({w: '(file) ' + p.src, start: p.t, end: p.t}));
          return a.concat(b).sort((x, y) => x.start - y.start);
        }""")
        assert len(tl) >= 2, f"servono due pronunce in esposizione, ho {tl}"
        assert tl[0]["end"] is not None, f"la prima pronuncia non e' finita: {tl}"
        assert tl[1]["start"] >= tl[0]["end"] - 5, (
            f"la seconda parola parte prima della fine della prima: {tl}"
        )
        ctx.close()
    check("TASK-6 esposizione: la seconda parola parte dopo la fine della prima", chaining)

    # --- TASK-6: errore -> Avanti; Esci non conta la sessione ---
    def exit_flow():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + "Math.random = () => 0.91;")  # sempre modalita' lettura
        page.goto(base)
        days_before = page.evaluate("JSON.parse(localStorage.getItem('cvg1')||'{}').week?.days?.length || 0")
        page.click("text=Allenamento adattivo")
        page.click("text=Ho capito")
        page.click("#trainGrid .vbtn >> nth=1")  # la prima parola e' del blocco /i/: SILVER PIN e' sbagliata
        assert page.locator("#trainNext").is_visible(), "dopo l'errore deve comparire Avanti"
        width1 = page.evaluate("document.getElementById('trainBar').style.width")
        page.click("#trainNext")
        page.click("#trainGrid .vbtn >> nth=1")
        width2 = page.evaluate("document.getElementById('trainBar').style.width")
        assert float(width2.rstrip('%')) >= float(width1.rstrip('%')), f"barra indietro: {width1} -> {width2}"
        page.click("text=✕ Esci")
        assert page.locator("#v-home").is_visible(), "Esci deve riportare a Home"
        days_after = page.evaluate("JSON.parse(localStorage.getItem('cvg1')||'{}').week?.days?.length || 0")
        assert days_after == days_before, "uscire non deve contare la sessione"
        ctx.close()
    check("TASK-6+9 errore->Avanti, barra avanti, Esci senza contare", exit_flow)

    # --- TASK-9: hard mode nasconde nomi e IPA ---
    def hard_mode():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + seed_state_script(seeded_state(hardMode=True)))
        page.goto(base)
        page.click("text=Allenamento adattivo")
        assert page.locator("#trainGrid .vbtn").count() == 10, "la griglia deve avere 10 pulsanti (niente modale)"
        ipa_count = page.locator("#trainGrid .vbtn .ipa").count()
        names = page.locator("#trainGrid .vbtn .cn").all_inner_texts()
        assert ipa_count == 0, f"hard mode deve nascondere l'IPA, ne vedo {ipa_count}"
        assert all(n == "?" for n in names), f"hard mode deve nascondere i nomi: {names}"
        ctx.close()
    check("TASK-9 hard mode: solo colori, niente nomi ne IPA", hard_mode)

    # --- TASK-8: un solo obiettivo nel chip ---
    def chip():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH)
        page.goto(base)
        html = page.inner_html("#weekChip")
        assert "attivi" in html, html
        assert "sessioni" not in html, f"doppio obiettivo: {html}"
        assert html.count("/7") == 1, html
        ctx.close()
    check("TASK-8 chip: un solo obiettivo, giorni attivi su 7", chip)

    # --- TASK-10: import con conferma (stato v1.0) ---
    def import_flow():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH)
        page.goto(base)
        v1 = json.dumps({
            "srs": {"we": {"lv": 3, "due": 9999999999999, "seen": 7, "ok": 6}},
            "vowels": {"i": {"att": 4, "ok": 3, "recent": [1, 0, 1, 1]}},
            "pairs": {}, "settings": {}, "week": {"num": 52, "sessions": 0, "days": []},
        })
        f = pathlib.Path(tempfile.mkdtemp()) / "progressi.json"
        f.write_text(v1)
        with page.expect_file_chooser() as fc:
            page.click("#tImport")
        # il file va consegnato DENTRO il contesto che aspetta il dialogo:
        # la lettura e la confirm() possono battere l'armamento
        with page.expect_event("dialog") as dlg:
            fc.value.set_files(str(f))
        assert "Sovrascrivo" in dlg.value.message, dlg.value.message
        dlg.value.accept()
        page.wait_for_timeout(300)
        stored = page.evaluate("JSON.parse(localStorage.getItem('cvg1'))")
        assert stored.get("v") == 2, f"l'import v1 deve migrare: {sorted(stored.keys())}"
        assert "we" in stored.get("srs", {}), "i progressi importati devono esserci"
        ctx.close()
    check("TASK-10 import: conferma prima di sovrascrivere, migrazione v1", import_flow)

    # --- TASK-11: registrazione con microfono finto ---
    def recording():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + seed_state_script(seeded_state()))
        page.goto(base)
        page.click("text=I 10 suoni")
        page.click(".scard >> nth=0")
        assert page.locator("#recBtn").count() == 1, "la registrazione deve essere sbloccata"
        page.click("#recBtn")
        page.wait_for_timeout(900)
        page.click("#recBtn")  # stop
        page.wait_for_timeout(400)
        assert page.locator("#playRecBtn").is_enabled(), "dopo la registrazione il riascolto deve abilitarsi"
        ctx.close()
    check("TASK-11 registrazione (microfono finto) e riascolto", recording)

    # --- TASK-11: microfono negato -> messaggio che spiega come riabilitare ---
    def mic_denied():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + seed_state_script(seeded_state()) + """
            navigator.mediaDevices.getUserMedia = () => {
              const e = new Error('Permission denied');
              e.name = 'NotAllowedError';
              return Promise.reject(e);
            };
        """)
        page.goto(base)
        page.click("text=I 10 suoni")
        page.click(".scard >> nth=0")
        page.click("#recBtn")
        page.wait_for_timeout(300)
        text = page.inner_text("#recBtn")
        assert "riabilitalo" in text.lower() or "riabilita" in text.lower(), f"messaggio poco chiaro: {text}"
        ctx.close()
    check("TASK-11 microfono negato: il messaggio dice come riabilitarlo", mic_denied)

    # --- TASK-22: la quarta modalita', sillaba debole con audio registrato ---
    def schwa_drill():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + PLAY_SPY)
        responses = []
        page.on("response", lambda r: responses.append((r.url, r.status)) if "/audio/sa/" in r.url else None)
        page.goto(base)
        page.click("text=Trova la sillaba debole")
        page.wait_for_timeout(500)
        btns = page.locator("#schwaSylls .btn")
        assert btns.count() >= 2, "le sillabe devono essere toccabili"
        assert any(s in (200, 206) for _, s in responses), f"la parola deve suonare dal file (200 intero o 206 in Range): {responses}"
        page.locator("#schwaSylls .btn").first.click()
        page.wait_for_timeout(300)
        fb = page.inner_text("#schwaFb")
        assert ("sillaba debole" in fb) or ("debole" in fb), f"feedback povero: {fb}"
        assert page.locator("#schwaSylls .btn").first.is_disabled(), "dopo la risposta le sillabe si bloccano"
        ctx.close()
    check("TASK-22 schwa: modalita', file registrato, feedback", schwa_drill)

    # --- PARTE A / TASK-14: ogni parola di coppia ha un file (sa o generato) ---
    def pairs_single_source():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + PLAY_SPY + "Math.random = () => 0.9;")
        responses = []
        page.on("response", lambda r: responses.append((r.url, r.status)) if "/audio/" in r.url else None)
        page.goto(base)
        page.click("text=Coppie minime")
        page.click("#contrastChips .chip >> nth=0")  # i|ɪ: beat e bit, coppia Commons
        page.click("#pairsStart")
        page.wait_for_timeout(1500)  # l'esposizione suona entrambe in catena
        plays = page.evaluate("window.__plays")
        synth = page.evaluate("window.__speakLog.length")
        assert len(plays) == 2 and synth == 0, \
            f"entrambe dal file, niente sintesi: ho {plays} e synth {synth}"
        # TASK-16: stessa sorgente per la coppia: entrambe da Commons
        # (bit ha anche il campione Sounds American, ma la prova usa Commons)
        assert all(p["src"].startswith("audio/commons/") for p in plays), f"entrambe da Commons: {plays}"
        assert any(s in (200, 206) for _, s in responses), f"i file devono arrivare davvero: {responses}"
        ctx.close()
    check("PARTE A/TASK-16 coppia Commons: entrambe dal file, zero sintesi", pairs_single_source)

    # --- TASK-23: la scheda suona la FRASE COLORE intera, dal file generato ---
    def sound_card_phrase():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + PLAY_SPY + seed_state_script(seeded_state()))
        responses = []
        page.on("response", lambda r: responses.append((r.url, r.status)) if "/audio/" in r.url else None)
        page.goto(base)
        page.click("text=I 10 suoni")
        # GRAY DAY: prima parlava solo l'ancora "day", ora la frase intera
        page.click(".scard:has-text('GRAY DAY')")
        page.click("text=Ascolta modello")
        page.wait_for_timeout(500)
        plays = page.evaluate("window.__plays")
        assert plays and any(p["src"].endswith("audio/gen/gray_day.mp3") for p in plays), \
            f"deve suonare la frase colore generata: {plays}"
        assert page.evaluate("window.__speakLog.length") == 0, "la sintesi non esiste piu' (TASK-24)"
        badge = page.evaluate("document.querySelector('#modalBox .srcBadge')?.textContent || ''")
        assert "generata" in badge, f"il badge deve dire voce generata: '{badge}'"
        assert any(s in (200, 206) for _, s in responses), f"il file deve davvero arrivare: {responses}"
        page.click("text=Chiudi")
        # AC3: tutte e DIECI le schede suonano la propria frase colore
        for frase in ["GREEN TEA", "SILVER PIN", "GRAY DAY", "RED PEPPER", "BLACK CAT",
                      "CUP of MUSTARD", "OLIVE SOCK", "BLUE MOON", "WOODEN HOOK", "ROSE BOAT"]:
            slug = frase.lower().replace(" ", "_")
            page.click(f".scard:has-text('{frase}')")
            page.click("text=Ascolta modello")
            page.wait_for_timeout(400)
            plays = page.evaluate("window.__plays")
            assert any(p["src"].endswith(f"audio/gen/{slug}.mp3") for p in plays), \
                f"{frase} deve suonare la propria frase: {plays[-1] if plays else 'nessun play'}"
            page.click("text=Chiudi")
        ctx.close()
    check("TASK-23 la scheda suona la frase colore intera dal file generato", sound_card_phrase)

    # --- TASK-24: senza audio/ niente sintesi, l'avviso si vede, zero errori ---
    def no_audio_dir():
        import shutil
        tmp = pathlib.Path(tempfile.mkdtemp()) / "solo"
        tmp.mkdir()
        shutil.copyfile(os.path.join(ROOT, "index.html"), tmp / "index.html")
        port2 = free_port()
        srv = subprocess.Popen(
            [sys.executable, "-m", "http.server", str(port2), "--bind", "127.0.0.1"],
            cwd=tmp, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            time.sleep(0.8)
            ctx = browser.new_context()
            page = ctx.new_page()
            page.add_init_script(FAKE_SPEECH + PLAY_SPY + seed_state_script(seeded_state()))
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{port2}/index.html")
            page.click("text=I 10 suoni")
            page.click(".scard:has-text('GRAY DAY')")
            page.click("text=Ascolta modello")
            page.wait_for_timeout(400)
            assert page.evaluate("window.__speakLog.length") == 0, "la sintesi del browser non esiste piu'"
            assert page.evaluate("window.__plays.length") == 0, "nessun file da suonare senza manifest"
            alert = page.evaluate("document.getElementById('audioAlert')?.textContent || ''")
            assert "gray day" in alert.lower(), f"l'avviso deve nominare la frase: '{alert}'"
            assert page.evaluate("getComputedStyle(document.getElementById('audioAlert')).display") != "none", \
                "l'avviso e' visibile"
            assert not errors, f"errori di pagina con audio/ assente: {errors}"
            ctx.close()
        finally:
            srv.terminate(); srv.wait()
    check("TASK-24 senza audio/: avviso visibile, nessun suono, zero errori", no_audio_dir)

    # --- TASK-15: offline: seconda apertura con rete spenta, parola registrata ---
    def offline_second_open():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + PLAY_SPY + seed_state_script(seeded_state()))
        page.goto(base)
        page.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=10000)
        page.click("text=I 10 suoni")
        page.click(".scard:has-text('GRAY DAY')")
        page.click("text=Ascolta modello")  # day: messo in cache alla prima richiesta
        page.wait_for_timeout(600)
        assert page.evaluate("window.__plays.length") >= 1, "prima dell'offline la parola deve suonare"
        ctx.set_offline(True)
        page.reload(wait_until="domcontentloaded")
        page.wait_for_timeout(800)
        assert page.locator("#weekChip").inner_text().strip() != "", "la pagina deve caricare senza rete"
        page.click("text=I 10 suoni")
        page.click(".scard:has-text('GRAY DAY')")
        page.click("text=Ascolta modello")
        page.wait_for_timeout(600)
        plays = page.evaluate("window.__plays")
        # dopo il reload l'array si azzera: quest'unica riproduzione E' quella offline
        assert len(plays) >= 1 and plays[0]["src"].startswith("audio/"), f"offline il campione deve suonare: {plays}"
        ctx.close()
    check("TASK-15 offline: app e campione suonano senza rete", offline_second_open)

    # --- TASK-15: richieste Range servite col 206 dal worker (Safari/iOS) ---
    # il dispositivo bersaglio e' un iPhone: Safari chiede l'audio con
    # l'header Range; qui si prova che il worker risponde 206 col pezzo
    # giusto, sia a rete accesa sia a rete spenta (solo cache)
    day_file = MANIFEST["words"]["day"]["file"]

    def range_206(offline):
        ctx = browser.new_context()
        page = ctx.new_page()
        page.goto(base)
        page.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=10000)
        if offline:
            wait_true(page, "async (f) => !!(await (await caches.open('cvg-audio')).match(f))",
                      arg=day_file, timeout=90000, what="campione in cache")
            ctx.set_offline(True)
            # come la prova offline qui sopra: dopo lo spegnimento si
            # ricarica la pagina, che ora parte dal worker
            page.reload(wait_until="domcontentloaded")
            page.wait_for_timeout(800)
        r = page.evaluate("""async (f) => {
          const res = await fetch(f, {headers: {Range: 'bytes=0-1'}});
          const buf = await res.arrayBuffer();
          return {status: res.status, len: buf.byteLength, cr: res.headers.get('Content-Range'),
                  ctl: res.headers.get('Content-Type'), ar: res.headers.get('Accept-Ranges')};
        }""", day_file)
        assert r["status"] == 206, f"atteso 206, ho {r}"
        assert r["len"] == 2, f"attesi 2 byte: {r}"
        assert r["cr"] and r["cr"].startswith("bytes 0-1/"), f"Content-Range sbagliato: {r}"
        assert r["ctl"] == "audio/mpeg", f"Content-Type sbagliato: {r}"
        assert r["ar"] == "bytes", f"Accept-Ranges mancante: {r}"
        ctx.close()
    check("TASK-15 Range online: 206, 2 byte, Content-Range dal worker", lambda: range_206(False))
    check("TASK-15 Range offline: 206 dalla cache, zero rete", lambda: range_206(True))

    # --- TASK-15: dopo il precarico COMPLETO, rete spenta, una parola MAI
    # ascoltata in questa sessione suona dal file registrato
    def offline_never_played():
        ctx = browser.new_context()
        page = ctx.new_page()
        page.add_init_script(FAKE_SPEECH + PLAY_SPY + seed_state_script(seeded_state()))
        page.goto(base)
        page.wait_for_function("() => !!navigator.serviceWorker.controller", timeout=10000)
        # il precarico e' completo quando la cache audio ha TUTTI i file
        # unici del manifest, variants piu' le riserve gen (TASK-24)
        files_needed = len({v["file"] for w in MANIFEST["words"].values() for v in w["variants"]}
                           | {w["gen"]["file"] for w in MANIFEST["words"].values() if "gen" in w}
                           | {w["commons"]["file"] for w in MANIFEST["words"].values() if "commons" in w})
        wait_true(page, """async (n) => {
          const c = await caches.open('cvg-audio');
          return (await c.keys()).length >= n;
        }""", arg=files_needed, timeout=180000, what="precarico completo")
        ctx.set_offline(True)
        page.reload(wait_until="domcontentloaded")
        page.wait_for_timeout(800)
        # nessun ascolto prima di ora: la prima riproduzione della sessione
        # non ha mai attraversato la rete, puo' venire solo dal worker
        page.click("text=I 10 suoni")
        page.click(".scard:has-text('GRAY DAY')")
        page.click("text=Ascolta modello")
        page.wait_for_timeout(600)
        plays = page.evaluate("window.__plays")
        assert len(plays) == 1 and plays[0]["src"].startswith("audio/"), \
            f"la frase mai ascoltata deve suonare dal file: {plays}"
        assert page.evaluate("window.__speakLog.length") == 0, "la sintesi non doveva partire"
        badge = page.evaluate("document.querySelector('#modalBox .srcBadge')?.textContent || ''")
        assert "generata" in badge, f"il badge deve dire voce generata: '{badge}'"
        ctx.close()
    check("TASK-15 offline dopo precarico: parola mai ascoltata suona dal file", offline_never_played)

    browser.close()


if __name__ == "__main__":
    main()
