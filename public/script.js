const nameScreen = document.getElementById("nameScreen");
const chatScreen = document.getElementById("chatScreen");

const nameInput = document.getElementById("nameInput");
const continueButton = document.getElementById("continueButton");

const welcomeText = document.getElementById("welcomeText");

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chatLog = document.getElementById("chatLog");

let userName = localStorage.getItem("userName");


// -------------------------
// NAME SCREEN
// -------------------------

function openChat() {
    nameScreen.style.display = "none";
    chatScreen.style.display = "flex";

    welcomeText.textContent = `Hi ${userName} 👋`;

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

nameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        saveName();
    }
});


// -------------------------
// CHAT
// -------------------------

function displayMessage(sender, text, name = "") {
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
                userName: userName
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Request failed");
        }

        displayMessage("ai", data.response, "AI");

    } catch (error) {

        console.error(error);

        displayMessage(
            "ai",
            "Sorry, AI is unavailable. Please try again.",
            "AI"
        );

    } finally {

        sendButton.disabled = false;
        sendButton.textContent = "Send";
        messageInput.focus();

    }
}


sendButton.addEventListener("click", sendMessage);


messageInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        event.preventDefault();

        sendMessage();

    }

});


// -------------------------
// LOAD SHARED HISTORY
// -------------------------

async function loadHistory() {

    try {

        const response = await fetch("/api/history");

        if (!response.ok) {
            throw new Error("Could not load history");
        }

        const messages = await response.json();

        chatLog.innerHTML = "";

        messages.forEach((msg) => {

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


// -------------------------
// START
// -------------------------

if (userName) {

    openChat();

} else {

    nameScreen.style.display = "flex";
    chatScreen.style.display = "none";

}