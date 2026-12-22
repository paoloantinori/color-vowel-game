---
id: TASK-2
title: 'Finale di sessione: una parola viene duplicata e un''altra scartata'
status: To Do
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T20:58:39Z'
field_updated_at:
  content: '2026-12-22T20:58:39.300Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
In buildSession (index.html:373-377) lo splice/push e' un no-op e poi items[ultimo] viene sovrascritto con la parola piu' praticata, che resta anche nella sua posizione originale. Risultato: una parola compare due volte e l'ultima parola in scadenza sparisce dalla sessione. Per un utente nuovo (tutte a zero) la prima parola diventa anche l'ultima.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 La parola piu' praticata viene spostata in fondo, non copiata
- [ ] #2 Nessuna sessione contiene la stessa parola due volte alla costruzione
- [ ] #3 La lunghezza della sessione resta SESSION_LEN quando ci sono abbastanza parole
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
