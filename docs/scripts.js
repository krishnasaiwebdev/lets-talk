// ======================================
// KRISHNA AI AGENT - MAIN JAVASCRIPT
// ======================================

// TAB SWITCHING

const tabs = document.querySelectorAll(".tab");

const chatSection = document.getElementById("chatSection");
const builderSection = document.getElementById("builderSection");

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(item => item.classList.remove("active"));

        tab.classList.add("active");

        chatSection.classList.add("hidden");
        builderSection.classList.add("hidden");

        document.getElementById(tab.dataset.target)
            .classList.remove("hidden");
    });
});


// ======================================
// FILE UPLOAD SYSTEM
// ======================================

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedExtensions = [
    "jpg", "jpeg", "png", "webp",
    "gif", "pdf", "doc", "docx", "txt"
];

function setupFileUpload(inputId, listId) {

    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);

    let selectedFiles = [];

    if (!input || !list) {
        return {
            getFiles: () => [],
            clear: () => {}
        };
    }

    input.addEventListener("change", () => {

        const newFiles = Array.from(input.files);

        newFiles.forEach(file => {

            const extension = file.name.split(".").pop().toLowerCase();

            if (!allowedExtensions.includes(extension)) {
                alert("Unsupported file: " + file.name);
                return;
            }

            if (file.size > MAX_FILE_SIZE) {
                alert(file.name + " is larger than 10 MB.");
                return;
            }

            if (selectedFiles.some(item =>
                item.name === file.name &&
                item.size === file.size &&
                item.lastModified === file.lastModified
            )) {
                return;
            }

            selectedFiles.push(file);
        });

        input.value = "";

        renderFiles();
    });

    function renderFiles() {

        list.replaceChildren();

        selectedFiles.forEach((file, index) => {

            const item = document.createElement("div");
            item.className = "uploaded-file";

            const details = document.createElement("div");
            details.className = "uploaded-file-details";

            if (file.type.startsWith("image/")) {

                const image = document.createElement("img");

                image.src = URL.createObjectURL(file);
                image.alt = file.name;
                image.className = "upload-preview";

                details.appendChild(image);

            } else {

                const icon = document.createElement("span");

                icon.textContent = file.name.toLowerCase().endsWith(".pdf")
                    ? "📕"
                    : "📄";

                details.appendChild(icon);
            }

            const name = document.createElement("span");
            name.textContent = file.name;

            details.appendChild(name);

            const removeButton = document.createElement("button");

            removeButton.type = "button";
            removeButton.textContent = "✕";
            removeButton.className = "remove-file";

            removeButton.addEventListener("click", () => {

                selectedFiles.splice(index, 1);

                renderFiles();
            });

            item.appendChild(details);
            item.appendChild(removeButton);

            list.appendChild(item);
        });
    }

    return {

        getFiles() {
            return [...selectedFiles];
        },

        clear() {
            selectedFiles = [];
            renderFiles();
        }

    };
}


// Separate uploads for Chat and Website Generator

const chatUpload = setupFileUpload(
    "chatFiles",
    "chatFileList"
);

const builderUpload = setupFileUpload(
    "builderFiles",
    "builderFileList"
);


// ======================================
// AI CHAT
// ======================================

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
    const files = chatUpload.getFiles();

    if (!question && files.length === 0) {
        return;
    }

    if (!question && files.length > 0) {
        alert("Please enter a question about your uploaded files.");
        return;
    }

    conversation.push({
        role: "user",
        content: question
    });

    showMessage(
        question + (files.length
            ? "\n📎 " + files.map(file => file.name).join(", ")
            : ""),
        "user"
    );

    chatInput.value = "";

    sendBtn.disabled = true;
    sendBtn.textContent = "Thinking...";

    const loading = showMessage(
        "KRISHNA AI is thinking...",
        "ai"
    );

    try {

        const formData = new FormData();

        formData.append(
            "messages",
            JSON.stringify(conversation)
        );

        files.forEach(file => {
            formData.append("files", file);
        });

        const response = await fetch("https://krishna-ai-agent.onrender.com/api/chat", {
            method: "POST",
            body: formData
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

        chatUpload.clear();

    } catch (error) {

        loading.textContent = error.message;

    } finally {

        sendBtn.disabled = false;
        sendBtn.textContent = "Send";

        chatInput.focus();
    }

});


// ======================================
// WEBSITE BUILDER AGENT
// ======================================

const builderForm = document.getElementById("builderForm");

const websitePrompt = document.getElementById("websitePrompt");

const buildBtn = document.getElementById("buildBtn");

const buildStatus = document.getElementById("buildStatus");

const websiteResult = document.getElementById("websiteResult");

const previewLink = document.getElementById("previewLink");
const downloadZip = document.getElementById("downloadZip");

const previewFrame = document.getElementById("previewFrame");

const fileList = document.getElementById("fileList");


builderForm.addEventListener("submit", async event => {

    event.preventDefault();

    const prompt = websitePrompt.value.trim();

    const files = builderUpload.getFiles();

    if (!prompt) {
        return;
    }

    buildBtn.disabled = true;

    buildBtn.textContent = "Building...";

    buildStatus.textContent =
        "KRISHNA AI is creating your website...";

    websiteResult.classList.add("hidden");

    try {

        const formData = new FormData();

        formData.append("prompt", prompt);

        files.forEach(file => {
            formData.append("files", file);
        });

       const response = await fetch("https://krishna-ai-agent.onrender.com/api/build", {
        method: "POST",
        body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Website creation failed"
            );
        }

        buildStatus.textContent = data.message;

      previewLink.href = data.preview;

        previewFrame.src = data.preview;

        downloadZip.href = data.download;
        downloadZip.download = "website.zip";
        fileList.replaceChildren();

        data.files.forEach(filename => {

            const item = document.createElement("li");

            item.textContent = filename;

            fileList.appendChild(item);

        });

        websiteResult.classList.remove("hidden");

        builderUpload.clear();

    } catch (error) {

        buildStatus.textContent = error.message;

    } finally {

        buildBtn.disabled = false;

        buildBtn.textContent = "Generate Website";
    }

});