---
id: TASK-4
title: Frasi-ancora sbagliate e due vocali con lo stesso colore
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T21:38:37Z'
field_updated_at:
  content: '2026-12-22T20:58:40.253Z'
  status: '2026-12-22T21:38:37.958Z'
labels:
  - dati
  - didattica
milestone: m-0
dependencies: []
references:
  - index.html
  - https://bluecanoelearning.com/wp-content/uploads/2020/05/CVO-2020.pdf
decisions:
  - decision-2
  - decision-3
priority: high
type: bug
ordinal: 4000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
  - at: '2026-12-22T21:38:37Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
La frase-ancora deve contenere il suono, altrimenti il mnemonico insegna l'errore. MUSTARD BIRD: "bird" e' /ɝ/, non /ʌ/ (ufficiale: a CUP of MUSTARD). TAN BLANKET: tan e blanket sono /æ/, non schwa (lo schwa non ha un colore nel chart). AQUA PAJAMAS per /ɔ/: l'ufficiale e' AUBURN DOG. ROSE BOWL: l'ufficiale 2019 e' ROSE BOAT. RED PEPPER e gli altri corrispondono all'organizer 2019. Inoltre GREEN TEA e AQUA condividono lo swatch #4ec9b0: con hard mode e IPA spento i due pulsanti sono identici. BLACK CAT (#000) quasi sparisce sul fondo scuro.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Le statistiche esistenti (indicizzate per IPA) restano valide dopo il cambio nomi
- [ ] #2 La categoria unificata /ɑ-ɔ/ ha un solo pulsante, un solo colore e una sola frase-ancora (OLIVE SOCK), con una scheda di articolazione che spiega la fusione
- [ ] #3 Le 10 categorie usano le frasi del Color Vowel Organizer 2019; TAN BLANKET e' eliminato
- [ ] #4 I 10 swatch sono tutti distinguibili tra loro e dal fondo, anche con i nomi nascosti
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
