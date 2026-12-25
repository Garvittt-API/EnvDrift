import pico from "picocolors";

export type Drift = {
  missing: string[];
  unused: string[];
  matched: string[];
};

export type ReportOptions = {
  json: boolean;
};

const pc = pico.createColors(true);

export function computeDrift(codeKeys: Set<string>, exampleKeys: Set<string>): Drift {
  const missing: string[] = [];
  const unused: string[] = [];
  const matched: string[] = [];

  for (const key of codeKeys) {
    if (exampleKeys.has(key)) matched.push(key);
    else missing.push(key);
  }

  for (const key of exampleKeys) {
    if (!codeKeys.has(key)) unused.push(key);
  }

  missing.sort();
  unused.sort();
  matched.sort();

  return { missing, unused, matched };
}

export function renderReport(drift: Drift, options: ReportOptions): string {
  if (options.json) {
    return JSON.stringify(
      { missing: drift.missing, unused: drift.unused, matched: drift.matched },
      null,
      2,
    );
  }

  const lines = [pc.bold("EnvDrift report"), ""];

  if (drift.missing.length === 0 && drift.unused.length === 0) {
    lines.push(pc.green("No drift detected. You're clean."));
    return lines.join("\n");
  }

  if (drift.missing.length > 0) {
    lines.push(pc.bold("Missing from .env.example:"));
    for (const key of drift.missing) lines.push(`  ${pc.red(key)}`);
  }

  if (drift.unused.length > 0) {
    if (drift.missing.length > 0) lines.push("");
    lines.push(pc.bold("Unused in .env.example:"));
    for (const key of drift.unused) lines.push(`  ${pc.yellow(key)}`);
  }

  return lines.join("\n");
}
