// Alle Texte des Spiels. {name} wird beim Anzeigen ersetzt.
const TEXTS = {
  title: {
    heading: "Unersetzlich",
    lines: [
      "Bevor du Flaschen gesammelt hast, hattest du einen Schreibtisch bei einer Versicherung.",
      "Prüf die Anträge nach den Regeln: ← ablehnen, → genehmigen.",
    ],
    button: "Dienst beginnen",
  },

  // done/missed: Ergebnis des Tages, steht auf der Karte des nächsten Kapitels.
  chapters: [
    {
      heading: "2018: Der gute Job",
      intro: ["21 Jahre im Haus, Parkplatz mit deinem Namen. Leere Flaschen wirfst du weg."],
      done: "Der Chef: „Leute wie Sie kann man nicht ersetzen.“",
      missed: "Der Chef: „Wird schon. Leute wie Sie kann man nicht ersetzen.“",
    },
    {
      heading: "2021: Der Rücken",
      intro: ["Sitzen tut jetzt weh. Steh zwischendurch auf und setz dich wieder hin. Im Stehen kannst du nicht arbeiten."],
      done: "Soll erfüllt. Beurteilung: „Steht häufig herum.“",
      missed: "Soll verfehlt. Beurteilung: „Steht häufig herum.“",
    },
    {
      heading: "2024: Die Kollegin",
      intro: [
        "KIRA ist eine KI, „nur zur Unterstützung“. Sie schlägt vor, irrt sich oft und lernt aus deinen richtigen Entscheidungen.",
        "Neue Regel 3: Rückenleiden ablehnen.",
      ],
      done: "Der Chef: „KIRA hat so viel von Ihnen gelernt!“",
      missed: "Der Chef: „Macht nichts, den Rest hat KIRA erledigt.“",
    },
    {
      heading: "2025: Zur Unterstützung",
      intro: ["KIRA arbeitet allein. Du bekommst nur, wobei sie unsicher ist."],
      done: "KIRA hat heute {kira} Fälle erledigt, du {own}. Deine Stelle wird nicht nachbesetzt. Du sitzt noch drauf.",
      missed: "",
    },
  ],
  chapterButton: "An die Arbeit",
  resultHeading: "Dienstschluss",
  result: "Richtig: {own}. Fehler: {errors}.",
  bonus: "Prämie: {bonus}.",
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
  stand: "Aufstehen",
  sit: "Hinsetzen",
  standKey: " (Leertaste)",       // wird am Handy ausgeblendet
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
    intro: "Du bist 57. Am Konto: {savings}. In {months} Monaten geht {loss} mehr weg, als hereinkommt. Was versuchst du?",
    free: "kostenlos",
  },
  // kind: ai | back | age. Angeboten werden möglichst zwei verschiedene Absagegründe.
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
    intro: "Das Ersparte ist weg. Du beantragst Berufsunfähigkeitsrente, bei deiner alten Versicherung.",
    you: "Du",
    perMonth: "{amount} im Monat",
    button: "Antrag abschicken",
    answer: "Entschieden von KIRA in {time} Sekunden. Grund: Regel 3, Rückenleiden.",
    learned: "Gelernt hat sie das aus {n} Fällen, die du bearbeitet hast.",
    learnedNone: "Von dir hat KIRA das nicht gelernt. Es hat auch ohne dich gereicht.",
    answerButton: "Zur Kenntnis nehmen",
  },

  summary: {
    heading: "Bilanz",
    work: "28 Dienstjahre. Bewerbungen: {applications}. Absagen: {applications}.",
    money: "Nach Miete und Mahnspesen bleiben dir {money}.",
    bottle: "Am Küchentisch steht eine leere Flasche. Du drehst sie um und liest: Pfand {deposit}.",
    next: "Weiter mit „Knapp daneben“",
    again: "Nochmal spielen",
  },
};
