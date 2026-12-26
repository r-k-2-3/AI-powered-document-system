// All Sarvam API work lives in this file. The SDK reads the secret only on the server.
import "dotenv/config";
import { SarvamAIClient } from "sarvamai";
import unzipper from "unzipper";
import { answerPrompt, summaryPrompt } from "./prompts.js";

const MOCK_MODE = process.env.MOCK_MODE === "true";
const TERMINAL_STATES = new Set(["completed", "partially_completed", "failed", "rejected"]);
const client = MOCK_MODE ? null : new SarvamAIClient({
  apiSubscriptionKey: process.env.SARVAM_API_KEY,
  timeoutInSeconds: 60,
  maxRetries: 1,
});

// Make one Sarvam 105B chat request and return its text.
async function chat(prompt) {
  const result = await client.chat.completions({
    model: "sarvam-105b",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1200,
    reasoning_effort: "low",
  });
  return result.choices?.[0]?.message?.content ?? "";
}

// Submit a document to Sarvam Vision, poll the job, then read its Markdown ZIP.
export async function readDocument(file) {
  if (MOCK_MODE) {
    return `Sample document for Bolo. The project is called Project Sunrise. It starts on 12 March 2025 and has a budget of ₹50,000. The project lead is Asha Rao. Its goal is to build a community garden.`;
  }

  const uploadedFile = new File([file.buffer], file.originalname, { type: file.mimetype });
  const job = await client.docAi.parse({
    file: [uploadedFile],
    language: "en-IN",
    output_format: "md",
  });

  const deadline = Date.now() + 3 * 60 * 1000;
  let status;
  do {
    status = await client.docAi.getStatus(job.job_id);
    if (TERMINAL_STATES.has(status.status)) break;
    if (Date.now() >= deadline) throw new Error("Document reading took too long. Please try again.");
    await new Promise((resolve) => setTimeout(resolve, 3000));
  } while (true);

  if (!["completed", "partially_completed"].includes(status.status)) {
    throw new Error(`Sarvam could not read this document (${status.status}).`);
  }

  const download = await client.docAi.getDownloadUrl(job.job_id);
  const response = await fetch(download.url);
  if (!response.ok) throw new Error("Could not download the document text from Sarvam.");
  const zipBuffer = Buffer.from(await response.arrayBuffer());
  const zip = await unzipper.Open.buffer(zipBuffer);
  const markdownFile = zip.files.find((entry) => entry.path.endsWith(".md") && entry.type === "File");
  if (!markdownFile) throw new Error("Sarvam returned no readable text for this document.");
  return (await markdownFile.buffer()).toString("utf8").trim();
}

// Ask Sarvam 105B for a short summary and a few document facts.
export async function summarize(text) {
  if (MOCK_MODE) {
    return {
      summary: "Project Sunrise will build a community garden. It begins on 12 March 2025 with a budget of ₹50,000, led by Asha Rao.",
      keyFacts: [
        { label: "Project", value: "Project Sunrise" },
        { label: "Start date", value: "12 March 2025" },
        { label: "Budget", value: "₹50,000" },
        { label: "Project lead", value: "Asha Rao" },
      ],
      language: "en-IN",
    };
  }
  const raw = await chat(summaryPrompt(text));
  const jsonText = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  const result = JSON.parse(jsonText);
  return {
    summary: String(result.summary || "Summary is not available."),
    keyFacts: Array.isArray(result.keyFacts) ? result.keyFacts : [],
    language: String(result.language || "en-IN"),
  };
}

// Answer a question using only the current document text.
export async function answer(text, question) {
  if (MOCK_MODE) {
    if (/budget/i.test(question)) return "The budget is ₹50,000.";
    if (/lead|who/i.test(question)) return "The project lead is Asha Rao.";
    return "I could not find this in your document.";
  }
  return (await chat(answerPrompt(text, question))).trim();
}

// Transcribe a short browser recording with Saaras v4.
export async function speechToText(audio) {
  if (MOCK_MODE) return { text: "What is the project budget?", language: "en-IN" };
  const file = new File([audio.buffer], audio.originalname || "recording.webm", {
    type: audio.mimetype || "audio/webm",
  });
  const result = await client.speechToText.transcribe({ file, model: "saaras:v4", mode: "transcribe" });
  return { text: result.transcript, language: result.language_code || "en-IN" };
}

// Generate WAV audio with Bulbul v4 Flash and return the audio bytes.
export async function textToSpeech(text, language) {
  if (MOCK_MODE) return Buffer.alloc(0);
  const result = await client.textToSpeech.convert({
    text: text.slice(0, 2500),
    language_code: language || "en-IN",
    model: "bulbul:v4-flash",
  });
  return Buffer.from(result.audios.join(""), "base64");
}
