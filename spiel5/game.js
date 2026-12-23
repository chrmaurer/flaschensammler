// Ablauf: Auftrag, Bild bauen, Vernissage, Versteigerung.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const pixelRatio = Math.max(window.devicePixelRatio || 1, 1.5);
canvas.width = CONFIG.field.width * pixelRatio;
canvas.height = CONFIG.field.height * pixelRatio;
ctx.scale(pixelRatio, pixelRatio);

const number = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ".");
const euro = (n) => `${number(n)} €`;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

let game = createGame(pick(Object.keys(THEMES)));

function createGame(themeId) {
  const theme = THEMES[themeId];
  return {
    state: "title",            // title | build | show | auction | sold | end
    themeId, theme, items: createItems(theme),
    title: pick(TEXTS.themes[themeId].titles),
    time: 0,
    hung: 0,                   // so oft wurde schon etwas aufgehängt
    drag: null, hover: null,   // drag: { item, x, y, startX, startY, moved, from }
    cleaner: null,             // { item, x } solange sie fragt
    visits: [...CONFIG.cleanerAfter],
    bonus: 0,                  // aus den Antworten an die Reinigungskraft
    talk: shuffle(TEXTS.owner.talk), talkNext: [], quiet: 0,
    turnHint: false, wasComplete: false, lastPraise: null,
    bubble: null, floats: [],
    comments: [], step: 0, wait: 0, bid: 0, shift: 0, doubled: false,
    added: [],                 // was Gäste ins Bild gelegt haben: { kind, x, y, turn, gain }
    critiques: null, critiqueAt: 0,
    guest: null,               // { role, thing, time, landed } solange jemand unterwegs ist
  };
}

// ---------- Bewertung ----------
// Was ein Ding zum Auftrag beiträgt: special | first | second | extra | wrong
function rate(g) {
  const { first, second, special } = g.theme;
  const count = { first: 0, second: 0, special: 0, extra: 0, wrong: 0 };
  const verdicts = new Map();
  for (const item of g.items.filter((i) => i.art).sort((a, b) => a.art - b.art)) {
    let verdict = "wrong";
    if (item.kind === special) verdict = "special";
    else if (item.color === first[0]) verdict = count.first < first[1] ? "first" : "extra";
    else if (item.color === second[0]) verdict = count.second < second[1] ? "second" : "extra";
    count[verdict]++;
    verdicts.set(item, verdict);
  }
  const v = CONFIG.value;
  const total = verdicts.size;
  const value = total ? Math.max(v.min, v.base + (count.first + count.second) * v.fit + count.special * v.special + count.extra * v.extra + count.wrong * v.wrong + g.bonus) : 0;
  const extra = g.added.reduce((sum, thing) => sum + thing.gain, 0);
  const goals = [
    { text: TEXTS.colors[first[0]], color: first[0], have: count.first, need: first[1] },
    { text: TEXTS.colors[second[0]], color: second[0], have: count.second, need: second[1] },
    { text: TEXTS.themes[g.themeId].special, have: count.special, need: 1 },
  ].map((goal) => ({ ...goal, done: goal.have >= goal.need }));
  const complete = goals.every((goal) => goal.done);
  return { value: value + extra, total, wrong: count.wrong, goals, complete, verdicts, extra, price: (value + extra) * (complete ? v.completeFactor : 1) };
}

// ---------- Sprechen ----------
const TONES = { owner: "kind", cleaner: "cleaner" };
function say(role, text, tone = TONES[role] ?? "plain") {
  game.bubble = { role, text, left: CONFIG.bubbleTime };
  game.quiet = 0;
  chatMessage(role, text, tone);
}
function addFloat(text, x, y, good) {
  game.floats.push({ text, x, y, good, age: 0 });
}

// ---------- Bild bauen ----------
const F = CONFIG.frame;
const inFrame = (x, y) => x > F.x && x < F.x + F.w && y > F.y && y < F.y + F.h;

function slotPosition(slot) {
  const { x, y, cols, cell, height } = CONFIG.crate;
  return { x: x + (slot % cols) * cell + cell / 2, y: y + Math.floor(slot / cols) * height + height / 2 + 6 };
}
const itemPosition = (item) => (item.art ? { x: F.x + item.x, y: F.y + item.y } : slotPosition(item.slot));

function itemAt(x, y) {
  const hit = (item) => {
    const at = itemPosition(item);
    const size = item.art ? CONFIG.itemSize.art : 1.35;
    return Math.hypot(at.x - x, at.y - y) < ITEMS[item.kind].r * size;
  };
  // Das oberste Ding zuerst
  return game.items.filter((item) => !item.lost && hit(item)).sort((a, b) => b.art - a.art)[0] ?? null;
}

function hang(item, x, y) {
  const before = rate(game);
  const isNew = !item.art;
  const margin = 18;
  item.x = clamp(x - F.x, margin, F.w - margin);
  item.y = clamp(y - F.y, margin, F.h - margin);
  if (!isNew) return;
  item.art = ++game.hung;      // Reihenfolge, die neuesten liegen oben
  item.turn = rand(-0.35, 0.35);
  const after = rate(game);
  const verdict = after.verdicts.get(item);
  const diff = after.value - before.value;
  addFloat(`${diff >= 0 ? "+" : "−"}${euro(Math.abs(diff))}`, x, y - 30, verdict !== "wrong");

  if (after.complete && !game.wasComplete) {
    game.wasComplete = true;
    game.visits = [];          // jetzt soll niemand mehr stören
    return say("owner", TEXTS.owner.complete);
  }
  if (after.total >= game.visits[0]) {
    game.visits.shift();
    if (callCleaner(after)) return;
  }
  if (verdict === "wrong") say("owner", pick(TEXTS.owner.wrong));
  else if (verdict === "extra") say("owner", TEXTS.owner.enough);
  else if (after.total === 2 && !game.turnHint) { game.turnHint = true; say("owner", TEXTS.owner.turn); }
  else if (after.total === 1 || (!game.bubble && Math.random() < 0.4)) {
    const fresh = TEXTS.owner.right.filter((text) => text !== game.lastPraise);
    say("owner", game.lastPraise = pick(fresh));
  }
}

function takeDown(item) {
  item.art = false;
  item.turn = 0;
}

// Kann man auf dieses Ding verzichten und den Auftrag trotzdem noch schaffen?
function hasSpare(item) {
  if (item.kind === game.theme.special) return false;
  const [, need] = [game.theme.first, game.theme.second].find(([color]) => color === item.color);
  return game.items.filter((i) => i.color === item.color && !i.lost && i.kind !== game.theme.special).length > need;
}

function callCleaner({ verdicts }) {
  const art = [...verdicts.keys()];
  const wrong = art.filter((item) => verdicts.get(item) === "wrong");
  const fitting = art.filter((item) => verdicts.get(item) !== "wrong" && hasSpare(item));
  if (!wrong.length && !fitting.length) return false;
  const takeWrong = !fitting.length || (wrong.length > 0 && Math.random() < CONFIG.wrongPickChance);
  game.cleaner = { item: pick(takeWrong ? wrong : fitting), x: -40, wrong: takeWrong };
  game.drag = null;
  say("cleaner", TEXTS.cleaner.ask);
  return true;
}

// Richtig ist: Passendes behalten, Unpassendes wegwerfen. Was weg ist, bleibt weg.
function answerCleaner(keep) {
  const { item, wrong } = game.cleaner;
  const t = TEXTS.cleaner;
  const before = rate(game).value;
  const at = itemPosition(item);
  if (!keep) {
    takeDown(item);
    item.lost = true;
  }
  const right = keep !== wrong;
  game.bonus += right ? CONFIG.value.cleanerBonus : -CONFIG.value.cleanerBonus;
  const diff = rate(game).value - before;
  addFloat(`${diff >= 0 ? "+" : "−"}${euro(Math.abs(diff))}`, at.x, at.y, right);
  game.cleaner = null;
  say("cleaner", pick(keep ? (wrong ? t.keptWrong : t.keptRight) : wrong ? t.goneWrong : t.goneRight));
}

// Wenn es länger still ist, sagt die Galeristin etwas Förderliches.
function ownerTalks(dt) {
  if (game.state !== "build" || game.cleaner || game.bubble) return;
  game.quiet += dt;
  if (!game.talkNext.length && game.quiet < CONFIG.talkPause) return;
  if (!game.talkNext.length) game.talkNext = [...(game.talk.shift() ?? [])];
  if (!game.talkNext.length) return;
  say("owner", game.talkNext.shift());
  game.bubble.left = CONFIG.talkTime;
}

// ---------- Vernissage ----------
function matchingComments(r, good) {
  const art = [...r.verdicts.keys()];
  const kinds = (kind) => art.filter((item) => item.kind === kind).length;
  const left = art.filter((item) => item.x < F.w / 2).length;
  const fits = {
    many: art.length >= 12, few: art.length <= 6,
    leftHeavy: left / art.length >= 0.8, rightHeavy: left / art.length <= 0.2,
    bottle: kinds("bottle") >= 2, cap: kinds("cap") >= 2, wrong: r.wrong >= 3,
    shoe: kinds("shoe"), fork: kinds("fork"), umbrella: kinds("umbrella"), glove: kinds("glove"),
  };
  const some = (list, n, tone) => shuffle(list).slice(0, n).map((c) => ({ ...c, tone }));
  // Niemand lobt und schimpft über dasselbe Bild. Der Kritiker richtet sich nach seinem Schlusswort.
  const allowed = TEXTS.guesses.filter((c) => good || c.role !== "critic");
  const kind = some(TEXTS.kind.filter((c) => good || c.role !== "critic"), 1, "kind");
  const guess = { ...pick(allowed), tone: "kind" };
  const fans = [kind[0].role, guess.role, ...(good ? ["critic"] : [])];
  guess.text = fill(guess.text, { artist: pick(TEXTS.artists) });
  return shuffle([
    ...some(TEXTS.mean.filter((c) => !fans.includes(c.role)), 3, "mean"),
    ...some(TEXTS.comments.filter((c) => fits[c.when]), 1, "plain"),
    ...kind,
    guess,
  ]);
}

// Zufällig 0 bis 3 Gäste, jeder mit einem anderen Ding
function planGuests() {
  let left = Math.random();
  const n = Math.max(0, CONFIG.guests.chances.findIndex((chance) => (left -= chance) < 0));
  return shuffle(Object.keys(ADDITIONS)).slice(0, n).map((kind) => ({ guest: kind }));
}

function sendGuest(kind) {
  // Von einigen zufälligen Stellen die freieste nehmen
  const others = [...game.items.filter((i) => i.art), ...game.added];
  const room = (p) => Math.min(...others.map((o) => Math.hypot(o.x - p.x, o.y - p.y)));
  const spots = Array.from({ length: 14 }, () => ({ x: rand(60, F.w - 60), y: kind === "glass" ? F.h - 50 : rand(60, F.h - 60) }));
  const spot = spots.sort((a, b) => room(b) - room(a))[0];
  const { role, text } = TEXTS.guests[kind];
  game.guest = { role, time: 0, landed: false, thing: { kind, color: "green", ...spot, turn: kind === "glass" ? 0 : rand(-0.6, 0.6), gain: 0 } };
  say(role, text);
  game.bubble.left = game.wait = CONFIG.guests.time;
}

function landGuest() {
  const { guest } = game;
  if (!guest || guest.landed) return;
  guest.landed = true;
  const { thing } = guest;
  thing.gain = Math.max(10, Math.round((rate(game).value * CONFIG.guests.gain[thing.kind]) / 10) * 10);
  game.added.push(thing);
  addFloat(`+${euro(thing.gain)}`, F.x + CONFIG.showShift + thing.x, F.y + thing.y - 45, true);
  say("owner", TEXTS.guests[thing.kind].owner);
  game.bubble.left = CONFIG.guests.time;
}

function openShow() {
  const r = rate(game);
  const t = TEXTS.themes[game.themeId];
  const good = r.goals.filter((goal) => goal.done).length >= 2;
  game.state = "show";
  game.drag = game.hover = null;
  // Die Gäste kommen irgendwann dazwischen, aber nicht gleich als Erste
  const program = matchingComments(r, good);
  for (const guest of planGuests()) program.splice(1 + Math.floor(Math.random() * program.length), 0, guest);
  game.comments = [
    ...program,
    { role: "critic", text: good ? t.good : t.bad, tone: good ? "kind" : "mean" },
    { role: "cleaner", text: good ? t.cleaner : TEXTS.cleaner.noTheme },
  ];
  game.step = -1;
  game.wait = 1;
  game.bubble = null;
  canvas.style.cursor = "pointer";
}

function nextStep() {
  if (game.state === "show") {
    landGuest();               // falls jemand weitergeklickt hat
    game.guest = null;
    if (++game.step < game.comments.length) {
      const { role, text, tone, guest } = game.comments[game.step];
      if (guest) return sendGuest(guest);
      say(role, text, tone);
      game.bubble.left = game.wait = CONFIG.commentTime;
      return;
    }
    game.state = "auction";
    game.step = -1;
    game.bubble = null;
  }
  const { value, complete, price } = rate(game);
  if (game.state === "auction") {
    if (++game.step < CONFIG.bids.length) {
      game.bid = Math.max(1, Math.round((value * CONFIG.bids[game.step]) / 10) * 10);
      if (game.step === CONFIG.bids.length - 1) game.bid = value;
      game.wait = CONFIG.bidTime;
      return;
    }
    if (complete && !game.doubled) {
      game.doubled = true;
      game.bid = price;
      say("owner", TEXTS.owner.double);
      game.wait = CONFIG.commentTime;
      return;
    }
    game.state = "sold";
    game.wait = CONFIG.soldTime;
    return;
  }
  if (game.state === "sold") {
    game.state = "end";
    showEnd();
  }
}

function update(dt) {
  const g = game;
  g.time += dt;
  if (g.bubble && !g.cleaner && (g.bubble.left -= dt) <= 0) g.bubble = null;
  ownerTalks(dt);
  for (const f of g.floats) f.age += dt;
  g.floats = g.floats.filter((f) => f.age < CONFIG.floatTime);
  if (g.cleaner) g.cleaner.x = Math.min(60, g.cleaner.x + 190 * dt);
  if (g.guest && (g.guest.time += dt) >= CONFIG.guests.landAt) landGuest();
  if (["show", "auction", "sold"].includes(g.state)) {
    g.shift = Math.min(1, g.shift + dt * 1.8);
    if ((g.wait -= dt) <= 0) nextStep();
  }
}

// ---------- Karten ----------
const overlay = document.getElementById("overlay");

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function showCard(content, buttons) {
  const card = el("section", "card wide");
  const actions = el("div", "actions");
  const shownAt = performance.now();
  for (const { text, action, second } of buttons) {
    const button = el("button", second ? "second" : "", text);
    button.addEventListener("click", () => {
      if (performance.now() - shownAt >= CONFIG.cardGuardTime * 1000) action();
    });
    actions.append(button);
  }
  card.append(...content, actions);
  overlay.replaceChildren(card);
  overlay.hidden = false;
  actions.firstChild.focus({ preventScroll: true });
}

function showTitle() {
  const t = TEXTS.title;
  const steps = el("div", "steps");
  t.steps.forEach((text, i) => {
    const figure = el("figure");
    const picture = el("canvas");
    picture.width = 450;
    picture.height = 330;
    const c = picture.getContext("2d");
    c.scale(3, 3);
    drawStep(c, i);
    figure.append(picture, el("figcaption", "", `${i + 1}. ${text}`));
    steps.append(figure);
  });
  showCard([el("h1", "", t.heading), ...t.lines.map((line) => el("p", "", line)), steps], [{ text: t.button, action: () => startGame(game.themeId) }]);
}

function showEnd() {
  const t = TEXTS.end;
  const r = rate(game);
  const done = r.goals.filter((goal) => goal.done).length;
  const stars = el("p", "stars", "★".repeat(done) + "☆".repeat(3 - done));
  stars.setAttribute("aria-label", `${done} von 3 Sternen`);
  const picture = artworkImage();
  picture.className = "artwork";
  const content = [
    picture,
    el("h1", "", fill(t.heading, { price: euro(r.price) })),
    stars,
    el("p", "", fill(t.title, { title: game.title })),
    el("p", "", fill(t.bottles, { n: number(r.price / CONFIG.deposit) })),
  ];
  if (r.complete) {
    content.push(el("p", "", t.complete));
  } else {
    const list = el("ul");
    for (const goal of r.goals.filter((g) => !g.done)) list.append(el("li", "", goal.need > 1 ? `${goal.need - goal.have}× ${goal.text}` : goal.text));
    content.push(el("p", "", t.missing), list);
  }
  if (r.wrong) content.push(el("p", "", fill(t.missingWrong, { n: r.wrong })));
  if (game.added.length) {
    const list = game.added.map(({ kind }) => TEXTS.critique.nouns[kind][3]).join(", ");
    content.push(el("p", "", fill(t.guests, { list, gain: euro(r.complete ? r.extra * CONFIG.value.completeFactor : r.extra) })));
  }
  const others = Object.keys(THEMES).filter((id) => id !== game.themeId);
  showCard(content, [
    { text: t.button, action: () => startGame(pick(others)) },
    { text: t.critique, action: () => showCritique(), second: true },
    { text: t.save, action: saveArtwork, second: true },
  ]);
}

// Jeder Experte hat pro Bild eine Meinung und bleibt dabei, auch beim zweiten Durchblättern.
function showCritique() {
  const t = TEXTS.critique;
  game.critiques ??= writeCritiques(game);
  const { expert, lines } = game.critiques[game.critiqueAt];
  const head = el("div", "expert");
  const portrait = el("canvas");
  portrait.width = portrait.height = 144;
  const c = portrait.getContext("2d");
  c.scale(3, 3);
  drawPortrait(c, expert.role, 24, 24, 24);
  const who = el("p");
  who.append(el("strong", "", expert.name), el("span", "", expert.job));
  head.append(portrait, who);
  const picture = artworkImage();
  picture.className = "artwork";
  const text = el("div", "critique");
  [...lines, expert.score].forEach((line, i, all) => {
    const p = el("p", i === all.length - 1 ? "score" : "", line);
    p.style.animationDelay = `${i * 0.55}s`;       // ein Satz nach dem anderen
    text.append(p);
  });
  showCard([picture, el("h1", "", fill(t.heading, { title: game.title })), head, text], [
    { text: `${t.another} (${game.critiqueAt + 1}/${game.critiques.length})`, action: nextCritique },
    { text: t.back, action: showEnd, second: true },
  ]);
}

function nextCritique() {
  game.critiqueAt = (game.critiqueAt + 1) % game.critiques.length;
  showCritique();
}

function artworkImage() {
  const image = el("canvas");
  image.width = (F.w + 60) * 2;
  image.height = (F.h + 100) * 2;
  const c = image.getContext("2d");
  c.scale(2, 2);
  box(c, "#efe9dc", 0, 0, F.w + 60, F.h + 100);
  c.translate(30 - F.x, 28 - F.y);
  drawArtwork(c, game);
  c.fillStyle = "#26241f";
  c.font = "600 20px system-ui, sans-serif";
  c.textAlign = "center";
  c.fillText(`„${game.title}“`, F.x + F.w / 2, F.y + F.h + 48);
  return image;
}

function saveArtwork() {
  const link = el("a");
  link.download = `${game.title}.png`;
  link.href = artworkImage().toDataURL("image/png");
  link.click();
}

function startGame(themeId) {
  game = createGame(themeId);
  game.state = "build";
  overlay.hidden = true;
  clearChat();
  say("owner", fill(TEXTS.owner.start, { theme: TEXTS.themes[themeId].name }));
  game.bubble.left = 9;
}

// ---------- Eingabe ----------
function pointer(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * CONFIG.field.width, y: ((e.clientY - r.top) / r.height) * CONFIG.field.height };
}
const inside = ({ x, y }, b) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h;
// Die zwei Antworten an die Reinigungskraft teilen sich den Platz des großen Knopfs.
function answerButtons() {
  const { x, w } = CONFIG.button;
  const y = CONFIG.button.y + 20;     // darüber steht die Frage
  const h = 46;
  return { keep: { x, y, w: w / 2 - 5, h }, remove: { x: x + w / 2 + 5, y, w: w / 2 - 5, h } };
}

canvas.addEventListener("pointerdown", (e) => {
  const at = pointer(e);
  if (["show", "auction", "sold"].includes(game.state)) { game.wait = 0; return; }
  if (game.state !== "build" || game.drag) return;
  if (game.cleaner) {
    const { keep, remove } = answerButtons();
    if (inside(at, keep)) answerCleaner(true);
    else if (inside(at, remove)) answerCleaner(false);
    return;
  }
  if (inside(at, CONFIG.button)) {
    if (rate(game).total >= CONFIG.minItems) openShow();
    return;
  }
  const item = itemAt(at.x, at.y);
  if (!item) return;
  const from = itemPosition(item);
  game.drag = { item, ...at, dx: from.x - at.x, dy: from.y - at.y, startX: at.x, startY: at.y, moved: false };
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove", (e) => {
  const at = pointer(e);
  const { drag } = game;
  if (drag) {
    drag.x = at.x;
    drag.y = at.y;
    if (Math.hypot(at.x - drag.startX, at.y - drag.startY) > CONFIG.clickDistance) drag.moved = true;
  }
  if (game.state !== "build") return;
  game.hover = drag ? drag.item : game.cleaner ? null : itemAt(at.x, at.y);
  canvas.style.cursor = drag ? "grabbing" : game.hover ? "grab" : inside(at, CONFIG.button) ? "pointer" : "default";
});

function drop() {
  const { drag } = game;
  if (!drag) return;
  game.drag = null;
  const { item } = drag;
  if (!drag.moved) {
    // Klick: Ein Ding im Bild dreht sich, eines aus der Kiste hängt sich selbst auf.
    if (item.art) item.turn += Math.PI / 4;
    else hang(item, F.x + rand(60, F.w - 60), F.y + rand(60, F.h - 60));
    return;
  }
  const x = drag.x + drag.dx;
  const y = drag.y + drag.dy;
  if (inFrame(x, y) || inFrame(drag.x, drag.y)) hang(item, x, y);
  else if (item.art) takeDown(item);
}
canvas.addEventListener("pointerup", drop);
canvas.addEventListener("pointercancel", () => { game.drag = null; });
if (window.matchMedia("(pointer: coarse)").matches) document.body.classList.add("touch");

// ---------- Schleife ----------
clearChat();
showTitle();
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, CONFIG.maxFrameTime);
  lastTime = now;
  update(dt);
  drawGame(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
