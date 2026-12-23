---
id: TASK-24
title: 'Togliere del tutto la sintesi vocale del browser: ogni audio viene da un file'
status: To Do
assignee: []
created_date: '2026-12-23T08:26:51Z'
labels:
  - audio
dependencies:
  - TASK-14
priority: high
ordinal: 24000
workflow_history:
  - at: '2026-12-23T08:26:52Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Decisione di Paolo del 23/12: la voce del browser e' terribile e non va proposta nemmeno come riserva. Dopo TASK-14 ogni parola o frase riprodotta deve avere un file (Sounds American oppure generato con OmniVoice). Via speechSynthesis, GOOD_VOICES/NOVELTY_VOICES, l'avviso 'Nessuna voce inglese', il parametro forceSynth. Se un file manca o non si carica: nessun audio e un messaggio visibile, mai la voce del browser. La regola 'una sola sorgente per prova' delle coppie minime diventa: stessa voce per entrambe le parole (entrambe Sounds American oppure entrambe generate).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Nel codice non resta alcuna chiamata a speechSynthesis
- [ ] #2 Una prova automatica fallisce se una parola o frase riproducibile non ha un file nel manifest
- [ ] #3 In una coppia minima le due parole hanno sempre la stessa sorgente
- [ ] #4 Il badge distingue Sounds American da campione generato
- [ ] #5 File mancante o in errore: messaggio visibile, nessuna voce sintetica
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
