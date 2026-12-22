// Alle Zahlen des Spiels. Zum Balancing nur diese Datei ändern.
// Höhen (h) zählen vom Boden nach oben, Strecken (x) vom Start nach rechts, beides in px.
const CONFIG = {
  field: { width: 960, height: 640 },
  hudHeight: 48,
  ground: 548,                 // y, auf dem gelaufen wird
  playerX: 390,                // hier steht die Figur am Bildschirm
  maxFrameTime: 0.05,
  cardGuardTime: 0.4,          // s, in denen eine neue Karte noch keine Eingabe annimmt

  length: 26500,               // Strecke bis zum Würstelstand, etwa 95 s
  speed: { start: 235, end: 325 },
  clock: { start: 5, end: 6.5 },

  jump: {
    power: 830,                // px/s, Absprung mit leerer Tasche
    gravity: 2200,
    cut: 0.42,                 // so viel Schwung bleibt, wenn man früh loslässt
    heavy: 0.1,                // so viel schwächer springt man mit voller Tasche
    buffer: 0.13,              // s, die ein zu früher Druck noch gilt
    coyote: 0.09,              // s, die man nach einer Kante noch springen kann
  },
  body: { half: 13, height: 78 },
  reach: 30,                   // px, seitlicher Abstand zum Aufheben

  sweeper: {
    start: 250,                // px Vorsprung
    max: 315,
    caught: 62,
    recover: 6,                // px/s, die man bei sauberem Lauf gewinnt
    stopped: { time: 4, gain: 130, max: 470 },
    comeBack: 45,              // px/s, die sie nach einer Pause aufholt
  },
  stumble: { time: 0.55, cost: 84, slow: 0.55, safe: 1.1, lose: 2 },

  deposit: 0.25,
  carryLimit: 20,              // ab hier ist die Tasche voll und man springt am schwächsten
  // Wo etwas passiert, als Anteil der Strecke
  machines: [0.19, 0.38, 0.57, 0.76, 0.93],
  balloons: [0.27, 0.66],
  throwers: [0.12, 0.5, 0.86],
  dog: 0.33,
  coffee: 0.46,
  helper: 0.8,
  pigeons: [0.07, 0.24, 0.43, 0.61, 0.83],

  // Taste halten: steigen, loslassen: sinken. Eine Taube lässt den Ballon platzen.
  balloon: { time: 6, lift: 950, sink: 700, speed: 215, low: 35, high: 245, start: 150 },
  wave: { middle: 200, height: 85, length: 175 },  // Flaschenbahn am Himmel
  spacing: { from: [0.75, 1.05], to: [0.5, 0.75] }, // s zwischen zwei Bausteinen, am Anfang und am Ende
  keg: { speed: 85, wakes: 620 },                  // rollt dir entgegen, sobald du so nah bist
  dogTime: 8,                  // s
  talkEvery: [5.5, 7],         // s zwischen zwei Leuten, die etwas sagen
  bubbleTime: 4.6,             // s, die ein Spruch stehen bleibt
  floatTime: 1.4,
  endTime: 3.4,                // s Schlussbild, bevor die Karte kommt

  // w: Breite, h: Höhe
  obstacles: {
    crate: { w: 44, h: 40 },
    bench: { w: 62, h: 32 },
    sleeper: { w: 66, h: 26 },
    keg: { w: 42, h: 40 },
    barrier: { w: 30, h: 60 },
  },
  tableHeight: 66,
  roofHeight: 150,
  look: { player: 1.45, person: 1.3, outline: 3, bottle: 1.5 },
};
