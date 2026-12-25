
<div align="center">

# 🧭 EnvDrift

### Find environment variable drift in your repo in 2 seconds.

**Zero-config CLI + GitHub Action that compares env vars used in code against `.env.example` — and auto-fixes missing keys.**

[![npm version](https://img.shields.io/npm/v/@xo.garvittt/envdrift?color=cb3837&logo=npm&logoColor=white)](https://www.npmjs.com/package/@xo.garvittt/envdrift)
[![npm downloads](https://img.shields.io/npm/dm/@xo.garvittt/envdrift?color=cb3837&logo=npm&logoColor=white)](https://www.npmjs.com/package/@xo.garvittt/envdrift)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/node-%3E%3D20-brightgreen?logo=node.js&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue?logo=typescript&logoColor=white)](./tsconfig.json)
[![GitHub Action](https://img.shields.io/badge/GitHub%20Action-ready-2088FF?logo=githubactions&logoColor=white)](./action/action.yml)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-ff69b4.svg)](./CONTRIBUTING.md)

[Quick Start](#-quick-start) •
[Demo](#-demo) •
[Commands](#-commands) •
[GitHub Action](#-github-action) •
[Ignore Rules](#-ignore-rules-envdriftignore) •
[Limitations](#-limitations)

</div>

---

## ✨ Why EnvDrift?

Environment bugs don’t announce themselves. A teammate adds `process.env.REDIS_URL`, it works locally because it’s in their shell, then production breaks because nobody added it to `.env.example`.

**EnvDrift catches that before merge.**

| Problem | How EnvDrift fixes it |
|---|---|
| Env vars used in code but missing from `.env.example` | 🔍 Detects and lists them |
| Dead keys sitting in `.env.example` nobody uses | 🧹 Flags unused keys |
| Manually syncing `.env.example` in every PR | ⚡ `envdrift fix` adds missing keys automatically |
| CI has no idea if env docs drifted | 🤖 Built-in GitHub Action + exit codes + `--json` |
| False positives from test files / examples | 🛡️ Ignores tests & examples by default + `.envdriftignore` |

---

## 🚀 Quick Start

Run it right now in any repo — **no install needed**:

### macOS / Linux / Git Bash
```bash
npx @xo.garvittt/envdrift check
```

### Windows PowerShell
> PowerShell treats `@` specially, so wrap the package name in quotes:

```powershell
npx "@xo.garvittt/envdrift" check
```

### Global install (recommended if you use it often)
```bash
npm install -g @xo.garvittt/envdrift
envdrift check
```

---

### Sample terminal output

```txt
EnvDrift report

Missing from .env.example:
  DATABASE_URL
  REDIS_URL

Unused in .env.example:
  OLD_API_KEY
```

When everything matches:

```txt
EnvDrift report

No drift detected. You're clean.
```

---

## 🛠 Commands

### `envdrift check [path]`

Scans a directory (default: `.`) and reports drift between code usage and `.env.example`.

```bash
envdrift check
envdrift check ./apps/api
envdrift check --json
```

| Flag / Option | Description |
|---|---|
| `[path]` | Target directory to scan (default: current directory) |
| `--json` | Outputs JSON: `{ "missing": [], "unused": [], "matched": [] }` |
| Exit code `0` | No drift detected |
| Exit code `1` | Missing or unused keys found (CI-friendly) |

**JSON example:**
```json
{
  "missing": ["DATABASE_URL", "REDIS_URL"],
  "unused": ["OLD_API_KEY"],
  "matched": ["SENTRY_DSN"]
}
```

---

### `envdrift fix [path]`

Automatically adds missing keys to `.env.example`.

```bash
envdrift fix
```

- Appends missing keys as `KEY=`
- Preserves existing formatting and content
- Creates `.env.example` if it doesn’t exist
- Skips keys already present

```txt
Added 2 keys to .env.example
```

---

## 🔎 What EnvDrift Scans

EnvDrift performs fast static analysis across common ecosystems:

| Language / File type | Detected patterns |
|---|---|
| **JavaScript / TypeScript** | `process.env.KEY`, `process.env["KEY"]`, `process.env['KEY']`, `import.meta.env.KEY` |
| **Python** | `os.environ["KEY"]`, `os.environ.get("KEY")`, `os.getenv("KEY")` |
| **Shell** (`*.sh`, `*.bash`) | `$KEY`, `${KEY}` |
| **YAML / Docker / CI** | Simple `environment:` blocks and `ENV`/`ARG` keys |

**Ignored automatically:**
- `node_modules/`
- `dist/`, `build/`, `coverage/`, `.next/`
- `.git/`
- `.venv/`, `venv/`
- `**/*.test.*`, `**/*.spec.*`
- `tests/`, `__tests__/`
- `examples/` (unless you explicitly scan the demo path)

---

## ⚙️ GitHub Action

Add `.github/workflows/envdrift.yml`:

```yaml
name: EnvDrift

on:
  pull_request:
  push:
    branches: [main]

jobs:
  envdrift:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Check environment variable drift
        uses: Garvittt-API/envdrift/action@v1.0.2
        with:
          path: .
          fail-on-drift: true
```

> **Note:** If your `action.yml` is placed at the repository root instead of `action/action.yml`, change the line to:
> ```yaml
> uses: Garvittt-API/envdrift@v1.0.2
> ```

### Action Inputs

| Input | Default | Description |
|---|---|---|
| `path` | `.` | Directory to scan |
| `fail-on-drift` | `true` | Fail the workflow if drift is detected |

### Action Outputs

| Output | Type | Description |
|---|---|---|
| `missing` | JSON string | Keys used in code but missing from `.env.example` |
| `unused` | JSON string | Keys in `.env.example` not found in code |

---

## 🛡 Ignore Rules (`.envdriftignore`)

Create `.envdriftignore` at your repo root to suppress intentional exceptions.

```txt
# Exact key names
OLD_API_KEY
INPUT_PATH
INPUT_FAIL_ON_DRIFT

# Glob patterns
NEXT_PUBLIC_*
VITE_*
```

- Comments start with `#`
- Blank lines ignored
- Supports exact keys and simple glob patterns

---

## 🧪 Demo Repository

A intentionally broken example lives in [`examples/demo-repo`](./examples/demo-repo).

Try it locally:

```bash
cd examples/demo-repo
npx @xo.garvittt/envdrift check
```

Expected result: missing `DATABASE_URL` / `REDIS_URL`, unused `OLD_API_KEY`.

---

## 🧠 Limitations

EnvDrift is intentionally lightweight and honest about its scope:

- **Static analysis only** — it does not execute your app or connect to external services.
- **Regex-based detection** — dynamic lookups like `process.env[someVariable]` cannot be statically resolved.
- **Root `.env.example` focus** — monorepo multi-package env resolution is not built in yet.
- **No secret validation** — it checks key names, not whether values are real or safe.

---

## 🤝 Contributing

Issues and PRs are welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md) for local setup and test commands.

```bash
git clone https://github.com/Garvittt-API/envdrift.git
cd envdrift
npm install
npm test
npm run build
```

---

## 📄 License

MIT © [Garvittt-API](https://github.com/Garvittt-API)

<div align="center">

**If EnvDrift saved you from a broken deploy, consider giving it a ⭐!**

[Report Bug](https://github.com/Garvittt-API/envdrift/issues) •
[Request Feature](https://github.com/Garvittt-API/envdrift/issues) •
[npm Package](https://www.npmjs.com/package/@xo.garvittt/envdrift)

</div>
