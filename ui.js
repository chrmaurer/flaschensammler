// HUD, Textkarten, Entscheidungsdialog, Bilanz.
function drawZones(ctx) {
  for (const [name, z] of Object.entries(MAP.zones)) {
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = "rgba(0,0,0,.45)";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(TEXTS.zones[name], z.x + 14, z.y + z.h - 14);
  }
}
