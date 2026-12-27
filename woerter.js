// Selbst erstellte Wortliste. Format je Eintrag: "Wort|Hilfswort für den Impostor"
(function (root) {
  const roh = {
    essen: ['Essen & Trinken', 'Pfannkuchen|Sonntag;Spaghetti|Gabel;Wassermelone|Sommer;Popcorn|Abend;Brezel|Frühstück;Honig|Glas;Knoblauch|Küche;Eiswürfel|Getränk;Käsefondue|Winter;Sushi|Rolle;Zwiebel|Schicht;Ketchup|Flasche;Kaugummi|Tasche;Lebkuchen|Gewürz;Grillwurst|Garten;Kokosnuss|Schale;Rührei|Pfanne;Marmelade|Morgen;Limonade|Blasen;Kartoffelsalat|Schüssel'],
    tiere: ['Tiere', 'Pinguin|Süden;Igel|Herbst;Giraffe|Hals;Krake|Tiefe;Schmetterling|Verwandlung;Faultier|Ast;Papagei|Farbe;Maulwurf|Erde;Hamster|Rad;Eichhörnchen|Vorrat;Krokodil|Fluss;Biene|Fleiß;Schnecke|Regen;Fledermaus|Nacht;Kamel|Durst;Pfau|Stolz;Schildkröte|Alter;Hai|Zähne;Specht|Baum;Känguru|Sprung'],
    orte: ['Orte', 'Leuchtturm|Küste;Bibliothek|Ruhe;Flughafen|Abschied;Zoo|Ausflug;Friseursalon|Spiegel;Tankstelle|Pause;Museum|Geschichte;Schwimmbad|Handtuch;Dachboden|Staub;Bauernhof|Land;Krankenhaus|Flur;Supermarkt|Liste;Burg|Mauer;Kino|Dunkelheit;Baustelle|Lärm;Spielplatz|Sand;Bahnhof|Uhr;Vulkan|Hitze;Wüste|Weite;Fahrstuhl|Knopf'],
    berufe: ['Berufe', 'Feuerwehrmann|Einsatz;Zahnärztin|Stuhl;Pilot|Uniform;Bäckerin|Frühe;Detektiv|Rätsel;Gärtner|Schere;Richterin|Urteil;Clown|Schminke;Briefträger|Tür;Lehrerin|Tafel;Taucher|Druck;Schornsteinfeger|Glück;Astronautin|Anzug;Kellner|Tablett;Tierarzt|Praxis;Dirigentin|Takt;Schneider|Nadel;Fotografin|Licht;Fischer|Geduld;Zauberer|Ärmel'],
    alltag: ['Alltag', 'Regenschirm|Wetter;Wecker|Morgen;Zahnbürste|Bad;Staubsauger|Krach;Schlüsselbund|Tasche;Waschmaschine|Trommel;Fernbedienung|Sofa;Taschenlampe|Batterie;Kühlschrank|Kälte;Spiegel|Wand;Treppe|Stufe;Briefkasten|Schlitz;Wäscheklammer|Leine;Kopfkissen|Traum;Kerze|Stimmung;Einkaufswagen|Münze;Pflaster|Haut;Schnürsenkel|Knoten;Mülleimer|Deckel;Sonnenbrille|Gesicht'],
    freizeit: ['Freizeit & Sport', 'Trampolin|Höhe;Schach|Figur;Angeln|Stille;Karaoke|Mikrofon;Bowling|Bahn;Tischtennis|Platte;Yoga|Matte;Puzzle|Teile;Skifahren|Hang;Camping|Zelt;Minigolf|Loch;Fallschirm|Mut;Marathon|Ausdauer;Boxen|Ring;Surfen|Brett;Klettern|Seil;Schlittschuh|Eis;Drachen|Wind;Verstecken|Zählen;Lagerfeuer|Kreis'],
    reisen: ['Reisen', 'Koffer|Rollen;Reisepass|Grenze;Postkarte|Gruß;Kreuzfahrt|Deck;Stau|Geduld;Sonnenbrand|Rot;Landkarte|Falten;Hotel|Schlüssel;Wohnmobil|Freiheit;Souvenir|Erinnerung;Strandkorb|Norden;Seilbahn|Aussicht;Rucksack|Schulter;Jetlag|Müdigkeit;Reiseführer|Tipp;Hängematte|Schatten;Safari|Fernglas;Insel|Einsamkeit;Tunnel|Dunkelheit;Zollkontrolle|Nervosität'],
    feste: ['Feste & Bräuche', 'Adventskalender|Tür;Osterei|Versteck;Feuerwerk|Himmel;Hochzeit|Ring;Geburtstagstorte|Wunsch;Laternenumzug|November;Karneval|Verkleidung;Weihnachtsbaum|Nadeln;Schultüte|Anfang;Polterabend|Scherben;Luftballon|Luft;Geschenkpapier|Schleife;Nikolausstiefel|Schuh;Maibaum|Dorf;Konfetti|Boden;Schneemann|Karotte;Umzug|Kartons;Tombola|Los;Brautstrauß|Wurf;Kürbislaterne|Grinsen']
  };
  const kategorien = Object.entries(roh).map(([id, [name, liste]]) => ({
    id, name,
    woerter: liste.split(';').map(e => { const [wort, hilfe] = e.split('|'); return { wort, hilfe, kategorie: name }; })
  }));
  root.WOERTER = kategorien;
  if (typeof module !== 'undefined') module.exports = kategorien;
})(typeof window !== 'undefined' ? window : globalThis);
