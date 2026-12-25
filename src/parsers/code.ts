import { readFile } from "node:fs/promises";
import path from "node:path";
import { globby } from "globby";

export type CodeMatch = { key: string; file: string; line: number };

const SCAN_PATTERN = "**/*.{ts,tsx,js,jsx,mjs,cjs,py,sh,bash,yml,yaml}";

const IGNORE_PATTERNS = [
  "**/node_modules/**",
  "**/dist/**",
  "**/.git/**",
  "**/.next/**",
  "**/build/**",
  "**/coverage/**",
  "**/.venv/**",
  "**/venv/**",
  "**/*.test.*",
  "**/*.spec.*",
  "**/tests/**",
  "**/__tests__/**",
  "**/examples/**",
];

const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

export async function scanCode(rootDir: string): Promise<CodeMatch[]> {
  const files = await globby(SCAN_PATTERN, {
    cwd: rootDir,
    ignore: IGNORE_PATTERNS,
    gitignore: false,
  });
  files.sort((left, right) => left.localeCompare(right));

  const groups = await Promise.all(
    files.map(async (file) => {
      const content = await readFile(path.join(rootDir, file), "utf8");
      return scanSource(file, content);
    }),
  );

  return groups.flat();
}

function scanSource(file: string, content: string): CodeMatch[] {
  const matches: CodeMatch[] = [];
  const extension = path.posix.extname(file);
  const shell = extension === ".sh" || extension === ".bash";
  const yaml = extension === ".yml" || extension === ".yaml";
  const lines = content.split(/\r?\n/);

  let environmentIndent: number | null = null;
  let childIndent: number | null = null;

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index] ?? "";
    const lineNumber = index + 1;
    const trimmed = line.trim();

    if (trimmed.startsWith("#") || trimmed.startsWith("//")) continue;

    if (yaml) {
      const indent = leadingWhitespace(line);
      if (environmentIndent !== null && trimmed !== "" && indent <= environmentIndent) {
        environmentIndent = null;
        childIndent = null;
      }

      const inline = trimmed.match(/^environment:\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:#.*)?$/);
      if (inline) {
        pushKey(matches, inline[1], file, lineNumber);
        environmentIndent = null;
        childIndent = null;
      } else if (/^environment:\s*(?:#.*)?$/.test(trimmed)) {
        environmentIndent = indent;
        childIndent = null;
      } else if (environmentIndent !== null && trimmed !== "" && indent > environmentIndent) {
        if (childIndent === null) childIndent = indent;
        if (indent === childIndent) {
          pushKey(matches, matchSimpleYamlKey(trimmed), file, lineNumber);
        }
      }
    }

    for (const key of matchRuntimeKeys(line)) {
      pushKey(matches, key, file, lineNumber);
    }

    if (shell) {
      for (const key of matchShellKeys(line)) {
        pushKey(matches, key, file, lineNumber);
      }
    }
  }

  return matches;
}

function matchRuntimeKeys(line: string): string[] {
  return [
    ...collect(line, /process\.env\.([A-Za-z_][A-Za-z0-9_]*)/g, 1),
    ...collect(line, /process\.env\[\s*(['"])([A-Za-z_][A-Za-z0-9_]*)\1\s*\]/g, 2),
    ...collect(line, /import\.meta\.env\.([A-Za-z_][A-Za-z0-9_]*)/g, 1),
    ...collect(line, /os\.environ\[\s*(['"])([A-Za-z_][A-Za-z0-9_]*)\1\s*\]/g, 2),
    ...collect(line, /os\.environ\.get\(\s*(['"])([A-Za-z_][A-Za-z0-9_]*)\1/g, 2),
    ...collect(line, /os\.getenv\(\s*(['"])([A-Za-z_][A-Za-z0-9_]*)\1/g, 2),
  ];
}

function matchShellKeys(line: string): string[] {
  return [
    ...collect(line, /\$\{([A-Za-z_][A-Za-z0-9_]*)/g, 1),
    ...collect(line, /(?<!\{)\$([A-Za-z_][A-Za-z0-9_]*)/g, 1),
  ];
}

function matchSimpleYamlKey(trimmed: string): string | undefined {
  const listItem = trimmed.match(/^-\s+([A-Za-z_][A-Za-z0-9_]*)(.*)$/);
  if (listItem) {
    const rest = listItem[2] ?? "";
    if (rest.trim() !== "" && !/^\s*[:=]/.test(rest)) return undefined;
    if (/[|>{[]/.test(rest)) return undefined;
    return listItem[1];
  }

  const mapping = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
  if (!mapping) return undefined;
  const rest = (mapping[2] ?? "").trim();
  if (/^[|>{[]]/.test(rest)) return undefined;
  return mapping[1];
}

function collect(line: string, pattern: RegExp, group: number): string[] {
  return [...line.matchAll(pattern)].flatMap((match) => {
    const key = match[group];
    return key ? [key] : [];
  });
}

function pushKey(
  matches: CodeMatch[],
  key: string | undefined,
  file: string,
  line: number,
): void {
  if (!key || !KEY_PATTERN.test(key) || /^[a-z]/.test(key)) return;
  matches.push({ key, file, line });
}

function leadingWhitespace(line: string): number {
  return line.length - line.trimStart().length;
}
