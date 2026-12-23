---
id: TASK-14
title: Generare con OmniVoice Studio campioni extra oltre a quelli di Sounds American
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:37Z'
updated_date: '2026-12-23T22:36:47Z'
field_updated_at:
  content: '2026-12-23T22:36:47.256Z'
  status: '2026-12-23T22:36:47.256Z'
labels:
  - audio
  - dati
milestone: m-1
dependencies:
  - TASK-12
  - TASK-3
  - TASK-5
priority: high
type: task
ordinal: 14000
workflow_history:
  - at: '2026-12-22T20:12:37Z'
    status: To Do
  - at: '2026-12-23T22:36:47Z'
    from: To Do
    status: In Progress
    checked: {ac: [1, 2, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
OmniVoice Studio gira in locale (comando omnivoice, porta 3900) ed espone un'API compatibile ElevenLabs (/elevenlabs/v1/text-to-speech/{voice_id}). Serve per le parole delle coppie minime e per quelle entrate nelle liste dopo la pulizia. Rischio noto: un modello TTS puo' non distinguere contrasti come /ɑ/-/ɔ/ o rendere una parola isolata in forma debole o forte a caso, e un campione sbagliato insegna l'errore.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Uno script in tools/ genera i campioni mancanti dal report di copertura, con una sola voce americana fissa
- [x] #2 Ogni campione generato e' marcato nel manifest come sintetico, con motore e voce
- [ ] #3 Ogni coppia minima generata e' verificata come davvero distinta, a orecchio o con una misura delle formanti
- [x] #4 Nessun file di Sounds American viene usato come riferimento per clonare la voce: la licenza vieta opere derivate
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
23/12, decisione di Paolo dopo l'ascolto sul sito: la sintesi del browser e' inaccettabile e non va proposta affatto. I campioni OmniVoice non sono piu' un extra facoltativo: devono coprire TUTTO cio' che non ha un campione Sounds American (parole dell'allenamento, entrambe le parole di ogni coppia minima, le 22 parole dello schwa, le dieci frasi colore). Voce da scegliere da Paolo sul provino dell'incarico 9.

23/12: 121 campioni Kokoro am_michael in audio/gen (commit 183667b, 4700c23 su feat/omnivoice). OmniVoice scartato da Paolo dopo ascolto. Suite 100/100 e 15/15 rieseguite dal coordinatore, licenza Apache-2.0 letta alla fonte. AC3 aperto: sette clip mandate a Paolo su Telegram, attende il suo orecchio (31 parole segnalate dalla ritrascrizione, 4 sulla vocale: cut, hat, mum, wooed).
<!-- SECTION:NOTES:END -->
