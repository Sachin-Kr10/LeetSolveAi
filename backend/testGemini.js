/* global require, process */
require("dotenv").config(); const { GoogleGenAI } = require("@google/genai"); async function main() { try { const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); const result = await ai.models.generateContent({ model: "gemini-3.5-flash-lite", contents: "Reply: Gemini connected successfully!" }); console.log(result.text); } catch (error) { console.error("Gemini Error:", error.message); } } main();

