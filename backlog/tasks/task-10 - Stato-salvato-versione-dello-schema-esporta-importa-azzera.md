---
id: TASK-10
title: 'Stato salvato: versione dello schema, esporta, importa, azzera'
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T21:38:37Z'
field_updated_at:
  content: '2026-12-22T20:58:41.553Z'
  status: '2026-12-22T21:38:37.800Z'
labels:
  - stato
milestone: m-0
dependencies: []
decisions:
  - decision-2
  - decision-3
priority: medium
type: enhancement
ordinal: 10000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
  - at: '2026-12-22T21:38:37Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
cvg1 non ha un numero di versione e load() non ripara uno stato parziale. Correggere liste e frasi-ancora cambia i dati, e il playtest richiede di poter ripartire da zero o salvare una copia. Oggi l'unico modo e' la console del browser.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Lo stato ha un campo versione e una migrazione dallo stato v1.0 attuale
- [ ] #2 Dalle impostazioni si puo' esportare e importare lo stato come file JSON
- [ ] #3 Azzera chiede conferma prima di cancellare
- [ ] #4 La migrazione fonde le statistiche e l'SRS di /ɑ/ e /ɔ/ nella categoria unificata
- [ ] #5 La migrazione archivia le statistiche dello schwa senza farle entrare nella griglia
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
