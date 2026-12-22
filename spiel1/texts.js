// Alle Texte des Spiels. {name} wird beim Anzeigen ersetzt.
// Der Humor geht nie auf Kosten des Sammlers, sondern auf Kosten des Systems.
const TEXTS = {
  weekdays: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag"],
  zones: { station: "Bahnhof", park: "Park", street: "Wohnstraße", market: "Supermarkt" },

  title: {
    heading: "Geht sich aus",
    lines: [
      "Fünf Tage. Am Freitag ist die Miete fällig: {rent}.",
      "Gehen: WASD oder Pfeiltasten.",
      "Alles andere: Leertaste. Stell dich zu einem Mülleimer und drück sie einmal, um ihn zu durchsuchen. Am Automaten beim Supermarkt gibst du damit deine Flaschen ab.",
    ],
    touchControls: "Bewegen: Finger irgendwo auflegen und ziehen. Suchen und Abgeben: Knopf rechts unten.",
    button: "Montag beginnen",
  },

  morning: {
    heading: "{weekday}, Tag {day} von {days}",
    events: [
      "Ein normaler Tag. Der Rücken meldet sich, sonst niemand.",
      "Es regnet. Der Bahnhof hat ein Dach. Es ist für Reisende.",
      "Am Supermarkt hängt ein neues Schild: „Max. 10 Flaschen pro Abgabe. Aus Rücksicht auf unsere Kunden.“",
      "Die Stadt hat im Park Design-Mülleimer aufgestellt. Sie haben einen Preis gewonnen. Hineingreifen kann man nicht mehr.",
      "Heute ist Fußball. Es gibt mehr Flaschen. Das weiß nicht nur du.",
    ],
    privateGuard: "Im Park patrouilliert heute ein privater Sicherheitsdienst. Er nimmt dir Flaschen ab, wenn er dich erwischt. Der Park gehört allen, nur heute nicht dir.",
    money: "Du hast {money}. Freitag ist die Miete fällig: {rent}.",
    lastDay: "Du hast {money}. Heute Abend ist die Miete fällig: {rent}.",
    hungry: "Du hast gestern nichts gegessen. Du startest mit weniger Energie.",
    pain: "Ohne Medikamente ist der Rücken heute steif. Du gehst langsamer.",
    button: "Losgehen",
  },

  evening: {
    heading: "{weekday}, {time} Uhr",
    money: "In der Tasche: {money}.",
    bottles: "Nicht abgegebene Flaschen: {bottles}. Der Automat hat schon zu.",
    food: "Essen",
    foodNote: "Sonst startest du morgen mit weniger Energie.",
    meds: "Medikamente gegen Rückenschmerzen",
    medsNote: "Sonst gehst du morgen langsamer.",
    shelter: "Notschlafstelle",
    shelterNote: "Aufnahme bis 18 Uhr. Kostenlos, wenn man rechtzeitig aufhört zu arbeiten.",
    shelterPrice: "zu spät",
    rent: "Das bleibt für die Miete",
    rentNote: "Noch {missing} bis zur Miete.",
    rentNoteDone: "Das reicht für die Miete. Wenn nichts dazwischenkommt.",
    button: "Schlafen",
    rentDue: "Die Miete ist fällig: {rent}.",
    rentPaid: "Du zahlst. Es bleiben {rest}. Die nächste Miete ist in einem Monat fällig.",
    rentMissing: "Es fehlen {missing}. Ratenzahlung ist laut Vertrag nicht vorgesehen.",
    lastButton: "Zur Bilanz",
  },

  // Was der Sammler bei wenig Energie vor sich hin sagt. hungry/pain: nur nach so einer Nacht.
  moans: {
    tired: ["Ich kann nimmer.", "Nur kurz hinsetzen. Wo denn?", "Meine Füße.", "Die Tasche war auch schon leichter.", "Früher bin ich zum Aufzug gegangen.", "Einer geht noch. Ein Kübel, mein ich."],
    hungry: ["Mein Magen knurrt lauter als der Automat.", "Gestern nichts, heute wenig.", "Riecht es da nach Leberkäs?"],
    pain: ["Der Rücken. Eh klar.", "Bücken geht. Aufstehen nicht."],
  },

  insults: [
    "Such dir halt eine Arbeit!",
    "Verpiss dich!",
    "Muss das hier sein?",
    "Also ich würde mich schämen.",
    "Finger weg, das ist Privatmüll!",
    "In Österreich muss keiner arm sein.",
    "Schau nicht hin, Schatz.",
    "Das zahlen alles wir.",
    "Machen Sie danach wieder zu?",
    "Und davon kaufst du dir Schnaps, oder?",
    "Früher war das eine gute Gegend.",
    "Sie verschrecken die Kunden.",
    "Ich habe auch nichts geschenkt bekommen. Nur geerbt.",
    "Geh weg, du stinkst!",
    "Selber schuld.",
    "Andere stehen um fünf in der Früh auf!",
    "Schon wieder der.",
    "Kein Kleingeld. Ich zahle nur mit Karte.",
    "Wer will, der findet auch was.",
    "Nicht vor den Kindern!",
    "Haben Sie dafür eine Genehmigung?",
    "Ich spende eh. Zu Weihnachten.",
  ],
  // gift: bottles | money | food oder weglassen, dann bleibt es bei netten Worten.
  friendly: [
    { text: "Grüß Gott! Kalt heute, gell?" },
    { text: "Passen Sie auf sich auf." },
    { text: "Meine Mutter hat auch gesammelt. Alles Gute!" },
    { text: "Warten S', die sind für Sie.", gift: "bottles" },
    { text: "Wir hatten eine Feier. Mögen Sie die Flaschen?", gift: "bottles" },
    { text: "Da, nehmen Sie. Ist nicht viel.", gift: "money" },
    { text: "Kaufen Sie sich was Warmes.", gift: "money" },
    { text: "Ich hab eine Wurstsemmel zu viel.", gift: "food" },
    { text: "Mögen Sie einen Tee? Ist noch heiß.", gift: "food" },
  ],
  gifts: { bottles: "Flaschen: +{n}", money: "+{n}", food: "Tut gut. +Energie" },

  // shouts: beim Entdecken, lines: beim Erwischen
  guards: {
    police: {
      shouts: ["Entschuldigung, Sie da!", "Bleiben Sie bitte kurz stehen."],
      lines: [
        "Ich mache nur meinen Job.",
        "Persönlich hab ich nichts gegen Sie. Dienstlich schon.",
        "Es gab eine Beschwerde. Es gibt immer eine Beschwerde.",
        "Ich hab die Regeln nicht gemacht.",
        "Wenn ich bei Ihnen wegschaue, muss ich bei allen wegschauen.",
        "Glauben Sie, mir macht das Spaß?",
        "Aufenthalt nur mit gültigem Fahrschein.",
        "Mein Chef schaut auf die Zahlen.",
        "Gehen Sie woanders hin. Wohin, steht nicht in der Vorschrift.",
      ],
    },
    private: {
      shouts: ["He! Du da!", "Stehen bleiben!"],
      lines: [
        "Raus da! Sofort!",
        "Die Flaschen bleiben hier. Eigentum vom Betreiber.",
        "Noch einmal, und du fliegst richtig.",
        "Diskutier nicht mit mir.",
        "Solche wie dich will hier keiner sehen.",
        "Beschwer dich doch. Bei mir.",
      ],
    },
    clerk: {
      shouts: ["Na, Sie schon wieder!", "Moment! Wie viele Flaschen sind das?"],
      lines: [
        "Kommen S' ein andermal mit den vielen Flaschen. G'sindel, Sie!",
        "Raus mit den vielen Flaschen! Gehn S' woanders hin!",
        "Sie stinken ja!",
        "Der Automat ist für Kunden. Kaufen Sie was?",
        "Wegen Ihnen ist der Automat dauernd voll!",
        "Das ist ein Supermarkt und keine Müllhalde.",
        "Und wer wischt das wieder auf? Ich!",
        "Annehmen müssen wir's. Aber nicht heute.",
      ],
    },
  },
  // Der zweite Sammler. when: nur, wenn es gerade passt (Bedingungen in entities.js).
  // gift: bottles = schenkt Flaschen, leftover = stellt eine Flasche an die Wohnstraße.
  rival: {
    lines: [
      { text: "Servus, Kollege." },
      { text: "Auch wegen der Miete da?" },
      { text: "Früher war ich Koch. Und du?" },
      { text: "Zwei Leute, ein Mistkübel. Das nennt man Marktwirtschaft." },
      { text: "Wenn wir uns streiten, freut sich nur der Automat." },
      { text: "Ich bin selbstständig. Ohne Selbst und ohne ständig Geld." },
      { text: "Mein Büro hat zehn Filialen. Alle mit Deckel." },
      { text: "Pass auf dich auf. Macht sonst keiner." },
      { text: "Fußball ist unser Weihnachten.", when: "football" },
      { text: "Im Supermarkt nie mehr als neun Flaschen. Glaub mir.", when: "manyBottles" },
      { text: "Der Polizist ist eh in Ordnung. Er darf's nur nicht zeigen.", when: "nearStation" },
      { text: "Beim Privaten im Park: nicht reden, rennen.", when: "privateGuard" },
      { text: "Jede fünfte Dose erkennt er nicht. Ich hab mitgezählt.", when: "nearMarket" },
      { text: "Die Design-Kübel haben einen Preis gewonnen. Ich hab noch nie einen gewonnen.", when: "designBins" },
      { text: "Der mit dem Hund ist wieder unterwegs. Mach einen Bogen.", when: "dog" },
      { text: "Da, nimm zwei. Ich hab heute Glück gehabt.", when: "fewBottles", gift: "bottles" },
      { text: "Links in der Wohnstraße hab ich dir was übrig gelassen.", when: "leftoverFree", gift: "leftover" },
    ],
    // wenn er dir einen vollen Mülleimer wegschnappt
    snatch: [
      "Tut mir leid. Ich muss auch was essen.",
      "Den hab ich schon. Nix für ungut.",
    ],
  },

  dog: {
    shouts: ["Rex! Schau, wer da ist!", "Rex, lauf!"],
    lines: [
      "Verschwind, du Penner!",
      "Der tut nix. Außer bei solchen wie dir.",
      "Der Rex riecht Gesindel.",
      "Hau ab! Die Leine ist nur Dekoration.",
      "Mein Hund hat einen Stammbaum. Und du?",
      "Der Rex zahlt Hundesteuer. Was zahlst du?",
      "Lauf nur, das ist sein Hobby!",
    ],
  },
  confiscated: "Flaschen abgenommen: {n}",

  // Hinweis über der Figur, wenn etwas in Reichweite ist (nur mit Tastatur)
  keyHints: { search: "Leertaste: Suchen", pickUp: "Leertaste: Flasche nehmen", deposit: "Leertaste: Abgeben" },

  touchSearch: "Suchen",
  touchDeposit: "Abgeben",

  found: "+{n}",
  empty: "Leer",
  bagFull: "Tasche voll",
  beside: "Steht daneben. Danke. +1",
  designBin: "Kein Hineingreifen möglich",
  noBottles: "Keine Flaschen",
  machineBroken: "Außer Betrieb",
  machineBrokenSoon: "Außer Betrieb. Das Personal ist informiert.",
  rejected: "Artikel nicht erkannt",
  depositLimit: "Max. {n} pro Abgabe. Bitte warten.",
  coffee: "Eine andere Kassiererin bringt dir einen Kaffee.",
  machineSign: "Leergut",
  limitSign: "Max. {n} Flaschen",

  chat: {
    title: "Was die Leute sagen",
    empty: "Noch hat niemand mit dir geredet.",
    names: { player: "Du", man: "Passant", woman: "Passantin", police: "Polizist", private: "Sicherheitsdienst", clerk: "Mitarbeiterin", rival: "Der andere Sammler", dog: "Mann mit Hund" },
  },

  hud: { energy: "Energie", dignity: "Würde", clock: "{weekday} {time}" },

  summary: {
    heading: "Bilanz",
    work: "{days} Tage. {km} km gelaufen. {bins} Mülleimer durchsucht. {earned} verdient.",
    hourly: "Das sind {hourly} pro Stunde.",
    insults: "Wie oft dich jemand beleidigt hat: {insults}",
    kind: "Wie oft dich jemand angesprochen hat, ohne dich zu beleidigen: {kind}",
    rent: "Die Miete war {rent}.",
    rentPaid: "Du hast sie bezahlt.",
    rentMissing: "Dir haben {missing} gefehlt.",
    button: "Nochmal spielen",
  },
};
