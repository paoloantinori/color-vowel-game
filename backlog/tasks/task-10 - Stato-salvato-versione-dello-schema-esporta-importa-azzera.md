---
id: TASK-10
title: 'Stato salvato: versione dello schema, esporta, importa, azzera'
status: Done
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T22:24:28Z'
field_updated_at:
  status: '2026-12-22T22:24:28.161Z'
  content: '2026-12-22T22:24:28.162Z'
labels:
  - stato
milestone: m-0
dependencies: []
decisions:
  - decision-2
  - decision-3
priority: medium
type: enhancement
ordinal: 10000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
  - at: '2026-12-22T21:38:37Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T22:22:32Z'
    checked: {ac: [1, 2, 3, 4, 5], dod: [1]}
  - at: '2026-12-22T22:24:28Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
cvg1 non ha un numero di versione e load() non ripara uno stato parziale. Correggere liste e frasi-ancora cambia i dati, e il playtest richiede di poter ripartire da zero o salvare una copia. Oggi l'unico modo e' la console del browser.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Lo stato ha un campo versione e una migrazione dallo stato v1.0 attuale
- [x] #2 Dalle impostazioni si puo' esportare e importare lo stato come file JSON
- [x] #3 Azzera chiede conferma prima di cancellare
- [x] #4 La migrazione fonde le statistiche e l'SRS di /ɑ/ e /ɔ/ nella categoria unificata
- [x] #5 La migrazione archivia le statistiche dello schwa senza farle entrare nella griglia
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Eseguito da cvg-glm su feat/ten-categories (583bb7a, rifinito fino a c869baa). SCHEMA=2, GRID_KEYS derivato da VOWELS; migrateV1 fonde ɑ+ɔ (statistiche), archivia schwa in archived senza griglia, toglie ɑ|ɔ dallo storico, mappa i target; SRS per parola intatto (test con fixture v1.0 realistica). Esporta/importa/azzera da home; stato migrato persistito subito (init e import); voci SRS/vowels malformate buttate in load; import con versione futura rifiutato. Browser: stato v1.0 precaricato -> cvg1 v2 su disco, griglia 10, conferma su azzera. DoD: code-review high sulla diff finale (due importanti corretti in c869baa).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verificato dal coordinatore il 2026-12-22: suite rieseguita (46 pass, 0 fail, 30 run stabili); ogni parola delle 10 liste e ogni coppia minima ricontrollata con uno script indipendente direttamente su cmudict (0 errori, 0 doppioni, 51 coppie valide); diff di index.html letto. La prova di migrazione nel browser e' riportata dall'esecutore e non rieseguita dal coordinatore.
<!-- SECTION:FINAL_SUMMARY:END -->
