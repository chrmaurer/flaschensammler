// Ablauf, Bewegung und Eingabe.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const pixelRatio = window.devicePixelRatio || 1;
canvas.width = CONFIG.field.width * pixelRatio;
canvas.height = CONFIG.field.height * pixelRatio;
ctx.scale(pixelRatio, pixelRatio);

let game = createGame();

function createGame() {
  return {
    state: "title",              // title | run | won | caught
    x: 0, h: 0, vh: 0,           // Strecke, Höhe der Füße, Steiggeschwindigkeit
    grounded: true, air: 0, buffer: 0, holding: false,
    phase: 0, time: 0, endTime: 0,
    gap: CONFIG.sweeper.start,   // Vorsprung vor der Kehrmaschine
    stopped: 0, stumble: 0, safe: 0, balloon: 0, dog: 0,
    bottles: 0, banked: 0,
    course: createCourse(),
    people: [], thrown: [], flying: [], floats: [], bubble: null,
    talkIn: 2.5, lines: shuffle(TEXTS.lines),
    events: createEvents(),
  };
}

// Einmalige Ereignisse entlang der Strecke
function createEvents() {
  return [
    ...CONFIG.throwers.map((at) => ({ at, run: () => addPerson("kind", 700, { throws: 2 }) })),
    { at: CONFIG.dog, run: () => { game.dog = CONFIG.dogTime; addFloat(TEXTS.dogJoins, 100); } },
    { at: CONFIG.coffee, run: () => { stopSweeper(); say("driver", TEXTS.driver.coffee, "driver"); } },
    { at: CONFIG.helper, run: () => {
      stopSweeper();
      addPerson("kind", -190);
      say("kind", TEXTS.helper, "kind");
      game.answerIn = CONFIG.bubbleTime;
    } },
  ].sort((a, b) => a.at - b.at);
}

function stopSweeper() {
  game.stopped = CONFIG.sweeper.stopped.time;
}

const euro = (n) => `${n.toFixed(2).replace(".", ",")} €`;
const money = () => euro(game.banked * CONFIG.deposit);

function clockTime() {
  const { start, end } = CONFIG.clock;
  const minutes = Math.floor((start + (end - start) * clamp(game.x / CONFIG.length, 0, 1)) * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

function say(role, text, tone = "plain", person = null) {
  game.bubble = { role, text, person, left: CONFIG.bubbleTime };
  chatMessage(role, text, tone, clockTime());
}

// ahead: px vor der Figur
function addPerson(role, ahead, extra = {}) {
  const person = { role, x: game.x + ahead, speed: 0, phase: 0, ...extra };
  game.people.push(person);
  return person;
}

function addFloat(text, h, time = CONFIG.floatTime) {
  game.floats.push({ text, h, age: 0, time });
}

// ---------- Laufen und Springen ----------
function jumpPower() {
  const { power, heavy } = CONFIG.jump;
  return power * (1 - heavy * Math.min(1, game.bottles / CONFIG.carryLimit));
}

// Die höchste Fläche, die unter den Füßen liegt
function floorUnder(h) {
  let floor = 0;
  for (const p of game.course.platforms) {
    if (game.x > p.x - CONFIG.body.half && game.x < p.x + p.w + CONFIG.body.half && p.h <= h + 0.5) floor = Math.max(floor, p.h);
  }
  return floor;
}

function movePlayer(dt) {
  const { gravity, cut, coyote } = CONFIG.jump;
  const speed = speedAt(game.x) * (game.stumble > 0 ? CONFIG.stumble.slow : 1);
  const before = game.h;
  game.x += speed * dt;
  game.phase += (speed * dt) / 13;

  if (game.balloon > 0) {
    const { lift, sink, speed: top, low, high } = CONFIG.balloon;
    game.balloon -= dt;
    game.vh = clamp(game.vh + (game.holding ? lift : -sink) * dt, -top, top);
    game.h += game.vh * dt;
    if (game.h < low || game.h > high) { game.h = clamp(game.h, low, high); game.vh = 0; }
    game.grounded = false;
    game.air = coyote;           // aus der Luft gibt es keinen zweiten Absprung
    return;
  }

  game.buffer -= dt;
  if (game.buffer > 0 && (game.grounded || game.air < coyote)) {
    game.vh = jumpPower();
    game.grounded = false;
    game.air = coyote;
    game.buffer = 0;
    game.rising = true;
  }
  // Früh losgelassen: kleiner Sprung
  if (game.rising && !game.holding && game.vh > 0) {
    game.vh *= cut;
    game.rising = false;
  }
  if (!game.grounded) game.air += dt;
  game.h += game.vh * dt - (gravity * dt * dt) / 2;
  game.vh -= gravity * dt;
  const floor = floorUnder(before);
  if (game.vh <= 0 && game.h <= floor) {
    game.h = floor;
    game.vh = 0;
    game.grounded = true;
    game.air = 0;
    game.rising = false;
  } else if (game.grounded) {
    game.grounded = false;       // über eine Kante gelaufen
  }
}

function checkObstacles(dt) {
  for (const o of game.course.obstacles) {
    if (o.kind === "keg" && o.x - game.x < CONFIG.keg.wakes) o.x -= CONFIG.keg.speed * dt;
    const inside = game.x + CONFIG.body.half > o.x && game.x - CONFIG.body.half < o.x + o.w;
    if (o.kind === "sleeper" && !o.woken && inside) {
      o.woken = true;
      if (!game.bubble) say("sleeper", pick(TEXTS.sleeper));
    }
    if (o.hit || !inside || game.h > o.h - 7 || game.safe > 0) continue;
    o.hit = true;
    stumble();
  }
}

function stumble() {
  const { time, safe, lose } = CONFIG.stumble;
  game.stumble = time;
  game.safe = safe;
  game.hits = (game.hits ?? 0) + 1;
  const lost = Math.min(lose, game.bottles);
  game.bottles -= lost;
  for (let i = 0; i < lost; i++) game.thrown.push({ x: game.x, h: 60, vx: -60 - i * 70, vh: 380, lost: true });
  if (lost) addFloat(`−${lost}`, 100);
  if (!game.bubble && Math.random() < 0.6) say("driver", pick(TEXTS.driver.hit), "driver");
}

// ---------- Flaschen ----------
function canGrab({ x, h }) {
  return Math.abs(x - game.x) < CONFIG.reach && h > game.h - 14 && h < game.h + CONFIG.body.height;
}

function collect(dt) {
  const { course } = game;
  for (const b of course.bottles) {
    if (b.taken) continue;
    // Der Dackel holt, was du auslässt
    const fetched = game.dog > 0 && b.x < game.x - 40 && b.x > game.x - 100;
    if (!canGrab(b) && !fetched) continue;
    b.taken = true;
    game.bottles++;
  }
  for (const b of game.thrown) {
    if (b.taken) continue;
    if (!b.lies) {
      b.x += b.vx * dt;
      b.vh -= 900 * dt;
      b.h += b.vh * dt;
      if (b.h <= 15) { b.h = 15; b.lies = true; }
    }
    if (!b.lost && canGrab(b)) { b.taken = true; game.bottles++; }
  }
  for (const b of course.balloons) {
    if (b.taken || Math.abs(b.x - game.x) > 34) continue;
    b.taken = true;
    game.balloon = CONFIG.balloon.time;
    game.vh = CONFIG.balloon.start;
    game.rising = false;
    addFloat(isTouch ? TEXTS.steer.touch : TEXTS.steer.keys, 165, 2.6);
  }
  for (const b of course.birds) {
    // Figur samt Ballon ist etwa doppelt so hoch wie die Figur allein
    if (b.hit || game.balloon <= 0 || Math.abs(b.x - game.x) > 26 || b.h < game.h || b.h > game.h + 145) continue;
    b.hit = true;
    game.balloon = 0;
    addFloat(TEXTS.pop, 130);
  }
  for (const m of course.machines) {
    if (m.used || game.x < m.x - 40) continue;
    m.used = true;
    deposit(m.x, 60);
  }
}

function deposit(x, h) {
  const count = game.bottles;
  if (!count) return;
  game.banked += count;
  game.bottles = 0;
  addFloat(`+${euro(count * CONFIG.deposit)}`, 120);
  for (let i = 0; i < Math.min(count, 14); i++) game.flying.push({ from: { x: game.x, h: game.h + 40 }, to: { x, h }, age: -i * 0.05 });
}

// ---------- Leute, Kehrmaschine, Ereignisse ----------
function updatePeople(dt) {
  for (const p of game.people) {
    p.x += p.speed * dt;
    if (p.speed) p.phase += (p.speed * dt) / 13;
    if (p.throws && p.x - game.x < 520) {
      const time = 0.95;         // s, bis die Flasche bei dir ist
      const speed = speedAt(game.x);
      for (let i = 0; i < p.throws; i++) {
        const t = time + i * 0.22;
        const target = game.x + speed * t;
        game.thrown.push({ x: p.x, h: 80, vx: (target - p.x) / t, vh: (105 - 80) / t + 450 * t });
      }
      p.throws = 0;
      say("kind", pick(TEXTS.thrower), "kind", p);
      addFloat(TEXTS.catchIt, 120);
    }
  }
  game.people = game.people.filter((p) => p.x > game.x - 700 && p.x < game.x + 1400);

  game.talkIn -= dt;
  if (game.talkIn > 0 || game.bubble || game.x > CONFIG.length - 1300) return;
  game.talkIn = rand(...CONFIG.talkEvery);
  if (game.gap < 140) return say("driver", pick(TEXTS.driver.close), "driver");
  if (!game.lines.length) game.lines = shuffle(TEXTS.lines);
  const { role, text, tone } = game.lines.pop();
  // Jogger überholen, alle anderen stehen am Rand
  const person = role === "jogger" ? addPerson(role, -330, { speed: speedAt(game.x) * 1.45 }) : addPerson(role, 480);
  say(role, text, tone, person);
}

function updateSweeper(dt) {
  const { max, recover, stopped, comeBack } = CONFIG.sweeper;
  if (game.stumble > 0) game.gap -= (CONFIG.stumble.cost / CONFIG.stumble.time) * dt;
  else if (game.stopped > 0) game.gap = Math.min(stopped.max, game.gap + stopped.gain * dt);
  else if (game.gap > max) game.gap = Math.max(max, game.gap - comeBack * dt);
  else game.gap = Math.min(max, game.gap + recover * dt);
  if (game.answerIn > 0 && (game.answerIn -= dt) <= 0) say("driver", TEXTS.driver.lost, "driver");
}

function finish(state) {
  game.state = state;
  game.endTime = CONFIG.endTime;
  if (state === "won") deposit(CONFIG.length + 250, 90);
  game.h = state === "won" ? game.h : 0;
  say("driver", TEXTS.driver[state], "driver");
}

function update(dt) {
  if (game.state === "title") return;
  game.time += dt;
  if (game.bubble && (game.bubble.left -= dt) <= 0) game.bubble = null;
  for (const f of game.floats) f.age += dt;
  game.floats = game.floats.filter((f) => f.age < f.time);
  for (const f of game.flying) f.age += dt;
  game.flying = game.flying.filter((f) => f.age < 0.45);
  for (const p of game.course.pigeons) if (p.x < game.x + 190) p.up += dt;

  if (game.state === "run") {
    for (const key of ["stumble", "safe", "stopped", "dog"]) game[key] = Math.max(0, game[key] - dt);
    movePlayer(dt);
    checkObstacles(dt);
    collect(dt);
    updatePeople(dt);
    updateSweeper(dt);
    while (game.events.length && game.x / CONFIG.length >= game.events[0].at) game.events.shift().run();
    if (game.gap <= CONFIG.sweeper.caught) finish("caught");
    else if (game.x >= CONFIG.length) finish("won");
    return;
  }
  // Schlussbild
  if (game.endTime <= 0) return;
  if (game.state === "won") {
    game.h = Math.max(0, game.h - 420 * dt);
    game.gap += (260 - game.gap) * Math.min(1, dt * 3);
    // Der Fahrer steigt aus und kommt zu dir
    if (game.endTime < CONFIG.endTime - 1) {
      game.walker ??= addPerson("driver", 40 - game.gap, { front: true });
      const step = Math.min(110 * dt, Math.max(0, game.x - 62 - game.walker.x));
      game.walker.x += step;
      game.walker.speed = step;
      game.walker.phase = step ? game.walker.phase + step / 9 : 0;
    }
    if (game.x < CONFIG.length + 90) { game.x += 180 * dt; game.phase += 14 * dt; } else game.phase = 0;
  } else {
    game.phase += 20 * dt;
  }
  if ((game.endTime -= dt) <= 0) {
    const { heading, lines, button } = TEXTS[game.state];
    const fillIn = (text) => text.replace("{bottles}", game.banked).replace("{money}", money());
    showCard({ heading, lines: lines.map(fillIn), button });
  }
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
  for (const line of lines) add("p", line);
  const next = add("button", button);
  const shownAt = performance.now();
  // Eine noch gedrückte Taste soll die Karte nicht wegklicken.
  next.addEventListener("click", () => {
    if (performance.now() - shownAt >= CONFIG.cardGuardTime * 1000) startGame();
  });
  overlay.replaceChildren(card);
  overlay.hidden = false;
  next.focus({ preventScroll: true });
}

function startGame() {
  game = createGame();
  game.state = "run";
  overlay.hidden = true;
  touchLayer.hidden = !isTouch;
  document.activeElement?.blur();
  clearChat();
  say("driver", TEXTS.driver.start, "driver");
}

// ---------- Eingabe ----------
const JUMP_KEYS = ["Space", "ArrowUp", "KeyW"];
const isTouch = window.matchMedia("(pointer: coarse)").matches;
const touchLayer = document.getElementById("touch");

function press() {
  if (game.state !== "run") return;
  game.holding = true;
  game.buffer = CONFIG.jump.buffer;
}
function release() {
  game.holding = false;
}

window.addEventListener("keydown", (e) => {
  if (!JUMP_KEYS.includes(e.code) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (overlay.hidden) e.preventDefault();  // sonst scrollt die Seite
  else if (e.repeat) e.preventDefault();
  if (!e.repeat) press();
});
window.addEventListener("keyup", (e) => {
  if (JUMP_KEYS.includes(e.code)) release();
});
window.addEventListener("blur", release);
for (const area of [canvas, touchLayer]) area.addEventListener("pointerdown", press);
for (const type of ["pointerup", "pointercancel"]) window.addEventListener(type, release);
touchLayer.addEventListener("contextmenu", (e) => e.preventDefault());
if (isTouch) document.body.classList.add("touch");

// ---------- Schleife ----------
clearChat();
showCard({ ...TEXTS.title, lines: [...TEXTS.title.lines, isTouch ? TEXTS.title.touch : TEXTS.title.keys] });
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, CONFIG.maxFrameTime);
  lastTime = now;
  update(dt);
  drawGame(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
