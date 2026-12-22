// Alle Zahlen des Spiels. Zum Balancing nur diese Datei ändern.
const CONFIG = {
  field: { width: 960, height: 640, hudHeight: 48 },
  maxFrameTime: 0.05,          // s; verhindert Sprünge nach einem Tab-Wechsel

  days: 5,
  dayLength: 60,               // Sekunden pro Spieltag
  hoursPerDay: 6,              // so viele echte Arbeitsstunden stellt ein Spieltag dar
  dayStartHour: 14,            // Uhrzeit zu Beginn des Sammelns

  startMoney: 3.20,
  deposit: 0.25,               // Pfand pro Flasche/Dose
  rent: 45,
  foodPrice: 2.50,
  medsPrice: 4.00,
  carryLimit: 16,

  player: {
    speed: 200,                // px/s
    tiredSpeed: 125,           // px/s bei wenig Energie
    tiredBelow: 30,
    radius: 16,
    reach: 46,                 // so nah muss man an Mülleimer/Automat sein
  },

  energy: { max: 100, perSecondWalking: 2, startHungry: 30 },
  moan: { first: 1.5, every: [16, 24] }, // s, bis und zwischen dem Jammern bei wenig Energie
  painSpeedFactor: 0.72,       // Tempo am Tag nach einer Nacht ohne Medikamente

  dignity: {
    max: 100,
    perInsult: 8,
    perNight: 25,              // Erholung über Nacht
    hesitateBelow: 60,         // ab hier dauert das Suchen länger
  },

  search: { time: 0.6, timeNoDignity: 1.5 },

  bins: {
    findChance: { station: 0.8, park: 0.72, street: 0.7 },
    amount: [3, 6],
    refill: [7, 13],          // Sekunden
    besideChance: 0.06,        // Flasche steht neben statt im Mülleimer (pro Nachfüllen)
  },

  machine: {
    timePerBottle: 0.1,        // Rattern des Zählers
    receiptTime: 1.6,          // s, die der Betrag nach dem Abgeben stehen bleibt
    brokenChance: 0.10,        // pro Abgabe-Versuch
    brokenTime: 5,             // s außer Betrieb
    rejectEvery: 5,            // jede x-te Dose wird nicht erkannt
    limitWait: 9,             // s Wartezeit, wenn das Abgabelimit erreicht ist
  },

  coffee: { chance: 0.15, energy: 15, dignity: 15 }, // pro Abgabe, höchstens 1× am Tag

  people: {
    count: 7,
    speed: [55, 85],
    pause: [0.5, 3],
    parkChance: 0.45,          // Anteil der Wege, die in den Park führen
    talkRadius: 60,
    personalCooldown: 10,      // s, bis dieselbe Person wieder etwas sagt
    globalCooldown: 3.5,         // s zwischen zwei Sprüchen
    friendlyChance: 0.25,        // Anteil der Begegnungen, die nett sind
    friendlyDignity: 8,
    gifts: { bottles: 2, money: 1, food: 20 }, // Flaschen, €, Energie
  },

  guards: {
    police: {                  // jeden Tag am Bahnhof
      patrolSpeed: 75,
      chaseSpeed: 155,
      sight: 110,
      catchRadius: 26,
      escortTime: 2,           // s, die man nach dem Erwischen verliert
      cooldown: 5,             // s, bis er wieder aufmerksam wird
      dignity: 0,
      confiscate: 0,
    },
    private: {                 // an manchen Tagen im Park
      patrolSpeed: 90,
      chaseSpeed: 180,
      sight: 135,
      catchRadius: 28,
      escortTime: 3,
      cooldown: 4,
      dignity: 10,             // so viel Würde kostet sein Ton
      confiscate: 0.5,         // Anteil der Flaschen, den er abnimmt
    },
    clerk: {                   // Mitarbeiterin im Supermarkt
      minBottles: 10,          // erst ab so vielen Flaschen stört man sie
      patrolSpeed: 60,
      chaseSpeed: 125,
      sight: 120,
      catchRadius: 28,
      escortTime: 1.5,
      cooldown: 8,
      dignity: 8,
      confiscate: 0,
    },
  },
  privateGuardDays: 2,         // an so vielen zufälligen Tagen kommt der private Dienst

  rival: {
    speed: 120,
    searchTime: 1,
    extraDays: 2,              // so viele zufällige Tage zusätzlich zum Fußballtag
    talkRadius: 75,
    talkCooldown: 8,           // s zwischen zwei Sprüchen
    pause: 1.2,                // s, die er beim Reden stehen bleibt
    snatchRadius: 170,         // so nah musst du sein, damit er sich entschuldigt
    dignity: 3,                // so viel Würde bringt ein Gespräch
    giftBottles: 2,            // höchstens ein Geschenk pro Tag
  },

  dog: {
    dayChance: 0.35,           // Chance pro Tag, dass der Mann mit Hund kommt
    arrival: [8, 32],          // s nach Tagesbeginn
    ownerSpeed: 80,
    speed: 215,
    sight: 140,
    giveUp: 260,               // so weit entfernt sich der Hund höchstens
    catchRadius: 26,
    fleeTime: 1.1,             // s, die du davonläufst
    fleeSpeed: 260,
    dignity: 10,
    cooldown: 7,
  },

  // Regel des Tages (Index 0 = Tag 1). Texte dazu stehen in texts.js.
  dayRules: [
    {},
    { rain: true, speedFactor: 0.85, talkFactor: 1.5 },
    { depositLimit: 10 },
    { designBins: true },
    { rival: true, findBonus: 0.2, extraBottles: 1 },
  ],

  // Was wichtig ist, hebt sich ab: Hintergrund blasser, Figur und Benutzbares größer und mit heller Kontur.
  look: {
    fade: 0.05,                // Farbe, die der Kulisse genommen wird (0 bis 1)
    veil: 0.18,                // heller Schleier über der Kulisse (0 bis 1)
    sign: 0.85,                // Deckkraft der Ortsschilder
    outline: 3,                // px Kontur
    player: 1.3,               // Größe im Vergleich zu den anderen Figuren
    bin: 1.1,
    binOutline: 1.5,           // px, dünner als sonst; in Reichweite gilt outline
    machine: 1.35,
    bottle: 1.35,
  },
  touch: { deadZone: 10, radius: 46 },              // px am Bildschirm
  smallScreen: { below: 700, textScale: 1.75 },     // Spielfeld schmaler als below: größere Schrift

  chatLimit: 200,              // so viele Einträge behält der Chatverlauf
  bubbleTime: 2.5,             // s, die eine Sprechblase stehen bleibt
  cardGuardTime: 0.5,          // s, in denen eine neue Karte noch keine Eingabe annimmt
  floatTime: 1.6,              // s, die eine Meldung stehen bleibt
  pixelsPerKm: 1000,           // Umrechnung der Laufstrecke für die Bilanz
};
