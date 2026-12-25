// Express server: it keeps just one document in memory and exposes four small API routes.
import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { answer, readDocument, speechToText, summarize, textToSpeech } from "./sarvam.js";

const app = express();
const port = Number(process.env.PORT || 5000);
let currentDocumentText = "";
let currentLanguage = "en-IN";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Read the uploaded PDF/image, then keep its text only in this server's memory.
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Choose a PDF or image first." });
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp", "image/tiff"].includes(req.file.mimetype)) {
      return res.status(400).json({ error: "Please upload a PDF, JPG, PNG, WEBP, or TIFF image." });
    }
    const text = await readDocument(req.file);
    if (!text) return res.status(422).json({ error: "No text was found in that document." });
    const result = await summarize(text);
    currentDocumentText = text;
    currentLanguage = result.language || "en-IN";
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message || "We could not read that document." });
  }
});

// Answer one question about the document currently held in memory.
app.post("/api/ask", async (req, res) => {
  try {
    if (!currentDocumentText) return res.status(400).json({ error: "Upload a document before asking a question." });
    const question = String(req.body.question || "").trim();
    if (!question) return res.status(400).json({ error: "Type or speak a question first." });
    res.json({ answer: await answer(currentDocumentText, question) });
  } catch (error) {
    res.status(500).json({ error: error.message || "We could not answer that question." });
  }
});

// Receive a browser recording and return what Saaras heard.
app.post("/api/stt", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No recording was received." });
    res.json(await speechToText(req.file));
  } catch (error) {
    res.status(500).json({ error: error.message || "We could not understand that recording." });
  }
});

// Return generated speech as a WAV file the browser can play.
app.post("/api/tts", async (req, res) => {
  try {
    const text = String(req.body.text || "").trim();
    if (!text) return res.status(400).json({ error: "There is no answer to speak." });
    const audio = await textToSpeech(text, req.body.language || currentLanguage);
    if (!audio.length) return res.status(204).end();
    res.type("audio/wav").send(audio);
  } catch (error) {
    res.status(500).json({ error: error.message || "We could not make audio for that answer." });
  }
});

app.listen(port, () => console.log(`Bolo server is ready on http://localhost:${port}`));
