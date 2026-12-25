import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// port 5173 is the origin the API allows (CORS_ORIGINS in the API .env)
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
