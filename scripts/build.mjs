import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { domain, layout } from '../src/components.mjs';
import { pages } from '../src/pages.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(join(root, 'public'), output, { recursive: true });

// Compute deterministic content hashes so Cloudflare & browser caches never serve stale CSS/JS
const hashAsset = async (rel) =>
  createHash('sha256').update(await readFile(join(root, 'public', rel))).digest('hex').slice(0, 8);

const assetVersions = {
  css: await hashAsset('assets/site.css'),
  js: await hashAsset('assets/site.js'),
  account: await hashAsset('assets/cadai-account.js')
};

for (const page of pages) {
  const path = join(output, page.path.endsWith('.html') ? page.path : page.path + 'index.html');
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, layout(page, page.body, assetVersions).replace('/assets/cadai-account.js"', `/assets/cadai-account.js?v=${assetVersions.account}"`));
}

const indexable = pages.filter(page => page.path !== '/404.html' && !page.noindex);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map(page => `  <url><loc>${domain}${page.path}</loc></url>`).join('\n')}
</urlset>
`;
await writeFile(join(output, 'sitemap.xml'), sitemap);
console.log(`Built ${pages.length} HTML routes in dist/ (css=${assetVersions.css}, js=${assetVersions.js})`);
