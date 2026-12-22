// Ablauf, Bewegung und Eingabe. Alles passiert durch Hingehen, es gibt keine Aktionstaste.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const pixelRatio = window.devicePixelRatio || 1;
canvas.width = CONFIG.field.width * pixelRatio;
canvas.height = CONFIG.field.height * pixelRatio;
ctx.scale(pixelRatio, pixelRatio);

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

let game = createGame();

function createGame() {
  const { counters, pause, bottles } = CONFIG;
  const spots = shuffle(CONFIG.spots).map(([x, y]) => ({ x, y }));
  // Jeder Schalter verlangt den Zettel eines anderen, immer im Kreis. Die Richtung wechselt.
  const step = pick([1, 2]);
  const needs = Object.fromEntries(counters.map((c, i) => [c.id, counters[(i + step) % 3].id]));
  const order = shuffle([0, 1, 2]); // wer zuerst Pause macht
  return {
    state: "title",            // title | play | end
    started: false,            // die Uhr läuft erst ab dem ersten Schritt
    time: 0,
    sinceProgress: 0,
    player: { ...CONFIG.start },
    trail: [{ ...CONFIG.start }], // Weg des Spielers, dem der Sozialarbeiter folgt
    push: 0,                   // s, die man vom Schalter weggeschoben wird
    needs,
    firstCounter: pick(counters).id, // dorthin zeigt der Pfeil am Anfang
    papers: new Set(),
    validity: {},              // Zettel, die noch nicht eingelöst sind: s, bis sie ablaufen
    counters: counters.map((c, i) => ({
      asked: false, done: false,
      steps: 0,                // Hartnäckigkeit, bleibt bis zu einer Störung erhalten
      inside: false, visits: 0, renewed: false, known: false, greeted: false, // steht man gerade dort, und zum wievielten Mal
      stamp: 0, shake: 0,
      pause: 0, nextPause: rand(...pause.first) + order[i] * 5, disturb: 0, warned: false,
    })),
    helper: { ...CONFIG.helper.home, state: "ready", ask: 0, left: 0 }, // ready | with | leaving | busy
    lastWords: 0,              // läuft nach dem letzten Zettel bis zur Schlusskarte
    lastExcuse: -99,           // wann zuletzt eine Ausrede zu lesen war
    bottleSpots: spots.slice(0, bottles),
    bottles: 0,
    lastMurmur: 0,             // wann zuletzt jemand von den Wartenden geredet hat
    reactAt: Infinity,         // wann jemand auf etwas reagiert
    nextTip: CONFIG.tips.first,
    said: new Set(),           // schon gehörte Sätze
    last: { expired: -99, disturbed: -99, paper: -99, bottles: -99 }, // wann das zuletzt passiert ist
    stats: { expired: 0, excuses: 0, disturbed: 0, mean: 0, kind: 0 },
    floats: [],
  };
}

// speaker: { name, look } für Bild und Verlauf. tone: office | helper | mean | kind färbt die Blase.
function say(text, speaker, pos, height, tone) {
  game.floats = game.floats.filter((f) => f.pos !== pos); // pro Stelle nur die neueste
  const { min, base, perLetter } = CONFIG.floatTime;
  const life = Math.max(min, base + text.length * perLetter);
  game.floats.push({ text, speaker, pos, tone, x: pos.x, y: pos.y - height, age: 0, life });
  chatMessage(game, speaker, text, tone);
}

// Was am Schalter gesagt wird, steht unter der eigenen Figur.
function clerkSays(text, counter, height = -85) {
  const look = LOOKS.clerks[CONFIG.counters.indexOf(counter)];
  say(text, { name: TEXTS.counters[counter.id], look }, game.player, height, "office");
}

function helperSays(text, height) {
  say(text, { name: TEXTS.helper, look: LOOKS.helper }, game.helper, height, "helper");
}

const isAt = (g, counter) => Math.abs(g.player.x - counter.x) <= CONFIG.counterReach.x && g.player.y <= CONFIG.counterReach.y;

// ---------- Hinweis ----------
// Der Pfeil hilft am Anfang und wenn länger nichts weitergeht.
function showsHint(g) {
  if (g.state !== "play" || g.lastWords > 0) return false;
  if (Object.values(g.validity).some((left) => left < CONFIG.paper.urgent)) return true;
  return !g.counters.some((s) => s.asked) || g.sinceProgress > CONFIG.hintAfter;
}

// Nächstes sinnvolles Ziel: arrow = Pfeil, stand = wohin man geht
function nextGoal(g) {
  const list = CONFIG.counters.map((c, i) => ({ c, s: g.counters[i] })).filter(({ s }) => !s.done);
  const free = list.filter(({ s }) => s.pause <= 0 && s.nextPause > CONFIG.pause.warning);
  const at = ({ c }) => ({ arrow: { x: c.x, y: 262 }, stand: { x: c.x, y: CONFIG.walk.top } });
  const ready = list.find(({ c }) => g.papers.has(g.needs[c.id]));
  if (ready) return free.includes(ready) ? at(ready) : null;
  if (g.helper.state === "ready" && g.counters.some((s) => s.asked)) {
    const { x, y } = CONFIG.helper.home;
    return { arrow: { x, y: y - 95 }, stand: { x: x - 50, y } };
  }
  // Dort weitermachen, wo schon am meisten geschafft ist
  const rank = ({ c, s }) => s.steps + (c.id === g.firstCounter ? 0.01 : 0);
  const best = free.sort((a, b) => rank(b) - rank(a))[0];
  return best ? at(best) : null;
}

// ---------- Bewegung ----------
function movePlayer(dt) {
  const dir = direction();
  const length = Math.hypot(dir.x, dir.y);
  if (!length) return;
  game.started = true;
  const { player, trail } = game;
  const { left, right, top, bottom } = CONFIG.walk;
  player.x = clamp(player.x + (dir.x / length) * CONFIG.speed * dt, left, right);
  player.y = clamp(player.y + (dir.y / length) * CONFIG.speed * dt, top, bottom);
  if (dist(player, trail[0]) >= 5) {
    trail.unshift({ x: player.x, y: player.y });
    trail.length = Math.min(trail.length, 60);
  }
}

function stepTo(who, target, step) {
  const d = dist(who, target);
  if (d <= step) {
    who.x = target.x;
    who.y = target.y;
    return true;
  }
  who.x += ((target.x - who.x) / d) * step;
  who.y += ((target.y - who.y) / d) * step;
  return false;
}

function pushBack(dt) {
  game.push -= dt;
  game.player.y = Math.min(CONFIG.walk.bottom, game.player.y + CONFIG.pause.push.speed * dt);
}

function pickUpBottles() {
  game.bottleSpots = game.bottleSpots.filter((b) => {
    if (dist(b, game.player) > CONFIG.reach) return true;
    game.bottles++;
    game.last.bottles = game.time;
    return false;
  });
}

// ---------- Schalter ----------
function updateCounters(dt) {
  CONFIG.counters.forEach((counter, i) => {
    const state = game.counters[i];
    state.shake -= dt;
    if (!state.done) updatePause(counter, state, dt);
    if (!isAt(game, counter)) {
      state.stamp = state.disturb = 0;
      state.inside = state.greeted = false;
    } else if (state.pause > 0) {
      state.disturb += dt;
      if (state.disturb > CONFIG.pause.grace && !state.done) disturb(counter, state);
    } else if (!state.done) {
      talk(counter, state, dt);
    }
  });
}

function updatePause(counter, state, dt) {
  const c = CONFIG.pause;
  if (state.pause > 0) {
    state.pause -= dt;
    if (state.pause <= 0) {
      state.nextPause = rand(...c.open);
      state.warned = false;
    }
    return;
  }
  state.nextPause -= dt;
  // Es macht immer nur ein Schalter Pause, sonst steht man nur herum.
  const othersPause = game.counters.some((s) => s !== state && (s.pause > 0 || s.warned));
  if (!state.warned && othersPause) state.nextPause = Math.max(state.nextPause, c.warning + 0.5);
  if (!state.warned && state.nextPause < c.warning) {
    state.warned = true;
    if (isAt(game, counter) && !state.done) clerkSays(pick(TEXTS.soon), counter);
  }
  if (state.nextPause <= 0) {
    state.pause = c.length;
    state.disturb = 0;
  }
}

function disturb(counter, state) {
  const c = CONFIG.pause;
  state.steps = 0;
  state.pause += c.penalty;
  state.disturb = 0;
  state.shake = 0.5;
  game.push = c.push.time;
  game.stats.disturbed++;
  react("disturbed");
  // So tief, dass die Figur nach dem Wegschieben darüber steht
  clerkSays(TEXTS.clerks[counter.id].disturbed, counter, -85 - c.push.speed * c.push.time);
}

function talk(counter, state, dt) {
  const c = CONFIG.insist;
  if (!state.inside) {
    state.inside = true;
    state.visits++;
    if (state.renewed) {
      state.renewed = false;
      state.greeted = true;
      game.lastExcuse = game.time;
      clerkSays(TEXTS.renewed, counter);
    }
  }
  const pace = state.known ? CONFIG.paper.knownFactor : 1;
  const excuse = (first = false) => {
    game.stats.excuses++;
    state.shake = 0.4;
    if (game.time - game.lastExcuse < CONFIG.excuseMinTime) return;
    const own = TEXTS.clerks[counter.id].excuses;
    const text = first ? own[0].text : chooseLine([...own.slice(1), ...TEXTS.anyClerk], CONFIG.fittingExcuse);
    game.lastExcuse = game.time;
    clerkSays(text, counter);
  };
  if (game.papers.has(game.needs[counter.id])) {
    state.asked = true;
    if (!state.stamp && !state.greeted) {
      const grumbles = Math.random() < CONFIG.grumbleChance;
      clerkSays(grumbles ? chooseLine(TEXTS.clerks[counter.id].excuses.slice(1), 0) : pick(TEXTS.stamping), counter);
    }
    state.stamp += dt * pace;
    if (state.stamp >= CONFIG.stampTime) finish(counter, state, TEXTS.clerks[counter.id].stamped);
    return;
  }
  if (!state.asked) {
    state.asked = true;
    game.sinceProgress = 0;
    excuse(true);
  }
  const before = Math.floor(state.steps);
  const together = game.helper.state === "with";
  state.steps += (dt / c.time) * pace * (together ? c.helperFactor : 1);
  if (state.steps >= c.steps) return finish(counter, state, TEXTS.clerks[counter.id].yields);
  if (Math.floor(state.steps) > before) {
    game.sinceProgress = 0;
    excuse();
  }
}

function updatePapers(dt) {
  for (const id of Object.keys(game.validity)) {
    // Während gestempelt wird, läuft nichts ab
    const next = CONFIG.counters.findIndex((c) => game.needs[c.id] === id);
    if (game.counters[next].stamp > 0) continue;
    game.validity[id] -= dt;
    if (game.validity[id] <= 0) expire(id);
  }
}

function expire(id) {
  const i = CONFIG.counters.findIndex((c) => c.id === id);
  delete game.validity[id];
  game.papers.delete(id);
  game.stats.expired++;
  Object.assign(game.counters[i], {
    done: false, renewed: true, known: true, inside: false, stamp: 0, steps: CONFIG.paper.keptSteps, nextPause: rand(...CONFIG.pause.open),
  });
  react("expired");
  clerkSays(pick(TEXTS.expired[id]), CONFIG.counters[i]);
}

function finish(counter, state, text) {
  state.done = true;
  state.pause = 0; // Wer fertig ist, macht keine Pause mehr und blockiert auch die der anderen nicht
  state.warned = false;
  state.asked = true;
  game.sinceProgress = 0;
  game.papers.add(counter.id);
  delete game.validity[game.needs[counter.id]]; // eingelöst
  const next = CONFIG.counters.findIndex((c) => game.needs[c.id] === counter.id);
  if (!game.counters[next].done) game.validity[counter.id] = CONFIG.paper.valid;
  react("paper");
  clerkSays(text, counter);
  if (game.papers.size === CONFIG.counters.length) game.lastWords = CONFIG.lastWords;
}

// ---------- Sozialarbeiter ----------
function updateHelper(dt) {
  const c = CONFIG.helper;
  const { helper, player, trail } = game;
  if (helper.state === "ready") {
    helper.ask = dist(c.home, player) <= c.reach ? helper.ask + dt : 0;
    if (helper.ask < c.askTime) return;
    Object.assign(helper, { state: "with", ask: 0, left: c.stay });
    game.sinceProgress = 0;
    helperSays(TEXTS.helperComes, 95);
    game.nextTip = game.time + CONFIG.tips.alongEvery;
  } else if (helper.state === "with") {
    helper.left -= dt;
    stepTo(helper, trail[Math.min(trail.length - 1, Math.round(c.followGap / 5))], CONFIG.speed * 1.2 * dt);
    if (helper.left > 0) return;
    helper.state = "leaving";
    helperSays(TEXTS.helperLeaves, -120);
    game.nextTip = game.time + CONFIG.tips.deskEvery;
  } else if (helper.state === "leaving") {
    if (stepTo(helper, c.home, CONFIG.speed * 0.8 * dt)) Object.assign(helper, { state: "busy", left: c.busy });
  } else {
    helper.left -= dt;
    if (helper.left <= 0) helper.state = "ready";
  }
}

// ---------- Sprüche ----------
function react(topic) {
  game.last[topic] = game.time;
  const c = CONFIG.murmurs;
  if (Math.random() < c.reactionChance) game.reactAt = game.time + c.reaction;
}

// Worüber man gerade reden kann. Die Namen stehen in texts.js bei when.
function situations() {
  const recent = (topic) => game.time - game.last[topic] < CONFIG.recent;
  const at = CONFIG.counters.findIndex((c) => isAt(game, c));
  const set = new Set(["disturbed", "expired", "paper", "bottles"].filter(recent));
  if (at >= 0) set.add(CONFIG.counters[at].id);
  if (at >= 0 && game.counters[at].visits > 1) set.add("again");
  if (game.time > CONFIG.dayLength * CONFIG.lateFrom) set.add("late");
  if (at >= 0 && game.counters[at].warned && game.counters[at].pause <= 0) set.add("warned");
  if (Object.keys(game.validity).length) set.add("running");
  if (game.helper.state === "with") set.add("together");
  if (game.counters.some((s) => s.asked)) set.add("asked");
  if (game.counters.some((s) => s.warned)) set.add("pause");
  return set;
}

// Passender Satz, möglichst einer, den man noch nicht gehört hat
function chooseLine(lines, fittingChance = CONFIG.murmurs.fittingChance) {
  const now = situations();
  const usable = lines.filter((l) => !l.when || now.has(l.when));
  const fresh = usable.filter((l) => !game.said.has(l));
  const fitting = fresh.filter((l) => l.when);
  const line = fitting.length && Math.random() < fittingChance ? pick(fitting) : pick(fresh.length ? fresh : usable);
  game.said.add(line);
  return line.text;
}

// Die Wartenden reden, wenn man ihnen nahe kommt, selten als Reaktion oder wenn es lange still war.
function updateMurmurs() {
  const c = CONFIG.murmurs;
  const { seats } = CONFIG;
  const quiet = game.time - game.lastMurmur;
  const closest = seats.reduce((a, b) => (dist(b, game.player) < dist(a, game.player) ? b : a));
  const near = dist(closest, game.player) <= c.near;
  if (!(near && quiet >= c.nearPause) && game.time < game.reactAt && quiet < c.silence) return;
  game.lastMurmur = game.time;
  game.reactAt = Infinity;
  const tone = Math.random() < c.kindChance ? "kind" : "mean";
  game.stats[tone]++;
  // Es redet immer nur eine Person, sonst kommt man mit dem Lesen nicht nach.
  game.floats = game.floats.filter((f) => !seats.includes(f.pos));
  const seat = seats.indexOf(near ? closest : pick(seats));
  say(chooseLine(TEXTS.murmurs[tone]), { name: TEXTS.seats[seat], look: LOOKS.people[seat] }, seats[seat], 108, tone);
}

function updateTips() {
  const { helper } = game;
  const c = CONFIG.tips;
  if (game.time < game.nextTip) return;
  if (helper.state === "ready") {
    game.nextTip = game.time + c.deskEvery;
    // Beim ersten Mal immer der wichtigste Tipp
    const lines = game.said.has(TEXTS.tips.desk[0]) ? TEXTS.tips.desk : TEXTS.tips.desk.slice(0, 1);
    helperSays(chooseLine(lines), 110);
  } else if (helper.state === "with") {
    game.nextTip = game.time + c.alongEvery;
    helperSays(chooseLine(TEXTS.tips.along), -130);
  }
}

// ---------- Ablauf ----------
function update(dt) {
  for (const f of game.floats) f.age += dt;
  game.floats = game.floats.filter((f) => f.age < f.life);
  if (game.state !== "play") return;
  if (game.lastWords > 0) {
    game.lastWords -= dt;
    if (game.lastWords <= 0) endGame();
    return;
  }
  if (game.push > 0) pushBack(dt);
  else movePlayer(dt);
  if (!game.started) return;
  game.time += dt;
  game.sinceProgress += dt;
  pickUpBottles();
  updateHelper(dt);
  updateMurmurs();
  updateTips();
  updateCounters(dt);
  updatePapers(dt);
  if (game.state === "play" && game.time >= CONFIG.dayLength) endGame();
}

function startGame() {
  game = createGame();
  game.state = "play";
  clearChat();
  overlay.hidden = true;
  touchLayer.hidden = !isTouch;
}

function endGame() {
  game.state = "end";
  keys.clear();
  releaseStick();
  touchLayer.hidden = true;
  const t = TEXTS.end;
  const won = game.papers.size === CONFIG.counters.length;
  const { heading, lines } = won ? t.won : t.lost;
  const euro = (game.bottles * CONFIG.deposit).toFixed(2).replace(".", ",");
  showCard({
    heading,
    lines: [...lines, fill(t.stats, game.stats), game.stats.expired && fill(t.expired, game.stats), game.bottles && fill(t.bottles, { n: game.bottles, euro })],
    button: t.button,
  });
}

function showTitle() {
  const { heading, lines, touch, keys: keyText, button } = TEXTS.title;
  showCard({ heading, lines: [...lines, isTouch ? touch : keyText], button });
}

// ---------- Karten ----------
const overlay = document.getElementById("overlay");

function showCard({ heading, lines, button }) {
  const card = document.createElement("section");
  card.className = "card";
  const add = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    card.append(el);
    return el;
  };
  add("h1", heading);
  for (const line of lines.filter(Boolean)) add("p", line);
  const next = add("button", button);
  const shownAt = performance.now();
  // Ein noch gedrückter Finger oder eine gehaltene Taste soll die Karte nicht wegklicken.
  next.addEventListener("click", () => {
    if (performance.now() - shownAt >= CONFIG.cardGuardTime * 1000) startGame();
  });
  overlay.replaceChildren(card);
  overlay.hidden = false;
  next.focus({ preventScroll: true });
}

// ---------- Eingabe ----------
const DIRECTIONS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};
const keys = new Set();
const isTouch = window.matchMedia("(pointer: coarse)").matches;
const touchLayer = document.getElementById("touch");
const stickEl = document.getElementById("stick");
let stick = null; // { id, x, y, dir } solange ein Finger aufliegt

window.addEventListener("keydown", (e) => {
  if (game.state !== "play") {
    if (e.repeat && (e.code === "Space" || e.code === "Enter")) e.preventDefault();
    return;
  }
  // Ohne Funktion, soll beim Spielen aber weder die Seite verschieben noch den Text darunter zuklappen
  if (e.code === "Space") e.preventDefault();
  if (!DIRECTIONS[e.code] || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  keys.add(e.code);
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => {
  keys.clear();
  releaseStick();
});

function direction() {
  if (stick?.dir) return stick.dir;
  const dir = { x: 0, y: 0 };
  for (const code of keys) {
    dir.x += DIRECTIONS[code][0];
    dir.y += DIRECTIONS[code][1];
  }
  return { x: Math.sign(dir.x), y: Math.sign(dir.y) };
}

function releaseStick() {
  stick = null;
  stickEl.hidden = true;
}

function moveStick(e) {
  const { deadZone, radius } = CONFIG.touch;
  const dx = e.clientX - stick.x;
  const dy = e.clientY - stick.y;
  const length = Math.hypot(dx, dy);
  stick.dir = length > deadZone ? { x: dx / length, y: dy / length } : null;
  const reach = Math.min(1, radius / (length || 1));
  stickEl.firstElementChild.style.transform = `translate(${dx * reach}px, ${dy * reach}px)`;
}

if (isTouch) {
  document.body.classList.add("touch");
  touchLayer.addEventListener("pointerdown", (e) => {
    if (game.state !== "play" || stick) return;
    stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dir: null };
    touchLayer.setPointerCapture(e.pointerId);
    stickEl.style.left = `${e.clientX}px`;
    stickEl.style.top = `${e.clientY}px`;
    stickEl.hidden = false;
    moveStick(e);
  });
  touchLayer.addEventListener("pointermove", (e) => {
    if (stick?.id === e.pointerId) moveStick(e);
  });
  for (const type of ["pointerup", "pointercancel"]) {
    touchLayer.addEventListener(type, (e) => {
      if (stick?.id === e.pointerId) releaseStick();
    });
  }
  touchLayer.addEventListener("contextmenu", (e) => e.preventDefault());
}

// ---------- Schleife ----------
showTitle();
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, CONFIG.maxFrameTime);
  lastTime = now;
  update(dt);
  drawGame(ctx, game, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
