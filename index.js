
import express from "express";
import dotenv from "dotenv";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Let's Talk running on port ${PORT}`);
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const generatedDir = path.join(__dirname, "generated");

await fs.ensureDir(generatedDir);

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/generated", express.static(generatedDir));

// GEMINI AI CHAT
app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Enter a message." });
    }

    const history = messages.slice(-12).map(message => {
      const role = message.role === "assistant" ? "model" : "user";

      return {
        role,
        parts: [{ text: String(message.content).slice(0, 5000) }]
      };
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: history,
      config: {
        systemInstruction:
          "You are Krishna, a friendly AI assistant. Help users with coding, education, websites and general questions. Give clear answers."
      }
    });

    res.json({
      answer: response.text || "No response received."
    });

  } catch (error) {
    console.error("CHAT ERROR:", error);

    res.status(500).json({
      error: error.message || "Gemini chat failed."
    });
  }
});

// GEMINI WEBSITE BUILDER
app.post("/api/build", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Describe your website." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
Create a complete responsive website using HTML, CSS and JavaScript.

User request: ${prompt.slice(0, 4000)}

Return ONLY valid JSON:
{
  "html": "complete HTML",
  "css": "complete CSS",
  "js": "complete JavaScript"
}

Rules:
- Make the website professional and responsive.
- Use separate CSS and JavaScript.
- Include working frontend interactions.
- Do not include markdown fences.
- Do not include API keys.
`
    });

    const result = response.text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const start = result.indexOf("{");
    const end = result.lastIndexOf("}");

    if (start === -1 || end === -1) {
      throw new Error("Invalid website response from AI.");
    }

    const website = JSON.parse(result.slice(start, end + 1));

    if (
      typeof website.html !== "string" ||
      typeof website.css !== "string" ||
      typeof website.js !== "string"
    ) {
      throw new Error("Website files are incomplete.");
    }

    const folder = "website-" + Date.now();
    const location = path.join(generatedDir, folder);

    await fs.ensureDir(location);

    await Promise.all([
      fs.writeFile(path.join(location, "index.html"), website.html),
      fs.writeFile(path.join(location, "style.css"), website.css),
      fs.writeFile(path.join(location, "script.js"), website.js)
    ]);

    res.json({
      message: "Website created successfully!",
      preview: `/generated/${folder}/index.html`,
      files: ["index.html", "style.css", "script.js"]
    });

  } catch (error) {
    console.error("BUILDER ERROR:", error);

    res.status(500).json({
      error: error.message || "Website generation failed."
    });
  }
});

app.listen(PORT, () => {
  console.log(`KRISHNA WILL GUIDE YOU running at http://localhost:${PORT}`);
});


