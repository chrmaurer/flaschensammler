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

// Regel des heutigen Tages aus config.js
const dayRule = (game) => CONFIG.dayRules[game.day - 1];

// ---------- Spieler ----------
function createPlayer() {
  return { ...MAP.playerStart, walked: 0 };
}

function playerSpeed(game) {
  const c = CONFIG.player;
  let speed = game.energy < c.tiredBelow ? c.tiredSpeed : c.speed;
  if (game.pain) speed *= CONFIG.painSpeedFactor;
  return speed * (dayRule(game).speedFactor ?? 1);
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
  const { findBonus = 0, extraBottles = 0 } = dayRule(game);
  const found = Math.random() < c.findChance[bin.zone] + findBonus;
  bin.items = found ? randInt(...c.amount) + extraBottles : 0;
  bin.beside = bin.beside || Math.random() < c.besideChance;
  bin.searched = false;
}

const isDesignBin = (game, bin) => Boolean(dayRule(game).designBins) && bin.zone === "park";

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
    if (bin.beside) drawEmoji(ctx, "🍾", bin.x + 24, bin.y + 8, 18);
    if (isDesignBin(game, bin)) {
      drawDesignBin(ctx, bin);
      continue;
    }
    ctx.globalAlpha = bin.searched ? 0.4 : 1;   // blass = vor Kurzem durchsucht
    drawEmoji(ctx, "🗑️", bin.x, bin.y, 30);
    ctx.globalAlpha = 1;
  }
}

// Teuer, preisgekrönt, mit einem Schlitz, durch den keine Hand passt.
function drawDesignBin(ctx, { x, y }) {
  ctx.fillStyle = "#2f3336";
  ctx.beginPath();
  ctx.ellipse(x, y, 12, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9dcdd";
  ctx.fillRect(x - 5, y - 10, 10, 2);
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
  const { talkFactor = 1 } = dayRule(game);
  person.quiet = c.personalCooldown / talkFactor;
  game.talkCooldown = c.globalCooldown / talkFactor;
  if (Math.random() < c.friendlyChance) {
    const { text, gift } = pick(TEXTS.friendly);
    say(person, text);
    changeDignity(game, c.friendlyDignity);
    game.stats.kind++;
    if (gift) receiveGift(game, gift);
  } else {
    // Nicht zweimal hintereinander derselbe Spruch.
    game.lastInsult = pick(TEXTS.insults.filter((text) => text !== game.lastInsult));
    say(person, game.lastInsult);
    changeDignity(game, -CONFIG.dignity.perInsult);
    game.stats.insults++;
  }
}

function receiveGift(game, gift) {
  let n = CONFIG.people.gifts[gift];
  if (gift === "bottles") {
    n = Math.min(n, CONFIG.carryLimit - game.bottles);
    if (!n) return addFloat(game, TEXTS.bagFull, game.player);
    game.bottles += n;
  } else if (gift === "money") {
    earn(n);
    n = euro(n);
  } else {
    game.energy = Math.min(CONFIG.energy.max, game.energy + n);
  }
  addFloat(game, fill(TEXTS.gifts[gift], { n }), game.player);
}

function drawPeople(ctx, game) {
  for (const person of game.people) drawEmoji(ctx, "🚶", person.x, person.y, 30);
}

// ---------- Polizei (Bahnhof), Mitarbeiterin (Supermarkt), privater Sicherheitsdienst (Park) ----------
const GUARD_EMOJI = { police: "👮", clerk: "🙎‍♀️", private: "🕴️" };

function createGuards(game) {
  const kinds = game.privateGuardDays.includes(game.day) ? ["police", "clerk", "private"] : ["police", "clerk"];
  return kinds.map((kind) => {
    const { zone, patrol, exit } = MAP.guards[kind];
    return { ...patrol[0], kind, zone, patrol, exit, next: 1, calm: 0, chasing: false, bubble: null, lastLine: null };
  });
}

// An Tagen mit Design-Mülleimern gibt es im Park nichts zu bewachen.
function choosePrivateGuardDays() {
  const days = CONFIG.dayRules.flatMap((rule, i) => (rule.designBins ? [] : [i + 1]));
  while (days.length > CONFIG.privateGuardDays) days.splice(Math.floor(Math.random() * days.length), 1);
  return days;
}

function updateGuards(game, dt) {
  for (const guard of game.guards) updateGuard(game, guard, dt);
}

function updateGuard(game, guard, dt) {
  const c = CONFIG.guards[guard.kind];
  const wasChasing = guard.chasing;
  updateBubble(guard, dt);
  guard.calm = Math.max(0, guard.calm - dt);
  // Außerhalb der Zone ist man nicht mehr ihr Problem.
  guard.chasing = !guard.calm && inZone(game.player, guard.zone) && game.bottles >= (c.minBottles ?? 0) &&
    (guard.chasing || dist(guard, game.player) < c.sight);
  if (guard.chasing) {
    if (!wasChasing) say(guard, pick(TEXTS.guards[guard.kind].shouts));
    moveTowards(guard, game.player, c.chaseSpeed, dt);
    if (dist(guard, game.player) < c.catchRadius) expel(game, guard);
  } else if (moveTowards(guard, guard.patrol[guard.next], c.patrolSpeed, dt)) {
    guard.next = (guard.next + 1) % guard.patrol.length;
  }
}

function expel(game, guard) {
  const c = CONFIG.guards[guard.kind];
  guard.lastLine = pick(TEXTS.guards[guard.kind].lines.filter((line) => line !== guard.lastLine));
  say(guard, guard.lastLine);
  guard.calm = c.escortTime + c.cooldown;
  guard.chasing = false;
  Object.assign(game.player, guard.exit);
  game.action = { type: "expelled", time: 0, total: c.escortTime };
  if (c.dignity) {
    changeDignity(game, -c.dignity);
    game.stats.insults++;
  }
  const taken = Math.ceil(game.bottles * c.confiscate);
  if (taken) {
    game.bottles -= taken;
    addFloat(game, fill(TEXTS.confiscated, { n: taken }), game.player);
  }
}

function drawGuards(ctx, game) {
  for (const guard of game.guards) {
    if (guard.kind === "private") {
      // Warnfarbe, sonst geht der schwarze Anzug im Grün unter
      ctx.fillStyle = "#f0a030";
      ctx.beginPath();
      ctx.arc(guard.x, guard.y, 23, 0, Math.PI * 2);
      ctx.fill();
    }
    drawEmoji(ctx, GUARD_EMOJI[guard.kind], guard.x, guard.y, 36);
    if (guard.chasing) drawEmoji(ctx, "❗", guard.x + 20, guard.y - 14, 20);
  }
}

// ---------- Zweiter Sammler (Fußballtag) ----------
function updateRival(game, dt) {
  const rival = game.rival;
  if (!rival) return;
  if (!rival.bin || rival.bin.searched) {
    rival.searching = 0;
    rival.bin = game.bins
      .filter((bin) => !bin.searched && !isDesignBin(game, bin))
      .sort((a, b) => dist(a, rival) - dist(b, rival))[0];
    if (!rival.bin) return;
  }
  if (!moveTowards(rival, rival.bin, CONFIG.rival.speed, dt)) return;
  rival.searching += dt;
  if (rival.searching >= CONFIG.rival.searchTime) markSearched(rival.bin);
}
