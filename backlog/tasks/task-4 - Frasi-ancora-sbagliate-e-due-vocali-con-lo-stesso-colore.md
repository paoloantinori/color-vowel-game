---
id: TASK-4
title: Frasi-ancora sbagliate e due vocali con lo stesso colore
status: Done
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T23:13:23Z'
field_updated_at:
  status: '2026-12-22T23:13:23.683Z'
  content: '2026-12-22T23:13:23.684Z'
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
  - at: '2026-12-22T22:22:32Z'
    checked: {ac: [1, 2, 3, 4], dod: [1]}
  - at: '2026-12-22T23:13:23Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
La frase-ancora deve contenere il suono, altrimenti il mnemonico insegna l'errore. MUSTARD BIRD: "bird" e' /ɝ/, non /ʌ/ (ufficiale: a CUP of MUSTARD). TAN BLANKET: tan e blanket sono /æ/, non schwa (lo schwa non ha un colore nel chart). AQUA PAJAMAS per /ɔ/: l'ufficiale e' AUBURN DOG. ROSE BOWL: l'ufficiale 2019 e' ROSE BOAT. RED PEPPER e gli altri corrispondono all'organizer 2019. Inoltre GREEN TEA e AQUA condividono lo swatch #4ec9b0: con hard mode e IPA spento i due pulsanti sono identici. BLACK CAT (#000) quasi sparisce sul fondo scuro.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Le statistiche esistenti (indicizzate per IPA) restano valide dopo il cambio nomi
- [x] #2 La categoria unificata /ɑ-ɔ/ ha un solo pulsante, un solo colore e una sola frase-ancora (OLIVE SOCK), con una scheda di articolazione che spiega la fusione
- [x] #3 Le 10 categorie usano le frasi del Color Vowel Organizer 2019; TAN BLANKET e' eliminato
- [x] #4 I 10 swatch sono tutti distinguibili tra loro e dal fondo, anche con i nomi nascosti
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Frasi dell'organizer 2019 (verificate su fonte pubblica + indicazioni del task): MUSTARD CUP, ROSE BOAT, OLIVE SOCK per la fusa (scheda che spiega cot=caught); SILVER/GRAY/BLACK swatch risolti (GRAY era azzurro chiaro, BLACK #262626 + bordo, SILVER argento vero); niente piu' doppioni di swatch. Chiavi IPA invariate per le 9 restanti: statistiche valide (migration test). Ancore verificate contro cmudict in pron.test.

Revisione coordinatore 2026-12-22: resta aperto. La frase per /ʌ/ e' MUSTARD CUP, ma l'Organizer 2019 dice 'a CUP of MUSTARD'. Il resto dei criteri e' verificato.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verificato dal coordinatore il 2026-12-23 sul branch fix/session-flow (non ancora unito a main: nessun merge durante il turno notturno): suite Node rieseguita (60 pass, 0 fail, 30 run stabili; 14 fail contro index.html di main), suite browser rieseguita dal coordinatore (7/7), dati ricontrollati su cmudict con script indipendente, diff di index.html letto.
<!-- SECTION:FINAL_SUMMARY:END -->
