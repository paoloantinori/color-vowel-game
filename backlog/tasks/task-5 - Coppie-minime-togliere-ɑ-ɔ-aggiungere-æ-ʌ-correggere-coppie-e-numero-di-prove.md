---
id: TASK-5
title: >-
  Coppie minime: togliere /ɑ/-/ɔ/, aggiungere /æ/-/ʌ/, correggere coppie e
  numero di prove
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T21:38:38Z'
field_updated_at:
  content: '2026-12-22T20:58:40.502Z'
  status: '2026-12-22T21:38:38.448Z'
labels:
  - coppie
  - dati
milestone: m-0
dependencies: []
references:
  - index.html
  - docs/research/pronunciation-l2.md
decisions:
  - decision-2
priority: high
type: bug
ordinal: 5000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
  - at: '2026-12-22T21:38:38Z'
    from: To Do
    status: In Progress
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Nel contrasto /ʌ/-/ɑ/ le coppie gun/gone e bus/boss sono in realta' /ʌ/-/ɔ/ (lo dice la stessa tabella EXTRA_IPA). In /ɑ/-/ɔ/ shot/bought non e' una coppia minima. Quattro contrasti hanno 8 coppie ma l'interfaccia promette 10 prove. Nelle prove "stessa o diversa" il caso "stessa" riproduce due volte lo stesso identico audio, quindi si risolve per identita' acustica e non per categoria. vOf() ricade in silenzio su schwa per una parola sconosciuta.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Ogni coppia di un contrasto contiene esattamente le due vocali del contrasto e differisce solo per la vocale
- [ ] #2 Il numero di prove mostrato coincide con quello reale
- [ ] #3 Una parola senza IPA nota fa fallire un test invece di diventare schwa
- [ ] #4 Il caso 'stessa vocale' usa due parole diverse con la stessa vocale, o due campioni diversi
- [ ] #5 Il contrasto /ɑ/-/ɔ/ e' rimosso e sostituito da /æ/-/ʌ/ (cat/cut) con almeno 10 coppie
- [ ] #6 gun/gone e bus/boss restano valide come /ʌ/ contro la categoria unificata /ɑ-ɔ/
- [ ] #7 Lo storico salvato del contrasto rimosso non rompe la schermata delle coppie
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
