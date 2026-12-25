# EnvDrift

Find env var drift in your repo in 2 seconds.

![demo](./docs/demo.gif)

## Install

```sh
npx envdrift check
```

Point it at any directory:

```sh
npx envdrift check ./path/to/repo
```

## Example output

Running `envdrift check` on `examples/demo-repo`:

```text
EnvDrift report

Missing from .env.example:
  REDIS_URL
  SENTRY_DSN

Unused in .env.example:
  OLD_API_KEY
```

## GitHub Action

```yaml
- uses: actions/checkout@v4
- uses: <your-username>/envdrift@v1
  with:
    path: .
```

Optional inputs: `path` (default `.`) and `fail-on-drift` (default `true`). Outputs: `missing` and `unused`, as JSON strings.

## What it checks

- Environment variables referenced in TypeScript/JavaScript (`process.env.X`, `process.env["X"]`, `import.meta.env.X`)
- Python (`os.environ`, `os.getenv`) and shell (`$VAR`, `${VAR}`) usage
- YAML `environment:` blocks
- Keys present in code but missing from `.env.example`
- Keys present in `.env.example` but unused in code

## `.envdriftignore`

Drop a `.envdriftignore` file in the scanned directory to skip files or keys you don't want reported:

```gitignore
# Ignore generated or vendor files
src/generated/**
scripts/legacy/**

# Ignore specific keys
DEBUG
NODE_ENV
```

## Limitations

- Static analysis only: it reads source files and never runs your app, so runtime-only or dynamically built variable names won't be detected.
- Regex-based extraction, not a full AST/type-aware parser; unusual syntax or indirection may be missed or produce false positives.
- Not a runtime check: it can't verify values, defaults, or whether a variable is set in your deployment environment.
- Only top-level `.env.example` is compared; `.env`, `.env.local`, and other env files are ignored.

## License

MIT
