import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: ["src/cli.ts"],
    format: ["esm"],
    target: "es2022",
    outDir: "dist",
    clean: true,
  },
  {
    entry: { action: "src/action.ts" },
    format: ["cjs"],
    target: "es2022",
    outDir: "dist",
    clean: false,
    outExtension: () => ({ js: ".js" }),
  },
]);
