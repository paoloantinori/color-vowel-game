---
id: TASK-24
title: 'Togliere del tutto la sintesi vocale del browser: ogni audio viene da un file'
status: In Progress
assignee: []
created_date: '2026-12-23T08:26:51Z'
updated_date: '2026-12-23T22:36:47Z'
field_updated_at:
  status: '2026-12-23T22:36:47.633Z'
  content: '2026-12-23T22:36:47.633Z'
labels:
  - audio
dependencies:
  - TASK-14
priority: high
ordinal: 24000
workflow_history:
  - at: '2026-12-23T08:26:52Z'
    status: To Do
  - at: '2026-12-23T22:36:47Z'
    from: To Do
    status: In Progress
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Decisione di Paolo del 23/12: la voce del browser e' terribile e non va proposta nemmeno come riserva. Dopo TASK-14 ogni parola o frase riprodotta deve avere un file (Sounds American oppure generato con OmniVoice). Via speechSynthesis, GOOD_VOICES/NOVELTY_VOICES, l'avviso 'Nessuna voce inglese', il parametro forceSynth. Se un file manca o non si carica: nessun audio e un messaggio visibile, mai la voce del browser. La regola 'una sola sorgente per prova' delle coppie minime diventa: stessa voce per entrambe le parole (entrambe Sounds American oppure entrambe generate).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Nel codice non resta alcuna chiamata a speechSynthesis
- [x] #2 Una prova automatica fallisce se una parola o frase riproducibile non ha un file nel manifest
- [ ] #3 In una coppia minima le due parole hanno sempre la stessa sorgente
- [ ] #4 Il badge distingue Sounds American da campione generato
- [ ] #5 File mancante o in errore: messaggio visibile, nessuna voce sintetica
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
23/12: commit 66048b5 su feat/omnivoice. Zero occorrenze di speechSynthesis verificate con grep dal coordinatore; suite 104/104 e 15/15 rieseguite. AC3-5 implementati e coperti da prove secondo il rapporto del GLM, non riletti riga per riga dal coordinatore; avviso provato solo su Chromium.
<!-- SECTION:NOTES:END -->
