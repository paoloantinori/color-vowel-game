---
id: TASK-9
title: >-
  Hard mode non nasconde l'IPA e il ripasso nella stessa sessione promuove la
  parola
status: To Do
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T20:58:41Z'
field_updated_at:
  content: '2026-12-22T20:58:41.320Z'
labels:
  - sessione
  - ux
milestone: m-0
dependencies: []
references:
  - index.html
priority: medium
type: bug
ordinal: 9000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Con hard mode attivo i nomi diventano "?" ma l'IPA resta visibile se "mostra IPA" e' acceso, quindi non e' piu' difficile. Una parola sbagliata rientra 4 posizioni dopo e, se azzeccata, sale di livello SRS e viene rinviata di un giorno come se fosse stata ricordata davvero. La coda che si allunga fa tornare indietro la barra di avanzamento.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Hard mode nasconde nomi e IPA; resta solo il colore
- [ ] #2 La ripetizione nella stessa sessione non alza il livello SRS
- [ ] #3 La barra di avanzamento non torna mai indietro
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
