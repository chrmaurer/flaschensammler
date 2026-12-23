const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// Die gesammelten Dinge. Jedes wird um den Punkt 0,0 gezeichnet und ist höchstens etwa 66 px groß.
// r: Radius zum Anfassen. colors: in diesen Farben gibt es das Ding.
const ITEMS = {
  cap: { r: 22, colors: ["blue", "green", "red", "yellow", "silver", "brown"], paint(c, [main, dark, light]) {
    c.fillStyle = dark;
    c.beginPath();
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      const r = i % 2 ? 22 : 19;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.fill();
    oval(c, main, 0, 0, 16.5);
    oval(c, light, -5, -6, 5, 3.5);
    c.strokeStyle = light;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(0, 0, 10, 0.3, 2.4);
    c.stroke();
  } },
  bottle: { r: 27, colors: ["green", "brown", "blue"], paint(c, [main, dark, light]) {
    box(c, main, -5, -33, 10, 24, 2);
    box(c, dark, -6.5, -34, 13, 6, 2);
    box(c, main, -12, -14, 24, 47, 6);
    box(c, "#fff3d0", -12, 2, 24, 17);
    box(c, dark, -7, 8, 14, 3, 1);
    box(c, light, -8, -8, 3, 9, 1.5);
  } },
  can: { r: 26, colors: ["red", "blue", "yellow", "silver", "green"], paint(c, [main, dark, light]) {
    box(c, main, -15, -23, 30, 46, 5);
    box(c, "#d5dbe1", -13, -27, 26, 6, 3);
    box(c, "#a7b0ba", -13, 21, 26, 5, 2);
    box(c, light, -11, -18, 5, 36, 2);
    c.fillStyle = dark;
    c.beginPath();
    c.moveTo(-3, 12); c.lineTo(6, -13); c.lineTo(12, -13); c.lineTo(3, 12);
    c.fill();
  } },
  straw: { r: 24, colors: ["yellow", "red", "blue", "green"], paint(c, [main, , light]) {
    c.lineCap = c.lineJoin = "round";
    for (const [color, width, dash] of [[main, 8, []], [light, 8, [5, 9]]]) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = dash.length ? "butt" : "round";
      c.setLineDash(dash);
      c.beginPath();
      c.moveTo(-10, 29); c.lineTo(-3, -18); c.lineTo(16, -27);
      c.stroke();
    }
    c.setLineDash([]);
  } },
  lid: { r: 24, colors: ["blue", "red", "green", "yellow", "brown", "silver"], paint(c, [main, dark, light]) {
    oval(c, dark, 0, 0, 24);
    oval(c, main, 0, 0, 21);
    oval(c, dark, 0, 0, 14);
    oval(c, main, 0, 0, 12.5);
    c.strokeStyle = light;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 17.5, 3.5, 5);
    c.stroke();
  } },
  glove: { r: 25, colors: ["brown", "red", "blue", "silver"], paint(c, [main, dark]) {
    box(c, main, -14, -4, 27, 26, 7);
    [[-14, -21, 20], [-7, -28, 27], [0, -29, 28], [7, -23, 22]].forEach(([x, y, h]) => box(c, main, x, y, 6.2, h, 3));
    c.save();
    c.translate(13, 8);
    c.rotate(0.75);
    box(c, main, -3, -18, 7.5, 20, 3.5);
    c.restore();
    box(c, dark, -14, 18, 27, 10, 3);
  } },

  // Besondere Stücke. color zählt auch für die Farbwünsche.
  tin: { r: 28, special: "silver", paint(c) {
    box(c, "#7f8a95", -30, -18, 60, 38, 11);
    box(c, "#cfd6dd", -27, -15, 54, 32, 9);
    for (const y of [-7, 7]) {
      oval(c, "#5f86a8", -3, y, 17, 5);
      shape(c, "#5f86a8", () => { c.moveTo(12, y); c.lineTo(21, y - 5); c.lineTo(21, y + 5); });
      oval(c, "#fff", -13, y - 1, 1.8);
      oval(c, "#1a1a1a", -13, y - 1, 0.9);
    }
    c.strokeStyle = "#eef2f5";
    c.lineWidth = 5;
    c.strokeRect(-26, -26, 52, 6);
  } },
  bulb: { r: 26, special: "yellow", paint(c) {
    oval(c, "rgba(255,226,120,.4)", 0, -8, 27);
    oval(c, "#ffdf6b", 0, -8, 20);
    box(c, "#ffdf6b", -9, 5, 18, 10);
    c.strokeStyle = "#a8641a";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-6, 9); c.lineTo(-7, -7); c.lineTo(-2, -1); c.lineTo(2, -7); c.lineTo(7, -1); c.lineTo(6, 9);
    c.stroke();
    for (const y of [14, 19, 24]) box(c, "#8b949e", -9, y, 18, 4, 2);
    oval(c, "#fff8dc", -8, -15, 5, 3.5);
  } },
  book: { r: 28, special: "brown", paint(c) {
    box(c, "#6b3f22", -28, -19, 57, 40, 3);
    for (const side of [-1, 1]) {
      shape(c, "#f7edd3", () => { c.moveTo(0, -14); c.quadraticCurveTo(side * 13, -23, side * 26, -17); c.lineTo(side * 26, 15); c.quadraticCurveTo(side * 13, 9, 0, 17); });
      for (const y of [-9, -3, 3]) box(c, "#b4a687", side > 0 ? 6 : -21, y, 15, 2, 1);
    }
    box(c, "#c9b98f", -1, -14, 2, 31);
  } },
  clock: { r: 26, special: "red", paint(c) {
    for (const side of [-1, 1]) {
      oval(c, "#93211b", side * 13, -20, 8);
      box(c, "#93211b", side * 13 - 2.5, 15, 5, 12, 2);
    }
    oval(c, "#d8392f", 0, 0, 23);
    oval(c, "#fffdf6", 0, 0, 17.5);
    c.strokeStyle = "#26241f";
    c.lineWidth = 2.5;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(0, -12); c.lineTo(0, 0); c.lineTo(8, 5);
    c.stroke();
    for (let i = 0; i < 4; i++) oval(c, "#26241f", Math.cos(i * Math.PI / 2) * 14, Math.sin(i * Math.PI / 2) * 14, 1.4);
  } },
  shoe: { r: 28, special: "brown", paint(c) {
    shape(c, "#8a5530", () => { c.moveTo(-26, -20); c.lineTo(-4, -20); c.quadraticCurveTo(0, -2, 20, 0); c.quadraticCurveTo(30, 3, 29, 15); c.lineTo(-26, 15); });
    box(c, "#3b2616", -28, 13, 58, 8, 3);
    box(c, "#57331a", -27, -23, 25, 7, 3);
    c.strokeStyle = "#fff3d0";
    c.lineWidth = 2.5;
    c.beginPath();
    for (const i of [0, 1, 2]) { c.moveTo(-5 + i * 6, -12 + i * 5); c.lineTo(3 + i * 6, -15 + i * 5); }
    c.stroke();
  } },
  fork: { r: 26, special: "silver", paint(c) {
    for (const x of [-9, -3.2, 2.7, 8.5]) box(c, "#aeb8c2", x - 1.5, -32, 3.6, 21, 1.8);
    box(c, "#aeb8c2", -10.5, -15, 21, 11, 5);
    box(c, "#aeb8c2", -3, -8, 6, 40, 3);
    box(c, "#eef2f5", -1.5, 0, 2, 28, 1);
  } },
  umbrella: { r: 28, special: "none", paint(c) {
    c.strokeStyle = "#4d3a55";
    c.lineWidth = 4;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(0, -22); c.lineTo(0, 22); c.quadraticCurveTo(1, 31, 10, 26);
    c.stroke();
    shape(c, "#7a5a94", () => {
      c.moveTo(-31, 2);
      c.quadraticCurveTo(-26, -29, 0, -29);
      c.quadraticCurveTo(22, -28, 29, -12);
      c.lineTo(17, -7); c.lineTo(20, 4);
      c.quadraticCurveTo(9, -6, 0, 2);
      c.quadraticCurveTo(-9, -6, -16, 2);
      c.quadraticCurveTo(-24, -5, -31, 2);
    });
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -29); c.lineTo(0, 0); c.moveTo(0, -29); c.quadraticCurveTo(-14, -18, -16, 0);
    c.stroke();
  } },
};

// Was die Gäste ins Bild stellen oder werfen
const ADDITIONS = {
  glass: { paint(c) {
    box(c, "#7fa9bd", -2, 6, 4, 24);
    box(c, "#7fa9bd", -13, 28, 26, 4, 2);
    box(c, "#c9e6f0", -10, -34, 20, 44, 9);
    box(c, "#f2cf5a", -8, -12, 16, 20, 7);
    for (const [x, y] of [[-3, -6], [3, 0], [1, -9]]) oval(c, "#fff8dc", x, y, 1.5);
    box(c, "#fff", -7, -29, 3, 14, 1.5);
  } },
  tissue: { paint(c) {
    shape(c, "#dfe6ec", () => { [[-25, 4], [-17, -15], [-5, -11], [4, -23], [13, -11], [25, -6], [19, 9], [23, 20], [4, 17], [-9, 23], [-15, 13]].forEach(([x, y]) => c.lineTo(x, y)); });
    shape(c, "#fff", () => { [[-19, 3], [-12, -10], [-2, -6], [5, -17], [11, -5], [19, -3], [11, 7], [13, 14], [0, 10], [-9, 16]].forEach(([x, y]) => c.lineTo(x, y)); });
    c.strokeStyle = "#b9c4ce";
    c.lineWidth = 1.8;
    c.beginPath();
    c.moveTo(-12, -8); c.lineTo(-3, 3); c.lineTo(-8, 14); c.moveTo(-3, 3); c.lineTo(10, -4); c.moveTo(-3, 3); c.lineTo(9, 11);
    c.stroke();
  } },
  gum: { paint(c) {
    oval(c, "#d9628f", 0, 2, 17, 13);
    oval(c, "#f58db4", -1, 0, 14, 10);
    oval(c, "#d9628f", 4, 2, 4, 2.5);
    oval(c, "#ffd0e0", -7, -4, 4, 2.5);
  } },
  roll: { paint(c) {
    oval(c, "#a8682a", 0, 2, 27, 18);
    oval(c, "#dd9f4e", 0, 0, 26, 16.5);
    c.strokeStyle = "#a8682a";
    c.lineWidth = 2.5;
    c.beginPath();
    for (const x of [-15, -7, 1]) { c.moveTo(x, -11); c.quadraticCurveTo(x + 6, -2, x - 1, 9); }
    c.stroke();
    for (const [x, y] of [[21, -9], [17, 0], [21, 9]]) oval(c, "#fff1cf", x, y, 7.5);
  } },
  ticket: { paint(c) {
    box(c, "#c9c2ae", -19, -26, 40, 54, 2);
    box(c, "#fffbea", -20, -28, 40, 54, 2);
    box(c, "#2f6fb5", -20, -28, 40, 17, 2);
    c.font = "800 15px system-ui, sans-serif";
    c.fillStyle = "#fff";
    c.textAlign = "center";
    c.fillText("P", 0, -14);
    for (const [y, w] of [[-4, 28], [3, 22], [10, 26]]) box(c, "#8f8a7c", -14, y, w, 3, 1);
    box(c, "#b52a17", -14, 17, 18, 4, 1);
  } },
  deposit: { paint: ITEMS.bottle.paint },
};

function drawItem(c, item, x, y, size, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(size, size);
  c.shadowColor = "rgba(30,20,35,.4)";
  c.shadowBlur = 5;
  c.shadowOffsetY = 3;
  // Erst als ganzes Bild zeichnen, sonst wirft jedes Einzelteil einen Schatten auf das nächste
  const image = itemImage(item);
  c.drawImage(image, -40, -40, 80, 80);
  c.restore();
}

const itemImages = new Map();
function itemImage({ kind, color }) {
  const key = `${kind} ${color}`;
  if (!itemImages.has(key)) {
    const image = document.createElement("canvas");
    image.width = image.height = 320;
    const c = image.getContext("2d");
    c.scale(4, 4);
    c.translate(40, 40);
    (ITEMS[kind] ?? ADDITIONS[kind]).paint(c, COLORS[color] ?? COLORS.silver);
    itemImages.set(key, image);
  }
  return itemImages.get(key);
}

// Füllt die Kiste: alles Gesuchte ist sicher dabei, der Rest passt nicht.
function createItems(theme) {
  const { first, second, otherSpecials } = CONFIG.crateMix;
  const { cols, rows } = CONFIG.crate;
  const plain = Object.keys(ITEMS).filter((k) => !ITEMS[k].special);
  const inColor = (color, n) => {
    const kinds = shuffle(plain.filter((k) => ITEMS[k].colors.includes(color)));
    return Array.from({ length: n }, (_, i) => ({ kind: kinds[i % kinds.length], color }));
  };
  const one = (kind) => ({ kind, color: ITEMS[kind].special });
  const list = [
    ...inColor(theme.first[0], first),
    ...inColor(theme.second[0], second),
    one(theme.special),
    ...shuffle(Object.keys(ITEMS).filter((k) => ITEMS[k].special && k !== theme.special)).slice(0, otherSpecials).map(one),
  ];
  const others = shuffle(Object.keys(COLORS).filter((color) => color !== theme.first[0] && color !== theme.second[0]));
  for (let i = 0; list.length < cols * rows; i++) list.push(...inColor(others[i % others.length], 1));
  return shuffle(list).map((item, slot) => ({ ...item, slot, art: false, x: 0, y: 0, turn: 0 }));
}
