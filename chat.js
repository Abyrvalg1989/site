
const workerURL = "https://neon-ai-proxy2.kostbragin1989.workers.dev/";

const chatToggle = document.getElementById("neonChatToggle");
const chatWindow = document.getElementById("neonChatWindow");
const chatClose = document.getElementById("neonChatClose");
const chatInput = document.getElementById("neonChatInput");
const chatSend = document.getElementById("neonChatSend");
const chatMessages = document.getElementById("neonChatMessages");

let conversation = [
  {
    role: "system",
    content:
      "You are NEON AI — the official assistant of Neon Pixel Studio. Always respond in the same language the user writes in (English or Russian). Your style is friendly, futuristic, and helpful. You can answer about Neon Pixel Studio, its mobile games, gameplay tips, bugs, and also general questions."
  }
];

function appendMessage(text, from) {
  const div = document.createElement("div");
  div.classList.add("neon-chat-msg");
  if (from === "user") div.classList.add("neon-chat-msg-user");
  else div.classList.add("neon-chat-msg-ai");
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function appendTyping() {
  const div = document.createElement("div");
  div.classList.add("neon-chat-msg", "neon-chat-msg-ai");
  div.id = "neonTyping";
  div.textContent = "Neon AI is typing...";
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTyping() {
  const t = document.getElementById("neonTyping");
  if (t) t.remove();
}

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  appendMessage(text, "user");
  chatInput.value = "";
  chatSend.disabled = true;

  conversation.push({ role: "user", content: text });

  appendTyping();

  try {
    const res = await fetch(workerURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversation })
    });

    const data = await res.json();
    removeTyping();

    const reply =
      (data.choices &&
        data.choices[0] &&
        data.choices[0].message &&
        data.choices[0].message.content) ||
      "Sorry, I could not generate a response.";

    appendMessage(reply, "ai");
    conversation.push({ role: "assistant", content: reply });
  } catch (e) {
    console.error(e);
    removeTyping();
    appendMessage("Connection error. Please try again in a moment.", "ai");
  } finally {
    chatSend.disabled = false;
    chatInput.focus();
  }
}

// UI events
if (chatToggle && chatWindow) {
  chatToggle.addEventListener("click", () => {
    chatWindow.classList.toggle("open");
  });
}

if (chatClose) {
  chatClose.addEventListener("click", () => {
    chatWindow.classList.remove("open");
  });
}

if (chatSend) {
  chatSend.addEventListener("click", sendMessage);
}

if (chatInput) {
  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  });
}
