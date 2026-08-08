const fs = require("fs");
const path = require("path");

const dbFile = path.join(__dirname, "chat.json");

function loadMessages() {
    if (!fs.existsSync(dbFile)) {
        fs.writeFileSync(dbFile, "[]");
    }

    return JSON.parse(fs.readFileSync(dbFile, "utf8"));
}

function saveMessage(userName, message, reply) {
    const messages = loadMessages();

    messages.push({
        id: Date.now(),
        user_name: userName,
        message: message,
        reply: reply,
        created_at: new Date().toISOString()
    });

    fs.writeFileSync(
        dbFile,
        JSON.stringify(messages, null, 2)
    );
}

module.exports = {
    loadMessages,
    saveMessage
};

console.log("Chat database ready ✅");