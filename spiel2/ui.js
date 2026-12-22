// Darstellung: Textkarten, Büro, Akten.
const screen_ = document.getElementById("screen");

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);
const number = (value) => String(Math.floor(value)).replace(/\B(?=(\d{3})+$)/g, ".");
const euro = (value) => {
  const cents = Math.round((value % 1) * 100);
  return number(value) + (cents ? "," + String(cents).padStart(2, "0") : "") + "\u00a0€";
};

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// Ein schneller letzter Tastendruck soll die nächste Karte nicht wegklicken.
function guarded(action) {
  const shownAt = performance.now();
  return () => {
    if (performance.now() - shownAt >= CONFIG.cardGuardTime * 1000) action();
  };
}

// before: Zeilen zum eben Erlebten, stehen über der Überschrift.
function showCard({ before = [], heading, lines, extra = [], button, onDone, link }) {
  const card = element("section", "card");
  if (before.length) {
    const past = element("div", "before");
    for (const line of before) past.append(element("p", "", line));
    card.append(past);
  }
  card.append(element("h1", "", heading));
  for (const line of lines) card.append(element("p", "", line));
  card.append(...extra);
  const actions = element("div", "actions");
  if (link) {
    const a = element("a", "button", link.text);
    a.href = link.href;
    actions.append(a);
  }
  if (button) {
    const next = element("button", "", button);
    next.addEventListener("click", guarded(onDone));
    actions.append(next);
  }
  card.append(actions);
  screen_.replaceChildren(card);
  window.scrollTo(0, 0);
  card.querySelector("button, a")?.focus({ preventScroll: true });
}

function optionButton({ job, price, disabled }, onPick) {
  const option = element("button", "option");
  option.append(element("span", "", job), element("span", "", price ? euro(price) : TEXTS.jobless.free));
  option.disabled = disabled;
  option.addEventListener("click", guarded(onPick));
  return option;
}

function caseFields(file) {
  const t = TEXTS.caseFields;
  const list = element("dl");
  const rows = [
    [t.name, file.name],
    [t.diagnosis, file.diagnosis],
    [t.certificate, file.certificate ? TEXTS.yes : TEXTS.no],
    [t.amount, file.amountText ?? euro(file.amount)],
  ];
  for (const [label, value] of rows) list.append(element("dt", "", label), element("dd", "", value));
  return list;
}

function stamp(approved) {
  return element("div", `stamp ${approved ? "yes" : "no"}`, approved ? TEXTS.stampApprove : TEXTS.stampReject);
}

// ---------- Büro ----------
let office = null; // Elemente, die sich während der Schicht ändern

function showOffice(chapter, { onDecide, onStand }) {
  const root = element("section", "office");
  const hud = element("div", "hud");
  const clock = element("span");
  const quota = element("span");
  hud.append(clock, quota);
  const bar = element("i");
  if (chapter.pain) {
    const pain = element("span", "pain", TEXTS.hud.pain);
    const frame = element("span", "bar");
    frame.append(bar);
    pain.append(frame);
    hud.append(pain);
  }
  const kira = element("span", "kira");
  if (chapter.kira) hud.append(kira);

  // Jeder Schreibtisch, der frei wird, bekommt einen Server.
  const room = element("div", "room");
  room.setAttribute("aria-hidden", "true");
  const people = ["👩‍💼", "👨‍💼", "👩‍💻", "👨‍💻", "👩‍💼"];
  people.forEach((person, i) => room.append(element("span", "", i < chapter.colleagues ? person : "🗄️")));

  const rules = element("aside", "rules");
  const list = element("ol");
  for (const rule of TEXTS.rules.slice(0, chapter.rules)) {
    list.append(element("li", "", fill(rule, { max: euro(CONFIG.maxAmount) })));
  }
  rules.append(element("h2", "", TEXTS.rulesHeading), list, element("p", "", TEXTS.rulesElse));

  const side = element("div", "side");
  const me = personCanvas();
  me.setAttribute("aria-hidden", "true");
  side.append(rules, me);

  const work = element("div", "work");
  const file = element("div", "case");
  const controls = element("div", "controls");
  const reject = element("button", "", TEXTS.reject);
  const approve = element("button", "", TEXTS.approve);
  const stand = element("button", "stand");
  reject.addEventListener("click", () => onDecide(false));
  approve.addEventListener("click", () => onDecide(true));
  stand.addEventListener("click", onStand);
  controls.append(reject, approve);
  if (chapter.pain) controls.append(stand);
  work.append(file, controls);

  const desk = element("div", "desk");
  desk.append(side, work);
  root.append(hud, room, desk);
  screen_.replaceChildren(root);
  window.scrollTo(0, 0);
  office = { clock, quota, bar, kira, me, file, reject, approve, stand };
}

function drawHud(shift) {
  const { chapter } = shift;
  const { startHour, hours } = CONFIG.workday;
  const minutes = Math.floor((startHour + Math.min(shift.time / chapter.duration, 1) * hours) * 60);
  office.clock.textContent = `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
  office.quota.textContent = fill(chapter.quota ? TEXTS.hud.quota : TEXTS.hud.own, { own: shift.own, quota: chapter.quota });
  office.bar.style.width = `${(shift.pain / CONFIG.pain.max) * 100}%`;
  office.bar.style.background = shift.pain < 35 ? "#5fae5a" : shift.pain < CONFIG.pain.urgentFrom ? "#e0a92e" : "#e0432b";
  drawMe(shift);
  office.kira.textContent = fill(TEXTS.hud.kira, { n: number(shift.kira) });
}

// Figur und Aufsteh-Knopf folgen dem Schmerz in jedem Bild.
function drawMe(shift) {
  const { urgentFrom, relaxed, max } = CONFIG.pain;
  const { pain, standing, up, hair, time } = shift;
  const locked = shift.locked > 0;
  const m = TEXTS.moods;
  const rested = standing && pain <= relaxed;
  const urgent = !standing && !locked && pain >= urgentFrom;
  const bubble = locked ? m.locked : rested ? m.relaxed : standing ? m.standing : urgent ? m.pain : pain > 35 ? m.twinge : "";
  drawPerson(office.me, { pain: pain / max, up, locked, time, hair, bubble });

  const mode = rested ? "ready" : urgent ? "urgent" : standing ? "up" : "";
  if (office.mode === mode) return;
  office.mode = mode;
  const label = { ready: TEXTS.sitReady, urgent: TEXTS.standUrgent, up: TEXTS.sit, "": TEXTS.stand }[mode];
  office.stand.className = `stand ${mode}`;
  office.stand.replaceChildren(label, element("span", "key", TEXTS.standKey));
  if (standing) office.file.replaceChildren(element("p", "", rested ? TEXTS.relaxed : TEXTS.standing));
}

// Zeichnet Akte und Knöpfe neu. Nur nötig, wenn sich der Zustand der Schicht ändert.
function drawDesk(shift) {
  const { file: box } = office;
  const { file, decision } = shift;
  office.stand.disabled = shift.locked > 0;
  office.reject.disabled = office.approve.disabled = !canDecide(shift);

  const idle = shift.locked > 0 ? TEXTS.locked
    : shift.standing ? (shift.pain <= CONFIG.pain.relaxed ? TEXTS.relaxed : TEXTS.standing)
    : file ? null
    : shift.chapter.kira === "running" ? TEXTS.waiting : TEXTS.loading;
  box.classList.toggle("idle", Boolean(idle));
  if (idle) return box.replaceChildren(element("p", "", idle));

  let note = element("p", "note");
  if (decision && !decision.correct) {
    const text = decision.rule < 0 ? TEXTS.wrongReject : fill(TEXTS.wrong, { n: decision.rule + 1 });
    note = element("p", "note wrong", text);
  } else if (file.suggestion !== undefined) {
    note = element("p", "note kira", file.suggestion ? TEXTS.suggestApprove : TEXTS.suggestReject);
  }
  box.replaceChildren(element("h2", "", fill(TEXTS.caseTitle, { id: file.id })), caseFields(file), note);
  if (decision) box.append(stamp(decision.approved));
}
