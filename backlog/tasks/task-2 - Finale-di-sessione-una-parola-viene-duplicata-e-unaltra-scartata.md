---
id: TASK-2
title: 'Finale di sessione: una parola viene duplicata e un''altra scartata'
status: Done
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T21:36:25Z'
field_updated_at:
  status: '2026-12-22T21:36:25.845Z'
  content: '2026-12-22T21:36:25.845Z'
labels:
  - sessione
milestone: m-0
dependencies: []
references:
  - index.html
priority: high
type: bug
ordinal: 2000
workflow_history:
  - at: '2026-12-22T20:12:35Z'
    status: To Do
  - at: '2026-12-22T21:01:37Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T21:34:26Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-22T21:36:25Z'
    from: In Progress
    status: Done
    checked: {dod: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In buildSession (index.html:373-377) lo splice/push e' un no-op e poi items[ultimo] viene sovrascritto con la parola piu' praticata, che resta anche nella sua posizione originale. Risultato: una parola compare due volte e l'ultima parola in scadenza sparisce dalla sessione. Per un utente nuovo (tutte a zero) la prima parola diventa anche l'ultima.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 La parola piu' praticata viene spostata in fondo, non copiata
- [x] #2 Nessuna sessione contiene la stessa parola due volte alla costruzione
- [x] #3 La lunghezza della sessione resta SESSION_LEN quando ci sono abbastanza parole
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Fix in 37ba672 + dedup del pool in 712dac2 (regressione trovata in revisione: i doppioni dentro le liste, es. 'late' x2 in eɪ, rientravano dal blocco di primo contatto) e chiavi minuscole in fb5a49e. Rosso su main deterministico: 'sorry' compare 2 volte. Nota per riverifiche: su main il test no-duplicati e' rosso nel ~95% dei run (dipende da shuffle), gli altri due TASK-2 sono rossi sempre; vedi rapporto. Done lasciato al coordinatore.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verificato dal coordinatore il 2026-12-22: suite rieseguita sul branch (18 pass, 0 fail, 3 todo, 40 run senza fallimenti) e contro index.html di main (6 fail sui test dei due bug); diff di index.html letto. La prova nel browser e' riportata dall'esecutore e non rieseguita dal coordinatore.
<!-- SECTION:FINAL_SUMMARY:END -->
