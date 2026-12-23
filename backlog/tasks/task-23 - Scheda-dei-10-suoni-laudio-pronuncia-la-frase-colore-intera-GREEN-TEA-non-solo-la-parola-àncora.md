---
id: TASK-23
title: >-
  Scheda dei 10 suoni: l'audio pronuncia la frase colore intera (GREEN TEA), non
  solo la parola-àncora
status: To Do
assignee: []
created_date: '2026-12-23T07:57:22Z'
updated_date: '2026-12-23T08:26:52Z'
field_updated_at:
  content: '2026-12-23T08:26:52.588Z'
labels:
  - bug
dependencies:
  - TASK-14
priority: high
ordinal: 23000
workflow_history:
  - at: '2026-12-23T07:57:22Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Segnalato da Paolo il 23/12 sul sito pubblicato. Nella scheda di un suono il pulsante audio chiama speak(v.anchor) e pronuncia solo 'tea'. Il metodo Color Vowel si basa sulla frase colore + parola chiave ('green tea'): va pronunciata la frase intera, colore prima. Tre punti in index.html (righe 866, 1056, 1062 a 34353c5). Difetto presente già prima di m-0 (474afab). Da decidere: nessuna frase colore ha un campione registrato (delle 20 parole solo day, blue, wood, hook), quindi oggi sarebbe sintesi; le dieci frasi sono candidate naturali per TASK-14 (OmniVoice).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Toccando l'audio della scheda si sente la frase colore completa nell'ordine colore, parola chiave, per tutti e dieci i suoni
- [ ] #2 Il badge registrato/sintesi riflette la sorgente reale della frase
- [ ] #3 Prova automatica che verifica il testo passato a speak per le dieci schede
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
