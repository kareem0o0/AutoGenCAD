# AutoGenCAD website

A static, multi-page product site for CadAI and CadKit. Node generates the HTML, sitemap and shared navigation at build time. The deployed site serves HTML, CSS, JavaScript, local fonts and WebP artwork. The site has zero npm dependencies.

## Run locally

Use Node.js 22 or later. No dependency installation is required.

```sh
npm run dev
```

Open http://127.0.0.1:4173/. After editing source, run `npm run build` and refresh the browser. Set `PORT` to use a different port. The preview server binds to loopback by default and serves the custom 404 page with an HTTP 404 response.

```sh
npm run build  # Generate the static site in dist/
npm run check  # Build and check routes, asset references, fragments and page structure
```

## Cloudflare Pages

Update the existing Git-connected Pages project after the redesign is approved and before publishing a commit that needs the new build settings.

| Cloudflare setting | Value |
| --- | --- |
| Framework preset | None |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js | 22 via `.node-version`, or set `NODE_VERSION=22` in Pages |

The former root-level static HTML deployment needs the build command and output directory above. The static output includes the custom 404 page, robots file, sitemap and Cloudflare response headers. The existing GitHub connection, `autogencad.com` custom domain and `autogencad.pages.dev` hostname can be used with these settings. The custom domain is the canonical host in the site metadata. Review the new build through an approved branch preview before merging to `main`.

[Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Static file serving](https://developers.cloudflare.com/pages/configuration/serving-pages/)

## Source and assets

| Path | Purpose |
| --- | --- |
| `src/pages.mjs` | Public routes (20 pages including `/security/`, `/careers/`, and 3 dedicated role pages) and page metadata |
| `src/components.mjs` | Page layout, navigation, footer and shared components |
| `src/home.mjs`, `src/products.mjs`, `src/resources.mjs`, `src/careers.mjs` | Page content, B2B product positioning, Security & IP model, Contact intake, Careers index & dedicated role pages |
| `functions/api/submit.js` | Cloudflare Pages Function relaying Contact & Careers submissions (including PDF/DOCX resume attachments via Resend) |
| `src/studio.mjs`, `src/demos.mjs`, `src/labs.mjs` | Hero SOLIDWORKS showcase, procedural 3D workflow film embeds, tabs/accordions, and product comparison matrix |
| `src/capabilities.mjs` | Product-specific capability sections and example scenarios |
| `src/pricing.mjs` | Editable B2B engagement tiers (Blueprint Audit, Turnkey Build, Runtime License, Private CadAI) and interactive ROI estimator |
| `public/assets/site.css`, `public/assets/site.js` | Design tokens, responsive styling, pointer-reactive CAD drafting motion, and progressive enhancement |
| `public/assets/media/` | Replaceable concept images, procedural 3D MP4 workflow illustrations, WebP posters and captions |
| `public/assets/social/`, `public/favicon.ico`, `public/apple-touch-icon.png` | JPEG link-preview images (copies of the WebP artwork, since some previews don't read WebP), the logo used in structured data, and raster favicons drawn from `brand.svg`. Regenerate them when the artwork or brand mark changes |
| `public/assets/fonts/` | Locally hosted Manrope, IBM Plex Sans and IBM Plex Mono, with their licenses |
| `scripts/` | Static build, local HTTP preview, output checks, and procedural 3D film renderer (`scripts/films/`) |

The lead SOLIDWORKS-environment films (`cadai-solidworks` and `cadkit-solidworks`, rendered via `node scripts/films/render-sw-films.mjs`) and standalone workbench films (`cadai-workflow` and `cadkit-workflow`, rendered via `node scripts/films/render-films.mjs`) are reproducible procedural 3D workflow illustrations generated from `scripts/films/` with headless Chrome and `ffmpeg`. They carry persistent `Illustrated SOLIDWORKS workflow` or `Illustrated CAD workflow` labels and are not live native SOLIDWORKS screen captures. All MP4s are silent and include WebVTT captions and nearby transcripts. When replacing them with validated native recordings, update the video, poster, captions, transcript and label together. Keep published assets free of confidential engineering models, project code and customer data. The pricing page is a proposed launch model. Reconfirm amounts, terms and feature scope before publishing.

## Future integrations

- Publish validated API documentation as a separate generated artifact and link it from the documentation portal. Preserve the existing architecture and example anchors.
- Extend the Downloads and Release Notes pages with a version record, platform compatibility, verified artifacts and checksums when distribution begins. Use a server-authorized download endpoint for restricted releases.
- Keep account, licensing, activation, payments and support behind authenticated services when they are introduced. Static pages can link to those services, and private credentials and licensing rules belong on the server.
- Contact and Careers forms submit via Web3Forms using a public opaque access key (keeping the destination inbox completely hidden from public source and browsers). A Cloudflare Pages Function (`functions/api/submit.js`) is also included if you later migrate to server-side Resend delivery (`RESEND_API_KEY` + `CONTACT_TO_EMAIL`).
- Native SOLIDWORKS validation takes place in the respective product projects; live screen captures will replace procedural workflow illustrations as validation completes.
