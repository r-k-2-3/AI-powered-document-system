# Bolo frontend

This is the dark themed React upload page. It uses Axios to send a selected PDF or image to the backend.

## Start the frontend

```bash
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`. Keep the backend running at `http://localhost:5001`. Axios sends requests directly to the backend, which allows the frontend through CORS.

The page checks that files are under 10 MB before sending them. The backend applies the same limit too.
