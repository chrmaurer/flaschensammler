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
  };
  placeEveryone(g);
  return g;
}

function placeEveryone(g) {
  Object.assign(g.player, MAP.playerStart);
  g.bins = createBins(g);
  g.people = createPeople();
  g.guard = createGuard();
  g.rival = dayRule(g).rival ? { ...MAP.rivalStart, bin: null, searching: 0 } : null;
  g.machine = { broken: 0, wait: 0 };
  g.coffeeToday = false;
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
    if (!e.repeat && game.action?.type !== "expelled") game.action = null;
    keys.add(e.code);
  } else if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) startAction();
  }
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => keys.clear());

function direction() {
  const dir = { x: 0, y: 0 };
  for (const code of keys) {
    dir.x += DIRECTIONS[code][0];
    dir.y += DIRECTIONS[code][1];
  }
  return { x: Math.sign(dir.x), y: Math.sign(dir.y) };
}

// ---------- Suchen und Abgeben ----------
function startAction() {
  if (game.action) return;
  const reachable = [...game.bins, MAP.machine]
    .filter((t) => dist(t, game.player) <= CONFIG.player.reach)
    .sort((a, b) => dist(a, game.player) - dist(b, game.player));
  const target = reachable[0];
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
  game.action = { type: "deposit", time: 0, left: Math.min(game.bottles, depositLimit ?? Infinity) };
}

function depositBottle() {
  game.bottles--;
  game.itemsInserted++;
  if (game.itemsInserted % CONFIG.machine.rejectEvery === 0) addFloat(game, TEXTS.rejected, MAP.machine);
  else {
    earn(CONFIG.deposit);
    game.stats.earned += CONFIG.deposit;
  }
}

function maybeCoffee() {
  const c = CONFIG.coffee;
  if (game.coffeeToday || Math.random() >= c.chance) return;
  game.coffeeToday = true;
  game.energy = Math.min(CONFIG.energy.max, game.energy + c.energy);
  changeDignity(game, c.dignity);
  game.stats.kind++;
  addFloat(game, TEXTS.coffee, game.player);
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
  } else if (a.type === "expelled" && a.time >= a.total) {
    game.action = null;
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
  updateGuard(game, dt);
  updateRival(game, dt);
  game.machine.broken -= dt;
  game.machine.wait -= dt;
  updateFloats(game, dt);
  if (game.time >= CONFIG.dayLength) enterEvening();
}

function draw() {
  drawZones(ctx);
  drawBins(ctx, game);
  drawMachine(ctx, game);
  drawPeople(ctx, game);
  drawGuard(ctx, game);
  if (game.rival) drawEmoji(ctx, "🧔", game.rival.x, game.rival.y, 32);
  drawPlayer(ctx, game);
  drawProgress(ctx, game);
  if (dayRule(game).rain) drawRain(ctx, game);
  for (const who of [...game.people, game.guard]) drawBubble(ctx, who);
  drawFloats(ctx, game);
  drawHud(ctx, game);
}

enterTitle();
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, CONFIG.maxFrameTime);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
