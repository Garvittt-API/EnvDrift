import { describe, expect, it } from "vitest";
import { parseEnvExample } from "./env-example.js";

describe("parseEnvExample", () => {
  it("ignores comments and blank lines", () => {
    const content = `
# database
DB_HOST=localhost

  # indented comment
DB_PORT=5432

NOT_AN_ASSIGNMENT
`;

    expect(parseEnvExample(content)).toEqual(new Set(["DB_HOST", "DB_PORT"]));
  });

  it("handles export KEY=value", () => {
    const content = "export API_URL=https://example.com\nexport  TOKEN=\n";

    expect(parseEnvExample(content)).toEqual(new Set(["API_URL", "TOKEN"]));
  });

  it("handles quoted values", () => {
    const content = `NAME="Ada Lovelace"\nSECRET='abc=123'\nEMPTY=""\n`;

    expect(parseEnvExample(content)).toEqual(new Set(["NAME", "SECRET", "EMPTY"]));
  });

  it("skips invalid keys", () => {
    const content = `
VALID_KEY=1
1BAD=no
HAS-DASH=no
export 2ALSO_BAD=no
=missing
`;

    expect(parseEnvExample(content)).toEqual(new Set(["VALID_KEY"]));
  });
});
