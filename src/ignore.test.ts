import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { scanDrift } from "./scanner.js";

const directories: string[] = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("scanDrift with .envdriftignore", () => {
  it("removes exact and glob-matched keys from missing and unused", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "envdrift-ignore-"));
    directories.push(dir);

    await Promise.all([
      writeFile(
        path.join(dir, ".env.example"),
        [
          "DATABASE_URL=postgres://localhost/db",
          "OLD_API_KEY=legacy",
          "NEXT_PUBLIC_UNUSED=1",
          "KEEP_UNUSED=1",
          "",
        ].join("\n"),
      ),
      writeFile(
        path.join(dir, "app.ts"),
        [
          "const a = process.env.DATABASE_URL;",
          "const b = process.env.MISSING_KEY;",
          "const c = process.env.NEXT_PUBLIC_USED;",
          "",
        ].join("\n"),
      ),
      writeFile(
        path.join(dir, ".envdriftignore"),
        ["# ignored keys", "MISSING_KEY", "NEXT_PUBLIC_*", ""].join("\n"),
      ),
    ]);

    const drift = await scanDrift(dir);

    expect(drift.missing).toEqual([]);
    expect(drift.unused).toEqual(["KEEP_UNUSED", "OLD_API_KEY"]);
  });
});
