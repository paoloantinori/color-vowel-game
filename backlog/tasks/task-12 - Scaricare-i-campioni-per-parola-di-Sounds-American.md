---
id: TASK-12
title: Scaricare i campioni per-parola di Sounds American
status: Done
assignee: []
created_date: '2026-12-22T20:12:37Z'
updated_date: '2026-12-23T00:14:43Z'
field_updated_at:
  status: '2026-12-23T00:14:43.734Z'
  content: '2026-12-23T00:14:43.734Z'
labels:
  - audio
  - dati
milestone: m-1
dependencies: []
references:
  - https://soundsamerican.net/articles?tag=vowels
  - https://soundsamerican.net/article/terms_of_use
decisions:
  - decision-1
priority: high
type: task
ordinal: 12000
workflow_history:
  - at: '2026-12-22T20:12:37Z'
    status: To Do
  - at: '2026-12-22T23:14:25Z'
    from: To Do
    status: In Progress
  - at: '2026-12-23T00:12:28Z'
    checked: {ac: [1, 2, 3, 4, 5, 6, 7], dod: [1]}
  - at: '2026-12-23T00:14:43Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le 12 pagine vowel_sound_* di Sounds American (per esempio /article/vowel_sound_lax_i_as_in_it) espongono un mp3 per parola in /audio/words/<hash>.mp3; il legame parola-hash e' nell'attributo data-audio-id dei pulsanti. Le pagine sono generate via JavaScript: serve un browser, non un semplice GET. Licenza CC BY-NC-ND 4.0: scaricare per studio personale e redistribuire sono permessi solo senza modifiche e con attribuzione. Parlante singolo: coerente con la regola del PRD di partire con una sola voce.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Uno script in tools/ scarica gli mp3 delle 12 pagine e scrive audio/manifest.json (parola, vocale, file, fonte)
- [x] #2 I file sono salvati cosi' come sono, senza tagli ne' ricodifica
- [x] #3 Un report dice quante delle parole di WORDS e delle coppie minime hanno un campione e quali mancano
- [x] #4 audio/ contiene una nota di licenza e attribuzione a Sounds American, distinta dalla MIT del codice
- [x] #5 Lo script rallenta le richieste e si puo' rilanciare senza riscaricare
- [x] #6 Gli mp3 di Sounds American sono committati nel repo e pubblicati su GitHub Pages, non modificati e con attribuzione
- [x] #7 Le parole di /ɑ/ e /ɔ/ sono mappate entrambe sulla categoria unificata nel manifest
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Eseguito da cvg-glm su feat/recorded-audio (9c5c0e0+23987fc, rifinito fino a 57d53ee). tools/fetch-sounds-american.py: 12 pagine via Playwright (JS-rendered), ogni data-audio-id (card + lista comuni: due fonti scoperte in ricognizione), 334 mp3 byte-per-byte in audio/sa/ (3.7MB, nomi-hash originali), manifest con varianti e default cmudict, pause 1.1s, UA browser, ripetibile (rilancio: 0 riscarichi), atomico (.part+rename), si ferma a errori HTTP o 25MB. LICENSE.md CC BY-NC-ND con non-MIT esplicito. Copertura: liste 270/300, coppie 2-4 per contrasto (TASK-14), schwa 14/16. Test integrita' file+manifest. AC7: a e o confluiscono in ɑ.

Verifica del coordinatore (2026-12-23): 334 file, tutti citati dal manifest e presenti, tutti mp3 con ID3; tre file riscaricati dal sito hanno lo stesso SHA-256 della copia locale; Node 65/65 (15 esecuzioni stabili), browser 9/9.
<!-- SECTION:NOTES:END -->
