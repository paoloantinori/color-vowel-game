"use strict";
// buildSession: costruzione della sessione di allenamento.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadGame } = require("./harness.js");

const DAY = 86400000;

// Segna una parola come gia' vista con scadenza relativa (ms, negativo = scaduta).
function seen(game, word, { lv = 1, dueIn = -1000, seen: n = 3 } = {}) {
  game.S.srs[word.toLowerCase()] = { lv, due: Date.now() + dueIn, seen: n, ok: Math.max(0, n - 1) };
}

test("la sessione rispetta le vocali obiettivo", () => {
  const { game } = loadGame();
  game.S.settings.targets = ["i", "ɪ"];
  const items = game.buildSession();
  assert.equal(items.length, game.SESSION_LEN);
  for (const it of items) assert.ok(["i", "ɪ"].includes(it.ipa), `parola fuori target: ${it.word}/${it.ipa}`);
});

test("stato senza nulla in scadenza: la sessione resta piena di ripassi futuri", () => {
  const { game } = loadGame();
  for (const ipa of Object.keys(game.WORDS)) {
    for (const w of game.WORDS[ipa]) seen(game, w, { dueIn: DAY });
  }
  const items = game.buildSession();
  assert.equal(items.length, game.SESSION_LEN, "con 360 parole viste la sessione deve essere piena");
  for (const it of items) assert.ok(game.srsGet(it.word), "niente di mai visto quando tutto e' gia' stato visto");
});

// ---- TASK-1: mescolamento per un utente nuovo ----

test("TASK-1 stato vuoto con 12 vocali obiettivo: almeno 4 vocali diverse in sessione", () => {
  const { game } = loadGame();
  const items = game.buildSession();
  const distinct = new Set(items.map((x) => x.ipa)).size;
  assert.ok(
    distinct >= 4,
    `la sessione ha solo ${distinct} vocali (${[...new Set(items.map((x) => x.ipa))].join(",")}): si vince indovinando sempre lo stesso colore`,
  );
});

test("TASK-1 blocco iniziale di una vocale nuova: al massimo 5 parole, poi un'altra vocale", () => {
  const { game } = loadGame();
  const items = game.buildSession();
  const fresh = game.S.settings.targets[0]; // con stato vuoto la prima vocale obiettivo e' nuova
  let leading = 0;
  while (leading < items.length && items[leading].ipa === fresh) leading++;
  assert.ok(leading <= game.FIRST_CONTACT_MAX, `il blocco iniziale di ${fresh} e' lungo ${leading}, non al massimo ${game.FIRST_CONTACT_MAX}`);
  assert.equal(leading, game.FIRST_CONTACT_MAX, "con abbastanza parole disponibili il blocco di primo contatto resta pieno");
  assert.ok(items.length <= game.FIRST_CONTACT_MAX || items[game.FIRST_CONTACT_MAX].ipa !== fresh, `subito dopo il blocco arriva un'altra vocale, non ancora ${fresh}`);
});

test("TASK-1 con ripassi in scadenza: tetto alle parole mai viste e precedenza ai ripassi", () => {
  const { game } = loadGame();
  const reviews = game.WORDS["ɪ"].slice(0, 10);
  reviews.forEach((w, i) => seen(game, w, { lv: 1, dueIn: -2000 - i, seen: 3 + i }));
  const items = game.buildSession();
  const inSession = new Set(items.map((x) => x.word.toLowerCase()));
  const reviewsIn = reviews.filter((w) => inSession.has(w.toLowerCase())).length;
  const neverSeen = items.filter((x) => !game.srsGet(x.word)).length;
  assert.ok(reviewsIn >= 7, `solo ${reviewsIn} ripassi in scadenza su ${items.length} item: devono avere la precedenza`);
  assert.ok(neverSeen <= game.NEW_WORDS_CAP, `${neverSeen} parole mai viste: quando ci sono ripassi il tetto e' ${game.NEW_WORDS_CAP}`);
});

// ---- TASK-2: finale di sessione, parola duplicata e parola scartata ----
// Stato deterministico: una sola vocale obiettivo, gia' avviata (niente blocco
// di primo contatto). In scadenza: 13 parole a lv 2 con conteggi visti
// crescenti e la parola a indice 14 (lv 5, vista 15 volte): la piu' vista E
// la piu' saputa, quindi il finale la vuole comunque ultima.
function task2State(game) {
  game.S.settings.targets = ["i"];
  game.S.vowels = { i: { att: 5, ok: 5, recent: [1, 1, 1, 1, 1] } };
  game.WORDS["i"].slice(0, 13).forEach((w, k) => seen(game, w, { lv: 2, dueIn: -(k + 1) * 1000, seen: k + 1, ok: k }));
  seen(game, game.WORDS["i"][14], { lv: 5, dueIn: -500, seen: 15, ok: 14 });
  game.WORDS["i"].slice(13, 14).forEach((w) => seen(game, w, { lv: 3, dueIn: DAY, seen: 1 }));
  game.WORDS["i"].slice(15).forEach((w) => seen(game, w, { lv: 3, dueIn: DAY, seen: 1 }));
}

test("TASK-2 nessuna parola due volte alla costruzione della sessione", () => {
  const { game } = loadGame();
  task2State(game);
  const items = game.buildSession();
  // spread: gli array tornati dalla sandbox vm hanno un prototipo di un altro realm
  const words = [...items.map((x) => x.word)];
  const dup = words.filter((w, i) => words.indexOf(w) !== i);
  assert.deepEqual(dup, [], `parole duplicate: ${dup.join(",")}`);
});

test("TASK-2 la parola piu' praticata finisce ultima, spostata e non copiata", () => {
  const { game } = loadGame();
  task2State(game);
  const items = game.buildSession();
  const mostPracticed = game.WORDS["i"][14]; // vista 15 volte: il massimo
  assert.equal(items[items.length - 1].word, mostPracticed, "la piu' praticata deve chiudere la sessione");
  const occurrences = items.filter((x) => x.word === mostPracticed).length;
  assert.equal(occurrences, 1, `"${mostPracticed}" compare ${occurrences} volte: spostata, non copiata`);
});

test("TASK-2 la lunghezza resta SESSION_LEN quando le parole bastano", () => {
  const { game } = loadGame();
  task2State(game);
  const items = game.buildSession();
  assert.equal(items.length, game.SESSION_LEN);
});

// ---- fine sessione: chiudere con la parola che l'utente SA meglio ----
// non quella che ha visto di piu': una parola vista tante volte e spesso
// sbagliata ha seen alto ma livello SRS basso
test("endOnAWin sceglie la parola saputa meglio (livello SRS, poi ok/seen), non la piu' vista", () => {
  const { game } = loadGame();
  game.S.settings.targets = ["i"];
  game.S.vowels = { i: { att: 5, ok: 5, recent: [1, 1, 1, 1, 1] } };
  // "we": vista 12 volte, quasi sempre sbagliata -> lv 0
  seen(game, "we", { lv: 0, dueIn: -1000, seen: 12, ok: 2 });
  // "me": vista 4 volte, tutte giuste -> lv 4
  seen(game, "me", { lv: 4, dueIn: -2000, seen: 4, ok: 4 });
  // 12 riempitivi a lv 2: we e me devono entrambe restare in sessione
  game.WORDS["i"].slice(2, 14).forEach((w, k) => seen(game, w, { lv: 2, dueIn: -(3000 + k), seen: 5, ok: 3 }));
  game.WORDS["i"].slice(14).forEach((w) => seen(game, w, { lv: 3, dueIn: DAY, seen: 1, ok: 1 }));
  const items = game.buildSession();
  const words = [...items.map((x) => x.word)];
  assert.ok(words.includes("we") && words.includes("me"), "lo stato deve mettere in sessione sia we che me");
  assert.equal(items[items.length - 1].word, "me", "chiude con la parola a livello SRS piu' alto, non con la piu' vista");
});

// ---- TASK-6: un solo posto per audio e timer pendenti ----

test("TASK-6 uscire annulla i timer pendenti (stopAll)", () => {
  const { game } = loadGame();
  let ran = false;
  game.later(() => { ran = true; }, 50);
  game.stopAll();
  return new Promise((resolve) => {
    setTimeout(() => {
      assert.equal(ran, false, "il timer annullato non deve scattare");
      resolve();
    }, 160);
  });
});

test("TASK-6 later esegue e si ripulisce", () => {
  const { game } = loadGame();
  let ran = false;
  game.later(() => { ran = true; }, 10);
  return new Promise((resolve) => {
    setTimeout(() => {
      assert.equal(ran, true);
      resolve();
    }, 80);
  });
});

test("TASK-6 uscire durante una catena di audio non fa partire la seconda parola", () => {
  const { game, sandbox } = loadGame();
  const spoken = [];
  sandbox.speechSynthesis.speak = (u) => { spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 5); };
  game.speak("prima").then(() => game.speak("seconda"));
  game.stopAll(); // esci proprio mentre la prima sta suonando
  return new Promise((resolve) => {
    setTimeout(() => {
      assert.ok(!spoken.includes("seconda"), `la seconda parola e' partita dopo l'uscita: ${spoken.join(",")}`);
      resolve();
    }, 110);
  });
});

test("TASK-10 azzera: dopo la conferma lo stato e' nuovo e la pagina viva", () => {
  const { game, sandbox } = loadGame();
  game.srsAnswer("we", true);
  sandbox.confirm = () => true;
  game.resetState();
  assert.equal(game.S.v, 2, "S deve restare uno stato, non il wrapper di load()");
  assert.deepEqual({ ...game.S.srs }, {}, "azzerato");
  assert.equal(sandbox.document.getElementById("weekChip").innerHTML.includes("attivi"), true, "la home deve ridisegnarsi");
});

test("TASK-6 uscire nasconde i pulsanti Avanti: non sopravvivono alla sessione dopo", () => {
  const { game, sandbox } = loadGame();
  const doc = sandbox.document;
  doc.getElementById("trainNext").style.display = "";
  doc.getElementById("pairsNext").style.display = "";
  game.exitGame();
  assert.equal(doc.getElementById("trainNext").style.display, "none", "Avanti allenamento deve sparire");
  assert.equal(doc.getElementById("pairsNext").style.display, "none", "Avanti coppie deve sparire");
});

test("TASK-6 un riascolto rapido non incrocia le catene di audio", () => {
  const { game, sandbox } = loadGame();
  const spoken = [];
  sandbox.speechSynthesis.speak = (u) => { spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 20); };
  game.speak("w1").then(() => game.speak("w2"));
  game.speak("w1b"); // secondo tocco mentre la prima catena e' in volo
  return new Promise((resolve) => {
    setTimeout(() => {
      assert.ok(!spoken.includes("w2"), `la catena vecchia ha proseguito dopo la cancellazione: ${spoken.join(",")}`);
      resolve();
    }, 170);
  });
});

// ---- TASK-9: il ripasso nella stessa sessione non promuove, la barra non torna ----

function task9State(game) {
  game.S.settings.targets = ["i"];
  game.S.vowels = { i: { att: 9, ok: 9, recent: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] } };
  seen(game, "we", { lv: 2, dueIn: -1000, seen: 5, ok: 3 });
  game.WORDS["i"].forEach((w) => { if (w !== "we") seen(game, w, { lv: 3, dueIn: DAY, seen: 2, ok: 2 }); });
}

test("TASK-9 la ripetizione nella stessa sessione non alza il livello SRS ne' conta due volte", () => {
  const { game } = loadGame();
  task9State(game);
  game.startTraining();
  const first = game.queue[0];
  assert.equal(first.word, "we", "lo stato mette 'we' come primo ripasso");
  game.answer(first, "æ"); // sbagliata: rientra in coda
  const afterWrong = { ...game.S.srs.we };
  assert.equal(afterWrong.lv, 0, "il primo errore abbassa (2-2)");
  assert.equal(afterWrong.seen, 6);
  const replay = game.queue.find((x) => x.replay && x.word === "we");
  assert.ok(replay, "la parola rientra marcata come replay");
  const vAtt = game.S.vowels.i.att, sessAtt = game.sess.att;
  game.answer(replay, "i"); // azzeccata al retry
  assert.equal(game.S.srs.we.lv, afterWrong.lv, "il retry non alza il livello");
  assert.equal(game.S.srs.we.seen, afterWrong.seen, "il retry non conta un'altra vista");
  assert.equal(game.S.vowels.i.att, vAtt, "le statistiche della vocale contano un tentativo solo");
  assert.equal(game.sess.att, sessAtt, "il riepilogo sessione conta un tentativo solo");
  game.answer(replay, "æ"); // sbagliata DI NUUOVO: non rientra una seconda volta
  assert.equal(game.queue.filter((x) => x.replay && x.word === "we").length, 1, "una parola ha un solo retry per sessione");
  game.stopAll(); // butta il later(900) pendente: la suite non aspetta un secondo per niente
});

test("TASK-9 la barra di avanzamento non torna indietro quando la coda si allunga", () => {
  const { sandbox, game } = loadGame();
  task9State(game);
  game.startTraining();
  const bar = () => parseFloat(sandbox.document.getElementById("trainBar").style.width);
  const widths = [bar()];
  for (let i = 0; i < 3; i++) {
    game.answer(game.queue[game.qIdx], "æ"); // tutte sbagliate: la coda cresce
    game.advanceTrain();
    widths.push(bar());
  }
  for (let i = 1; i < widths.length; i++) {
    assert.ok(widths[i] >= widths[i - 1], `la barra torna indietro: ${widths.join(" -> ")}`);
  }
});

// ---- TASK-8: giorno e settimana in ora locale, un solo obiettivo ----

test("TASK-8 il giorno e' locale: mezzanotte in Italia non e' ieri", () => {
  const { game } = loadGame();
  const notteItaliana = new Date(2026, 11, 22, 0, 30); // 22 dicembre, 00:30 ora locale
  assert.equal(game.todayStr(notteItaliana), "2026-12-22");
  const seraItaliana = new Date(2026, 11, 22, 23, 30); // 23:30 locale: ancora il 22
  assert.equal(game.todayStr(seraItaliana), "2026-12-22");
});

test("TASK-8 touchDay alla mezzanotte locale segna il giorno giusto", () => {
  const { game } = loadGame();
  const notte = new Date(2026, 11, 22, 0, 30);
  game.touchDay(notte);
  assert.ok(game.S.week.days.includes("2026-12-22"), `giorni segnati: ${game.S.week.days.join(",")}`);
});

test("TASK-8 il chip mostra un solo obiettivo: giorni attivi su 7", () => {
  const { sandbox, game } = loadGame();
  game.renderWeekChip();
  const html = sandbox.document.getElementById("weekChip").innerHTML;
  assert.ok(/attivi/.test(html), `il chip deve puntare ai giorni attivi: "${html}"`);
  assert.ok(!/sessioni/.test(html), `niente doppio obiettivo nel chip: "${html}"`);
});

test("TASK-8 una sessione di coppie minime conta come attivita' del giorno", () => {
  const { game } = loadGame();
  game.S.pairs["i|ɪ"] = { att: 10, ok: 7 };
  game.pSess = { att: 10, ok: 7 };
  game.endPairs();
  assert.equal(game.S.week.days.length, 1, "endPairs deve segnare il giorno");
});

test("TASK-8 il confine di settimana segue la mezzanotte locale (domenica sera -> lunedi' notte)", () => {
  const { game } = loadGame();
  let d = new Date(2026, 11, 20);
  while (d.getDay() !== 0) d.setDate(d.getDate() + 1); // la domenica piu' vicina
  const domenicaSera = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 30);
  const lunediNotte = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 30);
  assert.notEqual(game.weekNum(domenicaSera), game.weekNum(lunediNotte), "la settimana deve girare a mezzanotte locale");
  game.touchDay(lunediNotte);
  assert.ok(game.S.week.days.includes(game.todayStr(lunediNotte)), "il lunedi' a mezzanotte e mezza sta nel lunedi'");
  assert.ok(game.S.week.days.every((x) => x !== game.todayStr(domenicaSera)), "non nel giorno prima");
});

test("TASK-2 regressione: un doppione dentro una lista non entra due volte in sessione", () => {
  // difesa in profondita' del pool di buildSession: anche se una lista
  // contenesse di nuovo la stessa parola due volte (succedeva con "late"
  // in eɪ), la sessione non deve contenerla duplicata.
  const { game } = loadGame();
  game.S.settings.targets = ["eɪ"];
  for (const w of game.WORDS["eɪ"]) {
    if (w !== "late") seen(game, w, { lv: 2, dueIn: DAY, seen: 3 });
  }
  const items = game.buildSession();
  const words = [...items.map((x) => x.word)];
  assert.equal(words.filter((w) => w === "late").length, 1, '"late" entra una volta sola');
  assert.deepEqual(words.filter((w, i) => words.indexOf(w) !== i), [], "nessun doppione");
});
