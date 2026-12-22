// Alle Texte des Spiels. Kurz halten: Im Spiel höchstens ein Satz auf einmal.
const TEXTS = {
  title: {
    heading: "Nicht zuständig",
    lines: ["Drei Zettel, drei Schalter, offen bis 12 Uhr.", "Bleib am Schalter hartnäckig. Aber stör niemanden in der Pause ☕."],
    keys: "Gehen: Pfeiltasten oder WASD",
    touch: "Gehen: Finger auflegen und ziehen",
    button: "Nummer ziehen",
  },
  counters: { home: "Meldeamt", money: "Bank", form: "Sozialamt" },
  helper: "Sozialarbeiter",
  seats: ["Wartende", "Wartender", "Ältere Wartende"], // Reihenfolge wie LOOKS.people
  chat: { title: "Was die Leute sagen", empty: "Noch hat niemand mit dir geredet." },
  pauseSign: "PAUSE",

  // Wer stehen bleibt, hört eine Ausrede nach der anderen. Die erste ist immer die erste der Liste.
  clerks: {
    home: {
      excuses: [
        { text: "Nicht zuständig." },
        { text: "Ohne Adresse kann ich Ihnen nichts schicken. Auch keine Absage." },
        { text: "Sie müssen persönlich kommen. Ja, noch persönlicher." },
        { text: "Laut System gibt es Sie gar nicht." },
        { text: "Ihr Vermieter muss unterschreiben. Der, der Sie rauswirft." },
        { text: "Das Formular ist neu. Das alte war besser. Beide gelten nicht." },
        { text: "Haben Sie das in dreifacher Ausfertigung? In Blau?" },
        { text: "Ihre Situation kann man gar nicht eingeben." },
      ],
      yields: "Na gut. Dann wohnen Sie halt irgendwo.",
      stamped: "Passt. Willkommen in der Statistik.",
      disturbed: "Ich bin jetzt auch nicht gemeldet. PAUSE!",
    },
    money: {
      excuses: [
        { text: "Nicht zuständig." },
        { text: "Für ein Konto ohne Geld verrechnen wir eine Gebühr." },
        { text: "Kredit kriegen Sie, sobald Sie keinen brauchen." },
        { text: "Das geht nur in der App. Für die App brauchen Sie ein Konto." },
        { text: "Ihr Berater ist im Urlaub. Von Ihren Spesen." },
        { text: "Unter 10.000 Euro reden wir eigentlich nicht." },
        { text: "Dafür bräuchten Sie mindestens drei Lohnzettel." },
        { text: "Uns hat man auch gerettet. Aber wir sind systemrelevant." },
      ],
      yields: "Na gut. Aber nehmen Sie keinen Kugelschreiber mit.",
      stamped: "Passt. Ihr Kontostand: überschaubar.",
      disturbed: "Meine PAUSE wird auch nicht verzinst!",
    },
    form: {
      excuses: [
        { text: "Nicht zuständig." },
        { text: "Sie sind zu früh arm. Kommen Sie nächsten Monat." },
        { text: "Haben Sie einen Termin? Den gibt's nur mit Termin." },
        { text: "Sie schauen aber nicht bedürftig aus." },
        { text: "Letztes Jahr haben S' für den Antrag noch zu viel verdient." },
        { text: "Pfandflaschen? Das ist Einkommen. Das ziehen wir ab." },
        { text: "Das entscheidet jetzt die KI. Die ist auch nicht zuständig." },
        { text: "Wenn ich bei Ihnen eine Ausnahme mache, will jeder zu essen haben." },
      ],
      yields: "Na gut. Aber sagen Sie's nicht weiter.",
      stamped: "Passt. Ich hätt's Ihnen eh gern früher gegeben.",
      disturbed: "Ich habe PAUSE! Die einzige Leistung, die mir zusteht.",
    },
  },
  // Sagen alle Schalter. when: nur, wenn es passt (siehe situations() in game.js).
  anyClerk: [
    { text: "Geht gerade nicht. IT-Probleme." },
    { text: "Das ist sowieso alles bald anders." },
    { text: "In den anderen Bundesländern geht das." },
    { text: "Kommen S' ein anderes Mal wieder.", when: "again" },
    { text: "Sie schon wieder. Es hat sich nichts geändert.", when: "again" },
    { text: "Der Kollege, der das macht, ist eigentlich gerade auf Urlaub.", when: "together" },
    { text: "In dem Jahr wird das nichts mehr.", when: "late" },
    { text: "Das geht sich heute nicht mehr aus.", when: "late" },
  ],
  // Wenn ein Zettel abläuft, sagt das der Schalter, von dem er kommt.
  expired: {
    home: ["Ihr Meldezettel ist abgelaufen. Sie wohnen wieder nirgends.", "Abgelaufen! Der Meldezettel darf nicht älter sein, als Sie ausschauen."],
    money: ["Der Kontoauszug ist von heute früh. Der gilt nicht mehr.", "Ihr Kontoauszug ist abgelaufen. Das Geld war's vorher schon."],
    form: ["Ihre Bestätigung ist abgelaufen. Die Armut leider nicht.", "Die Bestätigung hat nur gegolten, solange Sie hier gestanden sind."],
  },
  renewed: "Sie kenn ich ja schon. Das geht schneller.",
  // Mit dem richtigen Zettel dauert es trotzdem kurz.
  stamping: ["Moment, der Drucker spinnt.", "Moment, das System lädt.", "Wo ist jetzt der Stempel?"],
  soon: ["Gleich ist Pause.", "Mein Kaffee wird kalt.", "Ich mach dann kurz zu."],

  helperComes: "Ich komm mit. Bei mir geben sie eher nach.",
  helperLeaves: "Ich muss zum nächsten Fall.",

  // Tipps vom Sozialarbeiter. when wie unten, ohne when passt der Tipp immer.
  tips: {
    desk: [ // er sitzt an seinem Platz und ruft herüber
      { text: "Hol mich dazu. Bei mir geben sie eher nach." },
      { text: "Hartnäckig bleiben. Das sind auch nur Menschen." },
      { text: "In der Pause nie stören. Sonst fängst du von vorn an.", when: "pause" },
      { text: "Schau, welchen Zettel sie wollen. Dann dorthin.", when: "asked" },
      { text: "Der Zettel gilt nur kurz. Schnell zum nächsten Schalter!", when: "running" },
      { text: "Abgelaufen? Hol ihn neu. Beim zweiten Mal geht's schneller.", when: "expired" },
    ],
    along: [ // er begleitet dich
      { text: "Einfach stehen bleiben. Ich red mit." },
      { text: "Das steht dir zu. Das ist kein Almosen." },
      { text: "Nicht entschuldigen. Fragen." },
      { text: "Ich hab 80 Fälle. Du bist keiner davon, du bist du." },
      { text: "Los, der Zettel läuft uns ab!", when: "running" },
      { text: "Gleich ist Pause. Geh einen Schritt zurück.", when: "warned" },
    ],
  },

  // Was die Wartenden sagen. when: nur, wenn es gerade passt (Bedingungen in game.js, situations()).
  murmurs: {
    mean: [
      { text: "Du hast eh kein Geld, was suchst du bei der Bank?", when: "money" },
      { text: "Bei der Bank? Willst leicht dein Pfand anlegen?", when: "money" },
      { text: "Einen Kontoauszug will er. Vom Nichts.", when: "money" },
      { text: "Das zahlen alles wir!", when: "form" },
      { text: "Aha, Sozialamt. Eh klar.", when: "form" },
      { text: "Mein Schwager hat auch nie was gekriegt. Der hat aber ein Haus.", when: "form" },
      { text: "Melden will er sich. Wo denn, im Park?", when: "home" },
      { text: "Wer nichts angestellt hat, hat auch eine Adresse.", when: "home" },
      { text: "Na bravo. Jetzt ist er grantig, und wir warten alle.", when: "disturbed" },
      { text: "Nicht einmal in Ruhe Kaffee trinken lässt er die Leute.", when: "disturbed" },
      { text: "Warum kriegt der was und ich nicht?", when: "paper" },
      { text: "Abgelaufen? Meiner hat gehalten. Bin halt ordentlich.", when: "expired" },
      { text: "Wer trödelt, kriegt halt nichts.", when: "expired" },
      { text: "Mit Begleitung! Allein kann er wohl nicht reden.", when: "together" },
      { text: "Einen eigenen Betreuer hat er. Und wer betreut mich?", when: "together" },
      { text: "Jetzt sammelt er sogar da herinnen Flaschen.", when: "bottles" },
      { text: "Du arbeitest nicht, du hast eh Zeit." },
      { text: "Hinten anstellen! Wir sind auch noch da." },
      { text: "Ich bin nur ausnahmsweise da. Nicht so wie du." },
      { text: "Wer arbeiten will, findet auch was." },
      { text: "Ich hab 40 Jahre eingezahlt. Und du?" },
      { text: "Früher hätt's das nicht gegeben." },
      { text: "Für solche wie dich geht das ganze Budget drauf." },
      { text: "Red nicht so viel, ich hab Nummer 412." },
      { text: "Ein Handy hat er aber schon, oder?" },
      { text: "Ich hab ja nichts gegen Arme. Aber muss das vor mir sein?" },
    ],
    kind: [
      { text: "Die eigentlichen Verbrecher sitzen in den Banken.", when: "money" },
      { text: "Genau, lass dir das nicht gefallen!", when: "disturbed" },
      { text: "Na siehst du! Geht ja doch.", when: "paper" },
      { text: "Das machen die mit Absicht. Gib nicht auf.", when: "expired" },
      { text: "Gut, dass wer mitgeht. Allein hören die nicht zu.", when: "together" },
      { text: "Lass dich nicht kleinkriegen." },
      { text: "Mich haben s' auch dreimal heimgeschickt. Bleib dran." },
      { text: "Hör nicht auf die. Die sitzen ja selber da." },
      { text: "Arm sein ist keine Schande. Das da schon." },
    ],
  },

  end: {
    won: { heading: "Antrag angenommen", lines: ["Angenommen heißt: entgegengenommen.", "Die Antwort kommt in drei Monaten."] },
    lost: { heading: "12 Uhr, zugesperrt", lines: ["Kommen Sie morgen wieder. Mit denselben Zetteln."] },
    stats: "Ausreden: {excuses}. Blöde Sprüche: {mean}. Nette Worte: {kind}.",
    expired: "Abgelaufene Zettel: {expired}.",
    bottles: "🍾 {n} = {euro} €. Bitte als Einkommen angeben.",
    button: "Nochmal anstellen",
  },
};
