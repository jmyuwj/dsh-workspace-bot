import { build } from 'esbuild';

await build({
  entryPoints: ['src/client.jsx'],
  outfile: 'dist/client.js',
  bundle: true,
  platform: 'browser',
  target: 'es2022',
  format: 'cjs',
  external: ['react', 'zod'],
  loader: { '.css': 'text' },
  banner: {
    js: "window.__ModuleLoader__.load({ id: 'dsh-workspace-bot', factory(require) { const module = { exports: {} };",
  },
  footer: { js: 'return module.exports; } });' },
});
