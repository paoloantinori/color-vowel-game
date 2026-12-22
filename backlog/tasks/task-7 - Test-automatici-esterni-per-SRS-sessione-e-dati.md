---
id: TASK-7
title: Test automatici esterni per SRS, sessione e dati
status: Done
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T21:36:24Z'
field_updated_at:
  status: '2026-12-22T21:36:24.953Z'
  content: '2026-12-22T21:36:24.953Z'
labels:
  - test
milestone: m-0
dependencies: []
priority: high
type: task
ordinal: 7000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
  - at: '2026-12-22T21:01:36Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T21:34:25Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-22T21:36:24Z'
    from: In Progress
    status: Done
    checked: {dod: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Oggi il test e' aprire il file nel browser. I difetti trovati in buildSession e nei dati sono tutti verificabili in automatico. index.html deve restare l'unico file distribuito: i test lo caricano da fuori.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Una cartella tests/ esegue la logica di index.html senza modificarne la struttura a file unico
- [x] #2 Coperti: srsAnswer/isDue, buildSession, unicita' delle parole, coerenza delle coppie minime
- [x] #3 Un solo comando documentato nel PRD lancia tutti i test
- [x] #4 Una prova nel browser reale verifica che cvg1 si aggiorni dopo una risposta
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Eseguito da cvg-glm su fix/session-builder (commit 7c4b513, rifinito fino a fb5a49e). Harness tests/harness.js: script estratto da index.html e valutato in sandbox vm con stub document/localStorage/speechSynthesis; comando unico 'node --test tests/' documentato nel PRD. AC#4 verificato pilotando Chromium via Playwright: servita la pagina con http.server, risposta GREEN TEA a 'these', cvg1 aggiornato (srs.these lv1, vowels.i att1). Suite finale: 21 test, 18 pass, 3 todo (difetti noti fuori perimetro documentati come test todo). Done lasciato al coordinatore.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verificato dal coordinatore il 2026-12-22: suite rieseguita sul branch (18 pass, 0 fail, 3 todo, 40 run senza fallimenti) e contro index.html di main (6 fail sui test dei due bug); diff di index.html letto. La prova nel browser e' riportata dall'esecutore e non rieseguita dal coordinatore.
<!-- SECTION:FINAL_SUMMARY:END -->
