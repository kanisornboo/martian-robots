import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: [
        "src/tests/**",
        "**/*.test.ts",
        // cli.test.ts runs the CLI in a separate process, which v8 coverage
        // can't see, so counting it here would only report 0%.
        "src/cli.ts"
      ],
      reporter: ["text", "html", "lcov"],
      thresholds: {
        lines: 90,
        functions: 90,
        branches: 90,
        statements: 90
      }
    }
  }
});
