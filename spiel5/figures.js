// Aussehen der Figuren. Alles wird aus einfachen Formen gezeichnet.
const LOOKS = {
  player: { skin: "#e8b995", hair: "#d9d9d4", beard: "#d9d9d4", coat: "#5d6b3c", legs: "#4a4438", hat: "beanie", hatColor: "#a8442f" },
  owner: { skin: "#f0c6a6", hair: "#1f1a17", longHair: true, coat: "#1d1d24", legs: "#1d1d24", badge: "#f2cf4a" },
  cleaner: { skin: "#c68c62", hair: "#6b4425", coat: "#3f7fb5", legs: "#38485a", apron: "#f3efe4", moustache: "#6b4425" },
  critic: { skin: "#f4d3b8", hair: "#8d8d8a", coat: "#2a2a33", legs: "#2a2a33", shades: true, hat: "beanie", hatColor: "#2a2a33" },
  collector: { skin: "#8d5a3b", hair: "#2b211b", longHair: true, coat: "#b3355e", legs: "#5a1c33" },
  guest: { skin: "#f1c9a8", hair: "#b98a4a", coat: "#47618f", legs: "#6b4a2f" },
  // Die vier Experten kommen nur als Porträt vor
  duenkel: { skin: "#f0c8a8", hair: "#e8e6e0", beard: "#e8e6e0", coat: "#5a2a3a", legs: "#2a2a33" },
  rahmen: { skin: "#f6dcc8", hair: "#e6c15a", longHair: true, shades: true, coat: "#15151a", legs: "#15151a" },
  schwurbl: { skin: "#d9a57c", hair: "#5b3a22", beard: "#5b3a22", hat: "beanie", hatColor: "#c58a1c", coat: "#4d6b58", legs: "#3b4048" },
  kleingeld: { skin: "#a8714a", hair: "#5e5a5c", longHair: true, coat: "#2f5fa8", legs: "#26304a", badge: "#f2cf4a" },
  passerby: { skin: "#dba67c", hair: "#4a3a2c", coat: "#c9772e", legs: "#3b4048", moustache: "#4a3a2c" },
  passerbyWoman: { skin: "#f3cdb0", hair: "#cfcac0", longHair: true, coat: "#7a5a94", legs: "#3f3550" },
  lady: { skin: "#e3b08a", hair: "#a34a2a", longHair: true, coat: "#2f8a7d", legs: "#26443f" },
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
