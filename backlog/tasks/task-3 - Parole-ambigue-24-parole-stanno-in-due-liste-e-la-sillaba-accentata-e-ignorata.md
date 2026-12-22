---
id: TASK-3
title: >-
  Parole ambigue: 24 parole stanno in due liste e la sillaba accentata e'
  ignorata
status: To Do
assignee: []
created_date: '2026-12-22T20:12:35Z'
updated_date: '2026-12-22T20:44:53Z'
field_updated_at:
  content: '2026-12-22T20:44:53.931Z'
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
priority: high
type: bug
ordinal: 3000
workflow_history:
  - at: '2026-12-22T20:12:35Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Le liste WORDS raccolgono parole che contengono il suono in qualunque sillaba. 24 parole compaiono sotto due vocali (money=/i/ e /ʌ/, family=/i/ e /æ/, many, only, even, idea, listen, enough, okay, away, always, today, again, hello, already, happen, woman, open, problem, alone, suppose, moment, follow, also): la risposta considerata giusta dipende da quale copia e' stata estratta, e l'SRS, che ha per chiave la sola parola, mescola le due storie. Altre parole stanno sotto la vocale non accentata (very, sorry, any, worry, baby sotto /i/). Nel metodo Color Vowel il colore di una parola e' quello della sillaba accentata. In piu' "late" e' doppia nella lista /eɪ/ (31 voci).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Ogni parola ha una sola vocale obiettivo, quella della sillaba accentata, e sta in una sola lista
- [ ] #2 Le parole spostate o tolte sono rimpiazzate per tornare a 30 per vocale, senza doppioni
- [ ] #3 Lo schwa e' per definizione non accentato: deciso e documentato come trattarlo (per esempio parola mostrata con la sillaba evidenziata, come fa Sounds American, oppure fuori dall'identificazione)
- [ ] #4 Un test verifica che nessuna parola compaia in due liste
- [ ] #5 I progressi salvati in cvg1 per le parole rimaste non vengono persi
- [ ] #6 Le liste /ɑ/ e /ɔ/ sono fuse in una sola categoria con una sola lista di esempi senza doppioni
<!-- AC:END -->
