import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    server: { deps: { external: [/\/server\/.*\.mjs/] } },
    include: ["src/**/*.test.ts", "docs/design/*.test.js"]
  }
});
