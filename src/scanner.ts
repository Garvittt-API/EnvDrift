import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseEnvExample } from "./parsers/env-example.js";

export { scanCode } from "./parsers/code.js";

export async function scanEnvExample(rootDir: string): Promise<Set<string>> {
  const filePath = path.join(rootDir, ".env.example");

  try {
    const content = await readFile(filePath, "utf8");
    return parseEnvExample(content);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return new Set();
    }
    throw error;
  }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}
