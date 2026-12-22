---
id: TASK-12
title: Scaricare i campioni per-parola di Sounds American
status: To Do
assignee: []
created_date: '2026-12-22T20:12:37Z'
updated_date: '2026-12-22T20:58:41Z'
field_updated_at:
  content: '2026-12-22T20:58:41.874Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le 12 pagine vowel_sound_* di Sounds American (per esempio /article/vowel_sound_lax_i_as_in_it) espongono un mp3 per parola in /audio/words/<hash>.mp3; il legame parola-hash e' nell'attributo data-audio-id dei pulsanti. Le pagine sono generate via JavaScript: serve un browser, non un semplice GET. Licenza CC BY-NC-ND 4.0: scaricare per studio personale e redistribuire sono permessi solo senza modifiche e con attribuzione. Parlante singolo: coerente con la regola del PRD di partire con una sola voce.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Uno script in tools/ scarica gli mp3 delle 12 pagine e scrive audio/manifest.json (parola, vocale, file, fonte)
- [ ] #2 I file sono salvati cosi' come sono, senza tagli ne' ricodifica
- [ ] #3 Un report dice quante delle parole di WORDS e delle coppie minime hanno un campione e quali mancano
- [ ] #4 audio/ contiene una nota di licenza e attribuzione a Sounds American, distinta dalla MIT del codice
- [ ] #5 Lo script rallenta le richieste e si puo' rilanciare senza riscaricare
- [ ] #6 Gli mp3 di Sounds American sono committati nel repo e pubblicati su GitHub Pages, non modificati e con attribuzione
- [ ] #7 Le parole di /ɑ/ e /ɔ/ sono mappate entrambe sulla categoria unificata nel manifest
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
