# Bolo

Bolo is a small document keeper you can talk to. Upload a PDF or image, get a short summary and key facts, then ask questions by typing or speaking.

## What is in the folder?

- `client/` is the React page and its plain CSS.
- `server/` is the Express API. `sarvam.js` is the only file that calls Sarvam.
- The backend keeps the current document text in one in-memory variable. Restarting the server or uploading a new document replaces it; nothing is saved to a database.

## Setup

You need Node.js 20 or newer and a Sarvam API key for real document, chat, and speech features.

1. Open a terminal in the `bolo` folder.
2. Install the packages:

   ```bash
   npm install
   ```

3. Make your local environment file:

   ```bash
   cp .env.example .env
   ```

4. Open `.env` and add your key after `SARVAM_API_KEY=`. Keep this file private. The key stays on the backend and is never sent to React.
5. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

6. Open the local address Vite prints in the terminal (usually `http://localhost:5173`).

## Try without a Sarvam key

Set this in `.env`:

```env
MOCK_MODE=true
```

Restart `npm run dev`. The app will show sample document information and sample answers without calling Sarvam. Microphone transcription uses a sample question in mock mode. For audio playback in mock mode, the browser's built-in speech feature is used.

Turn mock mode off for real calls:

```env
MOCK_MODE=false
```

## API routes

- `POST /api/upload` — multipart form field `file`; reads a PDF or image, summarizes it, and returns `{ summary, keyFacts, language }`.
- `POST /api/ask` — JSON `{ "question": "..." }`; returns `{ answer }` for the current document.
- `POST /api/stt` — multipart form field `audio`; returns `{ text, language }`.
- `POST /api/tts` — JSON `{ "text": "...", "language": "en-IN" }`; returns WAV audio.

Document and recording uploads are limited to 20 MB by the server. Sarvam Document AI Parse currently reads up to 20 pages per request. The microphone uses the browser's MediaRecorder and needs microphone permission; browsers may require HTTPS outside localhost.

## Sarvam documentation used

- [Document AI Parse](https://docs.sarvam.ai/doc-ai/parse/overview)
- [Sarvam 105B chat completions](https://docs.sarvam.ai/api-reference/chat/chat-completions-v2)
- [Saaras speech to text](https://docs.sarvam.ai/api-reference/speech-to-text/transcribe)
- [Bulbul text to speech](https://docs.sarvam.ai/api-reference/text-to-speech/convert)
- [Official JavaScript SDK](https://docs.sarvam.ai/api/getting-started/sdks)

## Things to fill in or check

- Add your Sarvam API key to `.env` to use the real services.
- The starter sends `en-IN` as the Document AI parse language. Change this in `server/sarvam.js` if you want to tell Document AI a different document language.
- Check the `bulbul:v4-flash` voice and language choices in your Sarvam account if you want to customize the spoken voice.
- Keep questions and uploaded files within Sarvam's documented size, page, and audio duration limits.
