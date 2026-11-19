import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "react-native": path.resolve("src/charts/mount-host.cjs"),
      "react-native-svg": path.resolve("src/charts/mount-svg.mjs"),
    },
  },
  test: {
    environment: "node",
    setupFiles: ["src/charts/mount-host-setup.ts"],
    include: ["src/**/*.test.ts"],
    execArgv: ["--experimental-sqlite"],
  },
});
