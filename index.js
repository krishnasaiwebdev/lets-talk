import express from "express";
import dotenv from "dotenv";
import fs from "fs-extra";
import path from "path";
import multer from "multer";
import mammoth from "mammoth";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Keep your existing Gemini model setting
const MODEL = "gemini-3.5-flash-lite";

const generatedDir = path.join(__dirname, "generated");

await fs.ensureDir(generatedDir);

app.use(express.json({ limit: "1mb" }));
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
            "application/msword",
            "text/plain"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new Error("Unsupported file type: " + file.originalname)
            );
        }

        callback(null, true);
    }
});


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
        return result.text;
    }

    if (extension === ".docx") {
        const result = await mammoth.extractRawText({
            buffer: file.buffer
        });

        return result.value;
    }

    if (extension === ".doc") {
        throw new Error(
            "Old .doc files are not supported. Please upload DOCX or PDF."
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

        const extension = path.extname(file.originalname).toLowerCase();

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
            text: "UPLOADED DOCUMENT CONTENT:\n\n" +
                documentContents.join("\n\n")
        });
    }

    return parts;
}


// ======================================
// ERROR HANDLER FOR UPLOADS
// ======================================

function handleUploadError(error, res) {

    if (!error) return false;

    console.error("UPLOAD ERROR:", error);

    res.status(400).json({
        error: error.code === "LIMIT_FILE_SIZE"
            ? "Each file must be 10 MB or smaller."
            : error.code === "LIMIT_FILE_COUNT"
                ? "Maximum 8 files allowed."
                : error.message || "File upload failed."
    });

    return true;
}


// ======================================
// GEMINI AI CHAT
// ======================================

app.post(
    "/api/chat",
    upload.array("files", 8),
    async (req, res) => {

        try {

            const messages = JSON.parse(req.body.messages || "[]");

            if (!Array.isArray(messages) || messages.length === 0) {
                return res.status(400).json({
                    error: "Enter a message."
                });
            }

            const history = messages.slice(-12).map(message => {

                return {
                    role: message.role === "assistant" ? "model" : "user",

                    parts: [{
                        text: String(message.content).slice(0, 5000)
                    }]
                };
            });

            const latestMessage = history[history.length - 1];

            const fileParts = await processFiles(req.files || []);

            latestMessage.parts.push(...fileParts);

            const response = await ai.models.generateContent({

                model: MODEL,

                contents: history,

                config: {
                    systemInstruction:
                        "You are Krishna, a friendly AI assistant. Help users with coding, education, websites, images, uploaded documents and general questions. Analyze uploaded photos and read provided document content. Give clear answers."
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
    }
);


// ======================================
// GEMINI WEBSITE BUILDER
// ======================================

app.post(
    "/api/build",
    upload.array("files", 8),
    async (req, res) => {
        try {

            const prompt = req.body?.prompt || "";

            if (!prompt || typeof prompt !== "string") {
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

            const location = path.join(generatedDir, folder);

            await fs.ensureDir(location);

            // SAVE UPLOADED IMAGES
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
                    Date.now() + "-" + imageReferences.length + "-" + safeName;

                await fs.writeFile(
                    path.join(assetsDir, uniqueName),
                    file.buffer
                );

                imageReferences.push({
                    original: file.originalname,
                    path: "assets/" + uniqueName
                });
            }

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
- Use the uploaded images in the website where appropriate.
- Reference images using their exact relative paths, such as assets/image-name.jpg.
- Do not use local computer paths.
- Do not invent image filenames.
- If a user uploads a product image, use it as a product image when appropriate.

Return ONLY valid JSON:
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

            const generatedFiles = [
                "index.html",
                "style.css",
                "script.js",
                ...imageReferences.map(item => item.path)
            ];

            res.json({

                message: "Website created successfully!",

                preview: `/generated/${folder}/index.html`,

                files: generatedFiles

            });

        } catch (error) {

            console.error("BUILDER ERROR:", error);

            res.status(500).json({
                error: error.message || "Website generation failed."
            });
        }
    }
);


// ======================================
// START SERVER - ONLY ONCE
// ======================================

app.listen(PORT, "0.0.0.0", () => {

    console.log(
        `KRISHNA WILL GUIDE YOU running on port ${PORT}`
    );

});