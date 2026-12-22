---
id: TASK-15
title: 'Uso offline reale: service worker e manifest'
status: To Do
assignee: []
created_date: '2026-12-22T20:12:37Z'
updated_date: '2026-12-22T20:58:42Z'
field_updated_at:
  content: '2026-12-22T20:58:42.327Z'
labels:
  - offline
  - mobile
milestone: m-1
dependencies:
  - TASK-13
decisions:
  - decision-1
priority: medium
type: feature
ordinal: 15000
workflow_history:
  - at: '2026-12-22T20:12:37Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Il PRD chiede offline-first, ma l'app servita da GitHub Pages non ha service worker: senza rete la pagina non si apre, e la sintesi vocale di Chrome usa voci di rete. Con i campioni in audio/ l'app puo' diventare offline davvero.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Dopo la prima visita l'app si apre e suona i campioni in modalita' aereo sul telefono
- [ ] #2 Un aggiornamento pubblicato su main arriva all'utente senza cancellare i dati del sito
- [ ] #3 L'app si puo' aggiungere alla schermata Home del telefono
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
