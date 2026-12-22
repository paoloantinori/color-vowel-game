---
id: TASK-1
title: >-
  Sessioni non mescolate per un utente nuovo: 14 parole tutte della stessa
  vocale
status: Done
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T21:36:25Z'
field_updated_at:
  status: '2026-12-22T21:36:25.435Z'
  content: '2026-12-22T21:36:25.435Z'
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
  - at: '2026-12-22T21:01:37Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T21:34:25Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-22T21:36:25Z'
    from: In Progress
    status: Done
    checked: {dod: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In buildSession (index.html:351) le parole in scadenza sono ordinate per livello SRS e data, senza rimescolare i pari merito. Per un utente nuovo tutte le 360 parole sono pari merito, quindi restano nell'ordine di inserimento: le prime 14 sono tutte /i/ (we, me, he, be...), in ordine fisso. Per circa 26 sessioni la risposta giusta e' quasi sempre la stessa: si vince indovinando (regola d'oro del PRD), la padronanza si gonfia e la registrazione si sblocca dopo 5 risposte. Letto dal codice, non ancora riprodotto in esecuzione.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Per uno stato vuoto con 12 vocali obiettivo, una sessione contiene almeno 4 vocali diverse
- [x] #2 Il blocco iniziale di una vocale nuova resta al massimo di 5 parole, poi il resto e' mescolato
- [x] #3 C'e' un tetto di parole mai viste per sessione, il resto sono ripassi quando esistono
- [x] #4 Un test automatico copre stato vuoto, stato con ripassi in scadenza e stato senza nulla in scadenza
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Fix in 47fc7f7 + rifiniture 712dac2/fb5a49e su fix/session-builder. Rosso su main: 'la sessione ha solo 1 vocali (i)'. Ora: blocco primo contatto max FIRST_CONTACT_MAX=5 (e resta pieno), ripassi in scadenza prima (livello e scadenza, pari merito rimescolati), tetto NEW_WORDS_CAP=7 alle mai viste quando il resto basta a chiudere la sessione, round-robin tra vocali (interleaveByVowel). NEW_WORDS_CAP=7 e' una scelta mia (meta' sessione): costante singola, da rituning col playtest.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verificato dal coordinatore il 2026-12-22: suite rieseguita sul branch (18 pass, 0 fail, 3 todo, 40 run senza fallimenti) e contro index.html di main (6 fail sui test dei due bug); diff di index.html letto. La prova nel browser e' riportata dall'esecutore e non rieseguita dal coordinatore.
<!-- SECTION:FINAL_SUMMARY:END -->
