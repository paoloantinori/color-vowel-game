---
id: TASK-13
title: Riprodurre i campioni registrati, con la sintesi vocale come riserva
status: To Do
assignee: []
created_date: '2026-12-22T20:12:37Z'
updated_date: '2026-12-22T20:58:42Z'
field_updated_at:
  content: '2026-12-22T20:58:42.006Z'
labels:
  - audio
milestone: m-1
dependencies:
  - TASK-12
  - TASK-6
references:
  - index.html
decisions:
  - decision-1
priority: high
type: feature
ordinal: 13000
workflow_history:
  - at: '2026-12-22T20:12:37Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
speak() oggi usa solo la Web Speech API e sceglie la prima voce en-US dell'elenco, che su macOS puo' essere una voce "novelty". Con il manifest dei campioni, speak() deve suonare il file quando esiste. Governato dalla decisione sulla deroga al file unico.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Una parola presente nel manifest suona dal file, le altre dalla sintesi vocale
- [ ] #2 La prima riproduzione funziona su iPhone dopo un tocco dell'utente
- [ ] #3 La riserva in sintesi sceglie da un elenco di voci buone e mai una voce novelty; senza voce inglese l'app avvisa
- [ ] #4 L'app resta utilizzabile se la cartella audio/ manca del tutto
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
