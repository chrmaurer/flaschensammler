// Alle Texte des Spiels. {name} wird beim Anzeigen ersetzt.
const TEXTS = {
  title: {
    heading: "Pfandfrei",
    lines: [
      "Die Vorgeschichte. Bevor du Flaschen gesammelt hast, hattest du einen Schreibtisch.",
      "Du entscheidest bei einer Versicherung über Anträge. Lies die Regeln, dann: ← ablehnen, → genehmigen.",
    ],
    button: "Dienst beginnen",
  },

  chapters: [
    {
      heading: "2018: Der gute Job",
      intro: [
        "Seit 21 Jahren Sachbearbeiter. Unbefristet, 14 Gehälter, ein Parkplatz mit deinem Namen.",
        "Leere Flaschen wirfst du weg. Wegen 25 Cent stellt man sich nicht an.",
      ],
      done: "Der Chef klopft dir auf die Schulter. „Leute wie Sie kann man nicht ersetzen.“",
      missed: "Der Chef klopft dir auf die Schulter. „Wird schon. Leute wie Sie kann man nicht ersetzen.“",
    },
    {
      heading: "2021: Der Rücken",
      intro: [
        "24 Jahre Schreibtisch, jetzt zahlt der Rücken nach. Einen höhenverstellbaren Tisch hast du beantragt. Der Antrag liegt.",
        "Beim Sitzen steigt der Schmerz. Leertaste: aufstehen und wieder hinsetzen. Im Stehen kannst du nicht arbeiten.",
      ],
      done: "Soll erfüllt. In der Beurteilung steht: „Steht häufig herum.“",
      missed: "Soll verfehlt. In der Beurteilung steht: „Steht häufig herum.“",
    },
    {
      heading: "2024: Die Kollegin",
      intro: [
        "Das ist KIRA. Sie ist eine KI und nur zur Unterstützung da. Zwei Kollegen feiern Abschied, es gibt Kuchen.",
        "KIRA schlägt dir eine Entscheidung vor. Sie irrt sich noch oft. Entscheide richtig, dann lernt sie von dir.",
        "Neu ist Regel 3: Rückenleiden werden abgelehnt. Sie sind schwer zu beweisen.",
      ],
      done: "„Großartig“, sagt der Chef. „KIRA hat so viel von Ihnen gelernt.“",
      missed: "„Macht nichts“, sagt der Chef. „KIRA hat den Rest erledigt.“",
    },
    {
      heading: "2025: Zur Unterstützung",
      intro: [
        "KIRA arbeitet jetzt allein. Du bekommst nur mehr die Fälle, bei denen sie unsicher ist.",
        "Der höhenverstellbare Tisch ist genehmigt worden. Er steht im Serverraum.",
      ],
      done: "KIRA hat heute {kira} Fälle erledigt, du {own}. Deine Stelle wird „im Zuge der Digitalisierung nicht nachbesetzt“. Du sitzt noch drauf.",
      missed: "",
    },
  ],
  chapterButton: "An die Arbeit",
  resultHeading: "Dienstschluss",
  result: "Richtig entschieden: {own}. Fehler: {errors}.",
  bonus: "Prämie: {bonus}.",
  savings: "Am Konto: {savings}.",
  resultButton: "Weiter",
  severance: "Abfertigung und Restgehalt sind überwiesen.",
  firedButton: "Schreibtisch räumen",

  rulesHeading: "Regeln",
  rules: [
    "Ohne Attest: ablehnen.",
    "Über {max}: ablehnen.",
    "Rückenleiden: ablehnen.",
  ],
  rulesElse: "Sonst: genehmigen.",

  hud: { quota: "Erledigt {own} / {quota}", own: "Erledigt {own}", pain: "Rückenschmerz", kira: "KIRA {n}" },
  caseTitle: "Antrag Nr. {id}",
  caseFields: { name: "Name", diagnosis: "Diagnose", certificate: "Attest", amount: "Betrag" },
  yes: "liegt bei",
  no: "fehlt",
  reject: "← Ablehnen",
  approve: "Genehmigen →",
  stand: "Aufstehen (Leertaste)",
  sit: "Hinsetzen (Leertaste)",
  stampReject: "Abgelehnt",
  stampApprove: "Genehmigt",
  wrong: "Falsch: Regel {n} beachten.",
  wrongReject: "Falsch: Hier spricht nichts dagegen.",
  suggestReject: "KIRA schlägt vor: ablehnen",
  suggestApprove: "KIRA schlägt vor: genehmigen",
  standing: "Du stehst. Der Rücken dankt, die Statistik nicht.",
  locked: "Der Rücken macht zu. Du kommst gerade nicht hoch.",
  waiting: "Kein Fall für dich. KIRA ist sich sicher.",
  loading: "Nächster Akt …",

  names: ["A. Huber", "M. Yılmaz", "S. Gruber", "J. Novak", "E. Bauer", "D. Petrović", "K. Wagner", "L. Moser", "T. Pichler", "R. Horvat", "F. Steiner", "N. Kovács"],
  backDiagnosis: "Rückenleiden",
  diagnoses: ["Knieoperation", "Burn-out", "Armbruch", "Herzinfarkt", "Asthma", "Hüftgelenk", "Schulterriss"],

  jobless: {
    heading: "Ohne Arbeit, Monat {month}",
    intro: "Du bist 57. Am Konto: {savings}. In {months} Monaten geht {loss} mehr weg, als hereinkommt.",
    question: "Was versuchst du?",
    button: "Weiter",
    free: "kostenlos",
  },
  // kind: ai | back | age. Der Grund wird für die Bilanz gezählt.
  applications: [
    { kind: "ai", job: "Sachbearbeiter, andere Versicherung", answer: "„Diese Stelle betreut inzwischen KIRA. Sie hat hervorragende Referenzen. Von Ihnen.“" },
    { kind: "back", job: "Lagermitarbeiter", answer: "„Heben Sie 25 Kilo?“ Du hebst nicht einmal den Einkauf. Absage noch im Gespräch." },
    { kind: "ai", job: "Kundendienst am Telefon", answer: "Das Bewerbungsgespräch führt ein Chatbot. Es geht um die Stelle eines Chatbots." },
    { kind: "back", job: "Portier, Nachtdienst", answer: "„Zwölf Stunden sitzen, schaffen Sie das?“ Du stehst beim Antworten. Das war die Antwort." },
    { kind: "ai", job: "Buchhalter in einer Kanzlei", answer: "Absage nach elf Sekunden, um 3:14 Uhr in der Nacht. Mit besten Grüßen, das Team." },
    { kind: "back", job: "Regalbetreuer im Supermarkt", answer: "Nach dem Probetag kannst du dich zwei Wochen nicht bücken. Man wünscht dir alles Gute." },
    { kind: "age", job: "Büroassistent, junges Team", answer: "„Sie sind leider überqualifiziert.“ Das ist das höfliche Wort für 57." },
    { kind: "ai", job: "Datenprüfer für KI-Systeme", answer: "Vier Euro pro Stunde, befristet, bis die KI es selbst kann. Das war letzte Woche." },
    { kind: "back", job: "Fahrer für Paketdienst", answer: "180 Pakete am Tag, dritter Stock ohne Lift. Der Betriebsarzt lacht kurz und entschuldigt sich dann." },
  ],
  therapy: { job: "Physiotherapie privat zahlen", answer: "Es hilft ein bisschen. Den Kassenplatz bekommst du in sieben Monaten." },
  course: { job: "Kurs „Fit für KI“ machen", answer: "Du bekommst ein Zertifikat. Den Kurs hat KIRA gehalten." },
  outOfOptions: { job: "Noch einmal bei allen nachfragen", answer: "Deine Bewerbungen bleiben „in Evidenz“. Evidenz ist ein großer Ort." },

  ownCase: {
    heading: "Dein Antrag",
    intro: "Das Ersparte ist weg. Du beantragst eine Berufsunfähigkeitsrente. Bei deiner alten Versicherung, das Formular kennst du auswendig.",
    you: "Du",
    perMonth: "{amount} im Monat",
    button: "Antrag abschicken",
    answer: "Entschieden von KIRA in {time} Sekunden. Grund: Regel 3, Rückenleiden.",
    learned: "KIRA hat diese Entscheidung aus {n} Fällen gelernt, die du selbst bearbeitet hast.",
    learnedNone: "Von dir hat KIRA das nicht gelernt. Es hat auch ohne dich gereicht.",
    answerButton: "Zur Kenntnis nehmen",
  },

  summary: {
    heading: "Bilanz",
    work: "28 Dienstjahre. {own} Anträge richtig entschieden. KIRA hat an einem Tag {kira} geschafft.",
    corrections: "So oft hast du KIRA ausgebessert: {corrections}",
    applications: "Bewerbungen: {applications}. Absagen: {applications}.",
    reasons: "Zu teuer neben einer KI: {ai}. Zu kaputt für den Rest: {back}. Zu alt: {age}.",
    money: "Nach Miete, Strom und Mahnspesen bleiben dir {money}.",
    bottle: "Am Küchentisch steht eine leere Flasche. Bisher hättest du sie weggeworfen. Du drehst sie um und liest: Pfand {deposit}.",
    next: "Weiter mit „Knapp daneben“",
    again: "Nochmal spielen",
  },
};
