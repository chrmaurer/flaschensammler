// Spielschleife, Zustände, Eingabe.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scale = window.devicePixelRatio || 1;
canvas.width = CONFIG.field.width * scale;
canvas.height = CONFIG.field.height * scale;
ctx.scale(scale, scale);

let game = { player: createPlayer() };

// ---------- Eingabe ----------
const DIRECTIONS = {
  KeyW: [0, -1], ArrowUp: [0, -1],
  KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0],
  KeyD: [1, 0], ArrowRight: [1, 0],
};
const keys = new Set();

window.addEventListener("keydown", (e) => {
  if (DIRECTIONS[e.code]) {
    e.preventDefault();
    keys.add(e.code);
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

// ---------- Schleife ----------
function update(dt) {
  movePlayer(game, direction(), dt);
}

function draw() {
  drawZones(ctx);
  drawPlayer(ctx, game);
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, CONFIG.maxFrameTime);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
