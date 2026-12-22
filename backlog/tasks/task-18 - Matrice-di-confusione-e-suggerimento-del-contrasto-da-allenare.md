---
id: TASK-18
title: Matrice di confusione e suggerimento del contrasto da allenare
status: To Do
assignee: []
created_date: '2026-12-22T20:12:44Z'
updated_date: '2026-12-22T20:58:42Z'
field_updated_at:
  content: '2026-12-22T20:58:42.811Z'
labels:
  - didattica
  - coppie
milestone: m-3
dependencies:
  - TASK-16
priority: medium
type: feature
ordinal: 18000
workflow_history:
  - at: '2026-12-22T20:12:45Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Oggi si salva solo giusto o sbagliato per vocale. Non si sa con quale vocale viene confusa, che e' l'informazione che serve a un italofono (per esempio /ɪ/ scambiata per /i/). I risultati delle coppie minime non alimentano ne' le statistiche per vocale ne' l'SRS. Proposta di Claude, non presente nel PRD.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Ogni errore registra la vocale scelta al posto di quella giusta
- [ ] #2 La Home propone il contrasto di coppie minime corrispondente alla confusione piu' frequente
- [ ] #3 Nessun punteggio di accento o di nativita' viene mostrato
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
