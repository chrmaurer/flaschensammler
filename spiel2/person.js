// Du am Schreibtisch, von der Seite gezeichnet. Haltung und Gesicht zeigen, wie es dem Rücken geht.
const PERSON_SIZE = { width: 230, height: 190 };

function personCanvas() {
  const canvas = element("canvas", "person");
  const density = Math.max(2, window.devicePixelRatio || 1);
  canvas.width = PERSON_SIZE.width * density;
  canvas.height = PERSON_SIZE.height * density;
  canvas.getContext("2d").scale(density, density);
  return canvas;
}

// pain: 0 bis 1, up: 0 = sitzt, 1 = steht, time: s für Bewegung, bubble: kurzer Ausruf
function drawPerson(canvas, { pain = 0, up = 0, locked = false, time = 0, hair = "#6b5744", bubble = "" }) {
  const c = canvas.getContext("2d");
  const mix = (a, b, t = up) => a + (b - a) * t;
  const point = (a, b) => ({ x: mix(a[0], b[0]), y: mix(a[1], b[1]) });
  const fillShape = (color, path) => { c.fillStyle = color; c.beginPath(); path(); c.fill(); };
  const rect = (color, x, y, w, h, r = 0) => fillShape(color, () => (c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h)));
  const circle = (color, x, y, r) => fillShape(color, () => c.arc(x, y, r, 0, Math.PI * 2));
  const limb = (color, width, ...points) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    points.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.stroke();
  };

  c.clearRect(0, 0, PERSON_SIZE.width, PERSON_SIZE.height);
  rect("#dfe7e2", 0, 0, 230, 190, 6);
  rect("#b99f77", 0, 174, 230, 16, 0);

  // Sessel
  rect("#4b5561", 52, 100, 9, 44, 4);
  rect("#4b5561", 54, 140, 48, 9, 4);
  rect("#363d46", 74, 148, 6, 20);
  rect("#363d46", 58, 167, 38, 5, 2);

  // Haltung: je mehr Schmerz, desto krummer. Im Stehen streckt er sich durch.
  const shake = pain > 0.6 && up < 0.5 ? Math.sin(time * 38) * (pain - 0.6) * 3 : 0;
  const bend = locked ? 1.05 : 0.06 + pain * pain * 0.62;
  const lean = mix(bend, -0.14 + pain * 0.3);
  const hip = point([82, 134], [104, 106]);
  const knee = point([116, 136], [106, 139]);
  const foot = point([116, 170], [104, 170]);
  const shoulder = { x: hip.x + Math.sin(lean) * 48 + shake, y: hip.y - Math.cos(lean) * 48 };
  const neck = lean * 1.15;
  const head = { x: shoulder.x + Math.sin(neck) * 22 + 2, y: shoulder.y - Math.cos(neck) * 22 };
  const back = { x: hip.x - 9 + Math.sin(lean) * 14, y: hip.y - Math.cos(lean) * 14 };

  limb("#3d4656", 13, hip, knee, foot);
  limb("#26241f", 8, { x: foot.x, y: 171 }, { x: foot.x + 10, y: 171 });
  limb("#5d6b3c", 25, { x: hip.x, y: hip.y - 4 }, { x: shoulder.x, y: shoulder.y + 9 });

  // Schmerz im Kreuz
  if (pain > 0.08) {
    const beat = 1 + Math.sin(time * (4 + pain * 8)) * 0.12;
    const radius = (10 + pain * 26) * beat;
    const glow = c.createRadialGradient(back.x, back.y, 1, back.x, back.y, radius);
    glow.addColorStop(0, `rgba(226,40,20,${0.35 + pain * 0.6})`);
    glow.addColorStop(1, "rgba(226,40,20,0)");
    circle(glow, back.x, back.y, radius);
    if (pain > 0.55) for (const angle of [-0.55, 0, 0.55]) {
      const from = 20 * beat;
      const at = (d, side) => ({ x: back.x - Math.cos(angle) * d - Math.sin(angle) * side, y: back.y + Math.sin(angle) * d - Math.cos(angle) * side });
      limb("#d6281a", 3, at(from, 0), at(from + 6, 4), at(from + 10, -4), at(from + 17, 0));
    }
  }

  // Kopf
  limb("#dba880", 9, shoulder, head);
  circle("#e8b995", head.x, head.y, 15);
  fillShape(hair, () => c.arc(head.x - 1, head.y - 1, 16, Math.PI * 0.72, Math.PI * 1.86));
  c.strokeStyle = "#26201c";
  c.lineWidth = 2;
  c.beginPath();
  if (locked || pain > 0.75) {           // zugekniffen
    c.moveTo(head.x + 4, head.y - 5); c.lineTo(head.x + 9, head.y - 2); c.lineTo(head.x + 4, head.y + 1);
  } else if (up > 0.5 && pain > 0.1) {   // genießt
    c.arc(head.x + 7, head.y - 2, 3, 0.1, Math.PI - 0.1);
  } else {
    c.arc(head.x + 7, head.y - 2, 1, 0, Math.PI * 2);
  }
  c.stroke();
  const mood = up > 0.5 ? 1 : 1 - pain * 2.4; // 1 lächelt, negativ verzieht er den Mund
  c.beginPath();
  c.moveTo(head.x + 3, head.y + 7);
  c.quadraticCurveTo(head.x + 7, head.y + 7 + Math.max(-1, mood) * 4, head.x + 12, head.y + 6);
  c.stroke();
  if (pain > 0.5 && up < 0.5) {
    const drop = (time * 0.8) % 1;
    circle("#4fa3d8", head.x - 14, head.y - 8 + drop * 16, 2.6);
  }

  // Arm: tippt, greift sich bei Schmerz ins Kreuz
  const arm = { x: shoulder.x, y: shoulder.y + 8 };
  const typing = pain < 0.55 && up < 0.5 && !locked;
  const hand = typing ? { x: 142, y: 116 + Math.sin(time * 14) * 1.5 } : { x: back.x - 1, y: back.y };
  const elbow = typing ? { x: arm.x + 16, y: arm.y + 24 } : { x: arm.x - 22, y: arm.y + 17 };
  limb("#4c5931", 9, arm, elbow, hand);
  circle("#e8b995", hand.x, hand.y, 5);

  // Schreibtisch mit Bildschirm
  rect("#8a6a45", 130, 122, 94, 8, 2);
  rect("#735636", 208, 130, 8, 44);
  rect("#26241f", 136, 118, 26, 4, 1);
  rect("#363d46", 186, 110, 6, 12);
  rect("#363d46", 182, 72, 9, 42, 2);
  rect("#9fe0d2", 180, 75, 3, 36, 1);

  if (bubble) {
    c.font = "700 14px system-ui, sans-serif";
    const w = c.measureText(bubble).width + 14;
    const x = 226 - w;
    rect("#fffdf6", x, 8, w, 26, 6);
    fillShape("#fffdf6", () => { c.moveTo(x + 10, 32); c.lineTo(x + 24, 32); c.lineTo(x + 6, 43); });
    c.fillStyle = pain > 0.55 && up < 0.5 ? "#a3240f" : "#26241f";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(bubble, x + 7, 21.5);
  }
}

// Drei Bilder, die das Aufstehen erklären
function painGuide() {
  const guide = element("div", "guide");
  const scenes = [{ pain: 0.9, up: 0 }, { pain: 0.3, up: 1 }, { pain: 0, up: 0 }];
  scenes.forEach((scene, i) => {
    const step = element("figure");
    const canvas = personCanvas();
    canvas.setAttribute("aria-hidden", "true");
    drawPerson(canvas, { ...scene, time: 0.4, bubble: TEXTS.guide[i].bubble });
    step.append(canvas, element("figcaption", "", TEXTS.guide[i].text));
    guide.append(step);
  });
  return guide;
}
