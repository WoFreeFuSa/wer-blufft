(() => {
  'use strict';
  const $app = document.getElementById('app'), $dialog = document.getElementById('dialog');
  const FARBEN = ['#ffd21e', '#ff8a65', '#5fe0b0', '#7cc4ff', '#ff9fd0', '#c7e84a', '#ffb03a', '#b9a5ff', '#6fe3e8', '#ff96a3', '#dcc58a', '#a8e6a1'];
  const SCHLUESSEL = 'wer-blufft-v1', MAX = 12, MIN = 3, MAX_BOTS = 4;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const neueId = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join('');

  // ---------- Speicher ----------
  const standard = { gruppen: [], benutzt: [], einst: { kategorien: WOERTER.map(k => k.id), impostors: 1, hilfe: 'keine', runden: 2, minuten: 3 } };
  let daten = laden();
  function laden() {
    try {
      const d = JSON.parse(localStorage.getItem(SCHLUESSEL)) || {};
      return { ...structuredClone(standard), ...d, einst: { ...structuredClone(standard.einst), ...d.einst } };
    } catch { return structuredClone(standard); }
  }
  function speichern() {
    try { localStorage.setItem(SCHLUESSEL, JSON.stringify(daten)); }
    catch { frage('Speichern ist in diesem Browser nicht möglich. Gruppen und Punkte gehen beim Schließen verloren.', 'Verstanden'); }
  }

  // ---------- Zustand ----------
  let gezeigt = -Infinity, ansicht = 'start', botTakt = null, gruppe = null, entwurf = null, fehler = '', r = null, uhrTakt = null;
  const farbe = id => FARBEN[gruppe.spieler.findIndex(s => s.id === id) % FARBEN.length];
  const name = id => gruppe.spieler.find(s => s.id === id).name;
  const namen = ids => new Intl.ListFormat('de').format(ids.map(name));
  const ids = () => gruppe.spieler.map(s => s.id);
  const istBot = id => !!gruppe.spieler.find(s => s.id === id).virtuell;
  const figur = (id, schlau) => blase(farbe(id), schlau, false, istBot(id));
  const lage = id => ({ id, wort: r.impostors.includes(id) ? null : r.wort, kategorie: daten.einst.hilfe === 'keine' ? null : r.wort.kategorie, log: r.log, kategorien: WOERTER.filter(k => daten.einst.kategorien.includes(k.id)) });
  const gesagt = id => r.log.filter(h => h.id === id && h.wort).map(h => h.wort).join(', ');

  function blase(f, schlau = false, lebt = false, bot = false) {
    const antenne = bot ? '<path d="M50 10V-6" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="-9" r="7" fill="currentColor"/>' : '';
    const lid = schlau ? `<path d="M22 27h25v13H22zM53 27h25v13H53z" fill="${f}"/><path d="M23 40h23M54 40h23" stroke="#17132b" stroke-width="4" stroke-linecap="round"/>` : '';
    const x = schlau ? 5 : 0;
    return `<svg viewBox="${bot ? '-8 -16 116 116' : '0 0 100 100'}" aria-hidden="true">${antenne}<path d="M32 6h36a28 28 0 0 1 28 28v18a28 28 0 0 1-28 28H48L26 96V79A28 28 0 0 1 4 52V34A28 28 0 0 1 32 6z" fill="${f}"/><ellipse cx="35" cy="42" rx="11" ry="14" fill="#fff"/><ellipse cx="65" cy="42" rx="11" ry="14" fill="#fff"/><g fill="#17132b" ${lebt ? 'class="blick"' : ''}><circle cx="${35 + x}" cy="45" r="6"/><circle cx="${65 + x}" cy="45" r="6"/></g>${lid}</svg>`;
  }
  // Schrift verkleinern, damit lange Namen und Wörter nicht mitten im Wort umbrechen
  const passend = (t, max, platz) => `style="font-size:${Math.min(max, Math.floor(platz / Math.max(...t.split(/[\s-]+/).map(w => w.length))))}px"`;
  const kopf = (links, rechts = '') => `<header class="kopf">${links}<span>${rechts}</span></header>`;
  const abbruch = '<button data-tun="abbrechen">Beenden</button>';

  // ---------- Ansichten ----------
  const V = {
    start: () => `<section class="bild start"><div class="inhalt">
      <div class="schwarm">${[0, 1, 2, 3, 4, 5].map(i => `<div style="--i:${i}">${blase(i === 4 ? '#ff6b4a' : '#ffd21e', i === 4, i === 4)}</div>`).join('')}</div>
      <h1>Wer blufft?</h1><p class="text">Alle kennen das Wort. Fast alle.</p>
      ${daten.gruppen.length ? `<h2>Wer spielt heute?</h2><div class="gruppen">${daten.gruppen.map(g => `<div class="gruppe"><button class="waehlen" data-tun="gruppe" data-id="${g.id}"><b>${esc(g.name)}</b><span>${esc(g.spieler.map(s => s.name).join(', '))}</span></button><button class="bearbeiten" data-tun="bearbeiten" data-id="${g.id}" aria-label="${esc(g.name)} bearbeiten">Ändern</button></div>`).join('')}</div>` : ''}
      </div><div class="fuss"><button class="knopf gelb" data-tun="neu">Neue Gruppe</button><button class="knopf leise" data-tun="anleitung">So geht’s</button></div></section>`,

    anleitung: () => `<section class="bild anleitung">${kopf('<button data-tun="start">Zurück</button>')}<div class="inhalt"><h1>So geht’s</h1><ol>
      <li>Reicht das Gerät herum. Alle sehen dasselbe Wort, nur der Impostor nicht.</li>
      <li>Sagt reihum je ein Wort, das zum geheimen Wort passt. Zu deutlich hilft dem Impostor, zu vage macht verdächtig.</li>
      <li>Diskutiert. Zeigt dann bei drei gleichzeitig auf eine Person.</li>
      <li>Nach der Auflösung darf der Impostor das Wort einmal raten.</li></ol>
      <h2>Virtuelle Mitspieler</h2><p>Bis zu vier Figuren mit Antenne spielen mit. Sie geben Hinweise, stimmen ab und können Impostor sein. Mit zwei von ihnen kannst du auch allein spielen.</p>
      <h2>Punkte</h2><p>Impostor enttarnt: <b>1 Punkt</b> für alle anderen.</p><p>Impostor entwischt: <b>1 Punkt</b> für den Impostor.</p><p>Impostor errät das Wort: <b>2 Punkte</b> für ihn, die anderen gehen leer aus.</p><p class="text">Bei mehreren Impostors zählt jeder für sich: Wer enttarnt wird, bekommt nichts, wer entwischt, 1 Punkt. Die anderen punkten nur, wenn alle enttarnt sind. Zum Raten habt ihr zusammen einen Versuch.</p></div></section>`,

    gruppe: () => `<section class="bild">${kopf('<button data-tun="start">Zurück</button>', `${entwurf.spieler.length} von ${MAX}`)}<div class="inhalt"><h1>Wer ist dabei?</h1>
      <label class="feld" for="gname">Name der Gruppe</label><input type="text" id="gname" maxlength="24" value="${esc(entwurf.name)}" autocomplete="off">
      <h2>Spieler</h2><ul class="spielerliste">${entwurf.spieler.map((s, i) => `<li>${blase(FARBEN[i], false, false, s.virtuell)}<input type="text" data-spieler="${s.id}" maxlength="14" value="${esc(s.name)}" aria-label="Name ${s.virtuell ? 'virtueller Mitspieler' : `Spieler ${i + 1}`}" autocomplete="off"><button class="rund" data-tun="entfernen" data-id="${s.id}" aria-label="${esc(s.name)} entfernen">×</button></li>`).join('')}</ul>
      ${entwurf.spieler.length < MAX ? `<form class="neu" id="neu"><input type="text" id="nname" maxlength="14" placeholder="Name eingeben" aria-label="Neuer Spieler" autocomplete="off"><button class="knopf">Dazu</button></form>` : ''}
      ${entwurf.spieler.length < MAX && entwurf.spieler.filter(s => s.virtuell).length < MAX_BOTS ? '<button class="knopf leise botneu" data-tun="bot">Virtuellen Mitspieler dazu</button><p class="klein text">Bis zu vier. Den Namen könnt ihr ändern.</p>' : ''}
      <p class="fehler" role="alert">${esc(fehler)}</p>
      ${daten.gruppen.some(g => g.id === entwurf.id) ? '<button class="loeschen" data-tun="loeschen">Gruppe löschen</button>' : ''}
      </div><div class="fuss"><button class="knopf" data-tun="sichern">Speichern und weiter</button></div></section>`,

    einstellungen: () => {
      const e = daten.einst, n = gruppe.spieler.length, max = SPIEL.maxImpostors(n);
      const wahl = (feld, liste) => `<div class="wahl">${liste.map(([w, t, aus]) => `<button data-tun="setze" data-feld="${feld}" data-wert="${w}" aria-pressed="${String(Math.min(feld === 'impostors' ? max : 99, e[feld]) || e[feld]) === String(w)}" ${aus ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
      return `<section class="bild einstellungen">${kopf('<button data-tun="start">Zurück</button>', esc(gruppe.name))}<div class="inhalt"><h1>Eure Runde</h1>
      <h2>Kategorien</h2><div class="wahl">${WOERTER.map(k => `<button data-tun="kategorie" data-id="${k.id}" aria-pressed="${e.kategorien.includes(k.id)}">${esc(k.name)}</button>`).join('')}</div>
      <h2>Impostors</h2>${wahl('impostors', [[1, '1'], [2, '2', max < 2], [3, '3', max < 3]])}${max < 3 ? `<p class="klein text">${max < 2 ? 'Zwei ab 6 Spielern, drei ab 9.' : 'Drei ab 9 Spielern.'}</p>` : ''}
      <h2>Hilfe für den Impostor</h2>${wahl('hilfe', [['keine', 'Keine'], ['kategorie', 'Kategorie'], ['wort', 'Hilfswort']])}
      <h2>Hinweisrunden</h2>${wahl('runden', [[1, '1'], [2, '2'], [3, '3']])}
      <h2>Diskussion</h2>${wahl('minuten', [[0, 'Ohne Zeit'], [1, '1 Min.'], [3, '3 Min.'], [5, '5 Min.']])}
      </div><div class="fuss"><button class="knopf" data-tun="runde">Los geht’s</button></div></section>`;
    },

    weitergeben: () => { const id = r.menschen[r.dran]; return `<section class="bild weitergeben" style="--grund:${farbe(id)}">${kopf(abbruch, `${r.dran + 1} von ${r.menschen.length}`)}<div class="inhalt mitte">${r.neuVerteilt && !r.dran ? '<p class="hinweis">Neuer Begriff! Alle schauen noch einmal nach.</p>' : ''}${blase('#fff')}<p style="margin-top:18px">Gib das Gerät an</p><div class="riesig" ${passend(name(id), 76, 640)}>${esc(name(id))}</div></div><div class="fuss"><button class="knopf" data-tun="karte">Ich bin ${esc(name(id))}</button></div></section>`; },

    karte: () => { const id = r.menschen[r.dran]; return `<section class="bild" style="--grund:${farbe(id)}">${kopf(abbruch, esc(name(id)))}<div class="inhalt"><button class="karte" id="karte" aria-live="polite">${karteZu()}</button></div><div class="fuss"><button class="knopf" data-tun="gesehen" id="gesehen" disabled>${r.solo ? 'Gemerkt, los geht’s' : 'Gemerkt, weitergeben'}</button><button class="knopf leise" data-tun="unbekannt" id="unbekannt" disabled>Kenn ich nicht</button></div></section>`; },

    hinweise: () => { const i = r.reihe.indexOf(r.start), folge = [...r.reihe.slice(i), ...r.reihe.slice(0, i)]; return `<section class="bild gelbbild">${kopf(abbruch, `${daten.einst.runden} ${daten.einst.runden === 1 ? 'Runde' : 'Runden'} reihum`)}<div class="inhalt zentriert"><p>Den ersten Hinweis gibt</p><div class="riesig" ${passend(name(r.start), 76, 640)}>${esc(name(r.start))}</div><p class="text">Jeder sagt genau ein Wort. Das ist die Reihenfolge:</p><ol class="reihe">${folge.map(id => `<li>${esc(name(id))}</li>`).join('')}</ol></div><div class="fuss"><button class="knopf" data-tun="diskussion">Alle Hinweise sind raus</button></div></section>`; },

    gespraech: () => {
      const id = zugVon(), n = r.folge.length, runde = Math.min(daten.einst.runden, Math.floor(r.log.length / n) + 1), dran = id && !istBot(id);
      const zeile = (p, t, neu) => `<li class="${neu ? 'neu-gesagt' : ''}">${figur(p)}<div><b>${esc(name(p))}</b>${t}</div></li>`;
      return `<section class="bild gespraech">${kopf(abbruch, `Runde ${runde} von ${daten.einst.runden}`)}<div class="inhalt"><h1>Hinweise</h1><ol class="chat" aria-live="polite">${r.log.map((h, i) => zeile(h.id, `<span>${h.wort ? esc(h.wort) : '<i>laut gesagt</i>'}</span>`, i === r.log.length - 1)).join('')}${id && !dran ? zeile(id, '<span class="tippt" aria-label="überlegt"><i></i><i></i><i></i></span>') : ''}</ol></div>
      <div class="fuss">${dran ? `<form id="hinweisform"><label for="hinweis"><b>${r.solo ? 'Du bist dran' : `${esc(name(id))}, sag dein Wort laut`}</b>${r.solo ? '' : '<br><span class="klein">Eintippen hilft den virtuellen Mitspielern.</span>'}</label><div class="neu"><input type="text" id="hinweis" maxlength="20" placeholder="Dein Hinweis" autocomplete="off"><button class="knopf">Weiter</button></div></form>` : id ? '<button class="knopf" disabled>Moment …</button>' : `<button class="knopf" data-tun="${r.solo ? 'abstimmen' : 'diskussion'}">${r.solo ? 'Zur Abstimmung' : 'Alle Hinweise sind raus'}</button>`}</div></section>`;
    },

    diskussion: () => `<section class="bild korallbild">${kopf(abbruch)}<div class="inhalt mitte"><h1>Wer war’s?</h1>${daten.einst.minuten ? `<div class="uhr" style="margin-top:26px"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle class="rest" id="rest" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="100"/></svg><div class="riesig" id="zeit" role="timer"></div></div><div class="zeitknoepfe"><button class="knopf leise" data-tun="pause" id="pause">Pause</button><button class="knopf leise" data-tun="mehr">+30 Sek.</button></div>` : '<p class="text">Fragt nach, zweifelt, verteidigt euch.</p>'}${spuren()}</div><div class="fuss"><button class="knopf" data-tun="abstimmen">Zur Abstimmung</button></div></section>`,

    abstimmung: () => { const k = r.impostors.length, fertig = r.verdacht.length === k && (r.solo || !r.bots.length || r.stimmen), ich = r.solo && r.menschen[0], zahl = id => Object.values(r.stimmen || {}).flat().filter(x => x === id).length; return `<section class="bild minzbild">${kopf(abbruch, k > 1 ? `${r.verdacht.length} von ${k} gewählt` : '')}<div class="inhalt"><h1>${r.stichwahl ? 'Stichwahl!' : 'Eins, zwei, drei!'}</h1><p class="text">${r.solo ? (r.stichwahl ? 'Gleichstand! Wähle noch einmal.' : 'Wen verdächtigst du? Die anderen stimmen gleichzeitig ab.') + (k > 1 ? ` Wähle ${k}.` : '') : (r.stichwahl ? 'Zeigt noch einmal, nur auf die Personen mit gleich vielen Stimmen.' : 'Zeigt alle gleichzeitig.') + (r.bots.length ? (r.stimmen ? ' Die Stimmen der virtuellen Mitspieler stehen dabei, zählt sie mit.' : ' Deckt danach die virtuellen Stimmen auf.') : '')} ${r.solo ? '' : k > 1 ? `Tippt dann die ${k} Personen mit den meisten Stimmen an.${r.stichwahl ? ' Bei erneutem Gleichstand nur die, die eindeutig gewählt sind.' : ''}` : 'Tippt dann an, wer die meisten Stimmen hat.'}</p><div class="verdacht">${r.kandidaten.filter(id => id !== ich).map(id => `<button data-tun="verdacht" data-id="${id}" aria-pressed="${r.verdacht.includes(id)}">${figur(id)}${esc(name(id))}${r.bots.length && gesagt(id) ? `<small>${esc(gesagt(id))}</small>` : ''}${!r.solo && zahl(id) ? `<em>${zahl(id)} virtuelle ${zahl(id) > 1 ? 'Stimmen' : 'Stimme'}</em>` : ''}</button>`).join('')}</div></div><div class="fuss">${r.bots.length && !r.solo && !r.stimmen ? '<button class="knopf" data-tun="botstimmen">Virtuelle Stimmen zeigen</button>' : `<button class="knopf" data-tun="aufloesen" ${fertig ? '' : 'disabled'}>${r.solo ? 'Abstimmen' : 'Auflösen'}</button>${r.solo ? '' : `<button class="knopf leise" data-tun="gleichstand">${r.stichwahl ? 'Wieder Gleichstand' : 'Gleichstand'}</button>`}`}</div></section>`; },

    aufloesung: () => { const viele = r.impostors.length > 1, nurBots = r.impostors.every(istBot), treffer = r.tipp === r.wort; return `<section class="bild ${r.enttarnt ? 'minzbild' : 'korallbild'}">${kopf(abbruch)}<div class="inhalt mitte"><div class="taeter ${viele ? 'viele' : ''}">${r.impostors.map(id => `<div>${figur(id, true)}${viele ? `${esc(name(id))}<small>${r.erwischt.includes(id) ? 'enttarnt' : 'entwischt'}</small>` : ''}</div>`).join('')}</div><h1>${r.enttarnt ? (viele ? 'Alle enttarnt!' : 'Enttarnt!') : r.erwischt.length ? 'Nicht alle enttarnt!' : 'Entwischt!'}</h1>${viele ? '' : `<p class="text">Der Impostor war <b>${esc(namen(r.impostors))}</b>.</p>`}${r.solo ? `<ul class="spuren">${stimmenText()}</ul>` : ''}
      ${r.wortOffen ? `<div class="zettel"><p>Das Wort war</p><div class="wort" ${passend(r.wort.wort, 40, 540)}>${esc(r.wort.wort)}</div></div><p class="text">${nurBots ? `${esc(name(r.impostors[0]))} tippt auf <b>${esc(r.tipp.wort)}</b>. ${treffer ? 'Richtig!' : 'Falsch!'}` : `<b>${r.solo ? 'Hast du' : viele ? 'Haben sie' : 'Hat der Impostor'} es erraten?</b>`}</p>` : nurBots ? `<p class="text">${esc(name(r.impostors[0]))} darf das geheime Wort noch raten.</p>` : `<p class="text">${viele ? 'Ihr habt zusammen einen Versuch. Sagt laut' : 'Du hast einen Versuch. Sag laut'}, wie das geheime Wort heißt.</p>`}</div>
      <div class="fuss">${nurBots ? (r.wortOffen ? `<button class="knopf" data-tun="erraten" data-wert="${+treffer}">Zu den Punkten</button>` : '<button class="knopf" data-tun="bottipp">Tipp aufdecken</button>') : r.wortOffen ? '<button class="knopf" data-tun="erraten" data-wert="1">Ja, erraten</button><button class="knopf leise" data-tun="erraten" data-wert="0">Nein, falsch</button>' : '<button class="knopf" data-tun="wortzeigen">Tipp steht, Wort zeigen</button>'}</div></section>`; },

    punkte: () => {
      const p = gruppe.punkte, max = Math.max(1, ...Object.values(p)), liste = [...gruppe.spieler].sort((a, b) => p[b.id] - p[a.id]);
      const titel = !r.enttarnt && r.erraten ? 'Perfekt geblufft!' : r.enttarnt && r.erraten ? 'Erwischt, aber schlau!' : r.enttarnt ? 'Die Gruppe punktet!' : r.erwischt.length ? 'Nicht alle enttarnt!' : 'Entwischt!';
      const viele = r.impostors.length > 1, text = r.erraten ? `Wort erraten: Nur ${viele ? 'die Impostors punkten' : 'der Impostor punktet'}.` : r.enttarnt ? `${namen(r.impostors)} enttarnt, Wort nicht erraten.` : r.erwischt.length ? `${namen(r.erwischt)} enttarnt: keine Punkte. ${namen(r.impostors.filter(id => !r.erwischt.includes(id)))} entwischt: ${r.impostors.length - r.erwischt.length > 1 ? 'je ' : ''}1 Punkt.` : `${namen(r.impostors)} entwischt, Wort nicht erraten.`;
      return `<section class="bild punkte">${kopf('<button data-tun="start">Zum Start</button>', esc(gruppe.name))}<div class="inhalt"><h1>${titel}</h1>${text ? `<p class="text">${esc(text)}</p>` : ''}<ol class="tabelle">${liste.map(s => `<li style="--farbe:${farbe(s.id)}"><i class="balken" style="--breite:${p[s.id] / max * 100}%"></i>${blase('#fff', r.impostors.includes(s.id), false, s.virtuell)}<span class="name">${esc(s.name)}</span>${r.plus[s.id] ? `<span class="plus">+${r.plus[s.id]}</span>` : ''}<span class="summe">${p[s.id]}</span></li>`).join('')}</ol></div><div class="fuss"><button class="knopf gelb" data-tun="runde">Nächste Runde</button><button class="knopf leise" data-tun="nullen">Punkte auf null</button></div></section>`;
    }
  };

  function zeige(v, rollen = true) {
    const alt = rollen ? 0 : $app.querySelector('.inhalt')?.scrollTop || 0;
    clearInterval(uhrTakt); clearTimeout(botTakt);
    if (rollen) gezeigt = performance.now();
    ansicht = v; $app.innerHTML = V[v]();
    $app.querySelector('.inhalt').scrollTop = alt;
    if (v === 'karte') karteVerbinden();
    if (v === 'diskussion' && daten.einst.minuten) { uhrTakt = setInterval(ticken, 250); ticken(); }
  }

  // ---------- Karte ----------
  const karteZu = () => `${blase('#ffd21e')}<span class="wort">Halten zum Aufdecken</span><span>Schau dich um. Guckt keiner?</span>`;
  function karteAuf() {
    const imp = r.impostors.includes(r.menschen[r.dran]), h = daten.einst.hilfe, w = r.wort;
    const zeile = h === 'keine' ? (imp ? 'Lass dir nichts anmerken.' : 'Verrate nicht zu viel.')
      : h === 'wort' && imp ? `Hilfswort: ${w.hilfe}` : `Kategorie: ${w.kategorie}`;
    return `<span>${imp ? 'Du bist der' : 'Das Wort ist'}</span><span class="wort" ${passend(imp ? 'Impostor' : w.wort, 46, 570)}>${esc(imp ? 'Impostor' : w.wort)}</span><span>${esc(zeile)}</span>`;
  }
  let karteSetzen = () => {};
  function karteVerbinden() {
    const k = document.getElementById('karte'); let offen = false, zeigerZeit = -Infinity;
    karteSetzen = an => {
      if (an === offen || !k.isConnected) return;
      offen = an; k.classList.toggle('offen', an); k.innerHTML = an ? karteAuf() : karteZu();
      if (an) for (const b of ['gesehen', 'unbekannt']) document.getElementById(b).disabled = false;
    };
    k.addEventListener('pointerdown', e => { if (e.button === 0) { zeigerZeit = Infinity; k.setPointerCapture(e.pointerId); karteSetzen(true); } });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) k.addEventListener(t, () => { if (zeigerZeit === Infinity) zeigerZeit = performance.now(); karteSetzen(false); });
    k.addEventListener('contextmenu', e => e.preventDefault());
    k.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); karteSetzen(true); } });
    k.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); karteSetzen(false); } });
    // Bildschirmleser lösen nur "click" ohne Zeiger aus: dann umschalten
    // (ein Klick direkt nach dem Loslassen des Fingers darf die Karte nie wieder öffnen)
    k.addEventListener('click', e => { if (e.detail === 0 && performance.now() - zeigerZeit > 800) karteSetzen(!offen); });
  }
  const verdecken = () => karteSetzen(false);
  window.addEventListener('blur', verdecken);
  document.addEventListener('visibilitychange', verdecken);

  // ---------- Uhr ----------
  function ticken() {
    const rest = Math.max(0, r.pause ?? r.ende - Date.now()), s = Math.ceil(rest / 1000);
    document.getElementById('zeit').textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Stopp!';
    document.getElementById('rest').style.strokeDashoffset = 100 - Math.min(100, rest / r.dauer * 100);
  }

  // ---------- Ablauf ----------
  function neueRunde(neuVerteilt = false) {
    const e = daten.einst, kats = WOERTER.filter(k => e.kategorien.includes(k.id));
    const { wort, benutzt } = SPIEL.waehleWort(kats, daten.benutzt);
    daten.benutzt = benutzt; speichern();
    const reihe = ids(), impostors = SPIEL.waehleImpostors(reihe, Math.min(e.impostors, SPIEL.maxImpostors(reihe.length)));
    r = { wort, reihe, impostors, start: SPIEL.waehleStart(reihe, impostors), dran: 0, verdacht: [], stichwahl: false, wortOffen: false, neuVerteilt };
    r.menschen = reihe.filter(id => !istBot(id)); r.bots = reihe.filter(istBot); r.solo = r.menschen.length === 1;
    const i = reihe.indexOf(r.start); r.folge = [...reihe.slice(i), ...reihe.slice(0, i)]; r.log = []; r.kandidaten = reihe;
    zeige(r.solo ? 'karte' : 'weitergeben'); // allein gibt es niemanden, vor dem man die Karte verstecken müsste
  }

  // ---------- Gespräch mit virtuellen Mitspielern ----------
  const zugVon = () => (r.log.length < r.folge.length * daten.einst.runden ? r.folge[r.log.length % r.folge.length] : null);
  function weiterImGespraech() {
    zeige('gespraech');
    const i = $app.querySelector('.inhalt'); i.scrollTop = i.scrollHeight;
    const id = zugVon();
    if (id && istBot(id)) botTakt = setTimeout(() => { r.log.push({ id, wort: SPIEL.botHinweis(lage(id)) }); weiterImGespraech(); }, 1100);
    else document.getElementById('hinweis')?.focus({ preventScroll: true });
  }
  function hinweisGesagt() {
    const wort = document.getElementById('hinweis').value.trim();
    if (!wort && r.solo) { document.getElementById('hinweis').focus(); return; }
    r.log.push({ id: zugVon(), wort: wort || null }); weiterImGespraech();
  }
  const botsStimmen = () => { r.stimmen = Object.fromEntries(r.bots.map(id => [id, SPIEL.botStimme({ ...lage(id), kandidaten: r.kandidaten }, r.impostors.length)])); };
  function soloAuszaehlen() {
    const ich = r.menschen[0]; botsStimmen(); r.stimmen[ich] = r.verdacht;
    const { gewaehlt, gleich } = SPIEL.auszaehlen(Object.values(r.stimmen), r.impostors.length);
    if (gewaehlt) { r.verdacht = gewaehlt; return loese(gewaehlt); }
    if (r.stichwahl) return loese([]);
    r.stichwahl = true; r.verdacht = []; r.kandidaten = r.reihe.filter(id => gleich.includes(id)); zeige('abstimmung');
  }
  const stimmenText = () => Object.entries(r.stimmen || {}).map(([id, l]) => `<li><b>${esc(name(id))}</b> für ${esc(namen(l))}</li>`).join('');
  const spuren = () => (r.bots.length ? `<ul class="spuren">${r.reihe.filter(gesagt).map(id => `<li><b>${esc(name(id))}</b> ${esc(gesagt(id))}</li>`).join('')}</ul>` : '');
  function loese(gewaehlt) {
    r.erwischt = SPIEL.enttarnte(r.impostors, gewaehlt); r.enttarnt = r.erwischt.length === r.impostors.length;
    zeige('aufloesung');
  }

  function entwurfLesen() {
    entwurf.name = document.getElementById('gname').value;
    for (const i of $app.querySelectorAll('[data-spieler]')) entwurf.spieler.find(s => s.id === i.dataset.spieler).name = i.value;
  }
  function spielerDazu() {
    const feld = document.getElementById('nname'), n = feld?.value.trim();
    if (!n) return true;
    if (entwurf.spieler.some(s => s.name.trim().toLowerCase() === n.toLowerCase())) { fehler = `${n} ist schon dabei.`; return false; }
    entwurf.spieler.push({ id: neueId(), name: n }); fehler = ''; return true;
  }

  function frage(text, ja, dann = () => {}) {
    document.getElementById('dialog-text').textContent = text;
    document.getElementById('dialog-ja').textContent = ja;
    $dialog.returnValue = ''; $dialog.onclose = () => { if ($dialog.returnValue === 'ja') dann(); };
    if (!$dialog.open) $dialog.showModal();
  }
  $dialog.addEventListener('click', e => { const w = e.target.dataset?.dialog; if (w) $dialog.close(w); });

  const TUN = {
    start: () => { gruppe = entwurf = r = null; fehler = ''; zeige('start'); },
    anleitung: () => zeige('anleitung'),
    neu: () => { entwurf = { id: neueId(), name: '', spieler: [], punkte: {} }; fehler = ''; zeige('gruppe'); document.getElementById('nname').focus(); },
    bearbeiten: d => { entwurf = structuredClone(daten.gruppen.find(g => g.id === d.id)); fehler = ''; zeige('gruppe'); },
    gruppe: d => { gruppe = daten.gruppen.find(g => g.id === d.id); zeige('einstellungen'); },
    bot: () => {
      entwurfLesen(); if (!spielerDazu()) return zeige('gruppe', false);
      const da = entwurf.spieler.map(s => s.name.trim().toLowerCase()), frei = SPIEL.NAMEN.filter(n => !da.includes(n.toLowerCase()));
      if (entwurf.spieler.length < MAX) entwurf.spieler.push({ id: neueId(), name: frei[Math.floor(SPIEL.zufall() * frei.length)], virtuell: true });
      fehler = ''; zeige('gruppe', false);
    },
    entfernen: d => { entwurfLesen(); entwurf.spieler = entwurf.spieler.filter(s => s.id !== d.id); fehler = ''; zeige('gruppe', false); },
    loeschen: () => frage(`„${entwurf.name}“ mit allen Punkten löschen?`, 'Löschen', () => { daten.gruppen = daten.gruppen.filter(g => g.id !== entwurf.id); speichern(); TUN.start(); }),
    sichern: () => {
      entwurfLesen();
      const ok = spielerDazu(), n = entwurf.spieler.map(s => (s.name = s.name.trim()).toLowerCase());
      if (ok) fehler = n.length && entwurf.spieler.every(s => s.virtuell) ? 'Mindestens ein echter Mensch muss mitspielen.' : n.includes('') ? 'Bitte jedem Spieler einen Namen geben.' : new Set(n).size < n.length ? 'Ein Name kommt doppelt vor.' : n.length < MIN ? `Es fehlen noch Mitspieler, mindestens ${MIN}. Virtuelle zählen mit.` : '';
      if (fehler) { zeige('gruppe', false); $app.querySelector('.fehler').scrollIntoView({ block: 'center' }); return; }
      entwurf.name = entwurf.name.trim() || `Gruppe ${daten.gruppen.length + 1}`;
      entwurf.punkte = Object.fromEntries(entwurf.spieler.map(s => [s.id, entwurf.punkte[s.id] || 0]));
      const i = daten.gruppen.findIndex(g => g.id === entwurf.id);
      if (i < 0) daten.gruppen.unshift(entwurf); else daten.gruppen[i] = entwurf;
      gruppe = entwurf; speichern(); zeige('einstellungen');
    },
    setze: d => { daten.einst[d.feld] = d.feld === 'hilfe' ? d.wert : +d.wert; speichern(); zeige('einstellungen', false); },
    kategorie: d => {
      const k = daten.einst.kategorien, neu = k.includes(d.id) ? k.filter(x => x !== d.id) : [...k, d.id];
      if (neu.length) { daten.einst.kategorien = neu; speichern(); } // eine Kategorie bleibt immer aktiv
      zeige('einstellungen', false);
    },
    runde: () => neueRunde(),
    // Wort UND Impostor neu auslosen: sonst wüssten alle, dass die fragende Person nicht der Impostor ist.
    unbekannt: () => frage('Neuen Begriff nehmen? Alle Karten werden neu verteilt, auch der Impostor wird neu ausgelost.', 'Neu verteilen', () => neueRunde(true)),
    abbrechen: () => frage('Runde beenden? Diese Runde zählt dann nicht.', 'Beenden', () => TUN.start()),
    karte: () => zeige('karte'),
    gesehen: () => { r.dran++; if (r.dran < r.menschen.length) zeige('weitergeben'); else if (r.bots.length) weiterImGespraech(); else zeige('hinweise'); },
    diskussion: () => { r.dauer = daten.einst.minuten * 60000; r.ende = Date.now() + r.dauer; r.pause = null; zeige('diskussion'); },
    pause: () => {
      if (r.pause === null) r.pause = Math.max(0, r.ende - Date.now()); else { r.ende = Date.now() + r.pause; r.pause = null; }
      document.getElementById('pause').textContent = r.pause === null ? 'Pause' : 'Weiter'; ticken();
    },
    mehr: () => { if (r.pause !== null) r.pause += 30000; else r.ende = Math.max(r.ende, Date.now()) + 30000; ticken(); },
    abstimmen: () => zeige('abstimmung'),
    verdacht: d => {
      const k = r.impostors.length;
      r.verdacht = r.verdacht.includes(d.id) ? r.verdacht.filter(x => x !== d.id) : [...r.verdacht, d.id].slice(-k);
      zeige('abstimmung', false);
    },
    gleichstand: () => { if (r.stichwahl) return loese(r.impostors.length > 1 ? r.verdacht : []); r.stichwahl = true; r.verdacht = []; zeige('abstimmung'); },
    aufloesen: () => (r.solo ? soloAuszaehlen() : loese(r.verdacht)),
    botstimmen: () => { botsStimmen(); zeige('abstimmung', false); },
    bottipp: () => { r.tipp = SPIEL.botTipp(lage(r.impostors[0])); r.wortOffen = true; zeige('aufloesung'); },
    wortzeigen: () => { r.wortOffen = true; zeige('aufloesung'); },
    erraten: d => {
      if (r.plus) return; // jede Runde zählt genau einmal
      r.erraten = d.wert === '1'; r.plus = SPIEL.punkte(r.reihe, r.impostors, r.erwischt, r.erraten);
      for (const id of r.reihe) gruppe.punkte[id] += r.plus[id];
      speichern(); zeige('punkte');
    },
    nullen: () => frage('Alle Punkte dieser Gruppe auf null setzen?', 'Auf null', () => { for (const id of ids()) gruppe.punkte[id] = 0; r.plus = {}; speichern(); zeige('punkte'); })
  };

  $app.addEventListener('click', e => {
    const b = e.target.closest('[data-tun]');
    if (!b || b.disabled || performance.now() - gezeigt < 350) return; // Doppeltipp darf keinen Bildschirm überspringen
    const { tun, id, wert } = b.dataset;
    TUN[tun](b.dataset);
    // Tastaturfokus nach dem Neuzeichnen erhalten
    if (['setze', 'kategorie', 'verdacht'].includes(tun)) [...$app.querySelectorAll(`[data-tun="${tun}"]`)].find(x => x.dataset.id === id && x.dataset.wert === wert && x.dataset.feld === b.dataset.feld)?.focus({ preventScroll: true });
  });
  $app.addEventListener('submit', e => {
    e.preventDefault(); if (e.target.id === 'hinweisform') return hinweisGesagt();
    entwurfLesen(); const ok = spielerDazu(), v = document.getElementById('nname').value;
    zeige('gruppe', false);
    const f = document.getElementById('nname');
    if (f) { if (!ok) f.value = v; f.focus(); f.scrollIntoView({ block: 'center' }); }
  });

  zeige('start');

  // Veröffentlichte Version: nach dem ersten Laden auch ohne Internet spielbar
  if (window.WEB_VERSION && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
