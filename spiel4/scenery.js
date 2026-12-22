// Zeichnet alles: Morgenhimmel, Stadt, Festmeile, Hindernisse, Kehrmaschine und Anzeige.
const { width: W, height: H } = CONFIG.field;
const GROUND = CONFIG.ground;
const smallScreen = () => canvas.clientWidth < 700;
const textFont = (size, weight = 600) => `${weight} ${size * (smallScreen() ? 1.5 : 1)}px system-ui, sans-serif`;

const mix = (a, b, t) => {
  const part = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * t)).join()})`;
};
// Farben vom Morgengrauen bis zum Sonnenaufgang
function dawn(colors, t) {
  const at = clamp(t, 0, 0.9999) * (colors.length - 1);
  return mix(colors[Math.floor(at)], colors[Math.floor(at) + 1], at % 1);
}

function drawGame(c, g) {
  const light = clamp(g.x / CONFIG.length, 0, 1);
  const camera = g.x - CONFIG.playerX;
  const sx = (x) => x - camera;
  const seen = (x, w = 0) => sx(x) < W + 80 && sx(x) + w > -80;
  drawSky(c, light);
  drawCity(c, camera, light);
  drawStreet(c, camera, light);
  for (const p of g.course.platforms) if (seen(p.x, p.w)) (p.kind === "roof" ? drawStall : drawTable)(c, sx(p.x), p);
  for (const m of g.course.machines) if (seen(m.x)) drawMachine(c, sx(m.x), m.used);
  if (seen(CONFIG.length + 150, 300)) drawGoal(c, sx(CONFIG.length + 150));
  for (const p of g.people) if (!p.front) drawPerson(c, sx(p.x), p);
  for (const o of g.course.obstacles) if (seen(o.x, o.w)) drawObstacle(c, sx(o.x), o);
  for (const p of g.course.pigeons) if (seen(p.x) && p.up < 2) drawPigeon(c, sx(p.x) + p.up * 90, GROUND - 26 - p.up * p.up * 260 - p.up * 60, p.up ? Math.sin(p.up * 30) : 0.2);
  for (const b of g.course.bottles) if (!b.taken && seen(b.x)) drawBottle(c, sx(b.x), GROUND - b.h);
  for (const b of g.course.birds) if (seen(b.x)) drawBird(c, sx(b.x), GROUND - b.h, g.time);
  for (const b of g.course.balloons) if (!b.taken && seen(b.x)) drawBalloon(c, sx(b.x), GROUND - b.h, 40);
  drawSweeper(c, CONFIG.playerX - g.gap, g);
  for (const b of g.thrown) if (!b.taken && seen(b.x)) drawBottle(c, sx(b.x), GROUND - b.h, b.lies ? 1.5 : b.h / 25);
  if (g.dog > 0) drawDachshund(c, CONFIG.playerX - 78 - Math.max(0, 1 - g.dog) * 260 - Math.max(0, g.dog - CONFIG.dogTime + 1) * 200, GROUND, g.phase);
  for (const p of g.people) if (p.front) drawPerson(c, sx(p.x), p);
  drawHero(c, g);
  for (const f of g.flying) {
    if (f.age < 0) continue;
    const t = f.age / 0.45;
    drawBottle(c, sx(f.from.x + (f.to.x - f.from.x) * t), GROUND - (f.from.h + (f.to.h - f.from.h) * t + Math.sin(t * Math.PI) * 60), t * 5);
  }
  if (g.state === "caught") drawFoam(c, g);
  drawFloats(c, g);
  drawSpeech(c, g, sx);
  drawHud(c, g);
}

function drawSky(c, t) {
  const sky = c.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, dawn(["#2c3a70", "#5b6fb0", "#6fb4e0"], t));
  sky.addColorStop(0.6, dawn(["#7c5f9c", "#f0a08c", "#bfe3f2"], t));
  sky.addColorStop(1, dawn(["#e58a86", "#ffd08a", "#fff0c4"], t));
  c.fillStyle = sky;
  c.fillRect(0, 0, W, 480);
  c.globalAlpha = Math.max(0, 0.8 - t * 3);
  for (let i = 0; i < 40; i++) oval(c, "#fff", (i * 137.5) % W, 56 + ((i * 61.8) % 200), i % 5 ? 1 : 1.8);
  c.globalAlpha = 1;
  const y = 470 - t * 300;
  oval(c, "rgba(255,236,170,.28)", 730, y, 80);
  oval(c, dawn(["#ff9a5c", "#ffc24d", "#ffe27a"], t), 730, y, 46);
}

// Wiederholt ein Muster mit eigener Geschwindigkeit für die Tiefe
function repeat(camera, depth, step, draw) {
  const shift = camera * depth;
  for (let i = Math.floor(shift / step) - 1; i * step - shift < W + step; i++) draw(i * step - shift, ((i % 97) + 97) % 97);
}

function drawCity(c, camera, t) {
  const far = dawn(["#5d5487", "#b98795", "#a9c3d2"], t);
  repeat(camera, 0.12, 110, (x, i) => {
    const h = 90 + ((i * 47) % 110);
    box(c, far, x, 480 - h, 96, h);
    if (i % 6 === 2) shape(c, far, () => { c.moveTo(x + 30, 480 - h); c.lineTo(x + 48, 480 - h - 90); c.lineTo(x + 66, 480 - h); });
  });
  const walls = [["#8d5b6e", "#e09a72", "#f0b98c"], ["#7d6a90", "#d9b06a", "#f3d48a"], ["#5f7391", "#8fb0a8", "#a9d2c2"], ["#93607a", "#d98a86", "#f0b0a4"]];
  repeat(camera, 0.4, 190, (x, i) => {
    const h = 170 + ((i * 53) % 70);
    const y = 480 - h;
    box(c, dawn(walls[i % 4], t), x, y, 180, h);
    shape(c, dawn(["#4d3a55", "#8f5548", "#a8644e"], t), () => { c.moveTo(x - 6, y); c.lineTo(x + 24, y - 34); c.lineTo(x + 156, y - 34); c.lineTo(x + 186, y); });
    for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
      const lit = (i * 7 + row * 5 + col * 3) % 6 === 0;
      box(c, lit ? "#ffe39a" : dawn(["#4b4f78", "#a5b5c4", "#d8eef5"], t), x + 18 + col * 39, y + 20 + row * 48, 24, 28, 2);
    }
  });
  // Lichterketten vom Fest
  repeat(camera, 0.7, 260, (x, i) => {
    c.strokeStyle = "rgba(60,45,60,.7)";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, 262);
    c.quadraticCurveTo(x + 130, 322, x + 260, 262);
    c.stroke();
    box(c, "#6a5560", x - 3, 256, 6, 230);
    for (let k = 1; k < 8; k++) {
      const u = k / 8;
      oval(c, ["#ff6b5c", "#ffd23f", "#62c6e8", "#7fd36b"][(k + i) % 4], x + 260 * u, 262 + 120 * u * (1 - u) + 6, 5.5);
    }
  });
}

function drawStreet(c, camera, t) {
  box(c, dawn(["#a58f9b", "#dcc0a0", "#ecd9b4"], t), 0, 478, W, 50);
  box(c, "rgba(255,255,255,.55)", 0, 524, W, 5);
  box(c, dawn(["#6d6b83", "#9a8f94", "#a9a39f"], t), 0, 529, W, H - 529);
  repeat(camera, 1, 120, (x) => box(c, "rgba(255,255,255,.4)", x, 604, 62, 6, 2));
  // Konfetti und Papierl
  repeat(camera, 1, 37, (x, i) => {
    const color = ["#ff8a7a", "#ffd86b", "#7fd0ea", "#a6df8f", "#e8a6e0"][i % 5];
    box(c, color, x + (i * 13) % 20, 490 + ((i * 29) % 30), 6, 4, 1);
    box(c, color, x + (i * 17) % 25, 560 + ((i * 41) % 66), 7, 4, 1);
  });
}

function drawStall(c, x, { w, h, name, color }) {
  const top = GROUND - h;
  box(c, "#7a563c", x + 16, top + 20, 9, h - 26);
  box(c, "#7a563c", x + w - 25, top + 20, 9, h - 26);
  box(c, "rgba(70,45,50,.35)", x + 24, top + 30, w - 48, 58);
  box(c, "#b98254", x + 10, GROUND - 58, w - 20, 50, 3);
  box(c, "#d9a470", x + 4, GROUND - 64, w - 8, 9, 3);
  c.fillStyle = "#fff6dc";
  c.font = "700 22px system-ui, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(name, x + w / 2, GROUND - 31);
  const n = Math.round(w / 26);
  for (let i = 0; i < n; i++) box(c, i % 2 ? "#fff6e4" : color, x + (i * w) / n, top + 4, w / n + 0.5, 28, 0);
  for (let i = 0; i < n; i++) shape(c, i % 2 ? "#fff6e4" : color, () => c.arc(x + ((i + 0.5) * w) / n, top + 32, w / n / 2, 0, Math.PI));
  box(c, "#ffd23f", x - 4, top, w + 8, 7, 3);       // gelbe Kante: hier kann man stehen
}

function drawTable(c, x, { w, h }) {
  const top = GROUND - h;
  for (const dx of [26, w - 34]) box(c, "#6b4a30", x + dx, top + 8, 8, h - 6);
  box(c, "#8a6140", x + 20, top + 34, w - 40, 6);
  box(c, "#c98f55", x, top, w, 13, 3);
  box(c, "#ffd23f", x, top, w, 6, 3);
}

function drawMachine(c, x, used) {
  drawOutlined(c, used ? "machine-used" : "machine", x, GROUND - 62, 1.9, used ? "#ffffff" : "#ffd23f", (p) => {
    box(p, "#12834a", -22, -28, 44, 56, 4);
    box(p, used ? "#7fe08a" : "#2a5f8f", -17, -23, 34, 13, 2);
    oval(p, "#cfd6d2", 0, 4, 11);
    oval(p, "#15211b", 0, 4, 8);
    box(p, "#cfd6d2", -14, 20, 28, 3, 1);
  });
  label(c, TEXTS.machine, x, GROUND - 134);
}

function label(c, text, x, y, color = "#fff8e6") {
  c.font = textFont(16, 700);
  c.textAlign = "center";
  c.textBaseline = "middle";
  const size = smallScreen() ? 1.5 : 1;
  const w = c.measureText(text).width + 18;
  box(c, "rgba(38,34,48,.88)", x - w / 2, y - 13 * size, w, 26 * size, 5);
  c.fillStyle = color;
  c.fillText(text, x, y + 1);
}

function drawGoal(c, x) {
  box(c, "#f3c74f", x, GROUND - 170, 210, 164, 6);
  box(c, "#fff6dc", x + 16, GROUND - 124, 178, 58, 3);
  drawFigure(c, LOOKS.stall, x + 105, GROUND - 84, {}, 1.25, false);
  box(c, "#c2473a", x, GROUND - 66, 210, 60, 4);
  box(c, "#8f2f26", x - 6, GROUND - 72, 222, 10, 3);
  box(c, "#c2473a", x - 12, GROUND - 178, 234, 20, 5);
  // Riesenwürstel am Dach
  box(c, "#e8b56a", x + 40, GROUND - 212, 130, 26, 13);
  box(c, "#b5452c", x + 26, GROUND - 218, 158, 18, 9);
  label(c, TEXTS.goal, x + 105, GROUND - 36);
}

function drawPerson(c, x, { role, phase, speed, front }) {
  const size = CONFIG.look.person;
  const y = (front ? GROUND : 522) - 23 * size;
  if (role === "couple") drawFigure(c, LOOKS.partner, x + 30, y, {}, size);
  drawFigure(c, LOOKS[role], x, y, { phase, side: speed || front ? 1 : -1 }, size);
}

function drawObstacle(c, x, o) {
  c.save();
  if (o.hit && o.kind !== "sleeper" && o.kind !== "keg") {
    c.translate(x + o.w / 2, GROUND);
    c.rotate(o.kind === "barrier" ? 1.35 : 0.25);
    c.translate(-x - o.w / 2, -GROUND);
  }
  const top = GROUND - o.h;
  oval(c, "rgba(40,25,45,.25)", x + o.w / 2, GROUND + 2, o.w * 0.6, 5);
  if (o.kind === "crate") {
    box(c, "#fff", x - 3, top - 3, o.w + 6, o.h + 6, 6);
    box(c, "#d8383a", x, top, o.w, o.h, 4);
    for (const dy of [9, 23]) box(c, "#8f1f28", x + 7, top + dy, o.w - 14, 7, 3);
  } else if (o.kind === "bench") {
    box(c, "#fff", x - 3, top - 3, o.w + 6, 16, 5);
    box(c, "#e0762a", x, top, o.w, 10, 3);
    for (const dx of [12, o.w - 20]) { box(c, "#fff", x + dx - 2, top + 11, 12, o.h - 11, 2); box(c, "#8f451a", x + dx, top + 10, 8, o.h - 10, 2); }
  } else if (o.kind === "keg") {
    const r = o.h / 2;
    c.translate(x + o.w / 2, GROUND - r);
    c.rotate(o.x / r);
    oval(c, "#fff", 0, 0, r + 3);
    oval(c, "#8d98a8", 0, 0, r);
    oval(c, "#c3ccd8", 0, 0, r - 5);
    box(c, "#d8383a", -r + 6, -4, (r - 6) * 2, 8, 2);
    oval(c, "#5b6675", 0, 0, 5);
  } else if (o.kind === "barrier") {
    for (const dx of [2, o.w - 9]) { box(c, "#fff", x + dx - 2, top - 3, 11, o.h + 3, 3); box(c, "#4a4f63", x + dx, top, 7, o.h, 2); }
    for (const dy of [4, 27]) {
      box(c, "#fff", x - 11, top + dy, o.w + 22, 16, 3);
      for (let i = 0; i < 3; i++) box(c, "#d8383a", x - 8 + i * 17, top + dy + 3, 10, 10, 1);
    }
  } else {
    // Schläfer liegt quer, Kopf links
    c.translate(x + o.w / 2, GROUND - 13);
    c.rotate(-Math.PI / 2);
    drawOutlined(c, "sleeper", 0, -2, 1.15, "#ffffff", (p) => drawFigure(p, LOOKS.sleeper, 0, 0, {}, 1, false));
    c.rotate(Math.PI / 2);
    c.fillStyle = "#fff";
    c.font = "700 20px system-ui, sans-serif";
    c.fillText("z z", -20, -34);
  }
  c.restore();
}

// Taube auf Augenhöhe: heller Rand, weil man ihr ausweichen soll
function drawBird(c, x, y, time) {
  const flap = Math.sin(time * 11) > 0;
  drawOutlined(c, `bird-${flap}`, x, y, 1.7, "#ffffff", (p) => {
    p.scale(-1, 1);
    drawPigeon(p, 0, 0, flap ? 1 : -0.7);
  });
}

function drawBalloon(c, x, y, string) {
  c.strokeStyle = "#fff";
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y + string);
  c.stroke();
  oval(c, "#fff", x, y - 24, 25, 30);
  oval(c, "#f0457a", x, y - 24, 22, 27);
  oval(c, "rgba(255,255,255,.6)", x - 8, y - 34, 5, 8);
}

function drawHero(c, g) {
  const feet = GROUND - g.h;
  oval(c, "rgba(40,25,45,.28)", CONFIG.playerX, GROUND + 3, 24 - Math.min(12, g.h / 14), 5);
  if (g.balloon > 0) drawBalloon(c, CONFIG.playerX + 14, feet - 100, 62);
  const blink = g.safe > 0 && g.stumble <= 0 && Math.floor(g.time * 14) % 2;
  if (blink) c.globalAlpha = 0.55;
  let tilt = g.grounded ? 0.07 : clamp(-g.vh / 5000, -0.14, 0.14);
  if (g.stumble > 0) tilt = Math.sin((g.stumble / CONFIG.stumble.time) * Math.PI) * 0.6;
  if (g.state === "caught") tilt = Math.sin(g.time * 14) * 0.35;
  if (g.state === "title" || g.state === "won") tilt = 0;
  drawRunner(c, CONFIG.playerX, feet, { phase: g.grounded || g.state !== "run" ? g.phase : 1.2, bottles: g.bottles, tilt });
  c.globalAlpha = 1;
}

// x: vorderes Ende der Bürste
function drawSweeper(c, x, g) {
  const y = GROUND + 8;
  const moving = g.stopped <= 0 && g.state !== "won";
  const shake = moving && g.state !== "title" ? Math.sin(g.time * 40) * 1.2 : 0;
  const left = x - 222;
  oval(c, "rgba(40,25,45,.3)", x - 110, y + 2, 125, 8);
  c.save();
  c.translate(0, shake);
  box(c, "#fff", left - 4, y - 136, 122, 112, 12);
  box(c, "#ff8a1f", left, y - 132, 114, 104, 10);
  box(c, "#fff6dc", left, y - 84, 114, 14);
  box(c, "#fff", left + 104, y - 162, 92, 138, 14);
  box(c, "#ff8a1f", left + 108, y - 158, 84, 130, 12);
  box(c, "#bfe6f5", left + 122, y - 146, 64, 58, 7);
  c.save();
  c.beginPath();
  c.rect(left + 122, y - 146, 64, 58);
  c.clip();
  if (!g.walker) drawFigure(c, LOOKS.driver, left + 154, y - 92, {}, 1.35, false);
  c.restore();
  box(c, "#e0641c", left + 108, y - 86, 84, 8);
  oval(c, "#fff3b0", left + 186, y - 60, 8, 10);
  // Blinklicht
  box(c, "#5a4a3a", left + 140, y - 166, 24, 8, 2);
  oval(c, moving && Math.sin(g.time * 9) > 0 ? "#fff27a" : "#ffb020", left + 152, y - 170, 10, 8);
  c.restore();
  for (const wx of [left + 32, left + 150]) {
    oval(c, "#2b2a35", wx, y - 18, 20);
    oval(c, "#c9ced6", wx, y - 18, 9);
  }
  // Drehende Bürste mit Wasser
  const turn = moving ? g.time * 12 : 0;
  c.strokeStyle = "#2f86b8";
  c.lineWidth = 5;
  c.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = turn + (i / 12) * Math.PI * 2;
    c.beginPath();
    c.moveTo(x - 24, y - 24);
    c.lineTo(x - 24 + Math.cos(a) * 25, y - 24 + Math.sin(a) * 24);
    c.stroke();
  }
  oval(c, "#ffd23f", x - 24, y - 24, 9);
  if (moving) for (let i = 0; i < 6; i++) {
    const t = (g.time * 2 + i / 6) % 1;
    oval(c, "rgba(220,245,255,.9)", x - 4 + t * 26, y - 6 - Math.sin(t * Math.PI) * (14 + i * 4), 3.5 - t * 2);
  }
}

function drawFoam(c, g) {
  for (let i = 0; i < 34; i++) {
    const t = (g.time * 0.9 + i * 0.137) % 1;
    const a = i * 2.4;
    const x = CONFIG.playerX - 20 + Math.cos(a) * (20 + t * 75);
    const y = GROUND - 45 + Math.sin(a) * (15 + t * 45) - t * 40;
    oval(c, "rgba(255,255,255,.9)", x, y, 6 + (i % 5) * 3 * (1 - t));
    oval(c, "rgba(150,215,240,.6)", x + 2, y + 2, 2 + (i % 3));
  }
}

function drawFloats(c, g) {
  g.floats.forEach((f) => {
    c.globalAlpha = Math.min(1, (f.time - f.age) * 3);
    label(c, f.text, CONFIG.playerX + 20, Math.max(smallScreen() ? 176 : 150, GROUND - g.h - f.h - 12 - (f.age / f.time) * 48), f.text.startsWith("+") ? "#9bf08a" : "#fff8e6");
  });
  c.globalAlpha = 1;
}

// Eine Blase, immer oben im Himmel, damit sie keine Hindernisse verdeckt
function drawSpeech(c, g, sx) {
  const { bubble } = g;
  if (!bubble) return;
  const size = smallScreen() ? 1.5 : 1;
  c.font = textFont(19, 500);
  const h = 46 * size;
  const w = c.measureText(bubble.text).width + h + 26;
  const speaker = bubble.person ? sx(bubble.person.x) : bubble.role === "driver" && g.walker ? sx(g.walker.x) : bubble.role === "driver" ? CONFIG.playerX - g.gap - 70 : CONFIG.playerX - 60;
  const x = clamp(speaker - w / 2, 10, W - w - 10);
  const y = CONFIG.hudHeight + 16;
  const tail = clamp(speaker, x + 24, x + w - 24);
  shape(c, "#fffdf6", () => { c.moveTo(tail - 9, y + h - 1); c.lineTo(tail + 9, y + h - 1); c.lineTo(tail + clamp(speaker - tail, -14, 14), y + h + 15); });
  box(c, "#fffdf6", x, y, w, h, 10);
  drawPortrait(c, bubble.role, x + h / 2 + 2, y + h / 2, h / 2 - 5);
  c.font = textFont(19, 500);
  c.fillStyle = "#26241f";
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.fillText(bubble.text, x + h + 8, y + h / 2 + 1);
}

function drawHud(c, g) {
  box(c, "#2b2838", 0, 0, W, CONFIG.hudHeight);
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.fillStyle = "#fff8e6";
  c.font = textFont(19, 700);
  const y = CONFIG.hudHeight / 2 + 1;
  const names = smallScreen() ? ["", ""] : [`${TEXTS.hud.bag} `, `${TEXTS.hud.money} `];
  c.fillText(clockTime(), 18, y);
  drawBottle(c, 142, y);
  c.fillText(`${names[0]}${g.bottles}`, 160, y);
  c.fillText(`💶 ${names[1]}${money()}`, 292, y);
  // Weg bis zum Würstelstand
  const left = 560;
  const width = 340;
  const part = clamp(g.x / CONFIG.length, 0, 1);
  box(c, "#565169", left, y - 5, width, 10, 5);
  box(c, "#ffd23f", left, y - 5, Math.max(10, width * part), 10, 5);
  for (const at of CONFIG.machines) box(c, "#3fbf74", left + width * at - 3, y - 9, 6, 18, 2);
  oval(c, "#fff", left + width * part, y, 9);
  oval(c, "#a8442f", left + width * part, y, 6);
  c.font = textFont(22);
  c.fillText("🌭", left + width + 10, y);
}
