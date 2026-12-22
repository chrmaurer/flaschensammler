// HUD, Textkarten, Entscheidungsdialog, Bilanz.
function drawZones(ctx) {
  for (const [name, z] of Object.entries(MAP.zones)) {
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(TEXTS.zones[name], z.x + 14, z.y + z.h - 14);
  }
}

const euro = (value) => value.toFixed(2).replace(".", ",") + " €";
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key]);

function clockTime(game) {
  const hours = CONFIG.dayStartHour + (game.time / CONFIG.dayLength) * CONFIG.hoursPerDay;
  const minutes = Math.min(Math.floor(hours * 60), (CONFIG.dayStartHour + CONFIG.hoursPerDay) * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

function drawMachine(ctx, game) {
  const m = MAP.machine;
  drawEmoji(ctx, "🏧", m.x, m.y, 44);
  drawLabel(ctx, TEXTS.machineSign, m.x, m.y + 36);
}

function drawLabel(ctx, text, x, y) {
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width + 14;
  const left = clamp(x - w / 2, 4, CONFIG.field.width - w - 4);
  ctx.fillStyle = "rgba(30,30,28,.82)";
  ctx.fillRect(left, y - 11, w, 22);
  ctx.fillStyle = "#f6f1e4";
  ctx.fillText(text, left + w / 2, y);
}

// Kurze Meldung, die über einer Stelle aufsteigt.
function addFloat(game, text, pos) {
  game.floats = game.floats.filter((f) => f.pos !== pos); // pro Stelle nur die neueste
  game.floats.push({ text, pos, x: pos.x, y: pos.y - 36, age: 0 });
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
  if (!a || a.type !== "search") return;
  const { x, y } = game.player;
  ctx.fillStyle = "rgba(30,30,28,.82)";
  ctx.fillRect(x - 26, y - 34, 52, 9);
  ctx.fillStyle = "#f3c74f";
  ctx.fillRect(x - 24, y - 32, 48 * Math.min(a.time / a.total, 1), 5);
}

function drawHud(ctx, game) {
  const mid = CONFIG.field.hudHeight / 2;
  ctx.fillStyle = "#26241f";
  ctx.fillRect(0, 0, CONFIG.field.width, CONFIG.field.hudHeight);
  ctx.fillStyle = "#f1ecdf";
  ctx.font = "600 17px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const weekday = TEXTS.weekdays[game.day - 1];
  ctx.fillText(fill(TEXTS.hud.clock, { weekday, time: clockTime(game) }), 16, mid);
  ctx.fillText(`${euro(game.money)} / ${euro(CONFIG.rent)}`, 200, mid);
  ctx.fillText(`${game.bottles}/${CONFIG.carryLimit}`, 422, mid);
  drawEmoji(ctx, "💶", 182, mid, 18);
  drawEmoji(ctx, "🍾", 408, mid, 18);
}
