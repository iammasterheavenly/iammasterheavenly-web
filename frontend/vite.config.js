import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Same-origin /api calls (analytics + founder portal) go to the local FastAPI server in dev.
    // In production a Cloudflare Pages Function (functions/api/[[path]].js) does the same job.
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
  build: {
    outDir: "dist",
  },
});
