import { Command } from "commander";
import { scanEnvExample } from "./scanner.js";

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
  .action(async (scanPath: string) => {
    const keys = await scanEnvExample(scanPath);
    console.log(`EnvDrift v0.0.1 — scan target: ${scanPath}`);
    console.log(`${keys.size} keys in .env.example`);
    process.exit(0);
  });

program
  .command("fix")
  .description("Add missing keys to .env.example")
  .argument("[path]", "directory to scan", ".")
  .action(() => {
    process.exit(0);
  });

program.parse();
