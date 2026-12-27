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

  const enttarnt = (impostors, verdacht) => impostors.every(id => verdacht.includes(id));

  // Wort erraten: nur die Impostors punkten (je 2). Sonst: entwischt 1 je Impostor, enttarnt 1 für alle anderen.
  function punkte(ids, impostors, istEnttarnt, wortErraten) {
    return Object.fromEntries(ids.map(id =>
      [id, impostors.includes(id) ? (wortErraten ? 2 : istEnttarnt ? 0 : 1) : (istEnttarnt && !wortErraten ? 1 : 0)]));
  }

  const api = { zufall, maxImpostors, waehleWort, waehleImpostors, waehleStart, enttarnt, punkte };
  root.SPIEL = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
