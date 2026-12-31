import { copyFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const distDir = join(process.cwd(), 'dist');
const indexFile = join(distDir, 'index.html');

if (!existsSync(indexFile)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

// GitHub Pages serves 404.html for unknown paths. Reusing the SPA shell keeps
// client-side routes such as /hotel/best-western-plus-watergate-inn working on refresh.
copyFileSync(indexFile, join(distDir, '404.html'));
writeFileSync(join(distDir, '.nojekyll'), '');

console.log('GitHub Pages ready: dist/404.html and dist/.nojekyll created.');
