import { readdir } from 'node:fs/promises';
import { build } from 'esbuild';

const entries = (await readdir('src/entries')).map((file) => `src/entries/${file}`);

await build({
  entryPoints: entries,
  outdir: 'dist',
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020', 'safari15'],
  legalComments: 'none',
  logLevel: 'info',
});
