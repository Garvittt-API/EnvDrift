import pico from "picocolors";
import { describe, expect, it } from "vitest";
import { computeDrift, renderReport } from "./report.js";

const pc = pico.createColors(true);

describe("computeDrift", () => {
  it("splits keys into missing, unused, and matched", () => {
    const drift = computeDrift(
      new Set(["USED", "MISSING_B", "MISSING_A"]),
      new Set(["USED", "UNUSED_B", "UNUSED_A"]),
    );

    expect(drift).toEqual({
      missing: ["MISSING_A", "MISSING_B"],
      unused: ["UNUSED_A", "UNUSED_B"],
      matched: ["USED"],
    });
  });
});

describe("renderReport", () => {
  const drift = computeDrift(
    new Set(["API_KEY", "SHARED"]),
    new Set(["SHARED", "LEGACY_FLAG"]),
  );

  it("renders a colorized text report", () => {
    expect(renderReport(drift, { json: false })).toBe(
      [
        pc.bold("EnvDrift report"),
        "",
        pc.bold("Missing from .env.example:"),
        `  ${pc.red("API_KEY")}`,
        "",
        pc.bold("Unused in .env.example:"),
        `  ${pc.yellow("LEGACY_FLAG")}`,
      ].join("\n"),
    );
  });

  it("renders a clean message when there is no drift", () => {
    const clean = computeDrift(new Set(["SHARED"]), new Set(["SHARED"]));
    const report = renderReport(clean, { json: false });

    expect(report).toContain("EnvDrift report");
    expect(report).toContain("No drift detected. You're clean.");
    expect(report).not.toContain("Missing from .env.example:");
    expect(report).not.toContain("Unused in .env.example:");
  });

  it("renders JSON without colors", () => {
    const report = renderReport(drift, { json: true });

    expect(JSON.parse(report)).toEqual({
      missing: ["API_KEY"],
      unused: ["LEGACY_FLAG"],
      matched: ["SHARED"],
    });
    expect(report).not.toContain("\x1b[");
  });
});
