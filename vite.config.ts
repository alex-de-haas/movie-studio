import { defineConfig } from "vite";
import { launchModeBootstrapScript } from "@hosty-sdk/app";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react(), { name: "hosty-launch-bootstrap", transformIndexHtml: () => [{ tag: "script", children: launchModeBootstrapScript, injectTo: "head-prepend" }] }],
  server: { proxy: { "/api": `http://127.0.0.1:${process.env.STUDIO_API_PORT || 4173}`, "/health": `http://127.0.0.1:${process.env.STUDIO_API_PORT || 4173}` } },
  resolve: {
    alias: {
      "@": path.resolve("./src")
    }
  }
});
