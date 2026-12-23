// Zeichnet Galerie, Auftrag, Kiste, Bild, Leute und Versteigerung.
const { width: W, height: H } = CONFIG.field;

function write(c, text, x, y, size, { color = "#26241f", align = "left", weight = 600 } = {}) {
  c.font = `${weight} ${size}px system-ui, "Segoe UI", sans-serif`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(text, x, y);
}

function drawGame(c, g) {
  const r = rate(g);
  const showing = !["title", "build"].includes(g.state);
  const ease = g.shift * g.shift * (3 - 2 * g.shift);
  drawRoom(c);
  c.save();
  c.translate(CONFIG.showShift * ease, 0);
  drawArtwork(c, g);
  c.restore();
  if (showing) {
    drawShow(c, g, r);
  } else {
    drawOrder(c, g, r);
    drawCrate(c, g);
    drawButton(c, g, r);
    drawStaff(c, g);
    if (g.state === "build") drawHints(c, g);
  }
  drawHud(c, g, r, showing);
  if (g.drag?.moved) {
    const { item, x, y, dx, dy } = g.drag;
    const size = inFrame(x, y) ? CONFIG.itemSize.art : 1.25;
    drawItem(c, item, x + dx, y + dy, size, item.turn);
    if (!inFrame(x, y) && item.art) label(c, TEXTS.back, x, y - 48);
  }
  for (const f of g.floats) {
    c.globalAlpha = Math.min(1, (CONFIG.floatTime - f.age) * 2.5);
    label(c, f.text, f.x, f.y - f.age * 32, f.good ? "#1f7a3a" : "#b52a17", 22);
    c.globalAlpha = 1;
  }
}

function label(c, text, x, y, back = "#2b2838", size = 17) {
  c.font = `700 ${size}px system-ui, "Segoe UI", sans-serif`;
  const w = c.measureText(text).width + 20;
  const left = clamp(x - w / 2, 6, W - w - 6);
  box(c, "#fff", left - 2, y - size * 0.85 - 2, w + 4, size * 1.7 + 4, 8);
  box(c, back, left, y - size * 0.85, w, size * 1.7, 6);
  write(c, text, left + w / 2, y + 1, size, { color: "#fff", align: "center", weight: 700 });
}

function drawRoom(c) {
  box(c, "#efe5d3", 0, 0, W, CONFIG.floor);
  box(c, "#d9a36a", 0, CONFIG.floor, W, H - CONFIG.floor);
  box(c, "#c58c52", 0, CONFIG.floor + 40, W, 2);
  for (let i = 0; i < 9; i++) box(c, "#c58c52", 60 + i * 112 + (i % 2) * 30, CONFIG.floor + (i % 2) * 42, 2, 42);
  box(c, "#fffaf0", 0, CONFIG.floor - 8, W, 9);
}

// Bild samt Rahmen, auch für die Schlusskarte und zum Speichern
function drawArtwork(c, g) {
  const { x, y, w, h } = CONFIG.frame;
  box(c, "rgba(60,40,30,.25)", x - 10, y - 4, w + 26, h + 24, 4);
  box(c, "#b8862f", x - 14, y - 14, w + 28, h + 28, 4);
  box(c, "#e2b755", x - 10, y - 10, w + 20, h + 20, 3);
  box(c, "#8f6420", x - 3, y - 3, w + 6, h + 6);
  box(c, "#fffdf6", x, y, w, h);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (const item of g.items.filter((i) => i.art).sort((a, b) => a.art - b.art)) {
    if (g.drag?.moved && g.drag.item === item) continue;
    drawItem(c, item, x + item.x, y + item.y, CONFIG.itemSize.art, item.turn);
  }
  for (const thing of g.added) drawItem(c, thing, x + thing.x, y + thing.y, CONFIG.itemSize.art, thing.turn);
  c.restore();
}

function drawHud(c, g, r, showing) {
  box(c, "#2b2838", 0, 0, W, CONFIG.hudHeight);
  const y = CONFIG.hudHeight / 2 + 1;
  const white = { color: "#fff8e6", weight: 700 };
  if (showing) {
    write(c, `„${g.title}“`, 24, y, 21, white);
    write(c, `${TEXTS.hud.value}: ${euro(g.doubled ? r.price : r.value)}`, 560, y, 24, { ...white, align: "center" });
    write(c, TEXTS.skip, W - 24, y, 16, { color: "#c9c3d6", align: "right" });
    return;
  }
  write(c, `${TEXTS.hud.value}: ${euro(r.value)}`, 24, y, 24, white);
  // Balken bis zum vollen Auftrag
  const v = CONFIG.value;
  const top = v.base + (g.theme.first[1] + g.theme.second[1]) * v.fit + v.special;
  box(c, "#565169", 240, y - 8, 346, 16, 8);
  const part = clamp(r.value / top, 0, 1);
  if (part > 0) box(c, r.complete ? "#5fc24f" : "#ffd23f", 240, y - 8, Math.max(16, 346 * part), 16, 8);
  write(c, TEXTS.crate, CONFIG.crate.x + 156, y, 20, { ...white, align: "center" });
}

// Auftrag: Thema und drei Wünsche mit Haken
function drawOrder(c, g, r) {
  const x = 20;
  const y = 60;
  box(c, "rgba(60,40,30,.2)", x + 3, y + 4, 580, 90, 5);
  box(c, "#fff6b8", x, y, 580, 90, 5);
  write(c, `${TEXTS.hud.order}: ${TEXTS.themes[g.themeId].name}`, x + 16, y + 23, 21, { weight: 700 });
  if (g.cleaner) {
    // Hier steht die Antwort auf die Frage der Reinigungskraft
    c.strokeStyle = "#b52a17";
    c.lineWidth = 3 + Math.sin(g.time * 6);
    c.strokeRect(x, y, 580, 90);
  }
  let left = x + 14;
  r.goals.forEach((goal, i) => {
    const w = i < 2 ? 150 : 248;
    box(c, goal.done ? "#cdeec4" : "#fffdf0", left, y + 42, w, 38, 6);
    if (goal.done) {
      c.strokeStyle = "#1f7a3a";
      c.lineWidth = 5;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      c.moveTo(left + 11, y + 61); c.lineTo(left + 17, y + 68); c.lineTo(left + 28, y + 53);
      c.stroke();
    } else if (goal.color) {
      oval(c, COLORS[goal.color][1], left + 20, y + 61, 11);
      oval(c, COLORS[goal.color][0], left + 20, y + 61, 9);
    } else {
      write(c, "?", left + 20, y + 62, 25, { color: "#b4541a", align: "center", weight: 800 });
    }
    if (goal.need > 1) write(c, `${goal.text} ${goal.have}/${goal.need}`, left + 38, y + 62, 17);
    else write(c, goal.text, left + 34, y + 62, 14);
    left += w + 6;
  });
}

function drawCrate(c, g) {
  const { x, y, cols, rows, cell, height } = CONFIG.crate;
  box(c, "#7a5232", x - 8, y - 4, cols * cell + 16, rows * height + 16, 6);
  box(c, "#a87648", x - 2, y + 2, cols * cell + 4, rows * height + 4, 4);
  for (const item of g.items) {
    const at = slotPosition(item.slot);
    box(c, "#bd8a58", at.x - cell / 2 + 3, at.y - height / 2 + 3, cell - 6, height - 6, 5);
    if (item.art || item.lost || (g.drag?.moved && g.drag.item === item)) continue;
    const hover = g.hover === item && !g.cleaner;
    if (hover) box(c, "#ffe9a8", at.x - cell / 2 + 3, at.y - height / 2 + 3, cell - 6, height - 6, 5);
    drawItem(c, item, at.x, at.y, hover ? 1.18 : CONFIG.itemSize.crate);
  }
  if (g.hover && !g.drag && !g.hover.art && !g.cleaner) {
    const at = slotPosition(g.hover.slot);
    label(c, TEXTS.items[g.hover.kind], at.x, at.y + (g.hover.slot < cols ? 44 : -44), "#2b2838", 15);
  }
}

function button(c, { x, y, w, h }, text, color, pulse = 0) {
  if (pulse) box(c, "rgba(255,255,255,.75)", x - 3 - pulse * 3, y - 3 - pulse * 3, w + 6 + pulse * 6, h + 6 + pulse * 6, 11);
  box(c, color, x, y, w, h, 7);
  write(c, text, x + w / 2, y + h / 2 + 1, 20, { color: "#fff", align: "center", weight: 700 });
}

function drawButton(c, g, r) {
  const beat = 0.5 + Math.sin(g.time * 5) * 0.5;
  if (g.cleaner) {
    const { keep, remove } = answerButtons();
    write(c, TEXTS.cleaner.question, CONFIG.button.x + CONFIG.button.w / 2, CONFIG.button.y + 3, 18, { align: "center", weight: 700 });
    button(c, keep, TEXTS.keep, "#1f7a3a", beat);
    button(c, remove, TEXTS.remove, "#b52a17", beat);
    return;
  }
  const missing = CONFIG.minItems - r.total;
  if (missing > 0) button(c, CONFIG.button, fill(TEXTS.more, { n: missing }), "#8d7a68");
  else if (r.complete) button(c, CONFIG.button, TEXTS.complete, "#1f7a3a", beat);
  else button(c, CONFIG.button, TEXTS.open, "#26241f");
}

// Unten: du, die Galeristin oder die Reinigungskraft, daneben die Sprechblase
function drawStaff(c, g) {
  const feet = 632;
  const size = 1.15;
  const { cleaner, bubble } = g;
  const showCleaner = cleaner || bubble?.role === "cleaner";
  if (showCleaner) {
    const x = cleaner ? cleaner.x : 60;
    // Putzwagen
    box(c, "#4b5561", x + 24, feet - 34, 30, 26, 4);
    box(c, "#ffd23f", x + 28, feet - 46, 22, 14, 3);
    for (const dx of [30, 48]) oval(c, "#26241f", x + dx, feet - 5, 5);
    drawFigure(c, LOOKS.cleaner, x, feet - 23 * size, { phase: cleaner && x < 60 ? g.time * 12 : 0 }, size);
  } else {
    drawFigure(c, LOOKS.player, 40, feet - 23 * size, {}, size);
    drawFigure(c, LOOKS.owner, 88, feet - 23 * size, {}, size);
  }
  if (bubble) speech(c, bubble.text, showCleaner ? 128 : 120, 574, showCleaner);
  if (cleaner) {
    const at = itemPosition(cleaner.item);
    const r = ITEMS[cleaner.item.kind].r * CONFIG.itemSize.art + 8 + Math.sin(g.time * 6) * 4;
    for (const [color, width] of [["#fff", 9], ["#b52a17", 5]]) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.arc(at.x, at.y, r, 0, Math.PI * 2);
      c.stroke();
    }
  }
}

function speech(c, text, x, y) {
  let size = 18;
  c.font = `500 ${size}px system-ui, "Segoe UI", sans-serif`;
  const room = 590 - x - 28;
  while (c.measureText(text).width > room && size > 12) c.font = `500 ${--size}px system-ui, "Segoe UI", sans-serif`;
  const w = c.measureText(text).width + 28;
  shape(c, "#fffdf6", () => { c.moveTo(x + 2, y + 12); c.lineTo(x - 13, y + 22); c.lineTo(x + 2, y + 30); });
  box(c, "#fffdf6", x, y, w, 42, 9);
  write(c, text, x + 14, y + 22, size, { weight: 500 });
}

// Bis zum ersten aufgehängten Ding zeigt eine Hand, wie es geht.
function drawHints(c, g) {
  if (g.hung || g.drag) return;
  const { x, y, w, h } = CONFIG.frame;
  write(c, TEXTS.drag, x + w / 2, y + h / 2 + 88, 25, { color: "#8d7a68", align: "center", weight: 700 });
  const item = g.items.find((i) => i.color === g.theme.first[0]);
  const from = slotPosition(item.slot);
  const to = { x: x + w / 2, y: y + h / 2 - 20 };
  const t = clamp(((g.time % 2.6) - 0.4) / 1.5, 0, 1);
  const s = t * t * (3 - 2 * t);
  const at = { x: from.x + (to.x - from.x) * s, y: from.y + (to.y - from.y) * s };
  c.globalAlpha = 0.85;
  drawItem(c, item, at.x, at.y, 1 + s * 0.5);
  c.globalAlpha = 1;
  drawHand(c, at.x + 8, at.y + 10);
}

function drawHand(c, x, y) {
  for (const [color, grow] of [["#26241f", 2.5], ["#fff", 0]]) {
    box(c, color, x - 4 - grow, y - grow, 9 + grow * 2, 26 + grow * 2, 4.5);
    box(c, color, x - 4 - grow, y + 15 - grow, 28 + grow * 2, 22 + grow * 2, 8);
    box(c, color, x - 13 - grow, y + 19 - grow, 14 + grow * 2, 9 + grow * 2, 4.5);
  }
}

// ---------- Vernissage ----------
const VISITORS = [["critic", 250], ["collector", 375], ["guest", 640], ["lady", 765], ["owner", 880], ["player", 120], ["cleaner", 50], ["passerby", 465], ["passerbyWoman", 550]];

const guestSpot = ({ thing }) => CONFIG.frame.x + CONFIG.showShift + thing.x - 34;

// Das Ding in der Hand und im Flug, bis es im Bild landet
function drawThrow(c, g) {
  if (!g.guest || g.guest.landed) return;
  const { thing, time, role } = g.guest;
  const { walk, throwAt, landAt } = CONFIG.guests;
  const home = VISITORS.find(([who]) => who === role)[1];
  const hand = { x: home + (guestSpot(g.guest) - home) * Math.min(time / walk, 1) + 34, y: 575 };
  const to = { x: CONFIG.frame.x + CONFIG.showShift + thing.x, y: CONFIG.frame.y + thing.y };
  const t = clamp((time - throwAt) / (landAt - throwAt), 0, 1);
  const stands = thing.kind === "glass";           // wird hingestellt, nicht geworfen
  const y = hand.y + (to.y - hand.y) * t - Math.sin(t * Math.PI) * (stands ? 15 : 90);
  drawItem(c, thing, hand.x + (to.x - hand.x) * t, y, 1 + t * (CONFIG.itemSize.art - 1), thing.turn + (stands ? 0 : (1 - t) * -7 * (t > 0)));
}

function drawShow(c, g, r) {
  const { bubble } = g;
  const feet = 634;
  const arrive = (1 - Math.min(1, g.shift)) * 300;
  VISITORS.forEach(([role, home], i) => {
    // Wer etwas ins Bild legt, geht hin und danach wieder zurück
    const guest = g.guest?.role === role ? g.guest : null;
    const { walk, landAt } = CONFIG.guests;
    const goal = guest ? guestSpot(guest) : home;
    const way = guest ? Math.min(guest.time / walk, 1) - clamp((guest.time - landAt - 0.6) / walk, 0, 1) : 0;
    const x = home + (goal - home) * way;
    const walking = way > 0 && way < 1;
    const from = role === "player" || role === "owner" ? 0 : arrive * (x < W / 2 ? -1 : 1);
    const speaks = bubble?.role === role && !guest;
    const bids = g.state === "auction" && !g.doubled && i === g.step % 4;
    const hop = speaks ? Math.abs(Math.sin(g.time * 7)) * 6 : 0;
    const size = 1.5;
    drawFigure(c, LOOKS[role], x + from, feet - 23 * size - hop, { phase: arrive || walking ? g.time * 12 : 0, side: x < W / 2 ? 1 : -1 }, size);
    if (bids) {
      // Bieterkarte
      box(c, "#7a5232", x + 23, feet - 92, 5, 40, 2);
      box(c, "#fff", x + 6, feet - 128, 40, 40, 8);
      box(c, "#b52a17", x + 9, feet - 125, 34, 34, 6);
      write(c, String(g.step * 7 + 12), x + 26, feet - 107, 18, { color: "#fff", align: "center", weight: 700 });
    } else if (["critic", "collector", "guest", "lady"].includes(role)) {
      box(c, "#8fb9cc", x + from + 22, feet - 40 - hop, 2, 10);
      box(c, "#f2cf5a", x + from + 19, feet - 53 - hop, 8, 14, 3);
    }
  });

  drawThrow(c, g);

  if (g.state === "show" || g.doubled) {
    if (bubble) {
      const at = VISITORS.find(([role]) => role === bubble.role)[1];
      const h = 58;
      c.font = "500 23px system-ui, \"Segoe UI\", sans-serif";
      const w = c.measureText(bubble.text).width + h + 26;
      const x = clamp(at - w / 2, 12, W - w - 12);
      const y = 66;
      box(c, "rgba(60,40,30,.2)", x + 3, y + 4, w, h, 12);
      box(c, "#fff", x, y, w, h, 12);
      drawPortrait(c, bubble.role, x + h / 2 + 3, y + h / 2, h / 2 - 5);
      write(c, bubble.text, x + h + 10, y + h / 2 + 1, 23, { weight: 500 });
    }
  }
  if (g.state === "auction" || g.state === "sold") {
    const sold = g.state === "sold";
    const y = g.doubled && !sold ? 330 : 105;
    // Kurzes Aufploppen bei jedem neuen Gebot
    const beat = g.doubled ? 1 : 1 + clamp(0.16 - (CONFIG.bidTime - g.wait) * 0.6, 0, 0.16);
    c.save();
    c.translate(W / 2, sold ? 340 : y);
    c.scale(sold ? 1.35 : beat, sold ? 1.35 : beat);
    if (sold) c.rotate(-0.06);
    const w = sold ? 400 : 300;
    box(c, "#fff", -w / 2 - 4, -44, w + 8, sold ? 98 : 82, 12);
    box(c, sold ? "#1f7a3a" : "#2b2838", -w / 2, -40, w, sold ? 90 : 74, 9);
    write(c, sold ? TEXTS.sold : TEXTS.auction, 0, -20, 19, { color: "#fff8e6", align: "center" });
    write(c, euro(sold ? r.price : g.bid), 0, 15, 38, { color: "#ffd23f", align: "center", weight: 800 });
    c.restore();
  }
}

// Kleine Bilder für die Startkarte, 150 × 110
function drawStep(c, step) {
  box(c, "#efe5d3", 0, 0, 150, 110);
  box(c, "#d9a36a", 0, 92, 150, 18);
  if (step === 0) {
    drawFigure(c, LOOKS.owner, 30, 72, {}, 1.2);
    box(c, "#fff6b8", 60, 16, 80, 62, 5);
    ["blue", "green"].forEach((color, i) => {
      oval(c, COLORS[color][0], 76, 34 + i * 26, 8);
      box(c, "#26241f", 91, 31 + i * 26, 38, 6, 3);
    });
  } else {
    box(c, "#e2b755", 12, 10, 86, 68, 3);
    box(c, "#fffdf6", 18, 16, 74, 56);
    drawItem(c, { kind: "cap", color: "blue" }, 38, 34, 0.75);
    drawItem(c, { kind: "can", color: "blue" }, 70, 48, 0.75, 0.3);
    if (step === 1) {
      box(c, "#a87648", 108, 40, 38, 52, 3);
      c.setLineDash([4, 4]);
      c.strokeStyle = "#26241f";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(122, 58);
      c.quadraticCurveTo(100, 40, 60, 60);
      c.stroke();
      c.setLineDash([]);
      drawItem(c, { kind: "bottle", color: "green" }, 110, 56, 0.75, -0.3);
      drawHand(c, 112, 62);
    } else {
      drawItem(c, { kind: "bottle", color: "green" }, 45, 56, 0.7, -0.4);
      box(c, "#1f7a3a", 58, 62, 88, 30, 6);
      write(c, "8.800 €", 102, 78, 20, { color: "#fff", align: "center", weight: 800 });
    }
  }
}
