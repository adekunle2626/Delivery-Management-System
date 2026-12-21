// tells vitest to run automatically
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    setupFiles: ["./src/tests/setup.ts"],
    environment: "node",
    testTimeout: 15000
  },
});
