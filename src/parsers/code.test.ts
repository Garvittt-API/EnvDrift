import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { scanCode } from "./code.js";

const directories: string[] = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe("scanCode", () => {
  it("matches process.env.KEY", async () => {
    const dir = await fixture({ "app.ts": "const value = process.env.DATABASE_URL;\n" });

    expect(await scanCode(dir)).toEqual([
      { key: "DATABASE_URL", file: "app.ts", line: 1 },
    ]);
  });

  it("matches process.env bracket access", async () => {
    const dir = await fixture({
      "app.ts": `const a = process.env["DOUBLE_QUOTED"];\nconst b = process.env['SINGLE_QUOTED'];\n`,
    });

    expect(await scanCode(dir)).toEqual([
      { key: "DOUBLE_QUOTED", file: "app.ts", line: 1 },
      { key: "SINGLE_QUOTED", file: "app.ts", line: 2 },
    ]);
  });

  it("matches import.meta.env.KEY", async () => {
    const dir = await fixture({ "vite.ts": "const url = import.meta.env.VITE_API_URL;\n" });

    expect(await scanCode(dir)).toEqual([
      { key: "VITE_API_URL", file: "vite.ts", line: 1 },
    ]);
  });

  it("matches os.environ access", async () => {
    const dir = await fixture({
      "settings.py": `os.environ["PY_INDEX"]\nos.environ.get("PY_GET")\n`,
    });

    expect(await scanCode(dir)).toEqual([
      { key: "PY_INDEX", file: "settings.py", line: 1 },
      { key: "PY_GET", file: "settings.py", line: 2 },
    ]);
  });

  it("matches os.getenv", async () => {
    const dir = await fixture({
      "settings.py": `os.getenv("PY_GETENV")\nos.getenv('PY_GETENV_SINGLE')\n`,
    });

    expect(await scanCode(dir)).toEqual([
      { key: "PY_GETENV", file: "settings.py", line: 1 },
      { key: "PY_GETENV_SINGLE", file: "settings.py", line: 2 },
    ]);
  });

  it("matches $KEY and ${KEY} in shell files and skips lowercase names", async () => {
    const dir = await fixture({
      "deploy.sh": `echo "$PUBLIC_URL"\necho \${OTHER_URL}\necho $not_an_env\n`,
    });

    expect(await scanCode(dir)).toEqual([
      { key: "PUBLIC_URL", file: "deploy.sh", line: 1 },
      { key: "OTHER_URL", file: "deploy.sh", line: 2 },
    ]);
  });

  it("matches simple keys under a YAML environment block", async () => {
    const dir = await fixture({
      "compose.yml": `
environment: INLINE_KEY
services:
  web:
    environment:
      BLOCK_KEY: postgres
      - LIST_KEY=1
      lower_key: skip
    image: app
`,
    });

    expect(await scanCode(dir)).toEqual([
      { key: "INLINE_KEY", file: "compose.yml", line: 2 },
      { key: "BLOCK_KEY", file: "compose.yml", line: 6 },
      { key: "LIST_KEY", file: "compose.yml", line: 7 },
    ]);
  });

  it("ignores commented-out usage", async () => {
    const dir = await fixture({
      "app.ts": [
        "// process.env.COMMENTED_OUT",
        "# os.getenv('HASH_COMMENTED')",
        "const value = process.env.REAL_KEY;",
      ].join("\n"),
    });

    expect(await scanCode(dir)).toEqual([{ key: "REAL_KEY", file: "app.ts", line: 3 }]);
  });

  it("ignores test files, test directories, and examples by default", async () => {
    const dir = await fixture({
      "app.ts": "const value = process.env.REAL_KEY;\n",
      "app.test.ts": "const value = process.env.TEST_KEY;\n",
      "app.spec.ts": "const value = process.env.SPEC_KEY;\n",
      "tests/helper.ts": "const value = process.env.TESTS_DIR_KEY;\n",
      "__tests__/helper.ts": "const value = process.env.SNAPSHOT_DIR_KEY;\n",
      "examples/demo/src/app.ts": "const value = process.env.EXAMPLE_KEY;\n",
    });

    expect(await scanCode(dir)).toEqual([{ key: "REAL_KEY", file: "app.ts", line: 1 }]);
  });
});

async function fixture(files: Record<string, string>): Promise<string> {
  const dir = await mkdtemp(path.join(tmpdir(), "envdrift-"));
  directories.push(dir);

  await Promise.all(
    Object.entries(files).map(async ([name, content]) => {
      const fullPath = path.join(dir, name);
      await mkdir(path.dirname(fullPath), { recursive: true });
      await writeFile(fullPath, content);
    }),
  );

  return dir;
}
