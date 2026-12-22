---
id: TASK-5
title: 'Coppie minime: coppie non coerenti col contrasto, 8 prove annunciate come 10'
status: To Do
assignee: []
created_date: '2026-12-22T20:12:36Z'
labels:
  - coppie
  - dati
milestone: m-0
dependencies: []
references:
  - index.html
  - docs/research/pronunciation-l2.md
priority: high
type: bug
ordinal: 5000
workflow_history:
  - at: '2026-12-22T20:12:36Z'
    status: To Do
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
- [ ] #4 Valutata l'aggiunta di /æ/-/ʌ/ (cat/cut) e l'utilita' reale di /ɑ/-/ɔ/, che molti parlanti americani non distinguono
- [ ] #5 Il caso 'stessa vocale' usa due parole diverse con la stessa vocale, o due campioni diversi
<!-- AC:END -->
