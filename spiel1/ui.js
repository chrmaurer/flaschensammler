// HUD, Textkarten, Entscheidungsdialog, Bilanz.
// Am Handy wird das Spielfeld stark verkleinert, dafür wächst die Schrift darin.
let textScale = 1;
function updateTextScale() {
  const { below, textScale: big } = CONFIG.smallScreen;
  textScale = document.getElementById("game").clientWidth < below ? big : 1;
}
window.addEventListener("resize", updateTextScale);
updateTextScale();

const textFont = (size, weight = 400) => `${weight} ${size * textScale}px system-ui, sans-serif`;

const euro = (value) => value.toFixed(2).replace(".", ",") + "\u00a0€";
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

function clockTime(game) {
  const hours = CONFIG.dayStartHour + (game.time / CONFIG.dayLength) * CONFIG.hoursPerDay;
  const minutes = Math.min(Math.floor(hours * 60), (CONFIG.dayStartHour + CONFIG.hoursPerDay) * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

function drawMachine(ctx, game) {
  const m = MAP.machine;
  const broken = game.machine.broken > 0;
  drawDepositMachine(ctx, m, broken, game.bottles > 0 && !broken && game.machine.wait <= 0);
  const limit = dayRule(game).depositLimit;
  const y = m.y + 27 * CONFIG.look.machine + 12 * textScale;
  drawLabel(ctx, game.machine.broken > 0 ? TEXTS.machineBroken : TEXTS.machineSign, m.x, y);
  if (limit) drawLabel(ctx, fill(TEXTS.limitSign, { n: limit }), m.x, y + 24 * textScale);
}

function drawRain(ctx, game) {
  const { width, height, hudHeight } = CONFIG.field;
  ctx.fillStyle = "rgba(40,55,80,.22)";
  ctx.fillRect(0, hudHeight, width, height - hudHeight);
  ctx.strokeStyle = "rgba(215,228,245,.45)";
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 0.618034 % 1) * width;
    const y = hudHeight + ((i * i * 37.7 + game.time * 520) % (height - hudHeight));
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 13);
  }
  ctx.stroke();
}

function drawLabel(ctx, text, x, y) {
  const h = 22 * textScale;
  ctx.font = textFont(14, 600);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 14;
  const left = clamp(x - w / 2, 4, CONFIG.field.width - w - 4);
  ctx.fillStyle = "rgba(30,30,28,.82)";
  ctx.fillRect(left, y - h / 2, w, h);
  ctx.fillStyle = "#f6f1e4";
  ctx.fillText(text, left + w / 2, y);
}

// Abgeben: Flaschen wandern in den Automaten, darüber wachsen Balken und Betrag.
const receiptHeight = () => 42 * textScale;
const receiptBottom = () => MAP.machine.y - 28 * CONFIG.look.machine - 10;

function drawReceipt(ctx, game) {
  const { receipt } = game.machine;
  if (!receipt) return;
  const m = MAP.machine;
  const active = game.action?.type === "deposit";
  const step = active ? Math.min(1, game.action.time / CONFIG.machine.timePerBottle) : 0;
  if (active) {
    // Zwei Flaschen sind immer gleichzeitig unterwegs, in einem kleinen Bogen
    const slot = { x: m.x, y: m.y + 3 * CONFIG.look.machine };
    for (const offset of [0, 0.5]) {
      const way = (step + receipt.done) / 2 + offset;
      const t = way - Math.floor(way);
      const { x, y } = game.player;
      drawBottle(ctx, x + (slot.x - x) * t, y + (slot.y - y) * t - Math.sin(t * Math.PI) * 26);
    }
  }
  const w = 104 * textScale;
  const h = receiptHeight();
  const left = clamp(m.x - w / 2, 4, CONFIG.field.width - w - 4);
  const top = receiptBottom() - h;
  const pad = 7 * textScale;
  const bar = 9 * textScale;
  const complete = receipt.done >= receipt.total;
  box(ctx, "rgba(30,30,28,.9)", left, top, w, h, 6);
  ctx.font = textFont(16, 700);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = complete ? "#9be58a" : "#f6f1e4";
  ctx.fillText(`+${euro(receipt.earned)}`, left + w / 2, top + pad + 8 * textScale);
  box(ctx, "#5a564c", left + pad, top + h - pad - bar, w - pad * 2, bar, bar / 2);
  const part = Math.min(1, (receipt.done + step) / receipt.total);
  if (part > 0) box(ctx, "#5fc24f", left + pad, top + h - pad - bar, Math.max(bar, (w - pad * 2) * part), bar, bar / 2);
}

// Kurze Meldung, die über einer Stelle aufsteigt.
function floatStart(game, pos) {
  if (pos === game.player) return pos.y - playerHeadroom();
  if (pos === MAP.machine && game.machine.receipt) return receiptBottom() - receiptHeight() - 14 * textScale;
  return pos.y - 44;
}

function addFloat(game, text, pos) {
  game.floats = game.floats.filter((f) => f.pos !== pos); // pro Stelle nur die neueste
  game.floats.push({ text, pos, x: pos.x, y: floatStart(game, pos), age: 0 });
}

function updateFloats(game, dt) {
  for (const f of game.floats) f.age += dt;
  game.floats = game.floats.filter((f) => f.age < CONFIG.floatTime);
}

function drawFloats(ctx, game) {
  for (const f of game.floats) drawLabel(ctx, f.text, f.x, f.y - f.age * 12);
}

function drawProgress(ctx, game) {
  const a = game.action;
  if (!a || a.type === "deposit") return;
  const { x, y } = game.player;
  ctx.fillStyle = "rgba(30,30,28,.82)";
  const top = y - playerHeadroom() - 3;
  ctx.fillRect(x - 26, top, 52, 9);
  ctx.fillStyle = "#f3c74f";
  ctx.fillRect(x - 24, top + 2, 48 * Math.min(a.time / a.total, 1), 5);
}

function drawHud(ctx, game) {
  const mid = CONFIG.field.hudHeight / 2;
  ctx.fillStyle = "#26241f";
  ctx.fillRect(0, 0, CONFIG.field.width, CONFIG.field.hudHeight);
  ctx.fillStyle = "#f1ecdf";
  const small = textScale > 1;
  ctx.font = small ? "600 27px system-ui, sans-serif" : "600 17px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const weekday = small ? TEXTS.weekdays[game.day - 1].slice(0, 2) : TEXTS.weekdays[game.day - 1];
  ctx.fillText(fill(TEXTS.hud.clock, { weekday, time: clockTime(game) }), 16, mid);
  // Am Handy ohne Miete, die steht auf der Morgenkarte.
  const money = small ? euro(game.money) : `${euro(game.money)} / ${euro(CONFIG.rent)}`;
  ctx.fillText(money, small ? 222 : 236, mid);
  ctx.fillText(`${game.bottles}/${CONFIG.carryLimit}`, small ? 420 : 450, mid);
  drawEmoji(ctx, "💶", small ? 200 : 218, mid, small ? 27 : 18);
  drawEmoji(ctx, "🍾", small ? 398 : 436, mid, small ? 27 : 18);
  drawBar(ctx, "⚡", TEXTS.hud.energy, game.energy, CONFIG.energy.max, 540, "#a86f0c");
  drawBar(ctx, "❤️", TEXTS.hud.dignity, game.dignity, CONFIG.dignity.max, 760, "#b23a3a");
}

function drawBar(ctx, emoji, label, value, max, x, color) {
  const mid = CONFIG.field.hudHeight / 2;
  const small = textScale > 1;
  drawEmoji(ctx, emoji, small ? x - 6 : x, mid, small ? 27 : 18);
  ctx.fillStyle = "#4a473f";
  ctx.fillRect(x + 16, mid - 9, 150, 18);
  ctx.fillStyle = color;
  ctx.fillRect(x + 16, mid - 9, 150 * (value / max), 18);
  if (small) return;
  ctx.fillStyle = "#fff";
  ctx.font = "600 12px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x + 22, mid + 1);
}

// ---------- Textkarten ----------
const overlay = document.getElementById("overlay");

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// Zeigt eine Karte. extra: zusätzliche Elemente zwischen Text und Knopf.
function showCard({ heading, lines, extra = [], button, onDone }) {
  const card = element("section", "card");
  card.append(element("h1", "", heading));
  for (const line of lines) card.append(element("p", "", line));
  card.append(...extra);
  const primary = element("button", "primary", button);
  const shownAt = performance.now();
  primary.addEventListener("click", () => {
    if (performance.now() - shownAt < CONFIG.cardGuardTime * 1000) return;
    overlay.hidden = true;
    onDone();
  });
  card.append(primary);
  overlay.replaceChildren(card);
  overlay.hidden = false;
  overlay.scrollTop = 0;
  primary.focus({ preventScroll: true });
}

// Wer beim Tagesende noch Leertaste gedrückt hält, soll die Karte nicht wegklicken.
overlay.addEventListener("keydown", (e) => {
  if (e.repeat && (e.code === "Space" || e.code === "Enter")) e.preventDefault();
});

function showTitle(onDone) {
  const t = TEXTS.title;
  const texts = isTouch ? [t.lines[0], t.touchControls] : t.lines;
  const lines = texts.map((line) => fill(line, { rent: euro(CONFIG.rent) }));
  showCard({ heading: t.heading, lines, button: t.button, onDone });
}

function showMorning(game, onDone) {
  const t = TEXTS.morning;
  const values = {
    weekday: TEXTS.weekdays[game.day - 1],
    day: game.day,
    days: CONFIG.days,
    money: euro(game.money),
    rent: euro(CONFIG.rent),
  };
  const lines = [t.events[game.day - 1]];
  if (game.privateGuardDays.includes(game.day)) lines.push(t.privateGuard);
  if (game.hungry) lines.push(t.hungry);
  if (game.pain) lines.push(t.pain);
  lines.push(fill(game.day === CONFIG.days ? t.lastDay : t.money, values));
  showCard({ heading: fill(t.heading, values), lines, button: t.button, onDone });
}

function eveningIntro(game) {
  const t = TEXTS.evening;
  const lines = [fill(t.money, { money: euro(game.money) })];
  if (game.bottles) lines.push(fill(t.bottles, { bottles: game.bottles }));
  return { heading: fill(t.heading, { weekday: TEXTS.weekdays[game.day - 1], time: clockTime(game) }), lines };
}

// tag "div" ergibt eine reine Anzeige statt einer Auswahl
function optionRow(label, note, price, tag = "button") {
  const row = element(tag, tag === "button" ? "option" : "option result");
  if (tag === "button") row.type = "button";
  const what = element("span", "what", label);
  const small = element("small", "", note);
  const cost = element("span", "price", price);
  what.append(small);
  row.append(what, cost);
  return { row, small, cost };
}

// Abendentscheidung. onDone bekommt { food, meds }.
function showEvening(game, onDone) {
  const t = TEXTS.evening;
  const choice = { food: false, meds: false };
  const price = { food: CONFIG.foodPrice, meds: CONFIG.medsPrice };
  const options = {
    food: optionRow(t.food, t.foodNote, euro(price.food)),
    meds: optionRow(t.meds, t.medsNote, euro(price.meds)),
  };
  const shelter = optionRow(t.shelter, t.shelterNote, t.shelterPrice);
  shelter.row.disabled = true;
  // Keine Entscheidung, nur das Ergebnis: Was man nicht ausgibt, bleibt für die Miete.
  const rent = optionRow(t.rent, "", "", "div");

  function refresh() {
    let rest = game.money;
    for (const key in choice) if (choice[key]) rest -= price[key];
    for (const key in choice) {
      options[key].row.setAttribute("aria-pressed", choice[key]);
      options[key].row.disabled = !choice[key] && rest < price[key];
    }
    const missing = CONFIG.rent - rest;
    rent.cost.textContent = euro(rest);
    rent.small.textContent = missing > 0 ? fill(t.rentNote, { missing: euro(missing) }) : t.rentNoteDone;
  }
  for (const key in choice) {
    options[key].row.addEventListener("click", () => {
      choice[key] = !choice[key];
      refresh();
    });
  }
  refresh();
  showCard({
    ...eveningIntro(game),
    extra: [options.food.row, options.meds.row, shelter.row, rent.row],
    button: t.button,
    onDone: () => onDone(choice),
  });
}

// Letzter Abend: Es gibt nichts mehr zu entscheiden, nur zu zahlen.
function showRentDue(game, onDone) {
  const t = TEXTS.evening;
  const { heading, lines } = eveningIntro(game);
  const rest = game.money - CONFIG.rent;
  lines.push(fill(t.rentDue, { rent: euro(CONFIG.rent) }));
  lines.push(rest >= 0 ? fill(t.rentPaid, { rest: euro(rest) }) : fill(t.rentMissing, { missing: euro(-rest) }));
  showCard({ heading, lines, button: t.lastButton, onDone });
}

function showSummary(game, onDone) {
  const t = TEXTS.summary;
  const { stats } = game;
  const missing = CONFIG.rent - game.money;
  const hours = (stats.time / CONFIG.dayLength) * CONFIG.hoursPerDay;
  const lines = [
    fill(t.work, {
      days: CONFIG.days,
      km: Math.round(game.player.walked / CONFIG.pixelsPerKm),
      bins: stats.binsSearched,
      earned: euro(stats.earned),
    }),
    fill(t.hourly, { hourly: euro(stats.earned / hours) }),
    fill(t.insults, stats),
    fill(t.kind, stats),
    fill(t.rent, { rent: euro(CONFIG.rent) }) + " " +
      (missing > 0 ? fill(t.rentMissing, { missing: euro(missing) }) : t.rentPaid),
  ];
  showCard({ heading: t.heading, lines, button: t.button, onDone });
}

// ---------- Sprechblasen ----------
function wrapText(ctx, text, maxWidth) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const last = lines[lines.length - 1];
    const longer = last ? `${last} ${word}` : word;
    if (last && ctx.measureText(longer).width > maxWidth) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

function drawBubble(ctx, who) {
  if (!who.bubble) return;
  ctx.font = textFont(15);
  const lines = wrapText(ctx, who.bubble.text, 190 * textScale);
  const w = Math.max(...lines.map((line) => ctx.measureText(line).width)) + 20;
  const lineHeight = 19 * textScale;
  const h = lines.length * lineHeight + 12;
  const x = clamp(who.x - w / 2, 4, CONFIG.field.width - w - 4);
  // Über der eigenen, größeren Figur ist mehr Abstand nötig, mit Tastenhinweis noch etwas mehr.
  const isPlayer = who.role === "player";
  const gap = isPlayer ? playerHeadroom() - 4 + (currentKeyHint() ? 24 * textScale : 0) : 40;
  const above = who.y - gap - h > CONFIG.field.hudHeight;
  const y = above ? who.y - gap - h : who.y + (isPlayer ? 32 * CONFIG.look.player * figureSize() : 32);
  const edge = above ? y + h : y;
  ctx.fillStyle = "#fffdf6";
  ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(who.x - 6, edge);
  ctx.lineTo(who.x + 6, edge);
  ctx.lineTo(who.x, edge + (above ? 8 : -8));
  ctx.fill();
  ctx.fillStyle = "#26241f";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => ctx.fillText(line, x + 10, y + 6 + (i + 0.5) * lineHeight));
}
