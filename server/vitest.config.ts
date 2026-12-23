import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    setupFiles: ["./src/tests/setup.ts"],
    environment: "node",
    testTimeout: 15000,
    include: ["src/tests/**/*.test.ts"],
    fileParallelism: false,
  },
});
