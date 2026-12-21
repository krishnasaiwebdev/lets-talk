const tabs = document.querySelectorAll(".tab");

const chatSection = document.getElementById("chatSection");
const builderSection = document.getElementById("builderSection");

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(item => item.classList.remove("active"));

    tab.classList.add("active");

    chatSection.classList.add("hidden");
    builderSection.classList.add("hidden");

    document.getElementById(
      tab.dataset.target
    ).classList.remove("hidden");
  });
});

// AI CHAT

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const sendBtn = document.getElementById("sendBtn");

let conversation = [];

function showMessage(text, type) {
  const message = document.createElement("div");

  message.className = `message ${type}`;
  message.textContent = text;

  chatMessages.appendChild(message);

  chatMessages.scrollTop = chatMessages.scrollHeight;

  return message;
}

chatForm.addEventListener("submit", async event => {
  event.preventDefault();

  const question = chatInput.value.trim();

  if (!question) return;

  conversation.push({
    role: "user",
    content: question
  });

  showMessage(question, "user");

  chatInput.value = "";
  sendBtn.disabled = true;
  sendBtn.textContent = "Thinking...";

  const loading = showMessage("AI is thinking...", "ai");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: conversation
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Chat failed");
    }

    loading.textContent = data.answer;

    conversation.push({
      role: "assistant",
      content: data.answer
    });

  } catch (error) {
    loading.textContent = error.message;
  }

  sendBtn.disabled = false;
  sendBtn.textContent = "Send";

  chatInput.focus();
});

// WEBSITE BUILDER AGENT

const builderForm = document.getElementById("builderForm");
const websitePrompt = document.getElementById("websitePrompt");
const buildBtn = document.getElementById("buildBtn");

const buildStatus = document.getElementById("buildStatus");
const websiteResult = document.getElementById("websiteResult");

const previewLink = document.getElementById("previewLink");
const previewFrame = document.getElementById("previewFrame");
const fileList = document.getElementById("fileList");

builderForm.addEventListener("submit", async event => {
  event.preventDefault();

  const prompt = websitePrompt.value.trim();

  if (!prompt) return;

  buildBtn.disabled = true;
  buildBtn.textContent = "Building...";
  buildStatus.textContent = "AI is creating your website...";
  websiteResult.classList.add("hidden");

  try {
    const response = await fetch("/api/build", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Website creation failed");
    }

    buildStatus.textContent = data.message;

    previewLink.href = data.preview;
    previewFrame.src = data.preview;

    fileList.replaceChildren();

    data.files.forEach(filename => {
      const item = document.createElement("li");
      item.textContent = filename;
      fileList.appendChild(item);
    });

    websiteResult.classList.remove("hidden");

  } catch (error) {
    buildStatus.textContent = error.message;
  }

  buildBtn.disabled = false;
  buildBtn.textContent = "Generate Website";
});