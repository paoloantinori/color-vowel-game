---
id: TASK-11
title: 'Registrazione: formato audio fisso a webm, da verificare su iPhone'
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T23:13:23Z'
field_updated_at:
  status: '2026-12-22T22:26:59.473Z'
  content: '2026-12-22T23:13:23.953Z'
  labels: '2026-12-22T23:13:23.953Z'
labels:
  - produzione
  - mobile
  - blocked
milestone: m-0
dependencies: []
references:
  - index.html
priority: medium
type: bug
ordinal: 11000
workflow_history:
  - at: '2026-12-22T20:12:37Z'
    status: To Do
  - at: '2026-12-22T22:26:59Z'
    from: To Do
    status: In Progress
  - at: '2026-12-22T23:11:35Z'
    checked: {ac: [1, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
toggleRec() crea il Blob sempre come audio/webm (index.html:650). Safari registra in audio/mp4, quindi l'ascolto della propria voce puo' non partire proprio sul telefono, che il PRD indica come dispositivo principale. Non ancora provato su un dispositivo reale.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Il Blob usa il mimeType riportato dal MediaRecorder
- [ ] #2 Registrazione e riascolto provati su Safari iOS e su Chrome desktop
- [x] #3 Se il microfono e' negato il messaggio dice come riabilitarlo
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Blob col mimeType del MediaRecorder (fallback dal chunk, poi webm); messaggio microfono negato solo per NotAllowedError con istruzioni del lucchetto, testo generico per le altre cause. AC#1 e #3 dimostrati nella suite browser (microfono finto di Chromium: registrazione + riascolto abilitato; getUserMedia respinto: messaggio). AC#2 NON spuntato: nessun iPhone qui e WebKit non installato nella cache Playwright (solo chromium e firefox); da provare sul telefono di Paolo.

Coordinatore 2026-12-23: codice verificato sul branch fix/session-flow (prova con microfono finto su Chromium rieseguita, passa). Resta aperto solo il criterio 2: prova su Safari iOS, che richiede il telefono di Paolo. BLOCCATO sul maintainer.
<!-- SECTION:NOTES:END -->
