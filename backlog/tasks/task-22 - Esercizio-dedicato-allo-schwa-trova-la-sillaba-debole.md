---
id: TASK-22
title: 'Esercizio dedicato allo schwa: trova la sillaba debole'
status: Done
assignee: []
created_date: '2026-12-22T20:49:32Z'
updated_date: '2026-12-23T02:44:36Z'
field_updated_at:
  status: '2026-12-23T02:44:36.789Z'
  content: '2026-12-23T02:44:36.789Z'
labels:
  - didattica
  - schwa
milestone: m-1
dependencies:
  - TASK-3
  - TASK-13
references:
  - docs/research/pronunciation-l2.md
decisions:
  - decision-3
priority: medium
type: feature
ordinal: 22000
workflow_history:
  - at: '2026-12-22T20:49:32Z'
    status: To Do
  - at: '2026-12-23T00:25:00Z'
    from: To Do
    status: In Progress
  - at: '2026-12-23T00:44:33Z'
    checked: {ac: [1, 2, 3, 4, 5], dod: [1]}
  - at: '2026-12-23T02:44:36Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Nuova modalita' al posto dello schwa nella griglia. Per un italofono la riduzione vocalica e' una delle difficolta' documentate (about, banana). Si vede la parola divisa in sillabe, si sente l'audio e si tocca la sillaba o le sillabe deboli. Richiede audio registrato: la sintesi vocale non riduce le vocali in modo affidabile.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Una parola e' mostrata divisa in sillabe e si indica quale contiene lo schwa
- [x] #2 Ogni parola dell'esercizio ha la divisione in sillabe e la posizione degli schwa verificate su un dizionario
- [x] #3 Il feedback fa riascoltare la parola e mostra sillaba accentata e sillabe deboli
- [x] #4 I risultati hanno statistiche proprie e rientrano nella ripetizione dilazionata
- [x] #5 La Home la presenta come quarta modalita'
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Eseguito da cvg-glm su feat/schwa-drill (da feat/recorded-audio). Quarta modalita' con 22 parole: divisione in sillabe scritta a mano, schwa (AH0) e accento verificati contro cmudict da tools/gen-schwa.py con esclusione delle pronunce alternative che spostano schwa/accento (family e tomorrow escluse); test Node ricontrolla i dati dell'app contro il fixture. SRS e statistiche propri in S.schwa (campo opzionale, default vuoto: scelta motivata contro SCHEMA 3, i dati v2 restano validi). Riusa later/stopAll/exitGame (coda svuotata) e Avanti dopo l'errore. Campione registrato per tutte (la sintesi non riduce: AC la richiedeva); solo campioni stabili tra pronunce. DoD: code-review high eseguito.

Verifica del coordinatore (2026-12-23, HEAD 0c56342 su feat/offline): Node 95/95 stabile su 15 esecuzioni, browser 15/15, diff letta. Dati delle 22 parole ricontrollati su cmudict.
<!-- SECTION:NOTES:END -->
