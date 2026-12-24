---
id: TASK-26
title: >-
  Prima di pubblicare: rileggere le licenze dei file Commons e finire la
  ritrascrizione di controllo
status: To Do
assignee: []
created_date: '2026-12-24T21:09:09Z'
updated_date: '2026-12-24T21:09:33Z'
field_updated_at:
  content: '2026-12-24T21:09:33.083Z'
labels:
  - audio
  - licenza
dependencies: []
priority: high
ordinal: 26000
workflow_history:
  - at: '2026-12-24T21:09:10Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
I 92 file in audio/commons portano autore e licenza presi dai metadati dell'API di Wikimedia Commons. Prima di un push che li pubblichi vanno rilette le pagine dei singoli file, in particolare fish e hit (autore non leggibile in automatico, attribuito il caricatore) e i cinque di pubblico dominio. La ritrascrizione di controllo e' ferma a 8 su 92 (bat sentita come That) per timeout del server locale.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Ogni riga della tabella Commons in audio/LICENSE.md e' confrontata con la pagina del file
- [ ] #2 La ritrascrizione copre tutti i 92 file e le parole segnalate sono ascoltate
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
24/12, coordinatore: rilette le pagine dei cinque file di pubblico dominio (fish, fit, hit, juice, rag): tutte portano la dichiarazione PD-self del caricatore, coerente con la tabella. fish e' di Dvortygirl, hit di Muke; juice e' registrato da Dmcdevit, che la pagina identifica con l'utente Dominic. Restano da rileggere gli 87 file CC BY-SA 3.0.
<!-- SECTION:NOTES:END -->
