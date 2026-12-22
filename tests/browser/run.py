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

RESULTS = []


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
        page.add_init_script(FAKE_SPEECH)
        page.goto(base)
        page.click("text=Coppie minime")
        page.click("#contrastChips .chip >> nth=0")
        page.click("#pairsStart")
        page.wait_for_timeout(3900)  # due pronunce da 1800 ms in catena
        log = page.evaluate("window.__speakLog")
        assert len(log) >= 2, f"servono due pronunce in esposizione, ho {log}"
        assert log[1]["end"] is None or log[1]["start"] >= log[0]["end"] - 5, (
            f"la seconda parola parte prima della fine della prima: {log}"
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

    browser.close()


if __name__ == "__main__":
    main()
