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
  return CONFIG.player.speed;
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
}

function drawPlayer(ctx, game) {
  const p = game.player;
  drawEmoji(ctx, "🧓", p.x, p.y - Math.abs(Math.sin(p.walked / 14)) * 4, 34);
}
