// Alle Zahlen des Spiels. Zum Balancing nur diese Datei ändern.
const CONFIG = {
  field: { width: 960, height: 640 },
  // Hier kann man gehen. Oben stehen die Schalter, unten die Sessel.
  walk: { left: 40, right: 920, top: 250, bottom: 510 },
  maxFrameTime: 0.05,
  cardGuardTime: 0.4,          // s, in denen eine neue Karte noch keine Eingabe annimmt
  figureSize: 1.6,

  dayLength: 95,               // s, die Uhr läuft ab dem ersten Schritt
  hours: { start: 8, end: 12 },
  start: { x: 480, y: 430 },
  speed: 240,                  // px/s
  reach: 46,                   // so nah muss man an einer Flasche sein
  deposit: 0.25,
  bottles: 5,
  spots: [[250, 370], [710, 370], [260, 490], [650, 490], [340, 440], [620, 420], [60, 400], [380, 340], [590, 340]],

  // Reihenfolge der Zettel wird pro Spiel ausgelost, siehe createGame().
  counters: [
    { id: "home", x: 170, color: "#a8623a", icon: "🏠" },
    { id: "money", x: 480, color: "#41668f", icon: "💶" },
    { id: "form", x: 790, color: "#54784f", icon: "📝" },
  ],
  counterReach: { x: 85, y: 285 }, // halbe Breite vor dem Schalter, untere Grenze

  stampTime: 2.5,              // s am Schalter, wenn der richtige Zettel dabei ist
  insist: {
    steps: 5,                  // so viele Ausreden, bis der Schalter ohne Zettel nachgibt
    time: 4,                   // s pro Ausrede
    helperFactor: 3,           // so viel schneller geht es zu zweit
  },

  // Ein Zettel gilt nur kurz. Beim nächsten Schalter eingelöst, bleibt er gültig.
  paper: {
    valid: 14,                 // s
    urgent: 6,                 // s vor Ablauf: Anzeige wird rot, der Pfeil hilft
    knownFactor: 2,            // „Sie kenn ich ja schon“: so viel schneller geht es beim zweiten Mal
    keptSteps: 3,              // so viele Ausreden spart man sich beim zweiten Mal
  },

  pause: {
    first: [10, 15],           // s, bis der erste Schalter Pause macht
    open: [18, 26],            // s zwischen zwei Pausen desselben Schalters
    warning: 1.6,              // s Vorwarnung: So lange kann man noch weggehen
    length: 4.5,
    grace: 0.25,               // s, bis man als Störung gilt
    penalty: 2,                // s, die die Pause nach einer Störung länger dauert
    push: { speed: 420, time: 0.25 },
  },

  helper: {
    home: { x: 850, y: 450 },
    reach: 75,
    askTime: 1.2,              // s, bis er mitkommt
    stay: 14,                  // s, die er Zeit für dich hat
    busy: 14,                  // s, bis er wieder frei ist
    followGap: 55,
  },

  seats: [{ x: 210, y: 585 }, { x: 300, y: 585 }, { x: 480, y: 585 }],
  murmurs: {
    near: 145,                 // px: so nah an den Sesseln fühlt sich jemand angesprochen
    nearPause: 6,              // s, die dann mindestens zwischen zwei Bemerkungen liegen
    silence: 15,               // s ohne Bemerkung, bis auch so jemand etwas sagt
    kindChance: 0.25,          // die meisten sind unfreundlich
    fittingChance: 0.75,       // so oft geht es darum, was du gerade tust
    reaction: 1.2,             // s, bis jemand auf eine Störung oder einen Zettel reagiert
    reactionChance: 0.35,
  },
  tips: { first: 1, deskEvery: 11, alongEvery: 5 }, // s zwischen Tipps des Sozialarbeiters
  // Schriftgröße der Blasen nach Wichtigkeit: Schalter, Sozialarbeiter, Wartende.
  // Am Handy wird das Bild kleiner, dort bleibt die Schrift größer.
  text: {
    office: 28, helper: 24, murmur: 20,
    smallScreen: { below: 700, office: 30, helper: 27, murmur: 25 },
    shrink: [1, 0.9, 0.82],    // so weit darf eine Blase schrumpfen, um Platz zu finden
    gap: 8,                    // px Abstand zwischen Blasen
    area: { top: 238, bottom: 530 }, // unter den Schaltern, über den Köpfen der Wartenden
  },
  lastWords: 2.2,              // s, die der letzte Spruch vor der Schlusskarte zu lesen ist
  fittingExcuse: 0.5,          // so oft passt die Ausrede zur Lage, sonst ist sie zufällig
  grumbleChance: 0.5,          // so oft wird trotz richtigem Zettel noch gemeckert, sonst dauert nur das Stempeln
  lateFrom: 0.55,              // ab diesem Anteil des Tages gilt es als spät
  excuseMinTime: 2.4,          // s, die eine Ausrede mindestens stehen bleibt, auch wenn es zu zweit schneller geht
  chatLimit: 80,               // so viele Sprüche bleiben im Verlauf
  recent: 6,                   // s, die Störung, Zettel oder Flasche Gesprächsthema bleiben
  hintAfter: 6,                // s ohne Fortschritt, bis der Pfeil hilft
  floatTime: { min: 1.5, base: 1, perLetter: 0.05 }, // lange Sätze bleiben länger stehen
  touch: { deadZone: 10, radius: 46 },
};
