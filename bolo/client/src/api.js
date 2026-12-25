// These helpers talk to our own Express API. Sarvam's key never reaches this file.
async function readResponse(response) {
  if (response.status === 204) return null;
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || "Something went wrong. Please try again.");
  }
  return response;
}

// Upload one selected PDF or image and return the summary data.
export async function uploadDocument(file) {
  const form = new FormData();
  form.append("file", file);
  const response = await readResponse(await fetch("/api/upload", { method: "POST", body: form }));
  return response.json();
}

// Send a typed or transcribed question to the backend.
export async function askQuestion(question) {
  const response = await readResponse(await fetch("/api/ask", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }),
  }));
  return response.json();
}

// Send recorded microphone audio to the backend for transcription.
export async function transcribeAudio(blob) {
  const form = new FormData();
  form.append("audio", blob, "recording.webm");
  const response = await readResponse(await fetch("/api/stt", { method: "POST", body: form }));
  return response.json();
}

// Ask the backend to turn the answer into playable audio.
export async function getAnswerAudio(text, language) {
  const response = await readResponse(await fetch("/api/tts", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, language }),
  }));
  return response ? response.blob() : null;
}
