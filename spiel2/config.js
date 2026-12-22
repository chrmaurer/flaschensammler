// Alle Zahlen des Spiels.
const CONFIG = {
  maxFrameTime: 0.05,
  cardGuardTime: 0.4,          // s, in denen eine neue Karte noch keine Eingabe annimmt

  workday: { startHour: 8, hours: 8 },
  maxAmount: 2000,             // € Obergrenze aus Regel 2
  approveShare: 0.5,           // Anteil der Fälle, die zu genehmigen sind
  stampTime: 0.7,             // s, die der Stempel sichtbar ist
  errorTime: 2.4,              // s, wenn die Entscheidung falsch war

  hair: ["#6b5744", "#857869", "#a39c92", "#bdb9b2"], // wird mit den Jahren grauer

  // Die vier Bürokapitel. rules: so viele Regeln gelten. savings: was danach am Konto dazukommt.
  chapters: [
    { duration: 22, quota: 4, rules: 1, colleagues: 5, savings: 2000 },
    { duration: 28, quota: 4, rules: 2, colleagues: 4, savings: 1200, pain: true },
    { duration: 34, quota: 5, rules: 3, colleagues: 2, savings: 700, pain: true, kira: "learning" },
    { duration: 14, quota: 0, rules: 3, colleagues: 0, savings: 4500, pain: true, kira: "running" },
  ],
  startSavings: 3000,
  bonus: 500,                  // € Prämie, wenn das Soll geschafft ist

  pain: {
    max: 100,
    perSecondSitting: 6.5,
    perSecondStanding: -32,
    slowFrom: 50,              // ab hier kommt der nächste Fall später
    slowMax: 0.8,              // s Verzögerung bei vollem Schmerz
    lockTime: 2,             // s Zwangspause bei vollem Schmerz
    afterLock: 65,
    urgentFrom: 60,            // ab hier drängt der Knopf zum Aufstehen
    relaxed: 5,                // darunter ist der Rücken wieder gut
    riseTime: 0.35,            // s für die Bewegung beim Aufstehen und Hinsetzen
  },

  kira: {
    startAccuracy: 0.6,
    learnPerCase: 0.06,        // pro richtiger Entscheidung, die sie mitliest
    maxAccuracy: 0.97,
    startRate: 0.1,            // Fälle pro Sekunde
    ratePerCase: 0.25,
    runningRate: 97,           // Fälle pro Sekunde, wenn sie allein arbeitet
    caseEvery: 3.5,              // s, bis im letzten Kapitel ein Fall für dich kommt
    ownCaseTime: 0.4,          // s Bearbeitungszeit für deinen Antrag
  },

  jobless: {
    monthsPerStep: 9,
    lossPerStep: 6500,         // € Miete und Leben minus Arbeitslosengeld
    therapyPrice: 600,
    coursePrice: 900,
  },
  pension: 1140,               // € pro Monat, die du beantragst
  endMoney: 3.20,              // Startgeld in Spiel 1
  deposit: 0.25,
};
