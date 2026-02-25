import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Todas las peticiones a /api se redirigen al backend Django
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
