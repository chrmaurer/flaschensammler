const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// Baut die Strecke. Jeder Baustein setzt etwas ab x und gibt zurück, wo er endet.
const speedAt = (x) => {
  const { start, end } = CONFIG.speed;
  return start + (end - start) * clamp(x / CONFIG.length, 0, 1);
};

function createCourse() {
  const course = { obstacles: [], platforms: [], bottles: [], machines: [], balloons: [], birds: [], pigeons: [] };
  const bottle = (x, h) => course.bottles.push({ x, h });
  const obstacle = (kind, x) => course.obstacles.push({ kind, x, ...CONFIG.obstacles[kind] });
  const table = (x, w) => course.platforms.push({ kind: "table", x, w, h: CONFIG.tableHeight });
  const roof = (x, w) => course.platforms.push({ kind: "roof", x, w, h: CONFIG.roofHeight, name: pick(TEXTS.stall), color: pick(["#d8483a", "#2f86b8", "#e0962a", "#4a9a58"]) });
  const row = (x, n, h, step = 48) => { for (let i = 0; i < n; i++) bottle(x + i * step, h); };
  const LOW = 15;                 // so hoch liegt die Mitte einer Flasche über der Fläche
  const low = () => pick(["crate", "bench", "sleeper"]);

  // from: Anteil der Strecke, ab dem der Baustein vorkommt
  const blocks = [
    { from: 0, build: (x) => { row(x, 4, LOW); return x + 150; } },
    { from: 0, build: (x) => { const kind = low(); obstacle(kind, x + 80); const mid = x + 80 + CONFIG.obstacles[kind].w / 2; bottle(mid - 70, 98); bottle(mid, 122); bottle(mid + 70, 98); return x + 200; } },
    { from: 0, build: (x) => { table(x, 240); row(x + 60, 4, CONFIG.tableHeight + LOW, 44); return x + 240; } },
    { from: 0.05, build: (x) => { obstacle("barrier", x); row(x + 110, 3, LOW); return x + 210; } },
    { from: 0.08, build: (x) => { table(x, 230); bottle(x + 120, CONFIG.tableHeight + LOW); roof(x + 300, 400); row(x + 370, 7, CONFIG.roofHeight + LOW, 44); return x + 700; } },
    { from: 0.2, build: (x) => { const second = x + speedAt(x) * 1.45; obstacle(low(), x); bottle((x + second) / 2 + 20, LOW); obstacle(low(), second); return second + 90; } },
    { from: 0.3, build: (x) => { table(x, 260); row(x + 50, 5, CONFIG.tableHeight + LOW, 42); obstacle("crate", x + 110); return x + 260; } },
    // Ein Bierfass rollt entgegen, davor braucht es freie Bahn
    { from: 0.15, build: (x) => { obstacle("keg", x + 230); bottle(x + 90, 118); return x + 270; } },
    { from: 0.45, build: (x) => { const second = x + speedAt(x) * 1.4; obstacle("barrier", x); obstacle("barrier", second); bottle(second + 15, 125); return second + 60; } },
  ];

  const due = [
    ...CONFIG.machines.map((at) => ({ at, build: (x) => { course.machines.push({ x: x + 120 }); return x + 220; } })),
    ...CONFIG.balloons.map((at) => ({ at, build: (x) => {
      course.balloons.push({ x: x + 60, h: 95 });
      const flight = speedAt(x) * CONFIG.balloon.time;
      const { middle, height, length } = CONFIG.wave;
      // Flaschen in einer Welle, Tauben auf der Gegenseite
      for (let d = 200; d < flight - 30; d += 58) bottle(x + 60 + d, middle + Math.sin(d / length) * height);
      for (let k = 1; (k + 0.5) * Math.PI * length < flight; k++) {
        const d = (k + 0.5) * Math.PI * length;
        course.birds.push({ x: x + 60 + d, h: middle - Math.sin(d / length) * height });
      }
      return x + 60 + flight + 230;
    } })),
  ].sort((a, b) => a.at - b.at);

  let x = 1000;
  let last = null;
  while (x < CONFIG.length - 700) {
    const part = x / CONFIG.length;
    if (due.length && part >= due[0].at) {
      x = due.shift().build(x);
    } else {
      last = pick(blocks.filter((b) => b !== last && part >= b.from));
      x = last.build(x);
    }
    const { from, to } = CONFIG.spacing;
    x += speedAt(x) * rand(from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part);
  }
  for (const at of CONFIG.pigeons) {
    for (let i = 0; i < 5; i++) course.pigeons.push({ x: at * CONFIG.length + i * 26 + rand(-6, 6), up: 0 });
  }
  return course;
}
