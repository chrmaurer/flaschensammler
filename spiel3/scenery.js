// Zeichnet Raum, Schalter, Sprechblasen und Kopfzeile.
const HUD_HEIGHT = 56;

function drawText(ctx, text, x, y, size, color = "#26241f", weight = 700) {
  ctx.font = `${weight} ${size}px system-ui, "Segoe UI", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// Ein Zettel: farbiges Blatt mit Bild. empty = noch nicht bekommen
function drawPaper(ctx, counter, x, y, size, empty = false) {
  const w = size * 0.86;
  ctx.globalAlpha = empty ? 0.35 : 1;
  box(ctx, counter.color, x - w / 2, y - size / 2, w, size, size * 0.1);
  box(ctx, "#fffdf6", x - w * 0.4, y - size * 0.41, w * 0.8, size * 0.82, size * 0.06);
  drawText(ctx, counter.icon, x, y + size * 0.03, size * 0.52);
  ctx.globalAlpha = 1;
}

function drawBubbleBox(ctx, x, y, w, h, tipX, tipY) {
  shape(ctx, "#fffdf6", () => {
    // Der Zipfel zeigt zur Figur, seitlich oder nach unten
    const sideways = Math.abs(tipX - x) > w / 2;
    ctx.moveTo(x - (sideways ? 0 : 12), y - (sideways ? 12 : 0));
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(x + (sideways ? 0 : 12), y + (sideways ? 12 : 0));
  });
  box(ctx, "#fffdf6", x - w / 2, y - h / 2, w, h, 14);
}

function drawRoom(ctx) {
  const { width, height } = CONFIG.field;
  box(ctx, "#cfd8c6", 0, 0, width, height);
  // Fliesen
  ctx.fillStyle = "#c5cfbb";
  for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) if ((x + y) % 2) ctx.fillRect(x * 80, 230 + y * 80, 80, 80);
  box(ctx, "#8fa08a", 0, HUD_HEIGHT, width, 175);
  box(ctx, "#71826d", 0, 226, width, 8);
  // Pflanzen
  for (const x of [325, 635]) {
    box(ctx, "#a8552f", x - 14, 196, 28, 32, 4);
    for (const [dx, dy] of [[-13, 0], [13, 0], [0, -16]]) oval(ctx, "#3f7d4b", x + dx, 182 + dy, 15, 19);
  }
}

function drawCounter(ctx, counter, state, index, game) {
  const { x, color } = counter;
  const paused = state.pause > 0;
  box(ctx, paused ? "#4a5548" : "#5f6f5b", x - 125, 66, 250, 164, 8);
  const shake = state.shake > 0 ? Math.sin(state.shake * 30) * 4 : 0;
  drawFigure(ctx, LOOKS.clerks[index], x - 66 + shake, 142, {}, 1.7);
  if (paused) {
    drawText(ctx, "☕", x - 34, 150, 34);
    box(ctx, "#a3240f", x - 12, 96, 126, 50, 5);
    drawText(ctx, TEXTS.pauseSign, x + 51, 122, 30, "#fffdf6", 800);
  } else if (!state.done && state.nextPause < CONFIG.pause.warning) {
    // Vorwarnung blinkt
    if (Math.floor(state.nextPause * 6) % 2) box(ctx, "#f3c74f", x - 6, 82, 100, 78, 14);
    drawText(ctx, "☕", x + 42, 122, 54);
  } else if (state.done) {
    ctx.save();
    ctx.translate(x + 42, 121);
    ctx.rotate(-0.15);
    ctx.strokeStyle = "#cfe8c4";
    ctx.lineWidth = 4;
    ctx.strokeRect(-56, -22, 112, 44);
    drawText(ctx, "ERLEDIGT", 0, 1, 20, "#cfe8c4", 800);
    ctx.restore();
  } else if (state.asked) {
    // Welchen Zettel er verlangt, sieht man erst, wenn man dort war.
    const needed = CONFIG.counters.find((c) => c.id === game.needs[counter.id]);
    drawBubbleBox(ctx, x + 42, 121, 122, 84, x - 42, 126);
    drawPaper(ctx, needed, x + 20, 121, 66);
    const has = game.papers.has(needed.id);
    drawText(ctx, has ? "✓" : "?", x + 76, 122, 46, has ? "#1f6b34" : "#a3240f", 800);
  }
  box(ctx, color, x - 132, 172, 264, 60, 6);
  box(ctx, "rgba(255,255,255,.2)", x - 132, 172, 264, 7, 4);
  if (!state.done) drawPaper(ctx, counter, x - 100, 207, 44);
  drawText(ctx, TEXTS.counters[counter.id], x + 22, 199, 27, "#fffdf6");
  // Hartnäckigkeit: ein Feld pro überstandener Ausrede. Mit Zettel füllt sich alles rasch in Grün.
  if (!state.done) {
    const { steps } = CONFIG.insist;
    const stamping = state.stamp > 0;
    const filled = stamping ? (state.stamp / CONFIG.stampTime) * steps : state.steps;
    for (let i = 0; i < steps; i++) {
      const part = Math.min(1, Math.max(0, filled - i));
      box(ctx, "rgba(0,0,0,.4)", x - 58 + i * 34, 215, 30, 11, 3);
      if (part > 0) box(ctx, stamping ? "#a8e08f" : "#ffd23f", x - 58 + i * 34, 215, 30 * part, 11, 3);
    }
  }
}

function clockTime(game) {
  const { start, end } = CONFIG.hours;
  const part = Math.min(1, game.time / CONFIG.dayLength);
  const minutes = Math.floor((start + part * (end - start)) * 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

function drawHud(ctx, game) {
  const { width } = CONFIG.field;
  box(ctx, "#26241f", 0, 0, width, HUD_HEIGHT);
  CONFIG.counters.forEach((c, i) => {
    const x = 36 + i * 52;
    const left = game.validity[c.id];
    drawPaper(ctx, c, x, 28, 46, !game.papers.has(c.id) || left !== undefined);
    if (left === undefined) return;
    // Der Zettel verblasst von oben nach unten, je älter er wird
    const height = 46 * (left / CONFIG.paper.valid);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 24, 51 - height, 48, height);
    ctx.clip();
    drawPaper(ctx, c, x, 28, 46);
    ctx.restore();
  });
  drawText(ctx, `🍾 ${game.bottles}`, 235, 30, 30, "#f1ecdf");
  const part = Math.min(1, game.time / CONFIG.dayLength);
  const urgent = part > 0.75;
  drawText(ctx, clockTime(game), 345, 30, 32, urgent ? "#ff9a80" : "#f1ecdf");
  box(ctx, "#5a564c", 400, 18, 540, 20, 10);
  if (part < 1) box(ctx, urgent ? "#d9573f" : "#f3c74f", 400, 18, Math.max(20, 540 * (1 - part)), 20, 10);
}

function drawHelperDesk(ctx, game) {
  const { x, y } = CONFIG.helper.home;
  box(ctx, "#b9c9c4", x - 82, y - 78, 164, 150, 12);
  box(ctx, "#2f7f86", x - 82, y + 46, 164, 34, 5);
  drawText(ctx, TEXTS.helper, x, y + 64, 21, "#fffdf6");
  const { helper } = game;
  if (helper.state === "ready" && helper.ask > 0) {
    box(ctx, "#26241f", x - 45, y - 72, 90, 12, 6);
    box(ctx, "#ffd23f", x - 43, y - 70, Math.max(8, 86 * (helper.ask / CONFIG.helper.askTime)), 8, 4);
  }
  if (helper.state === "busy") drawText(ctx, "📞", x + 40, y - 36, 34);
}

function drawSeat(ctx, x, y) {
  box(ctx, "#6b7a86", x - 26, y - 22, 52, 46, 7);
  box(ctx, "#4d5963", x - 30, y + 18, 60, 12, 4);
  box(ctx, "#33393f", x - 24, y + 30, 5, 16);
  box(ctx, "#33393f", x + 19, y + 30, 5, 16);
}

// Hüpfender Pfeil über dem nächsten Ziel
function drawArrow(ctx, { x, y }, now) {
  const top = y + Math.sin(now * 7) * 8;
  shape(ctx, "#26241f", () => {
    ctx.moveTo(x - 29, top - 25); ctx.lineTo(x + 29, top - 25); ctx.lineTo(x, top + 13);
  });
  shape(ctx, "#ffd23f", () => {
    ctx.moveTo(x - 20, top - 20); ctx.lineTo(x + 20, top - 20); ctx.lineTo(x, top + 5);
  });
}

// rank: Wichtiges bekommt zuerst Platz und liegt vorne.
const TONES = {
  office: { rank: 3, size: "office", back: "#26241f", text: "#fffdf6" },
  helper: { rank: 2, size: "helper", back: "#cfe9ea", text: "#123f44" },
  mean: { rank: 1, size: "murmur", back: "#f3cfc6", text: "#4a1a10" },
  kind: { rank: 1, size: "murmur", back: "#d3e8cb", text: "#1d4022" },
};

// Teilt einen Satz in möglichst gleich lange Zeilen.
function wrapLines(ctx, text, maxWidth) {
  const count = Math.ceil(ctx.measureText(text).width / maxWidth);
  const target = text.length / count;
  const lines = [""];
  for (const word of text.split(" ")) {
    const line = lines[lines.length - 1];
    if (line && lines.length < count && line.length + word.length / 2 > target) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines;
}

const bubbleFont = (size) => `700 ${size}px system-ui, "Segoe UI", sans-serif`;

function measureBubble(ctx, text, size) {
  ctx.font = bubbleFont(size);
  const lines = wrapLines(ctx, text, size * 14);
  const face = size * 0.95; // Radius des Gesichts links im Text
  return {
    size, lines, face,
    w: Math.max(...lines.map((line) => ctx.measureText(line).width)) + size * 1.4 + face * 2,
    h: Math.max(lines.length * size * 1.22, face * 2) + size * 0.5,
  };
}

// a und b sind Rechtecke mit Mittelpunkt x, y
const overlaps = (a, b, gap = 0) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 + gap && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + gap;

// Verschiebungen, die nächsten zuerst. Seitlich ist besser, dann bleibt die Blase in der Reihe der Person.
const SHIFTS = [];
for (let dx = -480; dx <= 480; dx += 40) for (let dy = -240; dy <= 240; dy += 20) SHIFTS.push({ dx, dy });
SHIFTS.sort((a, b) => Math.hypot(a.dx, a.dy * 4) - Math.hypot(b.dx, b.dy * 4));

// Sucht den nächsten freien Platz und macht die Blase kleiner, wenn es sonst eng wird.
function findPlace(ctx, f, taken, reach) {
  const t = CONFIG.text;
  const sizes = canvas.clientWidth < t.smallScreen.below ? t.smallScreen : t;
  for (const factor of t.shrink) {
    const bubble = measureBubble(ctx, f.text, sizes[TONES[f.tone].size] * factor);
    const fit = (x, y) => ({
      ...bubble,
      x: clamp(x, bubble.w / 2 + 6, CONFIG.field.width - bubble.w / 2 - 6),
      y: clamp(y, t.area.top + bubble.h / 2, t.area.bottom - bubble.h / 2),
    });
    for (const { dx, dy } of SHIFTS) {
      if (Math.hypot(dx, dy) > reach) continue;
      const place = fit(f.x + dx, f.y + dy);
      if (!taken.some((other) => overlaps(place, other, t.gap))) return place;
    }
  }
  return null;
}

// Legt fest, wo jede Blase steht. Eine Blase bleibt, wo sie ist, bis eine wichtigere den Platz braucht.
function layoutFloats(ctx, game) {
  const figure = ({ x, y }) => ({ x, y, w: 56, h: 100 });
  const figures = [figure(game.player), figure(game.helper)];
  const bubbles = [];
  for (const f of [...game.floats].sort((a, b) => TONES[b.tone].rank - TONES[a.tone].rank)) {
    if (!f.place || bubbles.some((b) => overlaps(f.place, b, 2))) {
      // Am liebsten auch keine Figur verdecken, notfalls nur keine andere Blase
      f.place = findPlace(ctx, f, [...bubbles, ...figures], 260) ?? findPlace(ctx, f, bubbles, 480);
    }
    if (f.place) bubbles.push(f.place);
  }
}

function drawFloat(ctx, f) {
  if (!f.place) return; // kein Platz: Wichtigeres geht vor
  const { x, y, w, h, size, lines, face } = f.place;
  const { back, text } = TONES[f.tone];
  const head = f.pos.y - 48;
  const bottom = y + h / 2;
  if (f.tone !== "office" && bottom < head + 6 && Math.abs(f.pos.x - x) < w / 2 + 60) {
    // Zipfel zu der Person, die spricht
    const base = clamp(f.pos.x, x - w / 2 + 22, x + w / 2 - 22);
    shape(ctx, back, () => {
      ctx.moveTo(base - 10, bottom - 1); ctx.lineTo(base + 10, bottom - 1);
      ctx.lineTo(clamp(f.pos.x, base - 30, base + 30), Math.min(head, bottom + 22));
    });
  }
  box(ctx, back, x - w / 2, y - h / 2, w, h, 9);
  drawPortrait(ctx, f.speaker.look, x - w / 2 + size * 0.4 + face, y, face);
  const textX = x + face + size * 0.15; // Mitte des Platzes rechts vom Gesicht
  lines.forEach((line, i) => drawText(ctx, line, textX, y + (i - (lines.length - 1) / 2) * size * 1.22 + 1, size, text));
}

// Zettel in der Hand mit Ring, der zeigt, wie lange er noch gilt
function drawCarriedPaper(ctx, game) {
  const id = Object.keys(game.validity)[0];
  if (!id) return;
  const { valid, urgent } = CONFIG.paper;
  const left = game.validity[id];
  const x = game.player.x - 58;
  const y = game.player.y + 8;
  const pulse = left < urgent ? 1 + Math.sin(left * 10) * 0.08 : 1;
  oval(ctx, "rgba(38,36,31,.92)", x, y, 31 * pulse);
  drawPaper(ctx, CONFIG.counters.find((c) => c.id === id), x, y, 32 * pulse);
  ctx.strokeStyle = left < urgent ? "#ff6a4d" : "#ffd23f";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, 27 * pulse, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (left / valid));
  ctx.stroke();
}

function drawGame(ctx, game, now) {
  const size = CONFIG.figureSize;
  drawRoom(ctx);
  CONFIG.counters.forEach((c, i) => drawCounter(ctx, c, game.counters[i], i, game));
  drawHelperDesk(ctx, game);
  for (let x = 120; x <= 660; x += 90) drawSeat(ctx, x, 578);
  for (const b of game.bottleSpots) {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(1.7, 1.7);
    drawBottle(ctx, 0, 0);
    ctx.restore();
  }

  const { player, helper } = game;
  const figures = [
    ...CONFIG.seats.map((who, i) => ({ who, look: LOOKS.people[i], still: true })),
    { who: player, look: LOOKS.player },
    { who: helper, look: LOOKS.helper },
  ].sort((a, b) => a.who.y - b.who.y);
  for (const { who, look, still } of figures) {
    if (who === player) {
      // Heller Ring, damit man sich selbst sofort findet
      ctx.strokeStyle = "#fffae1";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(who.x, who.y + 23 * size, 32, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawFigure(ctx, look, who.x, who.y, still ? {} : gait(who), size);
  }
  drawCarriedPaper(ctx, game);
  const goal = showsHint(game) ? nextGoal(game) : null;
  if (goal) drawArrow(ctx, goal.arrow, now);
  layoutFloats(ctx, game);
  // Das Wichtigste zuletzt, damit es vorne liegt
  for (const f of [...game.floats].sort((a, b) => TONES[a.tone].rank - TONES[b.tone].rank)) drawFloat(ctx, f);
  drawHud(ctx, game);
}
