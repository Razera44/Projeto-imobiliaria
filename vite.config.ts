import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  build: { manifest: true },
  plugins: [react(), tailwind()],
  server: { allowedHosts: [".preview.chatgpt.site"] },
  preview: { allowedHosts: [".preview.chatgpt.site"] },
  test: { environment: "jsdom", include: ["tests/**/*.test.tsx"] },
});
