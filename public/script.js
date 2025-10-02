const chatBubble = document.getElementById("chat-bubble");
const chatBox = document.getElementById("chat-box");
const chatHistory = document.getElementById("chat-history");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");
const chatUrl = chatBox.getAttribute("url");
let chatMessages = [];
let chatVisible = false;
chatBox.style.display = "none";

chatBubble.addEventListener("click", () => {
  chatVisible = !chatVisible;
  chatBox.style.display = chatVisible ? "flex" : "none";
});

const loader = document.getElementById("loader");

async function sendMessage() {
  const message = messageInput.value.trim();
  if (!message) return;

  appendMessage(message, "human");
  messageInput.value = "";

  loader.classList.remove("hidden");

  try {
    const response = await fetch(chatUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages: [...chatMessages, ["human", message]] }),
    });

    chatMessages = await response.json();
    renderChatHistory(chatMessages);
  } catch (error) {
    console.error("Error fetching chat data:", error);
    appendMessage("Error sending message. Please try again.", "ai");
  } finally {
    loader.classList.add("hidden");
  }
}

function renderChatHistory(chatData) {
  chatHistory.innerHTML = "";
  chatData.forEach((chat) => {
    appendMessage(chat[1], chat[0]);
  });
}

function appendMessage(text, type) {
  const messageElement = document.createElement("div");
  messageElement.classList.add("chat-message", `${type}-message`);
  messageElement.textContent = text;
  chatHistory.appendChild(messageElement);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

sendButton.addEventListener("click", sendMessage);
messageInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});
