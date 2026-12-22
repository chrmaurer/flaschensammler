// Spieler, Mülleimer, Passanten, Security.
const rand = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function drawEmoji(ctx, emoji, x, y, size) {
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#000";
  ctx.fillText(emoji, x, y);
}

// ---------- Spieler ----------
function createPlayer() {
  return { ...MAP.playerStart, walked: 0 };
}

function playerSpeed(game) {
  const c = CONFIG.player;
  let speed = game.energy < c.tiredBelow ? c.tiredSpeed : c.speed;
  if (game.pain) speed *= CONFIG.painSpeedFactor;
  return speed;
}

function movePlayer(game, dir, dt) {
  const p = game.player;
  const len = Math.hypot(dir.x, dir.y);
  if (!len) return;
  const step = playerSpeed(game) * dt;
  const r = CONFIG.player.radius;
  const before = { x: p.x, y: p.y };
  p.x = clamp(p.x + (dir.x / len) * step, r, CONFIG.field.width - r);
  p.y = clamp(p.y + (dir.y / len) * step, CONFIG.field.hudHeight + r, CONFIG.field.height - r);
  p.walked += dist(before, p);
  game.energy = Math.max(0, game.energy - CONFIG.energy.perSecondWalking * dt);
}

function drawPlayer(ctx, game) {
  const p = game.player;
  drawEmoji(ctx, "🧓", p.x, p.y - Math.abs(Math.sin(p.walked / 14)) * 4, 34);
}

// ---------- Mülleimer ----------
function createBins(game) {
  return MAP.bins.map((pos) => {
    const bin = { ...pos };
    fillBin(game, bin);
    return bin;
  });
}

function fillBin(game, bin) {
  const c = CONFIG.bins;
  bin.items = Math.random() < c.findChance[bin.zone] ? randInt(...c.amount) : 0;
  bin.searched = false;
}

function markSearched(bin) {
  bin.items = 0;
  bin.searched = true;
  bin.refillIn = rand(...CONFIG.bins.refill);
}

function updateBins(game, dt) {
  for (const bin of game.bins) {
    if (!bin.searched) continue;
    bin.refillIn -= dt;
    if (bin.refillIn <= 0) fillBin(game, bin);
  }
}

function drawBins(ctx, game) {
  for (const bin of game.bins) {
    ctx.globalAlpha = bin.searched ? 0.4 : 1;   // blass = vor Kurzem durchsucht
    drawEmoji(ctx, "🗑️", bin.x, bin.y, 30);
    ctx.globalAlpha = 1;
  }
}

// ---------- Würde ----------
function changeDignity(game, amount) {
  game.dignity = clamp(game.dignity + amount, 0, CONFIG.dignity.max);
}

// Je weniger Würde, desto länger zögert die Figur vor dem Mülleimer.
function searchTime(game) {
  const { time, timeNoDignity } = CONFIG.search;
  const doubt = clamp(1 - game.dignity / CONFIG.dignity.hesitateBelow, 0, 1);
  return time + (timeNoDignity - time) * doubt;
}

// ---------- Bewegung der anderen ----------
// Geht auf ein Ziel zu; true, wenn es erreicht ist.
function moveTowards(who, target, speed, dt) {
  const d = dist(who, target);
  const step = speed * dt;
  if (d <= step) {
    who.x = target.x;
    who.y = target.y;
    return true;
  }
  who.x += ((target.x - who.x) / d) * step;
  who.y += ((target.y - who.y) / d) * step;
  return false;
}

function say(who, text) {
  who.bubble = { text, left: CONFIG.bubbleTime };
}

function updateBubble(who, dt) {
  if (who.bubble && (who.bubble.left -= dt) <= 0) who.bubble = null;
}

// ---------- Passanten ----------
function randomSpot(zoneName) {
  const z = zoneName ? MAP.zones[zoneName] : pick(Object.values(MAP.zones));
  return { x: rand(z.x + 30, z.x + z.w - 30), y: rand(z.y + 30, z.y + z.h - 30) };
}

function createPeople() {
  return Array.from({ length: CONFIG.people.count }, () => {
    let spot;
    do spot = randomSpot(); while (dist(spot, MAP.playerStart) < CONFIG.people.talkRadius * 2);
    return { ...spot, target: randomSpot(), speed: rand(...CONFIG.people.speed), pause: 0, quiet: 0, bubble: null };
  });
}

function updatePeople(game, dt) {
  const c = CONFIG.people;
  game.talkCooldown = Math.max(0, game.talkCooldown - dt);
  for (const person of game.people) {
    updateBubble(person, dt);
    person.quiet = Math.max(0, person.quiet - dt);
    if (person.pause > 0) {
      person.pause -= dt;
    } else if (moveTowards(person, person.target, person.speed, dt)) {
      person.pause = rand(...c.pause);
      person.target = randomSpot(Math.random() < c.parkChance ? "park" : null);
    }
    if (!person.quiet && !game.talkCooldown && dist(person, game.player) < c.talkRadius) talk(game, person);
  }
}

function talk(game, person) {
  const c = CONFIG.people;
  person.quiet = c.personalCooldown;
  game.talkCooldown = c.globalCooldown;
  if (Math.random() < c.friendlyChance) {
    say(person, pick(TEXTS.friendly));
    changeDignity(game, c.friendlyDignity);
    game.stats.kind++;
  } else {
    // Nicht zweimal hintereinander derselbe Spruch.
    game.lastInsult = pick(TEXTS.insults.filter((text) => text !== game.lastInsult));
    say(person, game.lastInsult);
    changeDignity(game, -CONFIG.dignity.perInsult);
    game.stats.insults++;
  }
}

function drawPeople(ctx, game) {
  for (const person of game.people) drawEmoji(ctx, "🚶", person.x, person.y, 30);
}

// ---------- Security ----------
function createGuard() {
  return { ...MAP.guardPatrol[0], next: 1, calm: 0, chasing: false, bubble: null };
}

function updateGuard(game, dt) {
  const c = CONFIG.guard;
  const guard = game.guard;
  updateBubble(guard, dt);
  guard.calm = Math.max(0, guard.calm - dt);
  // Außerhalb des Bahnhofs ist man nicht mehr sein Problem.
  guard.chasing = !guard.calm && inZone(game.player, "station") &&
    (guard.chasing || dist(guard, game.player) < c.sight);
  if (guard.chasing) {
    moveTowards(guard, game.player, c.chaseSpeed, dt);
    if (dist(guard, game.player) < c.catchRadius) expel(game);
  } else if (moveTowards(guard, MAP.guardPatrol[guard.next], c.patrolSpeed, dt)) {
    guard.next = (guard.next + 1) % MAP.guardPatrol.length;
  }
}

function expel(game) {
  const guard = game.guard;
  say(guard, pick(TEXTS.guard));
  guard.calm = CONFIG.guard.escortTime + CONFIG.guard.cooldown;
  guard.chasing = false;
  Object.assign(game.player, MAP.guardExit);
  game.action = { type: "expelled", time: 0, total: CONFIG.guard.escortTime };
}

function drawGuard(ctx, game) {
  const guard = game.guard;
  drawEmoji(ctx, "👮", guard.x, guard.y, 32);
  if (guard.chasing) drawEmoji(ctx, "❗", guard.x, guard.y - 28, 18);
}
