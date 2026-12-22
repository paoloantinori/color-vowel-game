---
id: TASK-8
title: Giorno e settimana calcolati in UTC, obiettivo settimanale incoerente
status: To Do
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T20:58:41Z'
field_updated_at:
  content: '2026-12-22T20:58:41.124Z'
labels:
  - abitudine
milestone: m-0
dependencies: []
references:
  - index.html
priority: medium
type: bug
ordinal: 8000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
todayStr() usa toISOString (UTC) mentre weekNum() usa la data locale: una sessione tra mezzanotte e l'una o le due, ora italiana, viene contata sul giorno prima. Il PRD e il README parlano di 5 giorni su 7, ma il chip mostra "sessioni/5" e "giorni/7", e le sessioni di coppie minime non contano come sessioni.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Giorno e settimana usano entrambi l'ora locale
- [ ] #2 Il chip mostra un solo obiettivo, 5 giorni attivi su 7, come da PRD
- [ ] #3 Una sessione di coppie minime conta come attivita' del giorno
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
