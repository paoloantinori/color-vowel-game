---
id: TASK-6
title: Audio in sequenza con timer fissi e nessun modo di uscire da una sessione
status: Done
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T23:13:22Z'
field_updated_at:
  status: '2026-12-22T23:13:22.672Z'
  content: '2026-12-22T23:13:22.672Z'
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
  - at: '2026-12-22T22:26:58Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T23:11:34Z'
    checked: {ac: [1, 2, 3, 4], dod: [1]}
  - at: '2026-12-22T23:13:22Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le sequenze di due parole usano setTimeout a 1700 ms (index.html:519, 559, 567) mentre speak() restituisce gia' una promise e ogni chiamata cancella la precedente. Un tocco rapido fa partire il secondo audio sulla prova successiva. I timer di avanzamento (nextItem, renderPairsItem) non vengono mai annullati. Le viste di allenamento e coppie non hanno un pulsante per uscire: si puo' solo ricaricare la pagina.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le sequenze di parole sono concatenate sulla fine reale dell'audio precedente
- [x] #2 Uscire da una vista annulla audio e timer pendenti
- [x] #3 Allenamento e coppie hanno un'uscita verso Home che non conta la sessione come completata
- [x] #4 Dopo un errore si avanza con un tocco, non dopo 2,6 secondi: il testo di articolazione deve potersi leggere
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Eseguito da cvg-glm su fix/session-flow (6b53feb, rifinito fino a c6fd5ef). Sequenze concatenate sulla promise di speak (zero timer fissi: verificato nel browser con pronuncia finta da 1800ms che il test discriminerebbe contro la vecchia implementazione a 1700ms); later()/stopAll() unici gestori dei timer, con epoca audio che uccide le catene abbandonate E quelle cancellate da un riascolto rapido (due bug trovati in revisione, corretti con test rossi); Esci in entrambe le viste senza contare la sessione (proof browser: giorni immutati); Avanti dopo l'errore, avanzamento automatico dopo il giusto; pulsanti Avanti nascosti all'uscita e all'avvio esposizione.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verificato dal coordinatore il 2026-12-23 sul branch fix/session-flow (non ancora unito a main: nessun merge durante il turno notturno): suite Node rieseguita (60 pass, 0 fail, 30 run stabili; 14 fail contro index.html di main), suite browser rieseguita dal coordinatore (7/7), dati ricontrollati su cmudict con script indipendente, diff di index.html letto.
<!-- SECTION:FINAL_SUMMARY:END -->
