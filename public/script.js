const nameScreen = document.getElementById("nameScreen");
const chatScreen = document.getElementById("chatScreen");

const nameInput = document.getElementById("nameInput");
const continueButton = document.getElementById("continueButton");

const welcomeText = document.getElementById("welcomeText");

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chatLog = document.getElementById("chatLog");

const logoutButton = document.getElementById("logoutButton");

let userId = localStorage.getItem("userId");

if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("userId", userId);
}

let userName = localStorage.getItem("userName");

function showNameScreen() {
    nameScreen.style.display = "flex";
    chatScreen.style.display = "none";
}

function openChat() {
    nameScreen.style.display = "none";
    chatScreen.style.display = "flex";

    welcomeText.textContent = "Hi " + userName;

    loadHistory();

    messageInput.focus();
}

function saveName() {
    const name = nameInput.value.trim();

    if (!name) {
        alert("Please enter your name");
        return;
    }

    userName = name;

    localStorage.setItem("userName", userName);

    openChat();
}

continueButton.addEventListener("click", saveName);

nameInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        saveName();
    }
});

function displayMessage(sender, text, name) {
    const messageDiv = document.createElement("div");

    if (sender === "user") {
        messageDiv.className = "message userMessage";
    } else {
        messageDiv.className = "message aiMessage";
    }

    if (name) {
        const nameDiv = document.createElement("strong");
        nameDiv.textContent = name;
        messageDiv.appendChild(nameDiv);
    }

    const textDiv = document.createElement("div");
    textDiv.textContent = text;

    messageDiv.appendChild(textDiv);
    chatLog.appendChild(messageDiv);

    chatLog.scrollTop = chatLog.scrollHeight;
}

async function sendMessage() {
    const message = messageInput.value.trim();

    if (!message || sendButton.disabled) {
        return;
    }

    displayMessage("user", message, userName);

    messageInput.value = "";
    sendButton.disabled = true;
    sendButton.textContent = "Thinking...";

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message,
                userName: userName,
                userId: userId
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Request failed");
        }

        displayMessage("ai", data.response, "AI");

    } catch (error) {
        console.error("Chat error:", error);

        displayMessage(
            "ai",
            "Sorry, AI is unavailable. Please try again.",
            "AI"
        );
    }

    sendButton.disabled = false;
    sendButton.textContent = "Send";
    messageInput.focus();
}

sendButton.addEventListener("click", sendMessage);

messageInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        event.preventDefault();
        sendMessage();
    }
});

async function loadHistory() {
    try {
        const response = await fetch(
            "/api/history?userId=" + encodeURIComponent(userId)
        );

        if (!response.ok) {
            throw new Error("Could not load history");
        }

        const messages = await response.json();

        chatLog.innerHTML = "";

        messages.forEach(function (msg) {
            displayMessage(
                "user",
                msg.message,
                msg.user_name
            );

            displayMessage(
                "ai",
                msg.reply,
                "AI"
            );
        });

    } catch (error) {
        console.error("History error:", error);
    }
}

logoutButton.addEventListener("click", function () {
    const confirmed = confirm("Are you sure you want to logout?");

    if (!confirmed) {
        return;
    }

    localStorage.removeItem("userName");
    localStorage.removeItem("userId");

    window.location.reload();
});

if (userName) {
    openChat();
} else {
    showNameScreen();
}