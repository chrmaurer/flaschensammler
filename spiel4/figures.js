// Aussehen der Figuren und Gegenstände. Alles wird aus einfachen Formen gezeichnet.
const LOOKS = {
  player: { skin: "#e8b995", hair: "#d9d9d4", beard: "#d9d9d4", coat: "#5d6b3c", legs: "#4a4438", hat: "beanie", hatColor: "#a8442f" },
  driver: { skin: "#d9a57e", hair: "#3b2a1e", coat: "#f08a24", legs: "#3a4350", moustache: "#3b2a1e", hat: "cap", hatColor: "#e0641c", badge: "#ffe9a8" },
  jogger: { skin: "#c68c62", hair: "#2b211b", coat: "#e6427a", legs: "#26304a", hat: "beanie", hatColor: "#37c2b0" },
  guest: { skin: "#f1c9a8", hair: "#b98a4a", coat: "#47618f", legs: "#6b4a2f" },
  couple: { skin: "#f4d3b8", hair: "#a34a2a", longHair: true, coat: "#d65a7a", legs: "#3a3a52" },
  partner: { skin: "#8d5a3b", hair: "#1f1a17", coat: "#3f7d8c", legs: "#2f3440" },
  neighbor: { skin: "#f0c6a6", hair: "#b9b9b6", coat: "#b98ac2", legs: "#e9d9e6", frown: true },
  student: { skin: "#e3b08a", hair: "#5a2f6b", longHair: true, coat: "#d6a13a", legs: "#2f3440" },
  stall: { skin: "#e9bd9a", hair: "#6b4425", coat: "#c2473a", legs: "#3a3a42", apron: "#f3efe4", moustache: "#6b4425" },
  kind: { skin: "#8d5a3b", hair: "#2b211b", longHair: true, coat: "#4f9a6a", legs: "#38485a" },
  sleeper: { skin: "#f1c9a8", hair: "#6b4425", coat: "#7a8f4f", legs: "#47618f" },
};

function shape(ctx, color, draw) {
  ctx.fillStyle = color;
  ctx.beginPath();
  draw();
  ctx.fill();
}
function box(ctx, color, x, y, w, h, r = 0) {
  shape(ctx, color, () => (ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h)));
}
function oval(ctx, color, x, y, rx, ry = rx) {
  shape(ctx, color, () => ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2));
}

function drawHead(ctx, look, side) {
  const y = -17;
  if (look.longHair) {
    // Strähnen nur seitlich, unter dem Kinn sähen sie wie ein Bart aus
    box(ctx, look.hair, -11.5, y - 6, 6, 20, 3);
    box(ctx, look.hair, 5.5, y - 6, 6, 20, 3);
  }
  oval(ctx, look.skin, 0, y, 9);
  if (look.beard) shape(ctx, look.beard, () => ctx.arc(0, y + 1, 9, 0.1, Math.PI - 0.1));
  if (look.hair) shape(ctx, look.hair, () => ctx.arc(0, y - 1, 9.6, Math.PI * 1.02, Math.PI * 1.98));
  const eyes = side * 1.8;
  if (look.shades) {
    box(ctx, "#050505", eyes - 7, y - 2, 14, 4.5, 2);
  } else {
    oval(ctx, "#26201c", eyes - 3, y, 1.3);
    oval(ctx, "#26201c", eyes + 3, y, 1.3);
  }
  if (look.frown) {
    ctx.strokeStyle = "#4a2d22";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(eyes - 5, y - 4); ctx.lineTo(eyes - 1.5, y - 2.5);
    ctx.moveTo(eyes + 5, y - 4); ctx.lineTo(eyes + 1.5, y - 2.5);
    ctx.moveTo(eyes - 2.5, y + 5.5); ctx.quadraticCurveTo(eyes, y + 3.5, eyes + 2.5, y + 5.5);
    ctx.stroke();
  }
  if (look.moustache) box(ctx, look.moustache, eyes - 4, y + 2.5, 8, 2.5, 1);
  if (look.hat === "beanie") {
    shape(ctx, look.hatColor, () => ctx.arc(0, y - 3, 9.6, Math.PI, 0));
    box(ctx, look.hatColor, -10.5, y - 5, 21, 4.5, 2);
    oval(ctx, look.hatColor, 0, y - 13.5, 2.6);
  } else if (look.hat === "cap") {
    box(ctx, look.hatColor, -10.5, y - 12, 21, 7, 3);
    box(ctx, "#0d1930", side * 3 - 8, y - 6, 16, 3, 1.5);
    oval(ctx, look.badge, side * 1.5, y - 8.5, 2);
  }
}

function drawFigure(ctx, look, x, y, { phase = 0, side = 1 } = {}, size = 1, shadow = true) {
  const swing = Math.sin(phase) * 4;
  const wide = look.wide ? 3 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  if (shadow) oval(ctx, "rgba(0,0,0,.22)", 0, 23, 13 + wide, 4.5);
  ctx.translate(0, -Math.abs(Math.sin(phase)) * 1.5);
  // Beine
  box(ctx, look.legs, -7 + swing * 0.5, 9, 6, 14 - Math.max(0, swing) * 0.6, 2);
  box(ctx, look.legs, 1 - swing * 0.5, 9, 6, 14 - Math.max(0, -swing) * 0.6, 2);
  // Arme
  box(ctx, look.coat, -14 - wide, -6 - swing * 0.4, 5.5, 16, 2.7);
  box(ctx, look.coat, 8.5 + wide, -6 + swing * 0.4, 5.5, 16, 2.7);
  oval(ctx, look.skin, -11.2 - wide, 11 - swing * 0.4, 2.6);
  oval(ctx, look.skin, 11.2 + wide, 11 + swing * 0.4, 2.6);
  // Rumpf
  box(ctx, look.coat, -10 - wide, -8, 20 + wide * 2, 21, 5);
  if (look.vest) {
    box(ctx, look.vest, -10 - wide, -5, 20 + wide * 2, 14, 2);
    box(ctx, "#f7f0c0", -10 - wide, 1, 20 + wide * 2, 3);
  }
  if (look.apron) box(ctx, look.apron, -6, -3, 12, 17, 2);
  if (look.badge) oval(ctx, look.badge, 5, -2, 2);
  drawHead(ctx, look, side);
  ctx.restore();
}

// Tasche, die mit den Flaschen voller wird
function drawBag(ctx, x, y, side, bottles, size) {
  ctx.save();
  ctx.translate(x - side * 15 * size, y + 13 * size);
  ctx.scale(size, size);
  const full = Math.min(1, bottles / CONFIG.carryLimit);
  for (let i = 0; i < Math.ceil(full * 3); i++) {
    box(ctx, ["#3f8f4f", "#8a5a2b", "#4fa3b5"][i], -6 + i * 4, -12, 3, 8, 1);
  }
  box(ctx, "#2f6fb0", -8 - full * 2, -6, 16 + full * 4, 15, 3);
  box(ctx, "#e9e4d6", -8 - full * 2, -1, 16 + full * 4, 2.5);
  ctx.restore();
}

// Zeichnet etwas mit Kontur. Mit key wird das Bild gemerkt, ohne key jedes Mal neu gemalt.
const outlineCache = new Map();
const outlineScratch = [0, 1].map(() => document.createElement("canvas"));

function drawOutlined(ctx, key, x, y, size, color, paint, outline = CONFIG.look.outline) {
  const half = 48 * size;          // halbe Kantenlänge der Fläche
  const cacheKey = `${key} ${size} ${color}`;
  let image = key && outlineCache.get(cacheKey);
  if (!image) {
    const density = window.devicePixelRatio || 1;
    const pixels = Math.ceil(half * 2 * density);
    const [shapeOnly, tinted] = outlineScratch;
    image = key ? document.createElement("canvas") : (drawOutlined.live ??= document.createElement("canvas"));
    for (const surface of [shapeOnly, tinted, image]) surface.width = surface.height = pixels; // leert die Fläche
    const c = shapeOnly.getContext("2d");
    c.scale(density, density);
    c.translate(half, half);
    c.scale(size, size);
    paint(c);
    const t = tinted.getContext("2d");
    t.drawImage(shapeOnly, 0, 0);
    t.globalCompositeOperation = "source-in";
    t.fillStyle = color;
    t.fillRect(0, 0, pixels, pixels);
    const out = image.getContext("2d");
    const width = outline * density;
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      out.drawImage(tinted, Math.cos(angle) * width, Math.sin(angle) * width);
    }
    out.drawImage(shapeOnly, 0, 0);
    if (key) outlineCache.set(cacheKey, image);
  }
  ctx.drawImage(image, x - half, y - half, half * 2, half * 2);
}

function paintBottle(ctx, x, y) {
  box(ctx, "#2f9a4c", x - 4, y - 3, 8, 13, 2.5);
  box(ctx, "#2f9a4c", x - 1.7, y - 10, 3.4, 9, 1);
  box(ctx, "#fff3d0", x - 4, y + 1, 8, 5);
}

function drawBottle(ctx, x, y, turn = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  drawOutlined(ctx, "bottle", 0, 0, CONFIG.look.bottle, "#ffffff", (c) => paintBottle(c, 0, 0), 2);
  ctx.restore();
}

function drawRunner(ctx, x, feet, { phase, bottles, tilt }) {
  const size = CONFIG.look.player;
  ctx.save();
  ctx.translate(x, feet - 23 * size);
  ctx.rotate(tilt);
  drawOutlined(ctx, null, 0, 0, size, "#ffffff", (c) => {
    drawFigure(c, LOOKS.player, 0, 0, { phase, side: 1 }, 1, false);
    drawBag(c, 0, 0, 1, bottles, 1);
  });
  ctx.restore();
}

function drawDachshund(ctx, x, feet, phase) {
  const s = Math.sin(phase * 1.6) * 3;
  const brown = "#8a4b22";
  for (const [dx, d] of [[-17, s], [-11, -s], [11, -s], [17, s]]) box(ctx, brown, x + dx + d - 2, feet - 9, 4, 9, 2);
  ctx.strokeStyle = brown;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 20, feet - 17);
  ctx.quadraticCurveTo(x - 30, feet - 22, x - 30, feet - 31 + s);
  ctx.stroke();
  box(ctx, brown, x - 23, feet - 22, 46, 15, 7);
  box(ctx, "#c22f35", x + 15, feet - 23, 4, 12, 2);
  box(ctx, brown, x + 17, feet - 33, 17, 15, 6);
  box(ctx, brown, x + 28, feet - 26, 15, 7, 3);
  box(ctx, "#5e3015", x + 17, feet - 32, 7, 16, 3.5);
  oval(ctx, "#1a1410", x + 42, feet - 25, 2.5);
  oval(ctx, "#1a1410", x + 28, feet - 28, 1.6);
}

function drawPigeon(ctx, x, y, flap) {
  oval(ctx, "#8b93a3", x, y, 9, 6);
  oval(ctx, "#6d7688", x + 8, y - 5, 4.5);
  box(ctx, "#e8a13a", x + 11, y - 5, 5, 2, 1);
  shape(ctx, "#aab2c0", () => { ctx.moveTo(x - 6, y - 2); ctx.lineTo(x + 4, y - 2); ctx.lineTo(x - 4, y - 2 - flap * 14); });
}
