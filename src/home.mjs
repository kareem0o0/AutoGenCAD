import { cta, earlyAccess, icon, intro, link, textLink } from './components.mjs';
import { film, heroShowcase } from './studio.mjs';
import { productComparison } from './labs.mjs';
import { scenarios } from './capabilities.mjs';

export const home = `
<section class="home-lead" data-cad-field><div class="wrap">
  <div class="home-head">
    <div class="home-title">
      <p class="kicker"><span class="status-dot"></span> Desktop SOLIDWORKS automation for ETO manufacturers</p>
      <h1>Automate the engineering<br>you repeat<span>.</span></h1>
    </div>
    <div class="home-context">
      <p class="lead">Custom Desktop SOLIDWORKS automation built on <strong>CadKit</strong>—parts, assemblies, and clean 2D drawings—paired with private, local-first <strong>CadAI</strong>.</p>
      <div class="actions">${link('/contact/#audit', 'Book an Audit', 'primary')}${link('/demo/#solidworks-films', 'Watch demos', 'plain', 'play')}${textLink('/checklist/', 'Check your readiness')}</div>
    </div>
  </div>
  ${heroShowcase()}
  <div class="home-studio-caption"><span>Procedural 3D workflow illustrations (not live CAD captures). Switch tabs above to compare CadKit and CadAI.</span><a href="/pricing/#roi-calculator">Estimate ROI ${icon('arrow')}</a></div>
</div></section>

<section class="trust-strip" aria-label="Key deployment guarantees"><div class="wrap trust-grid">
  <div data-tilt="subtle">${icon('cube')}<strong>Desktop SOLIDWORKS Native</strong><span>Runs on your licensed Windows seats. No cloud migration.</span></div>
  <div data-tilt="subtle">${icon('lock')}<strong>Local-First &amp; Private</strong><span>Offline C# execution and optional local or ZDR AI.</span></div>
  <div data-tilt="subtle">${icon('file')}<strong>Free-Space Drawings</strong><span>Algorithmic .SLDDRW views, sections, and clean dimensions.</span></div>
  <div data-tilt="subtle">${icon('check')}<strong>You Own Your Rules</strong><span>100% client-owned product logic with engineer sign-off.</span></div>
</div></section>

<section class="feature-section" id="products"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Two complementary layers</p><h2>Deterministic execution.<br>Intelligent intake.</h2></div>
  <article class="product-story">
    <div class="story-copy"><p class="product-name">${icon('layers')} CadKit Platform</p><h3>Custom SOLIDWORKS systems on reusable C# engines.</h3><p>Tailored configure-to-order automation built on CadKit’s Geometry, Model, Assembly, and Drawing Engines—with native PDM/BOM handoffs and annual upgrade support.</p>${textLink('/cadkit/', 'Explore CadKit')}</div>
    ${film('cadkit')}
  </article>
  <article class="product-story reversed">
    <div class="story-copy"><p class="product-name">${icon('ai')} CadAI Assistant</p><h3>Private AI inside the SOLIDWORKS Task Pane.</h3><p>Turn messy RFQ specs and company rules into reviewed SOLIDWORKS operations using your own local LLM or ZDR tenant.</p>${textLink('/cadai/', 'Explore CadAI')}</div>
    ${film('cadai')}
  </article>
</div></section>

<section class="comparison-strip" id="compare" data-card-light><div class="wrap">
  <div><p class="kicker">How they fit</p><h2>AI proposes.<br>Deterministic code builds.</h2></div>
  <article data-card-light><p class="product-name">CadKit · Core Engine</p><h3>Repeatable output.</h3><p>For pumps, valves, conveyors, AHUs, skids, and enclosures needing identical drawings, checks, and BOMs every time.</p>${textLink('/cadkit/','CadKit architecture')}</article>
  <article data-card-light><p class="product-name">CadAI · Intelligence</p><h3>Handle messy inputs.</h3><p>Parse customer spec sheets, check parts against company rules, and review steps before CAD runs.</p>${textLink('/cadai/','CadAI safety model')}</article>
</div></section>

${scenarios}
${productComparison()}

<section class="solution-strip"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Where teams start</p><h2>Fix the biggest<br>bottleneck first.</h2></div>
  <div class="solution-rows">
    ${[['01','Automate 2D manufacturing drawings','Replace manual view placement and overlapping dimensions with algorithmic .SLDDRW layout.','/solutions/#drawings'],
        ['02','Configure-to-order assemblies & PDM','Turn repeatable custom orders into rule-driven assemblies checked straight into PDM with ERP BOMs.','/solutions/#configuration'],
        ['03','Local-first security & IP protection','Keep CAD strictly on your internal Windows network with clean client IP ownership.','/security/']].map(([num,title,copy,url]) => `<a href="${url}" data-card-light><span>${num}</span><div><h3>${title}</h3><p>${copy}</p></div>${icon('arrow')}</a>`).join('')}
  </div>
</div></section>
${earlyAccess()}
${cta()}
`;

export const demoPage = `
${intro('Demo library', 'SOLIDWORKS workflows in motion.', 'Four procedural 3D workflow illustrations for CadKit assemblies, Section A–A drawings, and CadAI Task Pane modeling. Not live recorded CAD captures.')}
<div class="wrap actions lab-jump">${link('#solidworks-films','SOLIDWORKS workflows','primary')}${link('#workflow-films','Workbench workflows')}${link('/pricing/#roi-calculator','Estimate ROI','plain')}</div>
<section class="band film-library" id="solidworks-films"><div class="wrap">
  <div class="section-head"><p class="kicker">Illustrated SOLIDWORKS workflows</p><h2>Desktop SOLIDWORKS &amp; Task Pane.</h2></div>
  <div class="two-grid">${film('cadkit-solidworks')}${film('cadai-solidworks')}</div>
  <div class="film-subhead" id="workflow-films"><p class="kicker">Illustrated CAD workflows</p><h3>Standalone modeling, mating &amp; Section A–A</h3></div>
  <div class="two-grid">${film('cadkit')}${film('cadai')}</div>
</div></section>
${cta()}`;
