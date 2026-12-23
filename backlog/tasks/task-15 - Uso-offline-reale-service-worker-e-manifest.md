---
id: TASK-15
title: 'Uso offline reale: service worker e manifest'
status: In Progress
assignee: []
created_date: '2026-12-22T20:12:37Z'
updated_date: '2026-12-23T02:44:37Z'
field_updated_at:
  status: '2026-12-23T00:33:53.601Z'
  content: '2026-12-23T02:44:37.423Z'
  labels: '2026-12-23T02:44:37.423Z'
labels:
  - offline
  - mobile
  - blocked
milestone: m-1
dependencies:
  - TASK-13
decisions:
  - decision-1
priority: medium
type: feature
ordinal: 15000
workflow_history:
  - at: '2026-12-22T20:12:37Z'
    status: To Do
  - at: '2026-12-23T00:33:53Z'
    from: To Do
    status: In Progress
  - at: '2026-12-23T00:44:33Z'
    checked: {ac: [1, 2, 3], dod: [1]}
  - at: '2026-12-23T02:44:37Z'
    unchecked: {ac: [1, 3]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Il PRD chiede offline-first, ma l'app servita da GitHub Pages non ha service worker: senza rete la pagina non si apre, e la sintesi vocale di Chrome usa voci di rete. Con i campioni in audio/ l'app puo' diventare offline davvero.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Dopo la prima visita l'app si apre e suona i campioni in modalita' aereo sul telefono
- [x] #2 Un aggiornamento pubblicato su main arriva all'utente senza cancellare i dati del sito
- [ ] #3 L'app si puo' aggiungere alla schermata Home del telefono
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 /code-review high sulla diff finale
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
sw.js: shell network-first con riserva (gli aggiornamenti arrivano, i dati restano), audio cache-first alla prima richiesta (precache di 3.7MB scartato: motivato nel rapporto), versione nel nome cache con purge all'activate, guardia res.ok contro portal/404 che sovrascrivono la shell. manifest.webmanifest + icone PNG generate. Registrazione con guardia protocollo e catch silenzioso. Prove browser: parola ascoltata online, rete SPENTA, reload, pagina viva e campione suonato dall'elemento Audio. AC2 resta da conferma fisica su iPhone di Paolo.
Incarico 8: il worker ora serve le richieste Range con 206 e Content-Range (Safari/iOS chiede i file audio cosi'; un 200 intero dalla cache fallisce la riproduzione su iOS). Prove browser online e offline: 206, 2 byte, Content-Range bytes 0-1/len. Precarico completo ordinato dalla pagina a ogni caricamento: parola mai ascoltata suona offline dal file con badge registrato. ANCHE il 206 va confermato su iPhone vero: resta a Paolo.

Verifica del coordinatore (2026-12-23, HEAD 0c56342 su feat/offline): Node 95/95 stabile su 15 esecuzioni, browser 15/15, diff letta. Offline, precarico e Range 206 provati solo su Chromium. AC 1 e 3 tolti: modalita' aereo, riproduzione con risposta 206 e aggiunta alla schermata Home vanno provati su iPhone dal maintainer, dopo un deploy.
<!-- SECTION:NOTES:END -->
