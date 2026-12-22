// Verlauf der Sprüche rechts neben dem Spiel, nur am Computer sichtbar.
const chatList = document.getElementById("chat-list");
document.getElementById("chat-title").textContent = TEXTS.chat.title;

function clearChat() {
  const empty = document.createElement("li");
  empty.className = "chat-empty";
  empty.textContent = TEXTS.chat.empty;
  chatList.replaceChildren(empty);
}

function drawPortrait(ctx, role, x, y, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = "#bcd3dc";
  ctx.fill();
  ctx.clip();
  drawFigure(ctx, LOOKS[role], x, y + radius * 1.05, {}, radius / 15, false);
  ctx.restore();
}

function chatMessage(role, text, tone, time) {
  chatList.querySelector(".chat-empty")?.remove();
  const item = document.createElement("li");
  item.className = `chat-message ${tone}`;
  const face = document.createElement("canvas");
  face.width = face.height = 72;
  drawPortrait(face.getContext("2d"), role, 36, 36, 36);
  const box = document.createElement("div");
  const head = document.createElement("p");
  head.className = "chat-head";
  const name = document.createElement("strong");
  name.textContent = TEXTS.names[role];
  const clock = document.createElement("time");
  clock.textContent = time;
  head.append(name, clock);
  const line = document.createElement("p");
  line.textContent = text;
  box.append(head, line);
  item.append(face, box);
  chatList.append(item);
  chatList.scrollTop = chatList.scrollHeight;
}
