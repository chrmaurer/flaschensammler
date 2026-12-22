// Aussehen der Figuren. Zeichenfunktionen stammen aus Spiel 1.
const LOOKS = {
  player: { skin: "#e8b995", hair: "#d9d9d4", beard: "#d9d9d4", coat: "#5d6b3c", legs: "#4a4438", hat: "beanie", hatColor: "#a8442f" },
  helper: { skin: "#e3b08a", hair: "#6b4425", beard: "#6b4425", coat: "#2f7f86", legs: "#2f3440", badge: "#f2cf4a" },
  people: [
    { skin: "#8d5a3b", hair: "#2b211b", longHair: true, coat: "#d6a13a", legs: "#2f3440" },
    { skin: "#cf9a72", hair: "#3b2a1e", beard: "#3b2a1e", coat: "#6d5a8a", legs: "#3d3a45" }, // der andere Sammler, früher Koch
    { skin: "#f4d3b8", hair: "#b9b9b4", longHair: true, coat: "#b5563c", legs: "#5b6575" },
  ],
  clerks: [
    { skin: "#f0c6a6", hair: "#8a2f3c", longHair: true, coat: "#e9e4d6", legs: "#3a3a42" },
    { skin: "#c68c62", hair: "#2b211b", coat: "#e9e4d6", legs: "#3a3a42", moustache: "#2b211b" },
    { skin: "#f1c9a8", hair: "#b98a4a", longHair: true, coat: "#e9e4d6", legs: "#3a3a42" },
  ],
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

function drawFigure(ctx, look, x, y, { phase = 0, side = 1 } = {}, size = 1) {
  const swing = Math.sin(phase) * 4;
  const wide = look.wide ? 3 : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  oval(ctx, "rgba(0,0,0,.22)", 0, 23, 13 + wide, 4.5);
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

// Gesicht im runden Rahmen, für Sprechblasen und Verlauf
function drawPortrait(ctx, look, x, y, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  box(ctx, "#a3a7ae", x - radius, y - radius, radius * 2, radius * 2);
  const size = radius / 17;
  drawFigure(ctx, look, x, y + 16 * size, {}, size);
  ctx.restore();
}

function drawBottle(ctx, x, y) {
  oval(ctx, "rgba(0,0,0,.2)", x, y + 10, 6, 2.5);
  box(ctx, "#3f8f4f", x - 4, y - 3, 8, 13, 2.5);
  box(ctx, "#3f8f4f", x - 1.7, y - 10, 3.4, 9, 1);
  box(ctx, "#e9e4d6", x - 4, y + 1, 8, 5);
}
