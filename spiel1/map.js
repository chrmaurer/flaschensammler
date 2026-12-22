// Positionen von Zonen, Mülleimern, Automat und Wegpunkten.
const MAP = {
  zones: {
    station: { x: 0,   y: 48,  w: 470, h: 282, sign: "#1f4e8c", icon: "🚉" },
    park:    { x: 470, y: 48,  w: 490, h: 282, sign: "#2f6b36", icon: "🌳" },
    street:  { x: 0,   y: 330, w: 590, h: 310, sign: "#6b4a32", icon: "🏠" },
    market:  { x: 590, y: 330, w: 370, h: 310, sign: "#a32a2a", icon: "🛒" },
  },
  bins: [
    { x: 70,  y: 130, zone: "station" },
    { x: 245, y: 105, zone: "station" },
    { x: 400, y: 215, zone: "station" },
    { x: 560, y: 120, zone: "park" },
    { x: 730, y: 235, zone: "park" },
    { x: 890, y: 120, zone: "park" },
    { x: 60,  y: 440, zone: "street" },
    { x: 215, y: 580, zone: "street" },
    { x: 370, y: 420, zone: "street" },
    { x: 520, y: 575, zone: "street" },
  ],
  machine: { x: 800, y: 470 },
  playerStart: { x: 480, y: 340 },
  // patrol: Rundgang, exit: hierhin wird man verwiesen
  guards: {
    police: { zone: "station", exit: { x: 235, y: 372 }, patrol: [{ x: 130, y: 220 }, { x: 250, y: 180 }, { x: 400, y: 110 }, { x: 290, y: 270 }] },
    private: { zone: "park", exit: { x: 700, y: 372 }, patrol: [{ x: 850, y: 230 }, { x: 800, y: 110 }, { x: 640, y: 130 }, { x: 620, y: 270 }] },
    clerk: { zone: "market", exit: { x: 555, y: 450 }, patrol: [{ x: 890, y: 390 }, { x: 900, y: 580 }, { x: 670, y: 590 }, { x: 660, y: 390 }] },
  },
  rivalStart: { x: 930, y: 600 },
  leftoverBin: 6,                  // Mülleimer links in der Wohnstraße
  dogRoutes: [                     // Weg quer durch die Stadt, Anfang und Ende außerhalb
    [{ x: -40, y: 380 }, { x: 330, y: 500 }, { x: 640, y: 290 }, { x: 1000, y: 200 }],
    [{ x: 1000, y: 290 }, { x: 690, y: 170 }, { x: 460, y: 350 }, { x: -40, y: 530 }],
    [{ x: 300, y: 690 }, { x: 420, y: 500 }, { x: 560, y: 330 }, { x: 800, y: 170 }, { x: 1000, y: 100 }],
  ],
};

function inZone(pos, name) {
  const z = MAP.zones[name];
  return pos.x >= z.x && pos.x < z.x + z.w && pos.y >= z.y && pos.y < z.y + z.h;
}
