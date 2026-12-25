# Releasing EnvDrift

## Prerequisites

1. Update `version` in `package.json` following semver.
2. Add an `NPM_TOKEN` repository secret (npm Automation token with publish access) under **Settings → Secrets and variables → Actions**.
3. Replace `<username>` in `package.json` (`homepage`, `repository`, `bugs`) with the real GitHub owner.

## Publish a release

1. Ensure the working tree is clean and the build passes:

   ```sh
   npm ci
   npm run build
   npm test
   ```

2. Commit the version bump, then create and push a version tag:

   ```sh
   git commit -am "Release v1.0.0"
   git tag v1.0.0
   git push origin main
   git push origin v1.0.0
   ```

3. The `Release` workflow (`.github/workflows/release.yml`) triggers on `v*` tags, runs `npm ci`, `npm run build`, and publishes with `npm publish --access public` using the `NPM_TOKEN` secret.

4. Create a GitHub Release for the tag pointing at `v1.0.0` (or `v1` for the moving major tag used by `uses: <username>/envdrift@v1`):

   ```sh
   gh release create v1.0.0 --generate-notes
   git tag -f v1 v1.0.0
   git push origin v1 --force
   ```

## Manual publish (fallback)

```sh
npm login
npm run build
npm publish --access public
```
