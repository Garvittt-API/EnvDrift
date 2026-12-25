#!/usr/bin/env node
import { Command } from "commander";
import { computeDrift, renderReport } from "./report.js";
import { scanCode, scanEnvExample } from "./scanner.js";

const program = new Command();

program
  .name("envdrift")
  .description("Find env var drift in your repo in 2 seconds.")
  .version("0.0.1");

program
  .command("check")
  .description("Scan for environment variable drift")
  .argument("[path]", "directory to scan", ".")
  .option("--json", "print the report as JSON")
  .action(async (scanPath: string, options: { json?: boolean }) => {
    const exampleKeys = await scanEnvExample(scanPath);
    const codeMatches = await scanCode(scanPath);
    const codeKeys = new Set(codeMatches.map((match) => match.key));
    const drift = computeDrift(codeKeys, exampleKeys);
    console.log(renderReport(drift, { json: Boolean(options.json) }));
    const hasDrift = drift.missing.length > 0 || drift.unused.length > 0;
    process.exit(hasDrift ? 1 : 0);
  });

program
  .command("fix")
  .description("Add missing keys to .env.example")
  .argument("[path]", "directory to scan", ".")
  .action(() => {
    process.exit(0);
  });

program.parse();
