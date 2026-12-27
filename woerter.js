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
  // Hinweise, aus denen virtuelle Mitspieler wählen. Format: "Wort:Hinweis,Hinweis,…"
  const hinweise = Object.fromEntries(`
Pfannkuchen:Teig,Wenden,Apfelmus,Rund,Flach,Zucker,Eier,Stapel
Spaghetti:Lang,Tomate,Italien,Wickeln,Topf,Parmesan,Nudel,Kleckern
Wassermelone:Kerne,Grün,Saftig,Schwer,Scheibe,Erfrischung,Rot,Picknick
Popcorn:Mais,Film,Knallen,Eimer,Salzig,Süß,Leicht,Knabbern
Brezel:Lauge,Bayern,Salz,Verschlungen,Bäcker,Butter,Braun,Knusprig
Honig:Klebrig,Gold,Bienen,Süß,Tee,Imker,Zäh,Löffel
Knoblauch:Zehe,Geruch,Vampir,Scharf,Knolle,Presse,Atem,Aroma
Eiswürfel:Kalt,Schmelzen,Klirren,Cola,Gefrierfach,Eckig,Wasser,Cocktail
Käsefondue:Schweiz,Brot,Topf,Schmelzen,Silvester,Spieß,Gemeinsam,Fäden
Sushi:Japan,Fisch,Reis,Stäbchen,Roh,Algen,Sojasoße,Wasabi
Zwiebel:Weinen,Schälen,Ringe,Scharf,Schneiden,Gemüse,Knolle,Rösten
Ketchup:Tomate,Pommes,Rot,Soße,Schütteln,Klecks,Süßlich,Grillen
Kaugummi:Blase,Kleben,Minze,Zäh,Automat,Schuhsohle,Kiefer,Schule
Lebkuchen:Weihnachten,Zimt,Nürnberg,Herz,Haus,Braun,Glasur,Advent
Grillwurst:Senf,Kohle,Rauch,Brötchen,Sommer,Fleisch,Zange,Stadion
Kokosnuss:Palme,Hart,Milch,Tropen,Knacken,Strand,Weiß,Rund
Rührei:Gelb,Frühstück,Huhn,Schnittlauch,Speck,Locker,Hotel,Schnell
Marmelade:Erdbeere,Brötchen,Glas,Süß,Kochen,Obst,Aufstrich,Oma
Limonade:Zitrone,Süß,Sprudel,Durst,Strohhalm,Kinder,Kalt,Flasche
Kartoffelsalat:Grillfest,Mayonnaise,Würstchen,Beilage,Heiligabend,Gurke,Kalt,Streit
Pinguin:Eis,Frack,Watscheln,Vogel,Fisch,Kolonie,Kälte,Schwarzweiß
Igel:Stacheln,Laub,Winterschlaf,Kugel,Garten,Klein,Nachtaktiv,Schnauze
Giraffe:Lang,Afrika,Flecken,Blätter,Hoch,Savanne,Zoo,Überblick
Krake:Acht,Arme,Tinte,Meer,Saugnapf,Klug,Weich,Tentakel
Schmetterling:Flügel,Raupe,Bunt,Blume,Leicht,Bauch,Sommer,Flattern
Faultier:Langsam,Schlafen,Hängen,Regenwald,Krallen,Gemütlich,Baum,Müde
Papagei:Sprechen,Bunt,Pirat,Federn,Schnabel,Käfig,Tropen,Nachplappern
Maulwurf:Blind,Hügel,Rasen,Graben,Tunnel,Schwarz,Unterirdisch,Schaufel
Hamster:Backen,Käfig,Klein,Laufen,Haustier,Körner,Nachts,Pelzig
Eichhörnchen:Nuss,Klettern,Buschig,Rot,Park,Vergessen,Flink,Schwanz
Krokodil:Zähne,Schuppen,Sumpf,Gefährlich,Nil,Maul,Lauern,Tasche
Biene:Honig,Stachel,Summen,Blüte,Gelb,Königin,Stock,Pollen
Schnecke:Langsam,Haus,Schleim,Salat,Fühler,Kriechen,Garten,Spirale
Fledermaus:Flügel,Höhle,Kopfüber,Vampir,Ultraschall,Dunkel,Halloween,Insekten
Kamel:Höcker,Wüste,Karawane,Spucken,Sand,Reiten,Oase,Wasser
Pfau:Federn,Rad,Bunt,Schreien,Eitel,Park,Blau,Augen
Schildkröte:Panzer,Langsam,Salat,Hundert,Meer,Ruhig,Rückenlage,Gelege
Hai:Flosse,Meer,Gefahr,Film,Angriff,Blut,Raubfisch,Taucher
Specht:Klopfen,Wald,Schnabel,Vogel,Loch,Holz,Kopfschmerzen,Bunt
Känguru:Australien,Beutel,Hüpfen,Boxen,Schwanz,Baby,Beine,Outback
Leuchtturm:Meer,Licht,Schiffe,Hoch,Gestreift,Einsam,Treppe,Nordsee
Bibliothek:Bücher,Regal,Leihen,Leise,Lesen,Ausweis,Studium,Frist
Flughafen:Koffer,Warten,Gate,Kontrolle,Urlaub,Terminal,Verspätung,Landung
Zoo:Tiere,Gehege,Elefant,Familie,Fütterung,Eintritt,Affen,Käfig
Friseursalon:Schere,Haare,Waschen,Plaudern,Föhn,Termin,Zeitschrift,Spitzen
Tankstelle:Benzin,Auto,Teuer,Zapfsäule,Autobahn,Geruch,Nachts,Kaffee
Museum:Kunst,Alt,Führung,Ausstellung,Bilder,Leise,Eintritt,Dinosaurier
Schwimmbad:Chlor,Rutsche,Bahnen,Wasser,Pommes,Bademeister,Nass,Umkleide
Dachboden:Kisten,Spinnen,Oben,Leiter,Alt,Gerümpel,Dunkel,Schätze
Bauernhof:Kühe,Traktor,Stall,Ernte,Milch,Hühner,Heu,Ferien
Krankenhaus:Arzt,Bett,Besuch,Operation,Weiß,Notfall,Geburt,Blumen
Supermarkt:Kasse,Wagen,Einkaufen,Regal,Schlange,Pfand,Angebot,Samstag
Burg:Ritter,Turm,Mittelalter,Graben,Zugbrücke,Alt,Berg,König
Kino:Film,Popcorn,Leinwand,Dunkel,Sitzreihe,Karte,Werbung,Abend
Baustelle:Bagger,Helm,Lärm,Kran,Umleitung,Beton,Staub,Dauer
Spielplatz:Schaukel,Rutsche,Kinder,Klettern,Wippe,Eltern,Lachen,Draußen
Bahnhof:Gleis,Zug,Warten,Verspätung,Durchsage,Koffer,Abschied,Pendler
Vulkan:Lava,Ausbruch,Berg,Asche,Gefahr,Island,Krater,Rauch
Wüste:Sand,Heiß,Kamel,Trocken,Oase,Durst,Düne,Sahara
Fahrstuhl:Etage,Eng,Hoch,Steckenbleiben,Spiegel,Türen,Schweigen,Hochhaus
Feuerwehrmann:Schlauch,Rot,Leiter,Helm,Sirene,Mut,Löschen,Katze
Zahnärztin:Bohren,Angst,Mund,Karies,Spritze,Praxis,Weiß,Termin
Pilot:Fliegen,Cockpit,Mütze,Himmel,Landung,Verantwortung,Kapitän,Reisen
Bäckerin:Brot,Mehl,Ofen,Nachts,Brötchen,Teig,Warm,Duft
Detektiv:Lupe,Spuren,Fall,Geheim,Beobachten,Krimi,Hut,Verdacht
Gärtner:Blumen,Gießen,Hecke,Erde,Grün,Rasen,Draußen,Krimi
Richterin:Gericht,Hammer,Robe,Gesetz,Gerecht,Anwalt,Ernst,Entscheidung
Clown:Zirkus,Nase,Lachen,Bunt,Schuhe,Perücke,Gruselig,Luftballon
Briefträger:Post,Gelb,Hund,Fahrrad,Pakete,Klingeln,Tasche,Adresse
Lehrerin:Schule,Noten,Kinder,Ferien,Kreide,Hausaufgaben,Pult,Erklären
Taucher:Flasche,Meer,Flossen,Tief,Blasen,Maske,Fische,Wrack
Schornsteinfeger:Schwarz,Dach,Ruß,Leiter,Besen,Silvester,Kamin,Zylinder
Astronautin:Weltall,Rakete,Schweben,Mond,Helm,Sterne,Station,Mutig
Kellner:Restaurant,Trinkgeld,Bestellung,Teller,Rechnung,Gäste,Block,Laufen
Tierarzt:Hund,Impfung,Katze,Spritze,Wartezimmer,Pfote,Kragen,Helfen
Dirigentin:Orchester,Stab,Musik,Bühne,Konzert,Noten,Arme,Applaus
Schneider:Stoff,Faden,Anzug,Maßband,Nähen,Kleid,Knopf,Schere
Fotografin:Kamera,Lächeln,Blitz,Bild,Hochzeit,Objektiv,Studio,Motiv
Fischer:Netz,Boot,Meer,Früh,Fang,Hafen,Gummistiefel,Wellen
Zauberer:Hut,Kaninchen,Trick,Stab,Karten,Bühne,Verschwinden,Staunen
Regenschirm:Nass,Aufspannen,Vergessen,Wolken,Stock,Wind,Tropfen,Herbst
Wecker:Klingeln,Früh,Aufstehen,Nervig,Uhr,Nachttisch,Schlummern,Laut
Zahnbürste:Putzen,Borsten,Mund,Schaum,Becher,Elektrisch,Abends,Paste
Staubsauger:Boden,Laut,Beutel,Putzen,Kabel,Teppich,Krümel,Roboter
Schlüsselbund:Metall,Tür,Verlieren,Klimpern,Ring,Auto,Suchen,Anhänger
Waschmaschine:Socken,Schleudern,Kleidung,Keller,Pulver,Wasser,Drehen,Grad
Fernbedienung:Knöpfe,Programm,Batterie,Streit,Lautstärke,Suchen,Umschalten,Abend
Taschenlampe:Licht,Dunkel,Camping,Stromausfall,Leuchten,Keller,Klein,Strahl
Kühlschrank:Essen,Küche,Milch,Magnete,Strom,Hunger,Brummen,Reste
Spiegel:Gesicht,Glas,Bad,Schminken,Selbst,Scherben,Eitel,Märchen
Treppe:Hoch,Geländer,Haus,Stolpern,Keller,Laufen,Anstrengend,Holz
Briefkasten:Post,Rechnung,Werbung,Haustür,Schlüssel,Gelb,Name,Zeitung
Wäscheklammer:Holz,Trocknen,Klein,Klemmen,Garten,Socken,Feder,Bunt
Kopfkissen:Bett,Weich,Schlafen,Federn,Schlacht,Nacht,Bezug,Kuscheln
Kerze:Flamme,Wachs,Docht,Romantisch,Geburtstag,Advent,Warm,Pusten
Einkaufswagen:Supermarkt,Schieben,Räder,Kasse,Voll,Parkplatz,Metall,Gitter
Pflaster:Wunde,Kleben,Knie,Trost,Blut,Klein,Kinder,Abziehen
Schnürsenkel:Schuh,Binden,Schleife,Stolpern,Lang,Offen,Kindergarten,Löcher
Mülleimer:Abfall,Stinken,Küche,Leeren,Tonne,Beutel,Trennen,Draußen
Sonnenbrille:Sommer,Dunkel,Cool,Augen,Strand,Glas,Promi,Blenden
Trampolin:Springen,Garten,Netz,Salto,Kinder,Federn,Schweben,Rund
Schach:König,Brett,Denken,Matt,Schwarzweiß,Zug,Dame,Strategie
Angeln:Fisch,Warten,See,Köder,Haken,Rute,Früh,Schein
Karaoke:Singen,Text,Peinlich,Bar,Party,Schief,Bühne,Japan
Bowling:Kugel,Pins,Schuhe,Strike,Rollen,Rinne,Finger,Geburtstag
Tischtennis:Ball,Schläger,Netz,Klein,China,Schnell,Rundlauf,Keller
Yoga:Dehnen,Atmen,Entspannung,Indien,Hund,Gelenkig,Ruhe,Sonnengruß
Puzzle:Rand,Bild,Suchen,Geduld,Tausend,Fehlen,Tisch,Regentag
Skifahren:Schnee,Berge,Lift,Piste,Helm,Österreich,Kalt,Stöcke
Camping:Natur,Schlafsack,Kocher,Mücken,Platz,Wohnwagen,Draußen,Heringe
Minigolf:Schläger,Ball,Bahn,Klein,Hindernis,Urlaub,Familie,Achtzehn
Fallschirm:Springen,Flugzeug,Himmel,Leine,Höhe,Schweben,Landung,Adrenalin
Marathon:Laufen,Lang,Schweiß,Schuhe,Ziel,Griechenland,Training,Zweiundvierzig
Boxen:Handschuhe,Schlag,Runde,Nase,Gong,Schweiß,Kampf,Gegner
Surfen:Welle,Meer,Hawaii,Sommer,Balance,Neopren,Cool,Internet
Klettern:Berg,Halle,Hoch,Griff,Wand,Sicherung,Finger,Gipfel
Schlittschuh:Kufen,Winter,Glatt,Fallen,Halle,See,Kalt,Pirouette
Drachen:Herbst,Schnur,Fliegen,Bunt,Feuer,Papier,Himmel,Wiese
Verstecken:Suchen,Kinder,Schrank,Leise,Finden,Spiel,Vorhang,Kichern
Lagerfeuer:Holz,Gitarre,Warm,Rauch,Stockbrot,Nacht,Funken,Geschichten
Koffer:Packen,Schwer,Urlaub,Griff,Flughafen,Kleidung,Voll,Verloren
Reisepass:Foto,Stempel,Ausweis,Ausland,Kontrolle,Name,Abgelaufen,Weinrot
Postkarte:Urlaub,Briefmarke,Schreiben,Bild,Strand,Schicken,Kurz,Kühlschrank
Kreuzfahrt:Schiff,Meer,Buffet,Kabine,Hafen,Kapitän,Groß,Mittelmeer
Stau:Auto,Autobahn,Warten,Hupen,Ferien,Nervig,Kilometer,Unfall
Sonnenbrand:Haut,Creme,Schmerz,Strand,Sommer,Rücken,Heiß,Pellen
Landkarte:Papier,Wege,Norden,Suchen,Maßstab,Wandern,Städte,Orientierung
Hotel:Zimmer,Rezeption,Bett,Sterne,Frühstück,Urlaub,Minibar,Übernachten
Wohnmobil:Camping,Fahren,Bett,Eng,Straße,Küche,Rentner,Unterwegs
Souvenir:Kitsch,Magnet,Mitbringen,Laden,Urlaub,Klein,Tourist,Regal
Strandkorb:Ostsee,Sand,Sitzen,Wind,Gestreift,Sonne,Mieten,Zweisam
Seilbahn:Berg,Gondel,Schweben,Hoch,Kabel,Winter,Alpen,Höhenangst
Rucksack:Tragen,Wandern,Schule,Rücken,Packen,Reißverschluss,Schwer,Träger
Jetlag:Flug,Zeitzone,Schlafen,Amerika,Uhr,Wach,Fernreise,Verwirrt
Reiseführer:Buch,Stadt,Sehenswürdigkeit,Lesen,Karte,Tourist,Fremd,Planen
Hängematte:Baum,Schaukeln,Entspannen,Garten,Karibik,Schlafen,Netz,Faul
Safari:Löwe,Afrika,Jeep,Wild,Kamera,Elefant,Staub,Hut
Insel:Meer,Palme,Strand,Klein,Schatz,Fähre,Robinson,Urlaub
Tunnel:Berg,Auto,Lang,Licht,Zug,Eng,Röhre,Durchfahrt
Zollkontrolle:Grenze,Koffer,Schmuggel,Flughafen,Uniform,Hund,Verbotenes,Fragen
Adventskalender:Schokolade,Vierundzwanzig,Dezember,Öffnen,Kinder,Vorfreude,Täglich,Weihnachten
Osterei:Bunt,Hase,Suchen,Schokolade,Frühling,Bemalen,Nest,Garten
Feuerwerk:Silvester,Laut,Bunt,Rakete,Mitternacht,Knallen,Funken,Staunen
Hochzeit:Kleid,Kirche,Liebe,Torte,Tanz,Weiß,Ja,Tränen
Geburtstagstorte:Kerzen,Pusten,Sahne,Süß,Party,Schneiden,Jährlich,Singen
Laternenumzug:Martin,Singen,Licht,Kinder,Dunkel,Pferd,Basteln,Kalt
Karneval:Köln,Kostüm,Kamelle,Bunt,Februar,Musik,Umzug,Schminke
Weihnachtsbaum:Kugeln,Tanne,Schmücken,Lichter,Grün,Stern,Geschenke,Dezember
Schultüte:Bunt,Süßigkeiten,Kegel,Kind,Stolz,Foto,August,Ranzen
Polterabend:Porzellan,Laut,Brautpaar,Fegen,Glück,Feiern,Teller,Hochzeit
Luftballon:Bunt,Platzen,Schnur,Helium,Schweben,Party,Rund,Aufblasen
Geschenkpapier:Bunt,Reißen,Rolle,Klebeband,Einpacken,Falten,Überraschung,Weihnachten
Nikolausstiefel:Dezember,Nüsse,Putzen,Süßigkeiten,Haustür,Mandarine,Rute,Nacht
Maibaum:Tanzen,Hoch,Bänder,Birke,Klauen,Frühling,Aufstellen,Bayern
Konfetti:Bunt,Papier,Werfen,Klein,Karneval,Party,Kanone,Fegen
Schneemann:Winter,Kugel,Weiß,Hut,Schmelzen,Kinder,Kalt,Besen
Umzug:Wohnung,Tragen,Freunde,Transporter,Neu,Pizza,Anstrengend,Chaos
Tombola:Gewinn,Glück,Niete,Ziehen,Verein,Preis,Trommel,Papier
Brautstrauß:Blumen,Hochzeit,Fangen,Weiß,Rosen,Rückwärts,Frauen,Glück
Kürbislaterne:Halloween,Orange,Schnitzen,Kerze,Herbst,Gruselig,Aushöhlen,Oktober
`.trim().split('\n').map(z => { const [w, l] = z.split(':'); return [w, l.split(',')]; }));
  const kategorien = Object.entries(roh).map(([id, [name, liste]]) => ({
    id, name,
    woerter: liste.split(';').map(e => { const [wort, hilfe] = e.split('|'); return { wort, hilfe, kategorie: name, hinweise: hinweise[wort] }; })
  }));
  root.WOERTER = kategorien;
  if (typeof module !== 'undefined') module.exports = kategorien;
})(typeof window !== 'undefined' ? window : globalThis);
