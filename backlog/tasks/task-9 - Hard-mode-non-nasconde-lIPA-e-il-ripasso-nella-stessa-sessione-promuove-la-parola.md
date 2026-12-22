---
id: TASK-9
title: >-
  Hard mode non nasconde l'IPA e il ripasso nella stessa sessione promuove la
  parola
status: Done
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T23:13:23Z'
field_updated_at:
  status: '2026-12-22T23:13:23.082Z'
  content: '2026-12-22T23:13:23.082Z'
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
  - at: '2026-12-22T22:26:58Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T23:11:34Z'
    checked: {ac: [1, 2, 3], dod: [1]}
  - at: '2026-12-22T23:13:23Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Con hard mode attivo i nomi diventano "?" ma l'IPA resta visibile se "mostra IPA" e' acceso, quindi non e' piu' difficile. Una parola sbagliata rientra 4 posizioni dopo e, se azzeccata, sale di livello SRS e viene rinviata di un giorno come se fosse stata ricordata davvero. La coda che si allunga fa tornare indietro la barra di avanzamento.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Hard mode nasconde nomi e IPA; resta solo il colore
- [x] #2 La ripetizione nella stessa sessione non alza il livello SRS
- [x] #3 La barra di avanzamento non torna mai indietro
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Retry marcato replay: niente srsAnswer/recordAnswer/riepilogo, un solo retry per parola (niente spirale), barra con denominatore congelato (sess.len); hard mode nasconde nomi e IPA e il chip 'mostra IPA' si attenua quando hard mode vince. Proof browser: griglia con 10 pulsanti, zero .ipa, tutti '?', barra monotona attraverso errori e Avanti.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verificato dal coordinatore il 2026-12-23 sul branch fix/session-flow (non ancora unito a main: nessun merge durante il turno notturno): suite Node rieseguita (60 pass, 0 fail, 30 run stabili; 14 fail contro index.html di main), suite browser rieseguita dal coordinatore (7/7), dati ricontrollati su cmudict con script indipendente, diff di index.html letto.
<!-- SECTION:FINAL_SUMMARY:END -->
