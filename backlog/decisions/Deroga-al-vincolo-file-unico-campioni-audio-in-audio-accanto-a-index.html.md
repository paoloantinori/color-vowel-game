---
updated_date: '2026-12-22T20:44:53Z'
id: decision-1
title: 'Deroga al vincolo file unico: campioni audio in audio/ accanto a index.html'
date: '2026-12-22T20:12:35Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Il PRD fissa come non negoziabile un solo file index.html, senza build. Il 2026-12-22 Paolo ha scelto di usare campioni audio reali (Sounds American, poi OmniVoice Studio) al posto della sola Web Speech API, e di ammettere file esterni di test. L'audio e' lo stimolo di un allenamento percettivo: la sintesi del browser sceglie oggi la prima voce en-US disponibile, che cambia per dispositivo.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
index.html resta l'unico file di codice distribuito, senza build ne' dipendenze. Sono ammessi accanto: audio/ (mp3 + manifest.json), tests/ e tools/ (non serviti come parte dell'app), e un service worker per l'uso offline. Se un campione manca, l'app ricade sulla sintesi vocale.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Il repo cresce di qualche MB. I file di Sounds American sono CC BY-NC-ND 4.0: vanno distribuiti non modificati (niente tagli, niente ricodifica) e con attribuzione, quindi audio/ ha una nota di licenza propria distinta dalla MIT del codice. PRD e README vanno aggiornati.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Audio in base64 dentro index.html: file unico vero, ma decine di MB e ricodifica dei file Sounds American. Solo sintesi vocale curata: nessun file, ma qualita' e contrasti non garantiti.
<!-- SECTION:ALTERNATIVES:END -->

