---
id: TASK-8
title: Giorno e settimana calcolati in UTC, obiettivo settimanale incoerente
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T23:11:34Z'
field_updated_at:
  status: '2026-12-22T22:26:59.096Z'
  content: '2026-12-22T23:11:34.984Z'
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
  - at: '2026-12-22T22:26:59Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T23:11:34Z'
    checked: {ac: [1, 2, 3], dod: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
todayStr() usa toISOString (UTC) mentre weekNum() usa la data locale: una sessione tra mezzanotte e l'una o le due, ora italiana, viene contata sul giorno prima. Il PRD e il README parlano di 5 giorni su 7, ma il chip mostra "sessioni/5" e "giorni/7", e le sessioni di coppie minime non contano come sessioni.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Giorno e settimana usano entrambi l'ora locale
- [x] #2 Il chip mostra un solo obiettivo, 5 giorni attivi su 7, come da PRD
- [x] #3 Una sessione di coppie minime conta come attivita' del giorno
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
todayStr dai campi locali; touchDay/renderWeekChip con data iniettabile; test su mezzanotte italiana (00:30 e 23:30) e sul confine domenica/lunedi' a mezzanotte locale; chip con obiettivo unico attivi N/7 (proof browser: una sola occorrenza di /7, niente 'sessioni'); coppie contano via touchDay (test endPairs).
<!-- SECTION:NOTES:END -->
