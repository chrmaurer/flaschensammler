// Ablauf: vier Bürokapitel, Arbeitssuche, eigener Antrag, Bilanz.
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

let game = null;
let shift = null; // laufender Arbeitstag oder null

function newGame() {
  game = {
    chapter: 0,
    savings: CONFIG.startSavings,
    nextId: 4711,
    own: 0,            // richtig entschiedene Fälle insgesamt
    taught: 0,         // Fälle, aus denen KIRA gelernt hat
    corrections: 0,    // davon: KIRA lag falsch
    kiraDay: 0,        // KIRAs Fälle am letzten Tag
    month: 0,
    open: [...TEXTS.applications],
    rejected: { ai: 0, back: 0, age: 0 },
    therapyDone: false,
    courseDone: false,
  };
}

// ---------- Akten ----------
// Nummer der ersten verletzten Regel oder -1, wenn der Fall zu genehmigen ist.
function brokenRule(file, rules) {
  const broken = [!file.certificate, file.amount > CONFIG.maxAmount, file.diagnosis === TEXTS.backDiagnosis];
  return broken.slice(0, rules).indexOf(true);
}

function createFile(rules) {
  const breaks = Math.random() < CONFIG.approveShare ? -1 : Math.floor(rand(0, rules));
  const max = CONFIG.maxAmount;
  const amount = breaks === 1 ? rand(max * 1.05, max * 2.4) : rand(max * 0.1, max);
  // Solange Regel 3 nicht gilt, sind Rückenleiden ganz normale Fälle.
  const back = rules > 2 ? breaks === 2 : Math.random() < 0.25;
  return {
    id: game.nextId++,
    name: pick(TEXTS.names),
    diagnosis: back ? TEXTS.backDiagnosis : pick(TEXTS.diagnoses),
    certificate: breaks !== 0,
    amount: Math.floor(amount / 10) * 10,
  };
}

function kiraAccuracy() {
  const c = CONFIG.kira;
  return Math.min(c.maxAccuracy, c.startAccuracy + game.taught * c.learnPerCase);
}

// ---------- Arbeitstag ----------
function startShift() {
  const chapter = CONFIG.chapters[game.chapter];
  shift = {
    chapter, time: 0, own: 0, errors: 0, pain: 0, kira: 0,
    standing: false,
    locked: 0,         // s, die der Rücken noch blockiert
    file: null,
    decision: null,
    wait: chapter.kira === "running" ? CONFIG.kira.caseEvery / 2 : 0, // s bis zum nächsten Schritt
  };
  showOffice(chapter, { onDecide: decide, onStand: toggleStanding });
  drawHud(shift);
  drawDesk(shift);
}

function canDecide(s) {
  return Boolean(s.file) && !s.decision && !s.standing && s.locked <= 0;
}

function decide(approved) {
  if (!shift || !canDecide(shift)) return;
  const { file, chapter } = shift;
  const rule = brokenRule(file, chapter.rules);
  const correct = approved === (rule < 0);
  shift.decision = { approved, correct, rule };
  shift.wait = correct ? CONFIG.stampTime : CONFIG.errorTime;
  if (correct) {
    shift.own++;
    game.own++;
    if (chapter.kira === "learning") {
      game.taught++;
      if (file.suggestion !== approved) game.corrections++;
    }
  } else {
    shift.errors++;
  }
  drawDesk(shift);
}

function toggleStanding() {
  if (!shift || !shift.chapter.pain || shift.locked > 0) return;
  shift.standing = !shift.standing;
  drawDesk(shift);
}

function painDelay() {
  const c = CONFIG.pain;
  return Math.max(0, (shift.pain - c.slowFrom) / (c.max - c.slowFrom)) * c.slowMax;
}

function nextFile() {
  const { chapter } = shift;
  shift.file = createFile(chapter.rules);
  if (chapter.kira === "learning") {
    const right = brokenRule(shift.file, chapter.rules) < 0;
    shift.file.suggestion = Math.random() < kiraAccuracy() ? right : !right;
  }
  drawDesk(shift);
}

function updatePain(dt) {
  const c = CONFIG.pain;
  if (shift.locked > 0) {
    shift.locked -= dt;
    if (shift.locked <= 0) {
      shift.pain = c.afterLock;
      drawDesk(shift);
    }
    return;
  }
  const change = shift.standing ? c.perSecondStanding : c.perSecondSitting;
  shift.pain = Math.min(c.max, Math.max(0, shift.pain + change * dt));
  if (shift.pain >= c.max) {
    shift.locked = c.lockTime;
    drawDesk(shift);
  }
}

function updateKira(dt) {
  const c = CONFIG.kira;
  const rate = shift.chapter.kira === "running" ? c.runningRate : c.startRate + shift.own * c.ratePerCase;
  shift.kira += rate * dt;
}

function update(dt) {
  if (!shift) return;
  const { chapter } = shift;
  shift.time += dt;
  if (chapter.pain) updatePain(dt);
  if (chapter.kira) updateKira(dt);

  if (shift.wait > 0) shift.wait -= dt;
  if (shift.wait <= 0) {
    if (shift.decision) {
      shift.file = shift.decision = null;
      shift.wait = chapter.kira === "running" ? CONFIG.kira.caseEvery : painDelay();
      drawDesk(shift);
    } else if (!shift.file) {
      nextFile();
    }
  }
  drawHud(shift);
  if (shift.time >= chapter.duration) endShift();
}

function endShift() {
  const { chapter, own, errors, kira } = shift;
  const t = TEXTS.chapters[game.chapter];
  const last = game.chapter === CONFIG.chapters.length - 1;
  const reached = own >= chapter.quota;
  shift = null;
  game.savings += chapter.savings;
  game.kiraDay = Math.floor(kira);

  const lines = [
    fill(TEXTS.result, { own, errors }),
    fill(reached ? t.done : t.missed, { kira: number(kira), own }),
  ];
  if (last) {
    lines.push(TEXTS.severance);
  } else if (reached) {
    game.savings += CONFIG.bonus;
    lines.push(fill(TEXTS.bonus, { bonus: euro(CONFIG.bonus) }));
  }
  lines.push(fill(TEXTS.savings, { savings: euro(game.savings) }));
  showCard({
    heading: TEXTS.resultHeading,
    lines,
    button: last ? TEXTS.firedButton : TEXTS.resultButton,
    onDone: () => {
      game.chapter++;
      if (last) showJobless();
      else showChapter();
    },
  });
}

// ---------- Karten ----------
function showTitle() {
  newGame();
  showCard({ ...TEXTS.title, onDone: showChapter });
}

function showChapter() {
  const t = TEXTS.chapters[game.chapter];
  showCard({ heading: t.heading, lines: t.intro, button: TEXTS.chapterButton, onDone: startShift });
}

// ---------- Arbeitssuche ----------
function joblessOptions() {
  const c = CONFIG.jobless;
  const options = [];
  // Möglichst zwei verschiedene Absagegründe anbieten
  const first = game.open.length ? pick(game.open) : null;
  const others = game.open.filter((a) => a !== first);
  const different = others.filter((a) => a.kind !== first.kind);
  if (first) options.push(first);
  if (others.length) options.push(pick(different.length ? different : others));
  if (!game.therapyDone) options.push({ ...TEXTS.therapy, price: c.therapyPrice, flag: "therapyDone" });
  else if (!game.courseDone) options.push({ ...TEXTS.course, price: c.coursePrice, flag: "courseDone" });
  if (!options.length) options.push(TEXTS.outOfOptions);
  return options;
}

function showJobless() {
  const t = TEXTS.jobless;
  const loss = CONFIG.jobless.lossPerStep;
  game.month += CONFIG.jobless.monthsPerStep;
  const heading = fill(t.heading, { month: game.month });
  const extra = joblessOptions().map((option) =>
    optionButton({ ...option, disabled: option.price > game.savings }, () => tryOption(option, heading)));
  showCard({
    heading,
    lines: [fill(t.intro, { savings: euro(game.savings), loss: euro(loss), months: CONFIG.jobless.monthsPerStep }), t.question],
    extra,
  });
}

function tryOption(option, heading) {
  if (option.kind) {
    game.rejected[option.kind]++;
    game.open = game.open.filter((a) => a !== option);
  }
  if (option.flag) game[option.flag] = true;
  game.savings = Math.max(0, game.savings - (option.price ?? 0) - CONFIG.jobless.lossPerStep);
  showCard({
    heading,
    lines: [option.job + ".", option.answer, fill(TEXTS.savings, { savings: euro(game.savings) })],
    button: TEXTS.jobless.button,
    onDone: game.savings > 0 ? showJobless : showOwnCase,
  });
}

// ---------- Eigener Antrag und Ende ----------
function ownFile(approved) {
  const t = TEXTS.ownCase;
  const box = element("div", "case");
  box.append(
    element("h2", "", fill(TEXTS.caseTitle, { id: number(game.nextId + game.kiraDay) })),
    caseFields({
      name: t.you,
      diagnosis: TEXTS.backDiagnosis,
      certificate: true,
      amountText: fill(t.perMonth, { amount: euro(CONFIG.pension) }),
    }),
  );
  if (approved !== undefined) box.append(stamp(approved));
  return box;
}

function showOwnCase() {
  const t = TEXTS.ownCase;
  showCard({ heading: t.heading, lines: [t.intro], extra: [ownFile()], button: t.button, onDone: showOwnAnswer });
}

function showOwnAnswer() {
  const t = TEXTS.ownCase;
  showCard({
    heading: t.heading,
    lines: [
      fill(t.answer, { time: String(CONFIG.kira.ownCaseTime).replace(".", ",") }),
      game.taught ? fill(t.learned, { n: game.taught }) : t.learnedNone,
    ],
    extra: [ownFile(false)],
    button: t.answerButton,
    onDone: showSummary,
  });
}

function showSummary() {
  const t = TEXTS.summary;
  const { ai, back, age } = game.rejected;
  showCard({
    heading: t.heading,
    lines: [
      fill(t.work, { own: game.own, kira: number(game.kiraDay) }),
      fill(t.corrections, game),
      fill(t.applications, { applications: ai + back + age }),
      fill(t.reasons, { ai, back, age }),
      fill(t.money, { money: euro(CONFIG.endMoney) }),
      fill(t.bottle, { deposit: euro(CONFIG.deposit) }),
    ],
    link: { text: t.next, href: "../spiel1/index.html" },
    button: t.again,
    onDone: showTitle,
  });
}

// ---------- Eingabe und Schleife ----------
window.addEventListener("keydown", (e) => {
  if (!shift) {
    // Gehaltene Tasten sollen keine Karten wegklicken.
    if (e.repeat && (e.code === "Space" || e.code === "Enter")) e.preventDefault();
    return;
  }
  const action = {
    ArrowLeft: () => decide(false), KeyA: () => decide(false),
    ArrowRight: () => decide(true), KeyD: () => decide(true),
    Space: toggleStanding,
  }[e.code];
  if (!action) return;
  e.preventDefault();
  if (!e.repeat) action();
});

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, CONFIG.maxFrameTime);
  lastTime = now;
  update(dt);
  requestAnimationFrame(frame);
}

showTitle();
requestAnimationFrame(frame);
