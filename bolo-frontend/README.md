# Bolo frontend

This is the React and Vite website. It is a standalone folder and can be installed and started on its own.

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`. The backend must also be running at `http://localhost:5000` for upload and question features. Vite forwards `/api` requests there using `vite.config.js`.

To make a production frontend build, run `npm run build`.
