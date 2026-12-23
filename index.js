import express from "express";
import dotenv from "dotenv";
import fs from "fs-extra";
import path from "path";
import multer from "multer";
import mammoth from "mammoth";
import cors from "cors";
import * as archiver from "archiver";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ======================================
// CORS CONFIGURATION
// ======================================

app.use(cors({
    origin: "https://krishnasaiwebdev.github.io",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
}));

// ======================================
// GEMINI CONFIGURATION
// ======================================

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const MODEL = "gemini-3.5-flash-lite";

const generatedDir = path.join(__dirname, "generated");

await fs.ensureDir(generatedDir);

// ======================================
// BASIC MIDDLEWARE
// ======================================

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

app.use(express.static(path.join(__dirname, "public")));
app.use("/generated", express.static(generatedDir));

// ======================================
// FILE UPLOAD CONFIGURATION
// ======================================

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 8
    },

    fileFilter: (req, file, callback) => {

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "application/pdf",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "text/plain"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new Error(
                    "Unsupported file: " + file.originalname +
                    ". Upload an image, PDF, DOCX or TXT file."
                )
            );
        }

        callback(null, true);
    }
});

// ======================================
// UPLOAD MIDDLEWARE
// ======================================

function uploadFiles(req, res, next) {

    upload.array("files", 8)(req, res, (error) => {

        if (error) {
            console.error("UPLOAD ERROR:", error);

            return res.status(400).json({
                error: error.code === "LIMIT_FILE_SIZE"
                    ? "Each file must be 10 MB or smaller."
                    : error.code === "LIMIT_FILE_COUNT"
                        ? "Maximum 8 files allowed."
                        : error.message || "File upload failed."
            });
        }

        req.body = req.body || {};
        req.files = req.files || [];

        next();
    });
}

// ======================================
// DOCUMENT TEXT EXTRACTION
// ======================================

async function extractDocumentText(file) {

    const extension = path.extname(file.originalname).toLowerCase();

    if (extension === ".txt") {
        return file.buffer.toString("utf8");
    }

    if (extension === ".pdf") {
        const result = await pdf(file.buffer);
        return result.text || "";
    }

    if (extension === ".docx") {
        const result = await mammoth.extractRawText({
            buffer: file.buffer
        });

        return result.value || "";
    }

    if (extension === ".doc") {
        throw new Error(
            "Old DOC files are not supported. Please upload DOCX or PDF."
        );
    }

    return "";
}

// ======================================
// GEMINI FILE PROCESSING
// ======================================

async function processFiles(files = []) {

    const parts = [];
    const documentContents = [];

    for (const file of files) {

        if (file.mimetype.startsWith("image/")) {

            parts.push({
                inlineData: {
                    mimeType: file.mimetype,
                    data: file.buffer.toString("base64")
                }
            });

            parts.push({
                text: `Uploaded image: ${file.originalname}. Analyze this image and use it when appropriate.`
            });

        } else {

            const text = await extractDocumentText(file);

            documentContents.push(
                `DOCUMENT: ${file.originalname}\n${text.slice(0, 30000)}`
            );
        }
    }

    if (documentContents.length > 0) {

        parts.push({
            text:
                "UPLOADED DOCUMENT CONTENT:\n\n" +
                documentContents.join("\n\n")
        });
    }

    return parts;
}

// ======================================
// CHAT MESSAGE NORMALIZATION
// ======================================

function getChatMessages(body) {

    let messages = body.messages;

    if (typeof messages === "string") {

        try {
            messages = JSON.parse(messages);
        } catch {
            throw new Error("Invalid chat message format.");
        }
    }

    if (!Array.isArray(messages) && typeof body.message === "string") {

        messages = [{
            role: "user",
            content: body.message
        }];
    }

    if (!Array.isArray(messages)) {
        messages = [];
    }

    return messages;
}

// ======================================
// GEMINI AI CHAT
// ======================================

app.post("/api/chat", uploadFiles, async (req, res) => {

    try {

        const messages = getChatMessages(req.body);

        if (messages.length === 0 && req.files.length === 0) {

            return res.status(400).json({
                error: "Enter a message or attach a file."
            });
        }

        const history = messages.slice(-12).map(message => {

            return {
                role: message.role === "assistant" ||
                    message.role === "model"
                    ? "model"
                    : "user",

                parts: [{
                    text: String(
                        message.content || message.message || ""
                    ).slice(0, 5000)
                }]
            };
        });

        if (history.length === 0) {

            history.push({
                role: "user",
                parts: [{
                    text: "Please analyze the uploaded file and explain its contents."
                }]
            });
        }

        const latestMessage = history[history.length - 1];

        const fileParts = await processFiles(req.files);

        latestMessage.parts.push(...fileParts);

        const response = await ai.models.generateContent({

            model: MODEL,

            contents: history,

            config: {
                systemInstruction:
                    "You are Krishna, a friendly AI assistant. Help users with coding, education, websites, images, uploaded documents and general questions. Analyze uploaded photos and read provided document content. Give clear and useful answers."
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

// ======================================
// GEMINI WEBSITE BUILDER
// ======================================

app.post("/api/build", uploadFiles, async (req, res) => {

    let location;

    try {

        const prompt = req.body?.prompt || "";

        if (typeof prompt !== "string" || !prompt.trim()) {

            return res.status(400).json({
                error: "Describe your website."
            });
        }

        const files = req.files || [];

        const fileParts = await processFiles(files);

        const documentInformation = fileParts
            .filter(part => part.text)
            .map(part => part.text)
            .join("\n\n");

        const imageParts = fileParts.filter(part => part.inlineData);

        const folder = "website-" + Date.now();

        location = path.join(generatedDir, folder);

        await fs.ensureDir(location);

        // ======================================
        // SAVE UPLOADED IMAGES
        // ======================================

        const assetsDir = path.join(location, "assets");

        const imageReferences = [];

        for (const file of files) {

            if (!file.mimetype.startsWith("image/")) {
                continue;
            }

            await fs.ensureDir(assetsDir);

            const safeName = path.basename(file.originalname)
                .replace(/[^a-zA-Z0-9._-]/g, "_");

            const uniqueName =
                Date.now() + "-" +
                imageReferences.length + "-" +
                safeName;

            await fs.writeFile(
                path.join(assetsDir, uniqueName),
                file.buffer
            );

            imageReferences.push({
                original: file.originalname,
                path: "assets/" + uniqueName
            });
        }

        // ======================================
        // ASK GEMINI TO GENERATE WEBSITE
        // ======================================

        const response = await ai.models.generateContent({

            model: MODEL,

            contents: [
                {
                    role: "user",

                    parts: [

                        {
                            text: `
Create a complete responsive website using HTML, CSS and JavaScript.

USER REQUEST:
${prompt.slice(0, 4000)}

UPLOADED DOCUMENT INFORMATION:
${documentInformation.slice(0, 30000)}

UPLOADED IMAGE FILES:
${JSON.stringify(imageReferences)}

IMPORTANT IMAGE RULES:
- Use uploaded images where appropriate.
- Reference images using their exact relative paths.
- Example: assets/image-name.jpg
- Do not use local computer paths.
- Do not invent image filenames.
- If a user uploads a product image, use it as a product image when appropriate.

Return ONLY valid JSON in this format:

{
    "html": "complete HTML",
    "css": "complete CSS",
    "js": "complete JavaScript"
}

RULES:
- Make the website professional and responsive.
- Use separate CSS and JavaScript.
- Include working frontend interactions.
- Link CSS using style.css.
- Link JavaScript using script.js.
- Do not include markdown fences.
- Do not include API keys.
`
                        },

                        ...imageParts
                    ]
                }
            ]
        });

        // ======================================
        // READ GEMINI RESPONSE
        // ======================================

        const result = (response.text || "")
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/, "")
            .trim();

        const start = result.indexOf("{");
        const end = result.lastIndexOf("}");

        if (start === -1 || end === -1) {
            throw new Error("Invalid website response from AI.");
        }

        const website = JSON.parse(
            result.slice(start, end + 1)
        );

        if (
            typeof website.html !== "string" ||
            typeof website.css !== "string" ||
            typeof website.js !== "string"
        ) {
            throw new Error("Website files are incomplete.");
        }

        // ======================================
        // SAVE GENERATED WEBSITE FILES
        // ======================================

        await Promise.all([

            fs.writeFile(
                path.join(location, "index.html"),
                website.html
            ),

            fs.writeFile(
                path.join(location, "style.css"),
                website.css
            ),

            fs.writeFile(
                path.join(location, "script.js"),
                website.js
            )

        ]);

        // ======================================
        // CREATE WEBSITE ZIP FILE
        // ======================================

        const zipPath = path.join(
            generatedDir,
            `${folder}.zip`
        );

        await new Promise((resolve, reject) => {

            const output = fs.createWriteStream(zipPath);

            const archive = archiver("zip", {
                zlib: { level: 9 }
            });

            output.on("close", resolve);
            output.on("error", reject);

            archive.on("error", reject);

            archive.pipe(output);

            archive.directory(location, false);

            archive.finalize();

        });

        // ======================================
        // GENERATED FILES
        // ======================================

        const generatedFiles = [
            "index.html",
            "style.css",
            "script.js",
            ...imageReferences.map(item => item.path)
        ];

        // ======================================
        // SEND RESULT TO FRONTEND
        // ======================================

        res.json({

            message: "Website created successfully!",

            preview:
                `https://krishna-ai-agent.onrender.com/generated/${folder}/index.html`,

            download:
                `https://krishna-ai-agent.onrender.com/generated/${folder}.zip`,

            files: generatedFiles

        });

    } catch (error) {

        console.error("BUILDER ERROR:", error);

        res.status(500).json({
            error: error.message || "Website generation failed."
        });
    }
});

// ======================================
// GENERAL ERROR HANDLER
// ======================================

app.use((error, req, res, next) => {

    console.error("SERVER ERROR:", error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).json({
        error: error.message || "Something went wrong."
    });
});

// ======================================
// START SERVER
// ======================================

app.listen(PORT, "0.0.0.0", () => {

    console.log(
        `KRISHNA WILL GUIDE YOU running on port ${PORT}`
    );

});