// tsup.config.ts
import { defineConfig } from 'tsup'

export default defineConfig([
  // CLI build (keep as ESM .js)
  {
    entry: ['src/cli.ts'],
    format: ['esm'],
    target: 'es2022',
    clean: true,
    outDir: 'dist',
  },
  // Action build (CJS with .cjs extension)
  {
    entry: ['src/action.ts'],
    format: ['cjs'],
    target: 'es2022',
    outDir: 'dist',
    noExternal: [/.*/],
    outExtension() {
      return { js: '.cjs' }
    },
  },
])
