---
id: TASK-1
title: >-
  Sessioni non mescolate per un utente nuovo: 14 parole tutte della stessa
  vocale
status: To Do
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T20:58:39Z'
field_updated_at:
  content: '2026-12-22T20:58:39.169Z'
labels:
  - sessione
  - didattica
milestone: m-0
dependencies: []
references:
  - index.html
priority: high
type: bug
ordinal: 1000
workflow_history:
  - at: '2026-12-22T20:12:35Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In buildSession (index.html:351) le parole in scadenza sono ordinate per livello SRS e data, senza rimescolare i pari merito. Per un utente nuovo tutte le 360 parole sono pari merito, quindi restano nell'ordine di inserimento: le prime 14 sono tutte /i/ (we, me, he, be...), in ordine fisso. Per circa 26 sessioni la risposta giusta e' quasi sempre la stessa: si vince indovinando (regola d'oro del PRD), la padronanza si gonfia e la registrazione si sblocca dopo 5 risposte. Letto dal codice, non ancora riprodotto in esecuzione.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Per uno stato vuoto con 12 vocali obiettivo, una sessione contiene almeno 4 vocali diverse
- [ ] #2 Il blocco iniziale di una vocale nuova resta al massimo di 5 parole, poi il resto e' mescolato
- [ ] #3 C'e' un tetto di parole mai viste per sessione, il resto sono ripassi quando esistono
- [ ] #4 Un test automatico copre stato vuoto, stato con ripassi in scadenza e stato senza nulla in scadenza
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
