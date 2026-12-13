import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { domain, layout } from '../src/components.mjs';
import { pages } from '../src/pages.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(root, 'public'), output, { recursive: true });

for (const page of pages) {
  const path = join(output, page.path.endsWith('.html') ? page.path : page.path + 'index.html');
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, layout(page, page.body));
}

const indexable = pages.filter(page => page.path !== '/404.html');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map(page => `  <url><loc>${domain}${page.path}</loc></url>`).join('\n')}
</urlset>
`;
await writeFile(join(output, 'sitemap.xml'), sitemap);
console.log(`Built ${pages.length} HTML routes in dist/`);
