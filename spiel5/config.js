// Alle Zahlen des Spiels. Zum Balancing nur diese Datei ändern.
const CONFIG = {
  field: { width: 960, height: 640 },
  maxFrameTime: 0.05,
  cardGuardTime: 0.4,          // s, in denen eine neue Karte noch keine Eingabe annimmt
  deposit: 0.25,

  hudHeight: 50,
  frame: { x: 34, y: 172, w: 552, h: 366 },    // Bild an der Wand, innen
  showShift: 170,                              // so weit rückt es zur Vernissage in die Mitte
  crate: { x: 622, y: 64, cols: 4, rows: 5, cell: 78, height: 94 },
  button: { x: 622, y: 566, w: 312, h: 58 },
  floor: 556,
  itemSize: { crate: 1, art: 1.5 },
  clickDistance: 7,            // px, darunter gilt es als Klick und nicht als Ziehen

  // Was in der Kiste liegt: passende Dinge und solche, die nicht zum Auftrag gehören
  crateMix: { first: 5, second: 4, otherSpecials: 3 },

  value: {
    base: 100,
    fit: 400,                  // € für jedes gesuchte Ding
    special: 1500,             // € für das besondere Stück
    extra: 50,                 // € wenn von einer Farbe schon genug da ist
    wrong: -150,
    min: 10,
    cleanerBonus: 300,         // € für die richtige Antwort an die Reinigungskraft, sonst Abzug
    completeFactor: 2,         // Auftrag ganz erfüllt
  },
  minItems: 5,                 // so viele Dinge braucht ein Bild
  cleanerAfter: [3, 6, 9],       // nach so vielen aufgehängten Dingen kommt die Reinigungskraft
  wrongPickChance: 0.6,        // so oft zeigt sie auf etwas, das wirklich nicht passt

  bubbleTime: 4,
  talkPause: 4,                // s Ruhe, bevor die Galeristin wieder etwas sagt
  talkTime: 5.5,               // s, die so ein Satz stehen bleibt
  floatTime: 1.5,
  commentTime: 3.6,            // s je Kommentar bei der Vernissage
  bidTime: 0.75,               // s je Gebot
  bids: [0.08, 0.2, 0.35, 0.55, 0.8, 1],
  soldTime: 2.6,

  // Gäste, die etwas ins Bild stellen oder werfen. Reiner Zufall.
  guests: {
    chances: [0.15, 0.35, 0.35, 0.15],  // für 0, 1, 2 oder 3 Dinge pro Vernissage
    walk: 1.1, throwAt: 1.9, landAt: 2.6, time: 6,  // s ab dem Losgehen
    gain: { glass: 0.3, tissue: 0.2, gum: 0.15, roll: 0.2, ticket: 0.15, deposit: 0.25 },  // Anteil am Wert
  },
  critiqueRemarks: 3,          // so viele Beobachtungen hat eine Expertenkritik
};

const COLORS = {
  blue: ["#2f7fd0", "#1c5596", "#8cc4f5"],
  green: ["#3a9a4c", "#22662f", "#9ad79f"],
  red: ["#d8392f", "#93211b", "#f59a8c"],
  yellow: ["#f2b822", "#b07d08", "#ffe594"],
  brown: ["#8a5530", "#57331a", "#c99467"],
  silver: ["#b4bdc7", "#79848f", "#eef2f5"],
};

// first und second: gesuchte Farben mit Anzahl. special: das besondere Stück.
const THEMES = {
  sea: { first: ["blue", 4], second: ["green", 3], special: "tin" },
  sunset: { first: ["red", 4], second: ["yellow", 3], special: "bulb" },
  forest: { first: ["green", 4], second: ["brown", 3], special: "book" },
  city: { first: ["silver", 4], second: ["red", 3], special: "clock" },
};
