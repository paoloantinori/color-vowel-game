---
id: TASK-25
title: 'Prima di pubblicare: rigenerare i file Ava dal canale ufficiale Azure Speech'
status: To Do
assignee: []
created_date: '2026-12-24T15:42:18Z'
labels:
  - audio
  - licenza
dependencies: []
priority: high
ordinal: 25000
workflow_history:
  - at: '2026-12-24T15:42:19Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
I file audio/gen sono generati con edge-tts (canale non ufficiale di Microsoft Edge Read Aloud). Il diritto di ridistribuirli non e' accertato. Prima di qualunque push che li pubblichi vanno rigenerati con Azure Speech (voce en-US-AvaNeural) usando una chiave di Paolo, e vanno letti i termini ufficiali sull'uso dell'audio generato. Decisione di Paolo del 24/12: Commons dove esiste, Ava per i buchi, solo sul branch locale.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 I file di audio/gen provengono da Azure Speech con chiave di Paolo
- [ ] #2 I termini ufficiali Microsoft sull'audio generato sono stati letti e citati in audio/LICENSE.md
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->
