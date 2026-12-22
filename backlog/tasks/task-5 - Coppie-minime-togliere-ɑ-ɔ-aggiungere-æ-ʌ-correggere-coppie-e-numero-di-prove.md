---
id: TASK-5
title: >-
  Coppie minime: togliere /ɑ/-/ɔ/, aggiungere /æ/-/ʌ/, correggere coppie e
  numero di prove
status: Done
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T22:24:28Z'
field_updated_at:
  status: '2026-12-22T22:24:28.823Z'
  content: '2026-12-22T22:24:28.823Z'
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
  - at: '2026-12-22T22:22:33Z'
    checked: {ac: [1, 2, 3, 4, 5, 6, 7], dod: [1]}
  - at: '2026-12-22T22:24:28Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Nel contrasto /ʌ/-/ɑ/ le coppie gun/gone e bus/boss sono in realta' /ʌ/-/ɔ/ (lo dice la stessa tabella EXTRA_IPA). In /ɑ/-/ɔ/ shot/bought non e' una coppia minima. Quattro contrasti hanno 8 coppie ma l'interfaccia promette 10 prove. Nelle prove "stessa o diversa" il caso "stessa" riproduce due volte lo stesso identico audio, quindi si risolve per identita' acustica e non per categoria. vOf() ricade in silenzio su schwa per una parola sconosciuta.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Ogni coppia di un contrasto contiene esattamente le due vocali del contrasto e differisce solo per la vocale
- [x] #2 Il numero di prove mostrato coincide con quello reale
- [x] #3 Una parola senza IPA nota fa fallire un test invece di diventare schwa
- [x] #4 Il caso 'stessa vocale' usa due parole diverse con la stessa vocale, o due campioni diversi
- [x] #5 Il contrasto /ɑ/-/ɔ/ e' rimosso e sostituito da /æ/-/ʌ/ (cat/cut) con almeno 10 coppie
- [x] #6 gun/gone e bus/boss restano valide come /ʌ/ contro la categoria unificata /ɑ-ɔ/
- [x] #7 Lo storico salvato del contrasto rimosso non rompe la schermata delle coppie
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Coppie verificate sulle sequenze ARPAbet intere (stessa lunghezza, una sola differenza, ed e' la vocale accentata): boot/book e food/foot NON erano coppie minime. ɑ|ɔ via, æ|ʌ con 12 coppie; gun/gone e bus/boss valide contro la fusa. Prove reali: min(10, coppie), u|ʊ mostra 8. 'Stessa vocale' con due parole diverse della categoria. vOf strict senza fallback schwa (rompe i test). Storico del contrasto rimosso ripulito dalla migrazione. DoD: code-review high (falso BAD su Luke corretto).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Verificato dal coordinatore il 2026-12-22: suite rieseguita (46 pass, 0 fail, 30 run stabili); ogni parola delle 10 liste e ogni coppia minima ricontrollata con uno script indipendente direttamente su cmudict (0 errori, 0 doppioni, 51 coppie valide); diff di index.html letto. La prova di migrazione nel browser e' riportata dall'esecutore e non rieseguita dal coordinatore.
<!-- SECTION:FINAL_SUMMARY:END -->
