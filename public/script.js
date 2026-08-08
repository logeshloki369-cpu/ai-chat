const nameScreen = document.getElementById("nameScreen");
const chatScreen = document.getElementById("chatScreen");

const nameInput = document.getElementById("nameInput");
const continueButton = document.getElementById("continueButton");

const welcomeText = document.getElementById("welcomeText");

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chatLog = document.getElementById("chatLog");

const logoutButton = document.getElementById("logoutButton");

let userName = localStorage.getItem("userName");

function getChatKey() {
    return "chatHistory_" + userName;
}

function getHistory() {
    return JSON.parse(
        localStorage.getItem(getChatKey()) || "[]"
    );
}

function saveHistory(history) {
    localStorage.setItem(
        getChatKey(),
        JSON.stringify(history)
    );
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

nameInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        saveName();
    }
});

function displayMessage(sender, text, name) {
    const messageDiv = document.createElement("div");

    messageDiv.className =
        sender === "user"
            ? "message userMessage"
            : "message aiMessage";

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

    displayMessage(
        "user",
        message,
        userName
    );

    const history = getHistory();

    history.push({
        sender: "user",
        text: message,
        name: userName
    });

    saveHistory(history);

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
                message: message
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error);
        }

        displayMessage(
            "ai",
            data.response,
            "AI"
        );

        const updatedHistory = getHistory();

        updatedHistory.push({
            sender: "ai",
            text: data.response,
            name: "AI"
        });

        saveHistory(updatedHistory);

    } catch (error) {
        console.error(error);

        displayMessage(
            "ai",
            "AI unavailable. Please try again.",
            "AI"
        );
    }

    sendButton.disabled = false;
    sendButton.textContent = "Send";
    messageInput.focus();
}

sendButton.addEventListener(
    "click",
    sendMessage
);

messageInput.addEventListener(
    "keydown",
    function(event) {
        if (event.key === "Enter") {
            event.preventDefault();
            sendMessage();
        }
    }
);

function loadHistory() {
    chatLog.innerHTML = "";

    const history = getHistory();

    history.forEach(function(item) {
        displayMessage(
            item.sender,
            item.text,
            item.name
        );
    });
}

logoutButton.addEventListener(
    "click",
    function() {

        localStorage.removeItem("userName");

        window.location.reload();
    }
);

if (userName) {
    openChat();
} else {
    nameScreen.style.display = "flex";
    chatScreen.style.display = "none";
}