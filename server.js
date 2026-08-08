require("dotenv").config();

const express = require("express");
const path = require("path");
const { GoogleGenAI } = require("@google/genai");
const { saveMessage, loadMessages } = require("./database");

const app = express();
const PORT = 5000;

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
    try {
        const message = req.body.message;
        const userName = req.body.userName || "User";

        if (!message || !message.trim()) {
            return res.status(400).json({
                error: "Message is required"
            });
        }

        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: message
        });

        const reply = response.text || "No response from Gemini";

        // Save chat to database
        saveMessage(userName, message, reply);

        res.json({
            response: reply
        });

    } catch (error) {
        console.error("Gemini API Error:", error);

        res.status(500).json({
            error: "AI is temporarily unavailable. Please try again."
        });
    }
});

// Get saved chat history
app.get("/api/history", (req, res) => {
    try {
        const messages = loadMessages();

        res.json(messages);
    } catch (error) {
        console.error("History Error:", error);

        res.status(500).json({
            error: "Could not load chat history."
        });
    }
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
    console.log(`AI Chat running at http://127.0.0.1:${PORT}`);
});