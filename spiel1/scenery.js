// Kulisse: Boden, Einrichtung und Schilder der vier Orte.
// Wird einmal auf eine eigene Zeichenfläche gemalt und dann nur noch kopiert.
let sceneryCache = null;

function drawScenery(ctx) {
  const { width, height } = CONFIG.field;
  if (!sceneryCache || sceneryCache.textScale !== textScale) {
    const surface = document.createElement("canvas");
    const density = window.devicePixelRatio || 1;
    surface.width = width * density;
    surface.height = height * density;
    const c = surface.getContext("2d");
    c.scale(density, density);
    paintStation(c, MAP.zones.station);
    paintPark(c, MAP.zones.park);
    paintStreet(c, MAP.zones.street);
    paintMarket(c, MAP.zones.market);
    paintBorders(c);
    softenScenery(c, width, height);
    c.globalAlpha = CONFIG.look.sign;
    for (const name in MAP.zones) paintSign(c, name);
    c.globalAlpha = 1;
    sceneryCache = { surface, textScale };
  }
  ctx.drawImage(sceneryCache.surface, 0, 0, width, height);
}

// Nimmt der Kulisse Farbe und Kontrast, damit Figuren und Mülleimer davor auffallen.
function softenScenery(c, width, height) {
  const { fade, veil } = CONFIG.look;
  c.save();
  c.globalCompositeOperation = "saturation";
  c.fillStyle = `rgba(128,128,128,${fade})`;
  c.fillRect(0, 0, width, height);
  c.globalCompositeOperation = "source-over";
  c.fillStyle = `rgba(255,246,220,${veil})`;
  c.fillRect(0, 0, width, height);
  c.restore();
}

function paintStation(c, z) {
  box(c, "#a3a7ae", z.x, z.y, z.w, z.h);
  c.strokeStyle = "rgba(255,255,255,.16)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = z.x + 40; x < z.x + z.w; x += 40) { c.moveTo(x, z.y + 44); c.lineTo(x, z.y + z.h); }
  for (let y = z.y + 84; y < z.y + z.h; y += 40) { c.moveTo(z.x, y); c.lineTo(z.x + z.w, y); }
  c.stroke();
  // Gleis mit Zug
  box(c, "#6b6257", z.x, z.y, z.w, 38);
  for (let x = z.x + 6; x < z.x + z.w; x += 20) box(c, "#4d3f30", x, z.y + 3, 8, 32);
  box(c, "#c4c8cc", z.x, z.y + 8, z.w, 3);
  box(c, "#c4c8cc", z.x, z.y + 27, z.w, 3);
  box(c, "#b3262d", z.x + 20, z.y + 2, 260, 31, 8);
  box(c, "#8c1b21", z.x + 20, z.y + 24, 260, 9, 4);
  for (let x = z.x + 36; x < z.x + 262; x += 30) box(c, "#cfe3ee", x, z.y + 8, 20, 11, 2);
  // Sicherheitslinie
  box(c, "#f3c74f", z.x, z.y + 42, z.w, 4);
  bench(c, z.x + 160, z.y + 215);
  bench(c, z.x + 330, z.y + 235);
}

function bench(c, x, y) {
  box(c, "rgba(0,0,0,.18)", x - 27, y + 6, 54, 5, 2);
  box(c, "#5c4530", x - 26, y - 6, 52, 5, 1);
  box(c, "#7a5c3f", x - 26, y, 52, 6, 1);
}

function paintPark(c, z) {
  box(c, "#86ad66", z.x, z.y, z.w, z.h);
  for (let i = 0; i < 70; i++) {
    const x = z.x + 8 + ((i * 0.618034) % 1) * (z.w - 16);
    const y = z.y + 8 + ((i * 0.414214) % 1) * (z.h - 16);
    box(c, i % 9 ? "rgba(60,100,45,.35)" : "#f4e58a", x, y, i % 9 ? 2 : 4, i % 9 ? 6 : 4, 2);
  }
  // Weg
  c.strokeStyle = "#d8c69a";
  c.lineWidth = 30;
  c.beginPath();
  c.moveTo(z.x, z.y + 215);
  c.bezierCurveTo(z.x + 150, z.y + 240, z.x + 190, z.y + 90, z.x + 330, z.y + 125);
  c.quadraticCurveTo(z.x + 430, z.y + 150, z.x + z.w, z.y + 125);
  c.stroke();
  // Teich
  oval(c, "#6d9150", z.x + 405, z.y + 225, 62, 34);
  oval(c, "#6fb0c4", z.x + 405, z.y + 225, 55, 28);
  oval(c, "rgba(255,255,255,.35)", z.x + 390, z.y + 216, 18, 5);
  for (const [x, y, r] of [[24, 26, 25], [180, 20, 22], [330, 24, 26], [466, 28, 25], [212, 250, 20]]) tree(c, z.x + x, z.y + y, r);
}

function tree(c, x, y, r) {
  oval(c, "rgba(0,0,0,.18)", x + 4, y + 6, r, r * 0.9);
  oval(c, "#3f7038", x, y, r);
  oval(c, "#53884a", x - r * 0.25, y - r * 0.28, r * 0.6);
}

function paintStreet(c, z) {
  box(c, "#cbbfa9", z.x, z.y, z.w, z.h);
  c.strokeStyle = "rgba(90,75,55,.18)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = z.x + 30; x < z.x + z.w; x += 30) { c.moveTo(x, z.y); c.lineTo(x, z.y + z.h); }
  c.stroke();
  // Fahrbahn
  box(c, "#6c6e72", z.x, z.y + 142, z.w, 66);
  box(c, "#e6e0d0", z.x, z.y + 139, z.w, 3);
  box(c, "#e6e0d0", z.x, z.y + 208, z.w, 3);
  for (let x = z.x + 10; x < z.x + z.w - 20; x += 46) box(c, "#efe9d8", x, z.y + 173, 24, 4);
  for (let i = 0; i < 6; i++) box(c, "#efe9d8", z.x + 270, z.y + 146 + i * 10, 46, 5);
  car(c, z.x + 120, z.y + 158, "#3c6e91");
  car(c, z.x + 455, z.y + 192, "#a94438");
  // Vorgärten und Hauseingänge am oberen Rand
  for (const [x, w, color] of [[18, 120, "#c98d62"], [165, 105, "#d9b45f"], [420, 130, "#9fb0a3"]]) house(c, z.x + x, z.y + 4, w, color);
}

function car(c, x, y, color) {
  box(c, "rgba(0,0,0,.25)", x - 28, y - 9, 60, 23, 7);
  box(c, color, x - 30, y - 12, 60, 23, 7);
  box(c, "#cfe3ee", x - 15, y - 9, 9, 17, 2);
  box(c, "#cfe3ee", x + 10, y - 9, 7, 17, 2);
}

function house(c, x, y, w, color) {
  box(c, color, x, y, w, 40, 2);
  box(c, "rgba(70,40,25,.55)", x - 4, y - 4, w + 8, 9, 2);
  box(c, "#5a4030", x + w / 2 - 8, y + 16, 16, 24, 2);
  for (const wx of [x + 12, x + w - 30]) {
    box(c, "#f5efdc", wx - 2, y + 13, 22, 17, 1);
    box(c, "#7fa3b5", wx, y + 15, 18, 13, 1);
  }
}

function paintMarket(c, z) {
  box(c, "#d9cba4", z.x, z.y, z.w, z.h);
  // Parkplätze
  for (let x = z.x + 40; x <= z.x + 240; x += 50) box(c, "rgba(255,255,255,.75)", x, z.y + 8, 3, 44);
  car(c, z.x + 116, z.y + 30, "#7a8f4f");
  // Marktgebäude am rechten Rand mit Markise
  const left = z.x + z.w - 48;
  box(c, "#8f2a2a", left, z.y, 48, z.h);
  box(c, "#7a2020", left + 20, z.y + 12, 18, z.h - 24, 2);
  for (let y = z.y, i = 0; y < z.y + z.h; y += 20, i++) box(c, i % 2 ? "#f6f1e4" : "#cf3a3a", left - 14, y, 16, 20);
  // Einkaufswagen
  for (let i = 0; i < 4; i++) {
    c.strokeStyle = "#6f7780";
    c.lineWidth = 2;
    c.strokeRect(z.x + 190 + i * 9, z.y + 255, 22, 15);
  }
}

function paintBorders(c) {
  for (const z of Object.values(MAP.zones)) {
    c.strokeStyle = "rgba(38,36,31,.55)";
    c.lineWidth = 3;
    c.strokeRect(z.x, z.y, z.w, z.h);
  }
}

function paintSign(c, name) {
  const z = MAP.zones[name];
  const h = 30 * (textScale > 1 ? 1.4 : 1);
  c.font = `700 ${h * 0.62}px system-ui, sans-serif`;
  const text = TEXTS.zones[name];
  const w = c.measureText(text).width + h * 1.55;
  const x = z.x + 12;
  const y = z.y + z.h - h - 12;
  box(c, "rgba(0,0,0,.3)", x + 2, y + 3, w, h, 5);
  box(c, "#fffdf6", x, y, w, h, 5);
  box(c, z.sign, x + 2.5, y + 2.5, w - 5, h - 5, 3.5);
  drawEmoji(c, z.icon, x + h * 0.62, y + h / 2 + 1, h * 0.6);
  c.fillStyle = "#fff";
  c.textAlign = "left";
  c.textBaseline = "middle";
  c.font = `700 ${h * 0.62}px system-ui, sans-serif`;
  c.fillText(text, x + h * 1.15, y + h / 2 + 1);
}
