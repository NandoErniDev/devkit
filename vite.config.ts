import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Populated for cloud previews so a dev server accepts the preview hostname
// without hardcoding environment-specific hosts in the repository.
const allowedHosts = (process.env.VITE_ALLOWED_HOSTS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: allowedHosts.length > 0 ? allowedHosts : undefined,
  },
  build: {
    target: "es2020",
    cssMinify: true,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
