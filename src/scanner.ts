import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadIgnore, filterIgnored } from "./ignore.js";
import { parseEnvExample } from "./parsers/env-example.js";
import { computeDrift, type Drift } from "./report.js";
import { scanCode } from "./parsers/code.js";

export { scanCode } from "./parsers/code.js";
export { loadIgnore } from "./ignore.js";

export async function scanDrift(rootDir: string): Promise<Drift> {
  const exampleKeys = await scanEnvExample(rootDir);
  const codeMatches = await scanCode(rootDir);
  const isIgnored = await loadIgnore(rootDir);
  const codeKeys = filterIgnored(
    new Set(codeMatches.map((match) => match.key)),
    isIgnored,
  );
  return computeDrift(codeKeys, filterIgnored(exampleKeys, isIgnored));
}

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
