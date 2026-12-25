import { readFile } from "node:fs/promises";
import path from "node:path";
import picomatch from "picomatch";

export type IgnoreMatcher = (key: string) => boolean;

export async function loadIgnore(rootDir: string): Promise<IgnoreMatcher> {
  const filePath = path.join(rootDir, ".envdriftignore");

  let content: string;
  try {
    content = await readFile(filePath, "utf8");
  } catch (error) {
    if (error instanceof Error && "code" in error && (error as NodeJS.ErrnoException).code === "ENOENT") {
      return () => false;
    }
    throw error;
  }

  const patterns = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"));

  if (patterns.length === 0) return () => false;

  const isMatch = picomatch(patterns);
  return (key: string) => isMatch(key);
}

export function filterIgnored(
  keys: Set<string>,
  isIgnored: IgnoreMatcher,
): Set<string> {
  const result = new Set<string>();
  for (const key of keys) {
    if (!isIgnored(key)) result.add(key);
  }
  return result;
}
