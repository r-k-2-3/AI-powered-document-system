// Vite serves React in development and sends /api requests to Express.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: new URL(".", import.meta.url).pathname,
  plugins: [react()],
  server: { proxy: { "/api": "http://localhost:5000" } },
  build: { outDir: "dist", emptyOutDir: true },
});
