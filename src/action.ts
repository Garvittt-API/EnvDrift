import * as core from "@actions/core";
import { computeDrift, renderReport } from "./report.js";
import { scanCode, scanEnvExample } from "./scanner.js";

async function run(): Promise<void> {
  const scanPath = process.env.INPUT_PATH || ".";
  const failOnDriftEnv = process.env.INPUT_FAIL_ON_DRIFT;
  const failOnDrift = failOnDriftEnv === undefined
    ? true
    : !["false", "0", "no"].includes(failOnDriftEnv.trim().toLowerCase());

  const exampleKeys = await scanEnvExample(scanPath);
  const codeMatches = await scanCode(scanPath);
  const codeKeys = new Set(codeMatches.map((match) => match.key));
  const drift = computeDrift(codeKeys, exampleKeys);

  core.info(renderReport(drift, { json: false }));
  core.setOutput("missing", JSON.stringify(drift.missing));
  core.setOutput("unused", JSON.stringify(drift.unused));

  if (failOnDrift && (drift.missing.length > 0 || drift.unused.length > 0)) {
    core.setFailed(
      `EnvDrift found ${drift.missing.length} missing and ${drift.unused.length} unused environment variable(s).`,
    );
  }
}

run().catch((error) => {
  core.setFailed(error instanceof Error ? error.message : String(error));
});
