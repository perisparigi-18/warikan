// Run "npm install && npm run build" after changing any file. It bundles the Firebase library into vendor/
// and stamps sw.js with a new version, which is what makes phones pick up the change.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
await build({ entryPoints: ['tools/firebase-entry.js'], bundle: true, format: 'esm', minify: true, target: 'es2022', outfile: 'vendor/firebase.js', legalComments: 'eof' });
const files = ['index.html', 'style.css', 'app.js', 'store.js', 'settle.js', 'skin.js', 'settings.js', 'manifest.webmanifest', 'vendor/firebase.js',
  ...readdirSync('fonts').filter(f => f.endsWith('.woff2')).map(f => 'fonts/' + f), ...readdirSync('icons').map(f => 'icons/' + f)];
const h = createHash('sha256');
for (const f of files) h.update(readFileSync(f));
writeFileSync('sw.js', readFileSync('sw.js', 'utf8')
  .replace(/const VERSION = .*/, `const VERSION = '${h.digest('hex').slice(0, 12)}';`)
  .replace(/const FILES = .*/, `const FILES = ${JSON.stringify(['./', ...files])};`));
