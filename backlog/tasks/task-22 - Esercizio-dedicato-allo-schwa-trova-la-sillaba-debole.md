---
id: TASK-22
title: 'Esercizio dedicato allo schwa: trova la sillaba debole'
status: To Do
assignee: []
created_date: '2026-12-22T20:49:32Z'
updated_date: '2026-12-22T20:58:43Z'
field_updated_at:
  content: '2026-12-22T20:58:43.395Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Nuova modalita' al posto dello schwa nella griglia. Per un italofono la riduzione vocalica e' una delle difficolta' documentate (about, banana). Si vede la parola divisa in sillabe, si sente l'audio e si tocca la sillaba o le sillabe deboli. Richiede audio registrato: la sintesi vocale non riduce le vocali in modo affidabile.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Una parola e' mostrata divisa in sillabe e si indica quale contiene lo schwa
- [ ] #2 Ogni parola dell'esercizio ha la divisione in sillabe e la posizione degli schwa verificate su un dizionario
- [ ] #3 Il feedback fa riascoltare la parola e mostra sillaba accentata e sillabe deboli
- [ ] #4 I risultati hanno statistiche proprie e rientrano nella ripetizione dilazionata
- [ ] #5 La Home la presenta come quarta modalita'
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
