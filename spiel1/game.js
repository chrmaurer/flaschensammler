// Spielschleife, Zustände, Eingabe.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scale = window.devicePixelRatio || 1;
canvas.width = CONFIG.field.width * scale;
canvas.height = CONFIG.field.height * scale;
ctx.scale(scale, scale);

let state = "title"; // "title" | "morning" | "collect" | "evening" | "summary"
let game = createGame();

function createGame() {
  const g = {
    day: 1,
    time: 0,
    money: CONFIG.startMoney,
    bottles: 0,
    action: null,   // laufendes Suchen oder Abgeben
    floats: [],
    energy: CONFIG.energy.max,
    dignity: CONFIG.dignity.max,
    talkCooldown: 0,
    lastInsult: null,
    itemsInserted: 0,
    stats: { insults: 0, kind: 0, binsSearched: 0, earned: 0, time: 0 },
    hungry: false,  // gestern nichts gegessen
    pain: false,    // gestern keine Medikamente
    player: createPlayer(),
    privateGuardDays: choosePrivateGuardDays(),
    rivalDays: chooseRivalDays(),
    rivalSaid: new Set(),   // schon gehörte Sprüche des zweiten Sammlers
  };
  placeEveryone(g);
  return g;
}

function placeEveryone(g) {
  Object.assign(g.player, MAP.playerStart, { bubble: null, moanIn: CONFIG.moan.first });
  g.bins = createBins(g);
  g.people = createPeople();
  g.guards = createGuards(g);
  g.rival = createRival(g);
  g.dogWalker = null;
  g.dogArrival = chooseDogArrival();
  g.machine = { broken: 0, wait: 0 };
  g.coffeeToday = false;
}

// ---------- Touch ----------
// Finger auflegen und ziehen bewegt die Figur, der Knopf entspricht der Leertaste.
const isTouch = window.matchMedia("(pointer: coarse)").matches;
const touchLayer = document.getElementById("touch");
const stickEl = document.getElementById("stick");
const actButton = document.getElementById("act");
let stick = null; // { id, x, y, dir } solange ein Finger aufliegt

function releaseStick() {
  stick = null;
  stickEl.hidden = true;
}

function moveStick(e) {
  const { deadZone, radius } = CONFIG.touch;
  const dx = e.clientX - stick.x;
  const dy = e.clientY - stick.y;
  const length = Math.hypot(dx, dy);
  const wasIdle = !stick.dir;
  stick.dir = length > deadZone ? { x: dx / length, y: dy / length } : null;
  // Wie bei den Tasten: Nur ein neues Losgehen bricht das Suchen ab.
  if (wasIdle && stick.dir) cancelAction();
  const reach = Math.min(1, radius / (length || 1));
  stickEl.firstElementChild.style.transform = `translate(${dx * reach}px, ${dy * reach}px)`;
}

if (isTouch) {
  document.body.classList.add("touch");
  updateTextScale();
  touchLayer.addEventListener("pointerdown", (e) => {
    if (state !== "collect" || stick || e.target === actButton) return;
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
  actButton.addEventListener("pointerdown", () => {
    if (state === "collect") startAction();
  });
  touchLayer.addEventListener("contextmenu", (e) => e.preventDefault());
}

function updateTouch() {
  if (!isTouch) return;
  touchLayer.hidden = state !== "collect";
  const atMachine = dist(MAP.machine, game.player) <= CONFIG.player.reach;
  const label = atMachine ? TEXTS.touchDeposit : TEXTS.touchSearch;
  if (actButton.textContent !== label) actButton.textContent = label;
}

// ---------- Zustände ----------
function enterTitle() {
  state = "title";
  showTitle(enterMorning);
}

function enterMorning() {
  state = "morning";
  game.time = 0;
  game.energy = game.hungry ? CONFIG.energy.startHungry : CONFIG.energy.max;
  placeEveryone(game);
  if (game.day === 1) clearChat();
  chatDay(game);
  showMorning(game, enterCollect);
}

function enterCollect() {
  state = "collect";
}

function enterEvening() {
  state = "evening";
  game.action = null;
  game.floats = [];
  keys.clear();
  releaseStick();
  if (game.day === CONFIG.days) showRentDue(game, enterSummary);
  else showEvening(game, endDay);
}

function endDay({ food, meds }) {
  if (food) earn(-CONFIG.foodPrice);
  if (meds) earn(-CONFIG.medsPrice);
  game.hungry = !food;
  game.pain = !meds;
  changeDignity(game, CONFIG.dignity.perNight);
  game.day++;
  enterMorning();
}

function enterSummary() {
  state = "summary";
  showSummary(game, () => {
    game = createGame();
    enterMorning();
  });
}

// ---------- Eingabe ----------
const DIRECTIONS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};
const keys = new Set();

window.addEventListener("keydown", (e) => {
  if (state !== "collect") return;
  if (DIRECTIONS[e.code]) {
    e.preventDefault();
    // Eine neu gedrückte Richtung bricht das Suchen ab, eine noch gehaltene nicht.
    if (!e.repeat) cancelAction();
    keys.add(e.code);
  } else if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) startAction();
  }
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

// ---------- Suchen und Abgeben ----------
function cancelAction() {
  if (!isHelpless(game)) game.action = null;
}

// Nächster Mülleimer oder Automat in Reichweite
function reachableTarget() {
  return [...game.bins, MAP.machine]
    .filter((t) => dist(t, game.player) <= CONFIG.player.reach)
    .sort((a, b) => dist(a, game.player) - dist(b, game.player))[0];
}

// Welcher Hinweis auf die Leertaste gerade hilft, sonst null
function currentKeyHint() {
  if (isTouch || state !== "collect" || game.action) return null;
  const target = reachableTarget();
  if (!target) return null;
  if (target === MAP.machine) {
    const usable = game.bottles && game.machine.broken <= 0 && game.machine.wait <= 0;
    return usable ? TEXTS.keyHints.deposit : null;
  }
  if (game.bottles >= CONFIG.carryLimit) return null;
  if (target.beside) return TEXTS.keyHints.pickUp;
  return target.searched || isDesignBin(game, target) ? null : TEXTS.keyHints.search;
}

function startAction() {
  if (game.action) return;
  const target = reachableTarget();
  if (!target) return;
  if (target === MAP.machine) startDeposit();
  else if (target.beside) pickUpBeside(target);
  else if (isDesignBin(game, target)) addFloat(game, TEXTS.designBin, target);
  else startSearch(target);
}

function startSearch(bin) {
  if (game.bottles >= CONFIG.carryLimit) return addFloat(game, TEXTS.bagFull, game.player);
  game.action = { type: "search", bin, time: 0, total: searchTime(game) };
}

// Jemand hat die Flasche hingestellt, damit niemand in den Müll greifen muss.
function pickUpBeside(bin) {
  if (game.bottles >= CONFIG.carryLimit) return addFloat(game, TEXTS.bagFull, game.player);
  bin.beside = false;
  game.bottles++;
  addFloat(game, TEXTS.beside, bin);
}

function finishSearch(bin) {
  game.stats.binsSearched++;
  const taken = Math.min(bin.items, CONFIG.carryLimit - game.bottles);
  game.bottles += taken;
  addFloat(game, taken ? fill(TEXTS.found, { n: taken }) : TEXTS.empty, bin);
  if (taken < bin.items) bin.items -= taken; // Rest bleibt liegen, die Tasche ist voll
  else markSearched(bin);
}

function startDeposit() {
  const c = CONFIG.machine;
  const { depositLimit } = dayRule(game);
  if (!game.bottles) return addFloat(game, TEXTS.noBottles, MAP.machine);
  if (game.machine.wait > 0) return addFloat(game, fill(TEXTS.depositLimit, { n: depositLimit }), MAP.machine);
  if (game.machine.broken <= 0 && Math.random() < c.brokenChance) game.machine.broken = c.brokenTime;
  if (game.machine.broken > 0) return addFloat(game, TEXTS.machineBrokenSoon, MAP.machine);
  if (depositLimit) game.machine.wait = c.limitWait;
  const total = Math.min(game.bottles, depositLimit ?? Infinity);
  game.action = { type: "deposit", time: 0, left: total };
  game.machine.receipt = { total, done: 0, earned: 0, left: CONFIG.machine.receiptTime };
}

function depositBottle() {
  game.bottles--;
  game.itemsInserted++;
  const { receipt } = game.machine;
  receipt.done++;
  if (game.itemsInserted % CONFIG.machine.rejectEvery === 0) addFloat(game, TEXTS.rejected, MAP.machine);
  else {
    earn(CONFIG.deposit);
    game.stats.earned += CONFIG.deposit;
    receipt.earned += CONFIG.deposit;
  }
}

function updateReceipt(dt) {
  const { receipt } = game.machine;
  if (!receipt || game.action?.type === "deposit") return;
  receipt.left -= dt;
  if (receipt.left <= 0) game.machine.receipt = null;
}

function maybeCoffee() {
  const c = CONFIG.coffee;
  if (game.coffeeToday || Math.random() >= c.chance) return;
  game.coffeeToday = true;
  game.energy = Math.min(CONFIG.energy.max, game.energy + c.energy);
  changeDignity(game, c.dignity);
  game.stats.kind++;
  addFloat(game, TEXTS.coffee, game.player);
  chatNote(TEXTS.coffee);
}

function earn(amount) {
  game.money = Math.round((game.money + amount) * 100) / 100;
}

function updateAction(dt) {
  const a = game.action;
  a.time += dt;
  if (a.type === "search" && a.time >= a.total) {
    game.action = null;
    finishSearch(a.bin);
  } else if (isHelpless(game)) {
    if (a.type === "fleeing") movePlayer(game, a.dir, dt, CONFIG.dog.fleeSpeed);
    if (a.time >= a.total) game.action = null;
  } else if (a.type === "deposit" && a.time >= CONFIG.machine.timePerBottle) {
    a.time = 0;
    depositBottle();
    if (--a.left <= 0) {
      game.action = null;
      maybeCoffee();
    }
  }
}

// ---------- Schleife ----------
function update(dt) {
  if (state !== "collect") return;
  game.time = Math.min(game.time + dt, CONFIG.dayLength);
  game.stats.time += dt;
  if (game.action) updateAction(dt);
  else movePlayer(game, direction(), dt);
  updateBins(game, dt);
  updatePeople(game, dt);
  updateGuards(game, dt);
  updateRival(game, dt);
  updateDogWalker(game, dt);
  updateMoaning(game, dt);
  game.machine.broken -= dt;
  game.machine.wait -= dt;
  updateReceipt(dt);
  updateFloats(game, dt);
  if (game.time >= CONFIG.dayLength) enterEvening();
}

function draw() {
  drawScenery(ctx);
  drawBins(ctx, game);
  drawMachine(ctx, game);
  drawActors(ctx, game);
  drawProgress(ctx, game);
  drawReceipt(ctx, game);
  if (dayRule(game).rain) drawRain(ctx, game);
  const hint = currentKeyHint();
  if (hint) drawLabel(ctx, hint, game.player.x, game.player.y - playerHeadroom());
  drawFloats(ctx, game);
  for (const who of [...game.people, ...game.guards, game.rival, game.dogWalker, game.player]) if (who) drawBubble(ctx, who);
  drawHud(ctx, game);
}

document.getElementById("chat-title").textContent = TEXTS.chat.title;
clearChat();
enterTitle();
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, CONFIG.maxFrameTime);
  lastTime = now;
  update(dt);
  updateTouch();
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
