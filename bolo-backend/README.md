# Bolo backend

This is Bolo's standalone Express API. It keeps the current document text in memory only.

## Run the backend

```bash
npm install
cp .env.example .env
```

Add your Sarvam API key to `.env`, then start the API:

```bash
npm run dev
```

It listens on `http://localhost:5000`. Keep this terminal open while using the frontend.

To try sample responses without a key, set `MOCK_MODE=true` in `.env` and restart the server. In mock mode, the frontend uses browser speech for playback.

## API

- `POST /api/upload` — multipart field `file`; returns `{ summary, keyFacts, language }`.
- `POST /api/ask` — JSON `{ "question": "..." }`; returns `{ answer }`.
- `POST /api/stt` — multipart field `audio`; returns `{ text, language }`.
- `POST /api/tts` — JSON `{ "text": "...", "language": "en-IN" }`; returns WAV audio.

Uploads are limited to 20 MB. Document AI Parse accepts up to 20 pages per request.

The Sarvam API key stays in this backend folder and is never sent to the frontend. The document text is not saved after the server stops.
