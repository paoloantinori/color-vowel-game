---
id: TASK-3
title: >-
  Parole ambigue: 24 parole stanno in due liste e la sillaba accentata e'
  ignorata
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T22:22:32Z'
field_updated_at:
  status: '2026-12-22T21:38:38.208Z'
  content: '2026-12-22T22:22:32.697Z'
labels:
  - dati
  - didattica
milestone: m-0
dependencies: []
references:
  - index.html
  - docs/research/pronunciation-l2.md
decisions:
  - decision-2
  - decision-3
priority: high
type: bug
ordinal: 3000
workflow_history:
  - at: '2026-12-22T20:12:35Z'
    status: To Do
  - at: '2026-12-22T21:38:38Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T22:22:32Z'
    checked: {ac: [1, 2, 3, 4, 5, 6], dod: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le liste WORDS raccolgono parole che contengono il suono in qualunque sillaba. 24 parole compaiono sotto due vocali (money=/i/ e /ʌ/, family=/i/ e /æ/, many, only, even, idea, listen, enough, okay, away, always, today, again, hello, already, happen, woman, open, problem, alone, suppose, moment, follow, also): la risposta considerata giusta dipende da quale copia e' stata estratta, e l'SRS, che ha per chiave la sola parola, mescola le due storie. Altre parole stanno sotto la vocale non accentata (very, sorry, any, worry, baby sotto /i/). Nel metodo Color Vowel il colore di una parola e' quello della sillaba accentata. In piu' "late" e' doppia nella lista /eɪ/ (31 voci).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Ogni parola ha una sola vocale obiettivo, quella della sillaba accentata, e sta in una sola lista
- [x] #2 Un test verifica che nessuna parola compaia in due liste
- [x] #3 I progressi salvati in cvg1 per le parole rimaste non vengono persi
- [x] #4 Le liste /ɑ/ e /ɔ/ sono fuse in una sola categoria con una sola lista di esempi senza doppioni
- [x] #5 La lista schwa non esiste piu' nell'identificazione: ogni sua parola e' riassegnata alla vocale accentata o passata all'esercizio sullo schwa
- [x] #6 Ognuna delle 10 categorie ha 30 parole senza doppioni
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Liste 10x30 ricostruite con tools/gen-pron.js (cmudict BSD in cache gitignored, fixture 12KB committata con licenza) e test pron.test: categoria = vocale a stress primario della prima pronuncia. Una parola una lista; grammaticali deboli fuori; SCHWA_WORDS per TASK-22 (sovrapposizione con WORDS voluta: dubbio 6 del rapporto per Paolo). SRS per parola: progressi conservati anche delle parole rimosse. Tabella tolte/aggiunte in report-2.
<!-- SECTION:NOTES:END -->
