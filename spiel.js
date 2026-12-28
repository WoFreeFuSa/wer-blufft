// Spielregeln ohne Oberfläche. Zufall wird übergeben, damit alles testbar bleibt.
(function (root) {
  const zufall = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
  const maxImpostors = n => (n >= 9 ? 3 : n >= 6 ? 2 : 1);

  function waehleWort(kategorien, benutzt, rnd = zufall) {
    const alle = kategorien.flatMap(k => k.woerter);
    let frei = alle.filter(w => !benutzt.includes(w.wort));
    let neuBenutzt = benutzt;
    if (!frei.length) { // alles gespielt: nur diese Kategorien wieder freigeben
      const namen = new Set(alle.map(w => w.wort));
      neuBenutzt = benutzt.filter(w => !namen.has(w));
      frei = alle;
    }
    const wort = frei[Math.floor(rnd() * frei.length)];
    return { wort, benutzt: [...neuBenutzt, wort.wort] };
  }

  function waehleImpostors(ids, anzahl, rnd = zufall) {
    const topf = [...ids], raus = [];
    while (raus.length < anzahl) raus.push(topf.splice(Math.floor(rnd() * topf.length), 1)[0]);
    return raus;
  }

  // Impostors beginnen nur halb so oft, damit der Einstieg fair bleibt.
  function waehleStart(ids, impostors, rnd = zufall) {
    const gewicht = ids.map(id => (impostors.includes(id) ? 0.5 : 1));
    let r = rnd() * gewicht.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ids.length; i++) if ((r -= gewicht[i]) < 0) return ids[i];
    return ids[ids.length - 1];
  }

  const enttarnte = (impostors, gewaehlt) => impostors.filter(id => gewaehlt.includes(id));

  // Wort erraten: nur die Impostors punkten (je 2).
  // Sonst zählt jeder Impostor für sich: entwischt 1, enttarnt 0. Alle anderen bekommen 1, wenn alle Impostors enttarnt sind.
  function punkte(ids, impostors, erwischt, wortErraten) {
    const alleEnttarnt = impostors.every(id => erwischt.includes(id));
    return Object.fromEntries(ids.map(id =>
      [id, impostors.includes(id) ? (wortErraten ? 2 : erwischt.includes(id) ? 0 : 1) : (alleEnttarnt && !wortErraten ? 1 : 0)]));
  }

  // ---------- Virtuelle Mitspieler ----------
  // Ein virtueller Impostor kennt nur, was auch ein Mensch wüsste: Hinweise und gegebenenfalls die Kategorie.
  const VAGE = ['Schön', 'Bekannt', 'Typisch', 'Beliebt', 'Erinnerung', 'Gefühl', 'Manchmal', 'Klassiker', 'Überall', 'Kindheit', 'Gewohnheit', 'Besonders', 'Moment', 'Praktisch'];
  const NAMEN = ['Kiki', 'Bruno', 'Zora', 'Pepe', 'Lotte', 'Momo', 'Rudi', 'Frieda', 'Ole', 'Wilma', 'Hugo', 'Tilda', 'Kalle', 'Mira', 'Fiete', 'Ronja'];
  const norm = s => String(s).trim().toLowerCase();
  const zieh = (l, rnd) => l[Math.floor(rnd() * l.length)];
  const passt = (w, h) => w.hinweise.some(x => norm(x) === norm(h)) || norm(w.hilfe) === norm(h) || norm(w.wort) === norm(h);
  const haeufigste = (l, rnd) => { const z = new Map(); for (const x of l) z.set(x, (z.get(x) || 0) + 1); const m = Math.max(...z.values()); return zieh([...z].filter(e => e[1] === m).map(e => e[0]), rnd); };

  // Was schließt ein Impostor aus den Hinweisen der anderen? verstehen = Chance, einen Hinweis richtig zu deuten.
  function vermute({ id, log, kategorien, kategorie }, verstehen, rnd) {
    const kats = kategorie ? kategorien.filter(k => k.name === kategorie) : kategorien, worte = [], katNamen = [];
    for (const h of log) {
      if (h.id === id || !h.wort) continue;
      const w = kats.flatMap(k => k.woerter).filter(x => passt(x, h.wort));
      if (!w.length) continue;
      if (rnd() < verstehen) worte.push(...w);
      if (rnd() < 0.6) katNamen.push(...w.map(x => x.kategorie));
    }
    const wort = worte.length ? haeufigste(worte, rnd) : null;
    return { wort, kategorie: kategorie || wort?.kategorie || (katNamen.length ? haeufigste(katNamen, rnd) : null) };
  }

  // wort ist beim Impostor null, kategorie nur gesetzt, wenn die Hilfe eingeschaltet ist
  function botHinweis(lage, rnd = zufall) {
    const { wort, log, kategorien } = lage, weg = new Set(log.filter(h => h.wort).map(h => norm(h.wort)));
    const frei = l => l.filter(x => !weg.has(norm(x))), vage = frei(VAGE);
    const nimm = l => zieh(l.length ? l : vage.length ? vage : VAGE, rnd);
    if (wort) return nimm(rnd() < 0.2 ? vage : frei(wort.hinweise));
    const v = vermute(lage, 0.35, rnd);
    if (!v.kategorie || rnd() < 0.2) return nimm(vage);
    if (v.wort && rnd() < 0.4) return nimm(frei(v.wort.hinweise));
    return nimm(frei(kategorien.find(k => k.name === v.kategorie).woerter.filter(w => w !== v.wort).flatMap(w => w.hinweise)));
  }

  function botStimme({ id, wort, log, kandidaten }, anzahl, rnd = zufall) {
    const verdacht = p => {
      if (!wort) return 0; // Impostor zeigt auf irgendwen
      const h = log.filter(x => x.id === p);
      const wert = x => (!x.wort ? 0.4 : passt(wort, x.wort) ? 0 : VAGE.some(v => norm(v) === norm(x.wort)) ? 0.35 : 0.6);
      return h.length ? h.reduce((s, x) => s + wert(x), 0) / h.length : 0.4;
    };
    return kandidaten.filter(p => p !== id).map(p => [p, verdacht(p) + rnd() * 1.4]).sort((a, b) => b[1] - a[1]).slice(0, anzahl).map(x => x[0]);
  }

  function botTipp(lage, rnd = zufall) {
    const v = vermute(lage, 0.12, rnd);
    return v.wort || zieh(lage.kategorien.filter(k => !v.kategorie || k.name === v.kategorie).flatMap(k => k.woerter), rnd);
  }

  // stimmen: je Person eine Liste. Gleichstand, wenn nicht eindeutig ist, wer auf die letzten Plätze gehört.
  function auszaehlen(stimmen, anzahl) {
    const z = new Map(); for (const id of stimmen.flat()) z.set(id, (z.get(id) || 0) + 1);
    const rang = [...z].sort((a, b) => b[1] - a[1]), grenze = rang[anzahl - 1]?.[1] ?? 0;
    if (rang.length <= anzahl || rang[anzahl][1] < grenze) return { gewaehlt: rang.slice(0, anzahl).map(e => e[0]), gleich: null };
    return { gewaehlt: null, gleich: rang.filter(e => e[1] >= grenze).map(e => e[0]) };
  }

  const api = { VAGE, NAMEN, botHinweis, botStimme, botTipp, auszaehlen, zufall, maxImpostors, waehleWort, waehleImpostors, waehleStart, enttarnte, punkte };
  root.SPIEL = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
