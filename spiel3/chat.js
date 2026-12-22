// Verlauf aller Sprüche mit Uhrzeit, neben dem Spielfeld (nur am Computer sichtbar).
const chatList = document.getElementById("chat-list");

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function clearChat() {
  chatList.replaceChildren(element("li", "chat-empty", TEXTS.chat.empty));
}

function chatMessage(game, speaker, text, tone) {
  const item = element("li", `chat-message ${tone}`);
  const avatar = element("canvas");
  avatar.width = avatar.height = 72;
  avatar.setAttribute("aria-hidden", "true");
  drawPortrait(avatar.getContext("2d"), speaker.look, 36, 36, 36);
  const body = element("div");
  const head = element("p", "chat-head");
  head.append(element("strong", "", speaker.name), element("time", "", clockTime(game)));
  body.append(head, element("p", "", text));
  item.append(avatar, body);
  chatList.querySelector(".chat-empty")?.remove();
  chatList.append(item);
  while (chatList.childElementCount > CONFIG.chatLimit) chatList.firstElementChild.remove();
  chatList.scrollTop = chatList.scrollHeight;
}

document.getElementById("chat-title").textContent = TEXTS.chat.title;
clearChat();
