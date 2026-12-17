import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from '../src/pages.mjs';

const output = fileURLToPath(new URL('../dist', import.meta.url));
const routeFile = path => join(output, path.endsWith('/') ? path + 'index.html' : path);
const htmlByRoute = new Map();
for (const { path } of pages) htmlByRoute.set(path, await readFile(routeFile(path), 'utf8'));
const hidden = new Set(pages.filter(page => page.noindex).map(page => page.path));

const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
for (const [route, html] of htmlByRoute) {
  assert.equal([...html.matchAll(/<h1(?:\s[^>]*)?>/g)].length, 1, route + ' should have one h1');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, route + ' has duplicate IDs');
  if (hidden.has(route)) {
    assert.ok(html.includes('<meta name="robots" content="noindex">'), route + ' should be noindex');
    assert.ok(!sitemap.includes(`<loc>https://autogencad.com${route}</loc>`), route + ' should not be in the sitemap');
  } else if (route !== '/404.html') {
    assert.ok(sitemap.includes(`<loc>https://autogencad.com${route}</loc>`));
    assert.ok(html.includes(`<link rel="canonical" href="https://autogencad.com${route}">`), route + ' canonical');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.equal(blocks.length, 1, route + ' should have one JSON-LD block');
    assert.doesNotThrow(() => JSON.parse(blocks[0][1]), route + ' JSON-LD');
  }
  for (const [, image] of html.matchAll(/<meta (?:property="og:image"|name="twitter:image") content="https:\/\/autogencad\.com([^"]+)">/g)) {
    assert.ok((await stat(routeFile(image))).size > 0, `${route} social image ${image}`);
  }
  for (const [, reference] of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
    if (!reference.startsWith('/') && !reference.startsWith('#')) continue;
    const { pathname, hash } = new URL(reference, 'https://autogencad.com' + route);
    assert.ok((await stat(routeFile(pathname))).isFile(), `${route} → ${reference}`);
    if (hash) {
      assert.ok(htmlByRoute.get(pathname)?.includes(`id="${hash.slice(1)}"`), `Missing anchor ${route} → ${reference}`);
    }
  }
}
const css = await readFile(join(output, 'assets/site.css'), 'utf8');
for (const [, resource] of css.matchAll(/url\('([^']+)'\)/g)) {
  assert.ok((await stat(routeFile(resource))).size > 0, resource);
}
console.log(`Checked metadata structure, local links, assets and anchors across ${pages.length} routes.`);
