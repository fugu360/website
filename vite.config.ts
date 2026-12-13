import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    // Restrict dev server to localhost to reduce LAN exposure during development.
    host: "127.0.0.1",
    port: 8080,
    hmr: {
      overlay: false,
    },
    // Forward chat requests to the local chat server (npm run chat).
    proxy: {
      "/api": "http://127.0.0.1:3001",
    },
  },
  plugins: [react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
