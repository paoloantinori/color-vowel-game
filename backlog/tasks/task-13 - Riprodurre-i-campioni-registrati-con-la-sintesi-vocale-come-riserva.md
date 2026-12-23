---
id: TASK-13
title: Riprodurre i campioni registrati, con la sintesi vocale come riserva
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:37Z'
updated_date: '2026-12-23T02:44:37Z'
field_updated_at:
  status: '2026-12-22T23:14:25.719Z'
  content: '2026-12-23T02:44:37.117Z'
  labels: '2026-12-23T02:44:37.117Z'
labels:
  - audio
  - blocked
milestone: m-1
dependencies:
  - TASK-12
  - TASK-6
references:
  - index.html
decisions:
  - decision-1
priority: high
type: feature
ordinal: 13000
workflow_history:
  - at: '2026-12-22T20:12:37Z'
    status: To Do
  - at: '2026-12-22T23:14:25Z'
    from: To Do
    status: In Progress
  - at: '2026-12-23T00:12:28Z'
    checked: {ac: [1, 2, 3, 4], dod: [1]}
  - at: '2026-12-23T02:44:37Z'
    unchecked: {ac: [2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
speak() oggi usa solo la Web Speech API e sceglie la prima voce en-US dell'elenco, che su macOS puo' essere una voce "novelty". Con il manifest dei campioni, speak() deve suonare il file quando esiste. Governato dalla decisione sulla deroga al file unico.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Una parola presente nel manifest suona dal file, le altre dalla sintesi vocale
- [ ] #2 La prima riproduzione funziona su iPhone dopo un tocco dell'utente
- [x] #3 La riserva in sintesi sceglie da un elenco di voci buone e mai una voce novelty; senza voce inglese l'app avvisa
- [x] #4 L'app resta utilizzabile se la cartella audio/ manca del tutto
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
speak() a contratto invariato: file se nel manifest (UN Audio elemento riusato, percorsi root-relativi 'audio/sa/...' dopo il fix della code-review: erano 404 silenziosi), sintesi altrimenti con voce da GOOD_VOICES a confini di parola (mai novelty: al probe la vecchia regex sceglieva 'Fred'), preferenza en-US, avviso Home solo a voci caricate (niente flash), fallback ensureVoice pigro. Manifest via fetch con ricaduta totale (prova browser con server senza audio/: sola sintesi, zero pageerror). Badge registrato/sintetico in allenamento, coppie e modal suoni. Prove: day dal file con 200 HTTP verificato, boat in sintesi. AC2: meccanismo singolo Audio pronto, la prova fisica su iPhone tocca a Paolo (come TASK-11).

Verifica del coordinatore (2026-12-23): suite verdi, ma 21 coppie minime su 50 hanno una sola parola registrata: la differenza di voce rivela la risposta. Resta aperto finche' le coppie non usano una sola fonte per prova. Manca anche la prova su iPhone (Paolo).

Verifica del coordinatore (2026-12-23, HEAD 0c56342 su feat/offline): Node 95/95 stabile su 15 esecuzioni, browser 15/15, diff letta. Coppie a fonte unica in tutti i percorsi, riserva in sintesi concatenata. AC 2 tolto: serve la prova su iPhone del maintainer.
<!-- SECTION:NOTES:END -->
