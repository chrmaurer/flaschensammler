// Verlauf aller Bemerkungen mit Uhrzeit, neben dem Spielfeld (nur am Computer sichtbar).
const chatList = document.getElementById("chat-list");
const CHAT_TONE = { police: "official", private: "mean", clerk: "mean", dog: "mean", rival: "kind", player: "own" };

function addToChat(element) {
  chatList.querySelector(".chat-empty")?.remove();
  chatList.append(element);
  while (chatList.childElementCount > CONFIG.chatLimit) chatList.firstElementChild.remove();
  chatList.scrollTop = chatList.scrollHeight;
}

function clearChat() {
  chatList.replaceChildren(element("li", "chat-empty", TEXTS.chat.empty));
}

function chatDay(game) {
  addToChat(element("li", "chat-day", TEXTS.weekdays[game.day - 1]));
}

function chatNote(text) {
  addToChat(element("li", "chat-note", text));
}

function chatName(who) {
  if (who.role !== "person") return TEXTS.chat.names[who.role];
  return who.look.longHair ? TEXTS.chat.names.woman : TEXTS.chat.names.man;
}

function chatMessage(game, who, text, tone = CHAT_TONE[who.role]) {
  const item = element("li", `chat-message ${tone}`);
  const avatar = element("canvas");
  avatar.width = avatar.height = 72;
  drawFigure(avatar.getContext("2d"), who.look ?? LOOKS[who.role], 36, 66, {}, 2.1);
  const body = element("div");
  const head = element("p", "chat-head");
  head.append(element("strong", "", chatName(who)), element("time", "", clockTime(game)));
  body.append(head, element("p", "", text));
  item.append(avatar, body);
  addToChat(item);
}
