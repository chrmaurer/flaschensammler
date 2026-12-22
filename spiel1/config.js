// Alle Zahlen des Spiels. Zum Balancing nur diese Datei ändern.
const CONFIG = {
  field: { width: 960, height: 640, hudHeight: 48 },
  maxFrameTime: 0.05,          // s; verhindert Sprünge nach einem Tab-Wechsel

  days: 5,
  dayLength: 120,              // Sekunden pro Spieltag
  hoursPerDay: 6,              // so viele echte Arbeitsstunden stellt ein Spieltag dar
  dayStartHour: 14,            // Uhrzeit zu Beginn des Sammelns

  startMoney: 3.20,
  deposit: 0.25,               // Pfand pro Flasche/Dose
  rent: 45,
  foodPrice: 2.50,
  medsPrice: 4.00,
  carryLimit: 12,

  player: {
    speed: 160,                // px/s
    tiredSpeed: 100,           // px/s bei wenig Energie
    tiredBelow: 30,
    radius: 16,
    reach: 46,                 // so nah muss man an Mülleimer/Automat sein
  },

  energy: { max: 100, perSecondWalking: 1, startHungry: 30 },
  painSpeedFactor: 0.72,       // Tempo am Tag nach einer Nacht ohne Medikamente

  dignity: {
    max: 100,
    perInsult: 8,
    perNight: 25,              // Erholung über Nacht
    hesitateBelow: 60,         // ab hier dauert das Suchen länger
  },

  search: { time: 1.0, timeNoDignity: 2.5 },

  bins: {
    findChance: { station: 0.8, park: 0.65, street: 0.6 },
    amount: [2, 4],
    refill: [15, 30],          // Sekunden
    besideChance: 0.06,        // Flasche steht neben statt im Mülleimer (pro Nachfüllen)
  },

  machine: {
    timePerBottle: 0.14,       // Rattern des Zählers
    brokenChance: 0.10,        // pro Abgabe-Versuch
    brokenTime: 8,             // s außer Betrieb
    rejectEvery: 5,            // jede x-te Dose wird nicht erkannt
    limitWait: 20,             // s Wartezeit, wenn das Abgabelimit erreicht ist
  },

  coffee: { chance: 0.12, energy: 15, dignity: 15 }, // pro Abgabe, höchstens 1× am Tag

  people: {
    count: 5,
    speed: [45, 70],
    pause: [0.5, 3],
    parkChance: 0.45,          // Anteil der Wege, die in den Park führen
    talkRadius: 45,
    personalCooldown: 25,      // s, bis dieselbe Person wieder etwas sagt
    globalCooldown: 10,         // s zwischen zwei Sprüchen
    friendlyChance: 0.08,
    friendlyDignity: 8,
  },

  guard: {
    patrolSpeed: 60,
    chaseSpeed: 125,
    sight: 120,
    catchRadius: 26,
    escortTime: 4,             // s, die man nach dem Erwischen verliert
    cooldown: 6,               // s, bis er wieder aufmerksam wird
  },

  rival: { speed: 95, searchTime: 1.5 },

  // Regel des Tages (Index 0 = Tag 1). Texte dazu stehen in texts.js.
  dayRules: [
    {},
    { rain: true, speedFactor: 0.85, talkFactor: 1.5 },
    { depositLimit: 10 },
    { designBins: true },
    { rival: true, findBonus: 0.2, extraBottles: 1 },
  ],

  touch: { deadZone: 10, radius: 46 },              // px am Bildschirm
  smallScreen: { below: 700, textScale: 1.75 },     // Spielfeld schmaler als below: größere Schrift

  bubbleTime: 2.8,             // s, die eine Sprechblase stehen bleibt
  cardGuardTime: 0.5,          // s, in denen eine neue Karte noch keine Eingabe annimmt
  floatTime: 1.6,              // s, die eine Meldung stehen bleibt
  pixelsPerKm: 1400,           // Umrechnung der Laufstrecke für die Bilanz
};
