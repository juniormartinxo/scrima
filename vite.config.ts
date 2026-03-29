import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import PinyVite from '@pinegrow/piny-vite' // <-- import the plugin

export default defineConfig({
  plugins: [
    react(), 
    tailwindcss(),
    PinyVite()  // <-- add the plugin to the plugins array
  ],
  clearScreen: false,
  envPrefix: ["VITE_", "TAURI_"],
  server: {
    port: 1420,
    strictPort: true,
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  build: {
    target: "es2020",
    sourcemap: Boolean(process.env.TAURI_DEBUG),
  },
});
