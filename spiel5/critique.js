// Kritiken über das Bild, das wirklich an der Wand hängt: von jedem Experten genau eine.
function writeCritiques(g) {
  const said = new Set();      // damit nicht zwei Leute denselben Satz sagen
  return shuffle(TEXTS.critique.experts).map((expert) => writeCritique(g, expert, said));
}

function writeCritique(g, expert, said) {
  const T = TEXTS.critique;
  const r = rate(g);
  const values = { price: euro(r.price), bottles: number(r.price / CONFIG.deposit), theme: TEXTS.themes[g.themeId].name, title: g.title };

  // Ein Ding im richtigen Fall, zum Beispiel „dem blauen Deckel“
  const name = ({ kind, color }, form) => {
    const [nominative, dative, accusative, noun, special] = T.nouns[kind];
    const article = { nom: nominative, dat: dative, acc: accusative }[form];
    const ending = form === "dat" || article === "den" ? "en" : "e";
    return `${article} ${special ?? T.adjectives[color]}${ending} ${noun}`;
  };
  const upper = (text) => text[0].toUpperCase() + text.slice(1);
  const things = (a, b) => ({ A: upper(name(a, "nom")), a: name(a, "nom"), A_acc: name(a, "acc"), b: b && name(b, "dat") });

  const remarks = findRemarks(g, r).map(({ key, a, b, ...more }) => ({ key, a, b, more }));
  // Was die Gäste dazugelegt haben, kommt immer vor. Kein Ding wird zweimal zum Thema.
  const chosen = [];
  const used = new Set();
  const sorted = [...remarks.filter((m) => m.key === "guest").slice(0, 1), ...shuffle(remarks.filter((m) => m.key !== "guest"))];
  for (const m of sorted) {
    if (chosen.length >= CONFIG.critiqueRemarks) break;
    if (used.has(m.a) || used.has(m.b)) continue;
    const fresh = T.remarks[m.key].filter((text) => !said.has(text));
    if (!fresh.length) continue;
    m.text = pick(fresh);
    said.add(m.text);
    [m.a, m.b].filter(Boolean).forEach((thing) => used.add(thing));
    chosen.push(m);
  }
  const lines = shuffle(chosen).map(({ text, a, b, more }) => fill(text, { ...values, ...more, ...(a && things(a, b)) }));
  return { expert, lines: [pick(expert.open), ...lines, fill(pick(expert.close), values)] };
}

// Alles, was auf diesem Bild auffällt
function findRemarks(g, r) {
  const { w, h } = CONFIG.frame;
  const art = [...r.verdicts.keys()];
  const all = [...art, ...g.added];
  const found = [];
  const add = (key, more) => found.push({ key, ...more });
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  add("title");
  add("surface");
  if (g.added.length) add("guest", { a: pick(g.added) });

  // Nachbarn und Einzelgänger. Später Aufgehängtes liegt oben.
  const pairs = all.flatMap((b, i) => all.slice(i + 1).map((a) => ({ a, b, far: distance(a, b) })));
  const same = ({ a, b }) => a.kind === b.kind && a.color === b.color;
  const onTop = pairs.filter((p) => p.far < 45 && !same(p));
  const near = pairs.filter((p) => p.far >= 45 && p.far < 105 && !same(p));
  if (onTop.length) add("onTop", pick(onTop));
  if (near.length) add("near", pick(near));
  const loner = all.map((a) => ({ a, far: Math.min(...all.filter((b) => b !== a).map((b) => distance(a, b))) })).sort((a, b) => b.far - a.far)[0];
  if (loner.far > 150) add("alone", { a: loner.a });

  // Drehung, 0 ist gerade, PI steht auf dem Kopf
  const angle = ({ turn }) => Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
  const round = ["cap", "lid"];
  const upsideDown = art.filter((a) => !round.includes(a.kind) && angle(a) > 2.4);
  const tilted = art.filter((a) => !round.includes(a.kind) && angle(a) > 0.6 && angle(a) <= 2.4);
  if (upsideDown.length) add("upsideDown", { a: pick(upsideDown) });
  if (tilted.length) add("tilted", { a: pick(tilted) });

  // Farben
  const counts = Object.keys(COLORS).map((id) => ({ color: TEXTS.critique.colors[id], n: art.filter((a) => a.color === id).length })).sort((a, b) => b.n - a.n);
  if (counts[0].n >= 3) add("color", counts[0]);
  if (counts.filter(({ n }) => n).length >= 4) add("colorful");

  // Aufteilung
  const share = (test) => art.filter(test).length / art.length;
  if (share((a) => a.x < w / 2) >= 0.75) add("left");
  if (share((a) => a.x > w / 2) >= 0.75) add("right");
  if (share((a) => a.y < h / 2) >= 0.75) add("top");
  if (share((a) => a.y > h / 2) >= 0.75) add("bottom");
  if (all.length >= 11) add("many", { n: all.length });
  if (all.length <= 6) add("few", { n: all.length });

  // Auftrag und Reinigungskraft
  const by = (verdict) => art.filter((a) => r.verdicts.get(a) === verdict);
  if (by("special").length) add("special", { a: by("special")[0] });
  if (by("wrong").length) add("wrong", { a: pick(by("wrong")) });
  const lost = g.items.filter((i) => i.lost);
  if (lost.length) add("lost", { a: pick(lost) });
  return found;
}
