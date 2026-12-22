---
id: TASK-11
title: 'Registrazione: formato audio fisso a webm, da verificare su iPhone'
status: To Do
assignee: []
created_date: '2026-12-22T20:12:36Z'
updated_date: '2026-12-22T20:58:41Z'
field_updated_at:
  content: '2026-12-22T20:58:41.734Z'
labels:
  - produzione
  - mobile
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
toggleRec() crea il Blob sempre come audio/webm (index.html:650). Safari registra in audio/mp4, quindi l'ascolto della propria voce puo' non partire proprio sul telefono, che il PRD indica come dispositivo principale. Non ancora provato su un dispositivo reale.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Il Blob usa il mimeType riportato dal MediaRecorder
- [ ] #2 Registrazione e riascolto provati su Safari iOS e su Chrome desktop
- [ ] #3 Se il microfono e' negato il messaggio dice come riabilitarlo
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
