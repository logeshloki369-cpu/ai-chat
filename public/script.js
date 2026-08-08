```javascript
const nameScreen = document.getElementById("nameScreen");
const chatScreen = document.getElementById("chatScreen");

const nameInput = document.getElementById("nameInput");
const continueButton = document.getElementById("continueButton");

const welcomeText = document.getElementById("welcomeText");

const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const chatLog = document.getElementById("chatLog");

const logoutButton = document.getElementById("logoutButton");


// =================================
// USER ID
// =================================

let userId = localStorage.getItem("userId");

if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("userId", userId);
}


// =================================
// USER NAME
// =================================

let userName = localStorage.getItem("userName");


// =================================
// OPEN CHAT
// =================================

function openChat() {

    nameScreen.style.display = "none";
    chatScreen.style.display = "flex";

    welcomeText.textContent = `Hi ${userName} 👋`;

    loadHistory();

    messageInput.focus();
}


// =================================
// SAVE NAME
// =================================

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


// =================================
// DISPLAY MESSAGE
// =================================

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


// =================================
// SEND MESSAGE
// =================================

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

            throw new Error(
                data.error || "Request failed"
            );

        }


        displayMessage(
            "ai",
            data.response,
            "AI"
        );


    } catch (error) {

        console.error(error);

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


// =================================
// SEND BUTTON
// =================================

sendButton.addEventListener(
    "click",
    sendMessage
);


// =================================
// ENTER TO SEND
// =================================

messageInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        event.preventDefault();

        sendMessage();

    }

});


// =================================
// LOAD PRIVATE HISTORY
// =================================

async function loadHistory() {

    try {

        const response = await fetch(
            `/api/history?userId=${encodeURIComponent(userId)}`
        );


        if (!response.ok) {

            throw new Error(
                "Could not load history"
            );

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

        console.error(
            "History error:",
            error
        );

    }

}


// =================================
// LOGOUT
// =================================

logoutButton.addEventListener("click", () => {

    const confirmLogout = confirm(
        "Are you sure you want to logout?"
    );


    if (!confirmLogout) {
        return;
    }


    localStorage.removeItem("userName");

    localStorage.removeItem("userId");


    window.location.reload();

});


// =================================
// START
// =================================

if (userName) {

    openChat();

} else {

    nameScreen.style.display = "flex";

    chatScreen.style.display = "none";

}
```
