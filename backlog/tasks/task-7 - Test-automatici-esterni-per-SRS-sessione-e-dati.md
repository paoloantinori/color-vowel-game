---
id: TASK-7
title: Test automatici esterni per SRS, sessione e dati
status: To Do
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T20:58:40Z'
field_updated_at:
  content: '2026-12-22T20:58:40.894Z'
labels:
  - test
milestone: m-0
dependencies: []
priority: high
type: task
ordinal: 7000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Oggi il test e' aprire il file nel browser. I difetti trovati in buildSession e nei dati sono tutti verificabili in automatico. index.html deve restare l'unico file distribuito: i test lo caricano da fuori.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Una cartella tests/ esegue la logica di index.html senza modificarne la struttura a file unico
- [ ] #2 Coperti: srsAnswer/isDue, buildSession, unicita' delle parole, coerenza delle coppie minime
- [ ] #3 Un solo comando documentato nel PRD lancia tutti i test
- [ ] #4 Una prova nel browser reale verifica che cvg1 si aggiorni dopo una risposta
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
