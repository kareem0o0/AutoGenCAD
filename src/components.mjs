export const domain = 'https://autogencad.com';

export const icons = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  external: '<path d="M6 18 18 6M7 6h11v11"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  ai: '<path d="M12 2c.8 6.1 3.9 9.2 10 10-6.1.8-9.2 3.9-10 10-.8-6.1-3.9-9.2-10-10 6.1-.8 9.2-3.9 10-10Z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5M3 7l9 5v10"/>',
  file: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7"/>',
  upload: '<path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  terminal: '<path d="m4 6 6 6-6 6m9 0h7"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  play: '<path d="m9 5 11 7-11 7z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>'
};
export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
export const mark = `<svg class="brand-mark" width="36" height="34" viewBox="0 0 38 36" aria-hidden="true"><path fill="currentColor" d="M19 1 37 33h-8L19 15 9 33H1Z"/><path fill="#af3d2a" d="m19 1 18 32h-8L15 8Z"/><path fill="currentColor" d="M13 30h12l3 5H10Z"/></svg>`;
export const brand = `<a class="brand" href="/" aria-label="AutoGenCAD home">${mark}<span>AutoGen<strong>CAD</strong></span></a>`;
export const escape = (value) => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const link = (url, label, type = 'secondary', glyph = 'arrow') =>
  `<a class="button ${type}" href="${url}">${label}${glyph ? icon(glyph) : ''}</a>`;
export const textLink = (url, label) => `<a class="text-link" href="${url}">${label}${icon('arrow')}</a>`;
export const section = (label, title, description = '') => `<header class="section-head"><p class="kicker">${label}</p><h2>${title}</h2>${description ? `<p class="section-copy">${description}</p>` : ''}</header>`;
export const badge = (label) => `<span class="badge"><span></span>${label}</span>`;
export const image = (file, alt, options = {}) => `<img src="/assets/media/${file}.webp" alt="${alt}" width="${options.width ?? 1080}" height="${options.height ?? 608}" ${options.priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
export const intro = (label, title, description, actions = '') => `<section class="page-intro" data-cad-field><div class="wrap"><p class="kicker">${label}</p><h1>${title}</h1><p class="lead">${description}</p>${actions && `<div class="actions">${actions}</div>`}</div></section>`;

const groups = {
  Products: [['/cadai/', 'CadAI assistant'], ['/automation/', 'Automation services']],
  Resources: [['/docs/', 'Documentation'], ['/downloads/', 'Release status'], ['/releases/', 'Release notes'], ['/roadmap/', 'Roadmap'], ['/checklist/', 'Readiness checklist'], ['/faq/', 'FAQ']],
  Company: [['/about/', 'About'], ['/careers/', 'Careers'], ['/security/', 'Security & IP'], ['/pricing/', 'Pricing'], ['/contact/', 'Contact'], ['/privacy/', 'Privacy']]
};
const navLink = (url, label, current) => {
  const isCurrent = url === current || (url === '/careers/' && current.startsWith('/careers/'));
  return `<a href="${url}"${isCurrent ? ' aria-current="page"' : ''}>${label}</a>`;
};
// The header keeps the Resources menu short; the footer still lists every page.
const headerItems = { Resources: groups.Resources.filter(([url]) => !['/downloads/', '/releases/'].includes(url)) };
const dropdown = (name, current, items = headerItems[name] ?? groups[name]) => `<details class="nav-dropdown"><summary${items.some(([url]) => url === current) ? ' class="current-group"' : ''}>${name}${icon('down')}</summary><div class="dropdown-panel">${items.map(([url, label]) => navLink(url, label, current)).join('')}</div></details>`;
export const cta = (title = 'Want your workflow automated? Start with a 2-week audit.', description = 'We prove it works on one real SOLIDWORKS assembly under NDA and give you a fixed price and payback plan before you commit.', url = '/contact/#audit', label = 'Book an Automation Audit', alt = url === '/contact/#audit' ? ['/checklist/', 'Not sure yet? Check your readiness'] : null) =>
  `<section class="wrap cta-wrap"><div class="cta-block" data-card-light><div><h2>${title}</h2><p>${description}</p></div><div class="cta-actions">${link(url, label, 'primary')}${alt ? textLink(alt[0], alt[1]) : ''}</div></div></section>`;
export const earlyAccess = (title = 'Not ready for an audit yet?', description = 'Get an email when CadAI opens to early users, when we publish native SOLIDWORKS recordings, or when founding automation spots open. Only your email is needed.', topic = 'CadAI and automation') => `<section class="band" id="updates"><div class="wrap intake-shell">
  <div class="intake-aside">
    <p class="kicker">Early access</p>
    <h2>${title}</h2>
    <p class="section-copy">${description}</p>
    <ul class="intake-points">
      <li>${icon('check')}<span>Updates only when there is real progress to show.</span></li>
      <li>${icon('lock')}<span>Used only for AutoGenCAD updates. Never sold or shared.</span></li>
      <li>${icon('arrow')}<span>Reply to any update to unsubscribe.</span></li>
      <li>${icon('file')}<span>Not sure where to start? Try the <a href="/checklist/">readiness checklist</a>.</span></li>
    </ul>
  </div>
  <form class="intake-form" action="/api/submit" method="post" data-intake-form="early-access" data-card-light>
    <input type="hidden" name="formType" value="early-access">
    <input type="hidden" name="startedAt" value="">
    <div class="honeypot" hidden aria-hidden="true"><label>Leave blank<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    <div class="field-grid">
      <div class="field">
        <label for="u-email">Work email</label>
        <input id="u-email" name="email" type="email" required autocomplete="email" placeholder="alex@company.com">
      </div>
      <div class="field">
        <label for="u-name">Name (optional)</label>
        <input id="u-name" name="name" type="text" autocomplete="name" placeholder="Alex Rivera">
      </div>
    </div>
    <div class="field-grid">
      <div class="field">
        <label for="u-company">Company (optional)</label>
        <input id="u-company" name="company" type="text" autocomplete="organization" placeholder="Acme Industrial">
      </div>
      <div class="field">
        <label for="u-interest">Interested in</label>
        <select id="u-interest" name="topic">
          ${[['CadAI assistant', 'CadAI assistant'], ['Automation services', 'Custom automation'], ['CadAI and automation', 'Both']].map(([value, label]) => `<option value="${value}"${value === topic ? ' selected' : ''}>${label}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="form-turnstile" data-turnstile hidden></div>
    <div class="form-actions">
      <button type="submit" class="button primary" data-submit-btn>Get updates ${icon('arrow')}</button>
      <p class="fine">See <a href="/privacy/">Privacy</a> for how your email is used.</p>
    </div>
    <div class="form-status" data-form-status role="status" aria-live="polite" hidden></div>
  </form>
</div></section>`;
export const codeBlock = (label, source) => `<div class="code-panel"><div class="panel-bar"><span>${icon('terminal')}${label}</span><button class="copy-button" type="button" data-copy>${icon('copy')}<span>Copy</span></button></div><pre><code>${escape(source)}</code></pre><p class="sr-only" role="status" data-copy-status></p></div>`;

// Social preview images are JPEG copies of the WebP artwork, because some
// link previews (LinkedIn among them) don't read WebP.
const socialImageSizes = { hero: [1200, 800], drawing: [1080, 608], spacer: [1080, 608] };

const footerSummary = 'CadAI, the AI assistant for SOLIDWORKS, and custom SOLIDWORKS automation for manufacturers.';
const breadcrumbLabels = new Map([['/demo/', 'Demos'], ...Object.values(groups).flat()]);

// JSON-LD: Organization and WebSite on the home page (helps Google show the
// site name and logo), and a breadcrumb trail on every other indexable page.
function structuredData(page) {
  if (page.path === '/404.html') return '';
  const organization = { '@type': 'Organization', '@id': domain + '/#organization', name: 'AutoGenCAD', url: domain + '/', logo: domain + '/assets/social/logo.png', description: footerSummary };
  let graph;
  if (page.path === '/') {
    graph = [organization, { '@type': 'WebSite', '@id': domain + '/#website', name: 'AutoGenCAD', url: domain + '/', publisher: { '@id': organization['@id'] } }];
  } else {
    const trail = [['/', 'Home']];
    if (page.path.startsWith('/careers/') && page.path !== '/careers/') trail.push(['/careers/', 'Careers']);
    trail.push([page.path, breadcrumbLabels.get(page.path) ?? page.title.replace(/ — Careers$/, '')]);
    graph = [{ '@type': 'BreadcrumbList', itemListElement: trail.map(([path, name], index) => ({ '@type': 'ListItem', position: index + 1, name, item: domain + path })) }];
  }
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${json}</script>`;
}

// Public Cloudflare Turnstile site key, read at build time. Empty means no spam check widget.
const turnstileMeta = () => {
  const key = String(process.env.TURNSTILE_SITE_KEY || '').trim();
  return /^[\w-]{10,100}$/.test(key) ? `<meta name="turnstile-site-key" content="${key}">` : '';
};

export function layout(page, body, versions = {}) {
  const title = page.path === '/' ? 'AutoGenCAD | AI assistant and automation for SOLIDWORKS' : `${page.title} | AutoGenCAD`;
  const url = domain + page.path;
  const imageName = page.image || 'hero';
  const socialImage = domain + '/assets/social/' + imageName + '.jpg';
  const [imageWidth, imageHeight] = socialImageSizes[imageName];
  const vCss = versions.css ? `?v=${versions.css}` : '';
  const vJs = versions.js ? `?v=${versions.js}` : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f7f2">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(page.description)}">
  ${page.path === '/404.html' || page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AutoGenCAD">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${socialImage}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="${imageWidth}">
  <meta property="og:image:height" content="${imageHeight}">
  <meta property="og:image:alt" content="AutoGenCAD mechanical concept artwork">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(page.description)}">
  <meta name="twitter:image" content="${socialImage}">
  <meta name="twitter:image:alt" content="AutoGenCAD mechanical concept artwork">
  ${page.path === '/' ? '<meta name="google-site-verification" content="Gq1PqSSJd57-clRYsd9MvF5tpKti9RtDZmW6b4a81W4" />\n  ' : ''}<link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/assets/brand.svg">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  ${structuredData(page)}
  ${turnstileMeta()}
  <link rel="stylesheet" href="/assets/site.css${vCss}">
  <script defer src="/assets/site.js${vJs}"></script>
</head>
<body class="${page.theme ?? ''}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <nav class="wrap nav" aria-label="Main navigation">
    ${brand}
    <button class="menu-toggle" type="button" aria-controls="site-menu" aria-expanded="false">${icon('menu')}<span>Menu</span></button>
    <div class="site-menu" id="site-menu">
      ${navLink('/cadai/', 'CadAI', page.path)}
      ${navLink('/automation/', 'Automation', page.path)}
      ${navLink('/demo/', 'Demos', page.path)}
      ${navLink('/security/', 'Security', page.path)}
      ${dropdown('Resources', page.path)}
      ${navLink('/pricing/', 'Pricing', page.path)}
      ${link('/contact/#audit', 'Book an Audit', 'primary nav-cta', 'arrow')}
    </div>
  </nav>
  <div class="scroll-progress" aria-hidden="true"></div>
</header>
<main id="main">
${body}
</main>
<footer class="site-footer"><div class="wrap">
  <div class="footer-grid">
    <div>${brand}<p>${escape(footerSummary)}</p></div>
    ${Object.entries(groups).map(([label, items]) => `<div><h2>${label}</h2>${items.map(([url, name]) => navLink(url, name, page.path)).join('')}</div>`).join('')}
  </div>
  <div class="footer-bottom"><small>© 2026 AutoGenCAD. Independent engineering software.</small><small>SOLIDWORKS is a trademark of its owner. AutoGenCAD is independent of Dassault Systèmes.</small></div>
</div></footer>
</body>
</html>
`;
}
