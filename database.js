const fs = require("fs");
const path = require("path");

const dbFile = path.join(__dirname, "chat.json");

function loadMessages(userId) {
    if (!fs.existsSync(dbFile)) {
        fs.writeFileSync(dbFile, "[]");
    }

    const messages = JSON.parse(
        fs.readFileSync(dbFile, "utf8")
    );

    // Only return this user's messages
    if (!userId) {
        return [];
    }

    return messages.filter(
        (message) => message.user_id === userId
    );
}

function saveMessage(userId, userName, message, reply) {
    if (!userId) {
        throw new Error("User ID is required");
    }

    const messages = fs.existsSync(dbFile)
        ? JSON.parse(fs.readFileSync(dbFile, "utf8"))
        : [];

    messages.push({
        id: Date.now(),
        user_id: userId,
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