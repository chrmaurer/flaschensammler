// Aussehen der Figuren und Gegenstände. Alles wird aus einfachen Formen gezeichnet.
const LOOKS = {
  player: { skin: "#e8b995", hair: "#d9d9d4", beard: "#d9d9d4", coat: "#5d6b3c", legs: "#4a4438", hat: "beanie", hatColor: "#a8442f", bag: true },
  police: { skin: "#e9bd9a", hair: "#4b3626", coat: "#1f3a6b", legs: "#18233d", hat: "cap", hatColor: "#16294d", badge: "#f2cf4a" },
  private: { skin: "#d9a57e", hair: "#1b1b1b", coat: "#1c1c1f", legs: "#111113", vest: "#f08a24", shades: true, wide: true },
  clerk: { skin: "#f0c6a6", hair: "#8a2f3c", longHair: true, coat: "#c22f35", legs: "#3a3a42", apron: "#f3efe4", frown: true },
  rival: { skin: "#cf9a72", hair: "#3b2a1e", beard: "#3b2a1e", coat: "#6d5a8a", legs: "#3d3a45", bag: true },
  dog: { skin: "#eec3a0", coat: "#7b2d26", legs: "#2f3a45", moustache: "#5a4030", frown: true },
};

const PERSON_PARTS = {
  skin: ["#f1c9a8", "#e3b08a", "#c68c62", "#8d5a3b", "#f4d3b8"],
  hair: ["#2b211b", "#6b4425", "#b98a4a", "#8d8d8a", "#a34a2a"],
  coat: ["#3f7d8c", "#b5563c", "#d6a13a", "#7a8f4f", "#8a6a9c", "#c9c2b2", "#47618f"],
  legs: ["#2f3440", "#4d4338", "#5b6575"],
};

function randomLook() {
  const look = Object.fromEntries(Object.entries(PERSON_PARTS).map(([part, colors]) => [part, pick(colors)]));
  look.longHair = Math.random() < 0.5;
  if (Math.random() < 0.2) Object.assign(look, { hat: "beanie", hatColor: pick(PERSON_PARTS.coat) });
  return look;
}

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

// Schrittphase und Blickrichtung ergeben sich aus der Bewegung seit dem letzten Bild.
function gait(who) {
  const g = (who.gait ??= { x: who.x, y: who.y, phase: 0, side: 1 });
  const moved = Math.hypot(who.x - g.x, who.y - g.y);
  if (moved > 0.05 && moved < 40) g.phase += moved / 7;
  else g.phase = 0;
  if (Math.abs(who.x - g.x) > 0.2) g.side = Math.sign(who.x - g.x);
  g.x = who.x;
  g.y = who.y;
  return g;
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

function drawDog(ctx, dog, size) {
  const { phase, side } = gait(dog);
  const swing = Math.sin(phase * 1.4) * 3;
  ctx.save();
  ctx.translate(dog.x, dog.y);
  ctx.scale(side * size, size);
  oval(ctx, "rgba(0,0,0,.22)", 0, 15, 17, 4);
  const tan = "#b9803f";
  const black = "#2a2320";
  for (const [x, s] of [[-11, swing], [-7, -swing], [7, -swing], [11, swing]]) box(ctx, tan, x + s * 0.5 - 1.6, 4, 3.4, 11, 1.5);
  ctx.strokeStyle = black;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.quadraticCurveTo(-22, 2, -21, 9);
  ctx.stroke();
  box(ctx, tan, -15, -6, 29, 13, 6);
  box(ctx, black, -14, -7, 23, 8, 4);
  box(ctx, tan, 9, -13, 10, 13, 4);
  box(ctx, black, 16, -8, 9, 5, 2.5);
  shape(ctx, black, () => { ctx.moveTo(9, -11); ctx.lineTo(11, -21); ctx.lineTo(15, -12); });
  shape(ctx, black, () => { ctx.moveTo(14, -12); ctx.lineTo(17, -20); ctx.lineTo(19, -11); });
  oval(ctx, "#111", 16.5, -9, 1.2);
  box(ctx, "#c22f35", 8, -3, 8, 2.5, 1);
  ctx.restore();
}

const figureSize = () => (textScale > 1 ? 1.3 : 1.05);
// So weit über der Mitte der eigenen Figur ist Platz für Hinweise.
const playerHeadroom = () => 38 * figureSize() * CONFIG.look.player + 12;

// Die eigene Figur: größer, mit heller Kontur und gelbem Kreis am Boden, damit man sich sofort findet
function drawPlayer(ctx, who, look, bottles, size) {
  const step = gait(who);
  const feet = who.y + 23 * size;
  oval(ctx, "rgba(255,210,63,.55)", who.x, feet, 23 * size, 9 * size);
  ctx.strokeStyle = "#26241f";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(who.x, feet, 23 * size, 9 * size, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#ffd23f";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  drawOutlined(ctx, null, who.x, who.y, size, "#ffffff", (c) => {
    drawFigure(c, look, 0, 0, step, 1, false);
    drawBag(c, 0, 0, step.side, bottles, 1);
  });
}

// Alle Figuren, von hinten nach vorne
function drawActors(ctx, game) {
  const size = figureSize();
  const figures = [
    ...game.people.map((who) => ({ who, look: who.look })),
    ...game.guards.map((who) => ({ who, look: LOOKS[who.kind], alert: who.chasing })),
    { who: game.player, look: LOOKS.player, bottles: game.bottles },
  ];
  if (game.rival) figures.push({ who: game.rival, look: LOOKS.rival, bottles: 8 });
  if (game.dogWalker) {
    const { dog } = game.dogWalker;
    figures.push({ who: game.dogWalker, look: LOOKS.dog }, { who: dog, isDog: true, alert: dog.chasing });
  }
  figures.sort((a, b) => a.who.y - b.who.y);
  for (const { who, look, alert, bottles, isDog } of figures) {
    if (who === game.player) {
      drawPlayer(ctx, who, look, bottles, size * CONFIG.look.player);
      continue;
    }
    if (isDog) {
      drawDog(ctx, who, size);
    } else {
      const step = gait(who);
      drawFigure(ctx, look, who.x, who.y, step, size);
      if (look.bag) drawBag(ctx, who.x, who.y, step.side, bottles, size);
    }
    if (alert) drawAlert(ctx, who.x + 17 * size, who.y - 32 * size);
  }
}

function drawAlert(ctx, x, y) {
  oval(ctx, "#c22f35", x, y, 9);
  box(ctx, "#fff", x - 1.5, y - 5.5, 3, 6.5, 1);
  oval(ctx, "#fff", x, y + 4, 1.7);
}

// ---------- Gegenstände ----------
function paintBin(ctx, x, y) {
  box(ctx, "#434a51", x - 11, y - 9, 22, 26, 3);
  for (const dx of [-8, -1.5, 5]) box(ctx, "#606970", x + dx, y - 6, 3, 20, 1);
  box(ctx, "#ec8b30", x - 13, y - 15, 26, 8, 3);
  box(ctx, "#1d2023", x - 8, y - 13, 16, 3, 1.5);
}

// near: in Reichweite, dann leuchtet die Kontur gelb
function drawBin(ctx, { x, y, searched }, near) {
  const size = CONFIG.look.bin;
  oval(ctx, "rgba(0,0,0,.22)", x, y + 17 * size, 14 * size, 4 * size);
  if (searched) {
    // blass und ohne Kontur = vor Kurzem durchsucht
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.translate(x, y);
    ctx.scale(size, size);
    paintBin(ctx, 0, 0);
    ctx.restore();
  } else {
    drawOutlined(ctx, "bin", x, y, size, near ? "#ffd23f" : "#fffaf0", (c) => paintBin(c, 0, 0), near ? CONFIG.look.outline : CONFIG.look.binOutline);
  }
}

// Zeichnet etwas mit Kontur. Mit key wird das Bild gemerkt, ohne key jedes Mal neu gemalt.
const outlineCache = new Map();
const outlineScratch = [0, 1].map(() => document.createElement("canvas"));

function drawOutlined(ctx, key, x, y, size, color, paint, outline = CONFIG.look.outline) {
  const half = 48 * size;          // halbe Kantenlänge der Fläche, reicht für Figur mit Tasche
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

function drawBottle(ctx, x, y, near) {
  const size = CONFIG.look.bottle;
  oval(ctx, "rgba(0,0,0,.2)", x, y + 10 * size, 6 * size, 2.5 * size);
  drawOutlined(ctx, "bottle", x, y, size, near ? "#ffd23f" : "#ffffff", (c) => paintBottle(c, 0, 0));
}

function paintBottle(ctx, x, y) {
  box(ctx, "#3f8f4f", x - 4, y - 3, 8, 13, 2.5);
  box(ctx, "#3f8f4f", x - 1.7, y - 10, 3.4, 9, 1);
  box(ctx, "#e9e4d6", x - 4, y + 1, 8, 5);
}

// ready: Du hast Flaschen dabei und er nimmt welche, dann ist die Kontur gelb
function drawDepositMachine(ctx, { x, y }, broken, ready) {
  const size = CONFIG.look.machine;
  oval(ctx, "rgba(0,0,0,.25)", x, y + 25 * size, 25 * size, 5 * size);
  drawOutlined(ctx, broken ? "broken" : "machine", x, y, size, ready ? "#ffd23f" : "#ffffff", (c) => paintDepositMachine(c, { x: 0, y: 0 }, broken));
}

function paintDepositMachine(ctx, { x, y }, broken) {
  box(ctx, "#12834a", x - 22, y - 28, 44, 53, 4);
  box(ctx, "#e9efe9", x - 18, y - 24, 36, 14, 2);
  box(ctx, broken ? "#c22f35" : "#2a5f8f", x - 15, y - 22, 30, 10, 1);
  oval(ctx, "#cfd6d2", x, y + 3, 11);
  oval(ctx, "#15211b", x, y + 3, 8);
  box(ctx, "#cfd6d2", x - 14, y + 18, 28, 3, 1);
}
