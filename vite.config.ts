import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// When the backend is ready, set VITE_API_BASE_URL and VITE_USE_MOCKS=false in .env
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true },
});
