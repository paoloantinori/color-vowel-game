---
id: TASK-3
title: >-
  Parole ambigue: 24 parole stanno in due liste e la sillaba accentata e'
  ignorata
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T21:38:38Z'
field_updated_at:
  content: '2026-12-22T20:58:39.595Z'
  status: '2026-12-22T21:38:38.208Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le liste WORDS raccolgono parole che contengono il suono in qualunque sillaba. 24 parole compaiono sotto due vocali (money=/i/ e /ʌ/, family=/i/ e /æ/, many, only, even, idea, listen, enough, okay, away, always, today, again, hello, already, happen, woman, open, problem, alone, suppose, moment, follow, also): la risposta considerata giusta dipende da quale copia e' stata estratta, e l'SRS, che ha per chiave la sola parola, mescola le due storie. Altre parole stanno sotto la vocale non accentata (very, sorry, any, worry, baby sotto /i/). Nel metodo Color Vowel il colore di una parola e' quello della sillaba accentata. In piu' "late" e' doppia nella lista /eɪ/ (31 voci).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Ogni parola ha una sola vocale obiettivo, quella della sillaba accentata, e sta in una sola lista
- [ ] #2 Un test verifica che nessuna parola compaia in due liste
- [ ] #3 I progressi salvati in cvg1 per le parole rimaste non vengono persi
- [ ] #4 Le liste /ɑ/ e /ɔ/ sono fuse in una sola categoria con una sola lista di esempi senza doppioni
- [ ] #5 La lista schwa non esiste piu' nell'identificazione: ogni sua parola e' riassegnata alla vocale accentata o passata all'esercizio sullo schwa
- [ ] #6 Ognuna delle 10 categorie ha 30 parole senza doppioni
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
