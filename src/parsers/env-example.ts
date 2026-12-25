const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;

export function parseEnvExample(content: string): Set<string> {
  const keys = new Set<string>();

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === "" || line.startsWith("#")) continue;

    const withoutExport = line.replace(/^export\s+/, "");
    const separator = withoutExport.indexOf("=");
    if (separator === -1) continue;

    const key = withoutExport.slice(0, separator).trim();
    if (!KEY_PATTERN.test(key)) continue;

    keys.add(key);
  }

  return keys;
}
