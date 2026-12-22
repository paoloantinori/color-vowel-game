---
id: TASK-6
title: Audio in sequenza con timer fissi e nessun modo di uscire da una sessione
status: To Do
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T20:58:40Z'
field_updated_at:
  content: '2026-12-22T20:58:40.705Z'
labels:
  - audio
  - ux
milestone: m-0
dependencies: []
references:
  - index.html
priority: high
type: bug
ordinal: 6000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le sequenze di due parole usano setTimeout a 1700 ms (index.html:519, 559, 567) mentre speak() restituisce gia' una promise e ogni chiamata cancella la precedente. Un tocco rapido fa partire il secondo audio sulla prova successiva. I timer di avanzamento (nextItem, renderPairsItem) non vengono mai annullati. Le viste di allenamento e coppie non hanno un pulsante per uscire: si puo' solo ricaricare la pagina.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le sequenze di parole sono concatenate sulla fine reale dell'audio precedente
- [ ] #2 Uscire da una vista annulla audio e timer pendenti
- [ ] #3 Allenamento e coppie hanno un'uscita verso Home che non conta la sessione come completata
- [ ] #4 Dopo un errore si avanza con un tocco, non dopo 2,6 secondi: il testo di articolazione deve potersi leggere
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
