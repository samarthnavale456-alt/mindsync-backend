// IMPORTS
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

// INIT
const app = express();
const PORT = 3000;

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// CHECK API KEY
console.log("API KEY:", process.env.API_KEY ? "Loaded ✅" : "Missing ❌");

// INIT GEMINI
const ai = new GoogleGenAI({
  apiKey: process.env.API_KEY
});

// RATE LIMIT CONTROL
let lastCallTime = 0;

app.get("/", (req, res) => {
    res.send("🚀Mindsync API is running!");
});

// ROUTE
app.post("/chat", async (req, res) => {
  try {
    const now = Date.now();

    // ⛔ Prevent too fast requests (fix 429)
    if (now - lastCallTime < 2000) {
      return res.json({ reply: "⏳ Please wait a moment..." });
    }

    lastCallTime = now;

    const userMessage = req.body.message;

    if (!userMessage) {
      return res.status(400).json({ reply: "No message provided" });
    }

    // GEMINI CALL
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: userMessage,
    });

    res.json({ reply: response.text });

  } catch (error) {
    console.error("❌ FULL ERROR:", error);

    // Handle rate limit specifically
    if (error.status === 429) {
      return res.json({ reply: "⚠️ Too many requests. Slow down!" });
    }

    res.status(500).json({ reply: "AI Error" });
  }
});

// START SERVER
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});