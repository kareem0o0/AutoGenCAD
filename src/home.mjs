import { cta, earlyAccess, icon, intro, link, textLink } from './components.mjs';
import { film, heroShowcase } from './studio.mjs';

export const home = `
<section class="home-lead" data-cad-field><div class="wrap">
  <div class="home-head">
    <div class="home-title">
      <p class="kicker"><span class="status-dot"></span> SOLIDWORKS automation for engineer-to-order manufacturers</p>
      <h1>Automate the engineering<br>you repeat<span>.</span></h1>
    </div>
    <div class="home-context">
      <p class="lead">We turn your product rules into SOLIDWORKS parts, assemblies and 2D drawings with <strong>CadKit</strong>, and add <strong>CadAI</strong>, a private AI assistant, for the jobs rules can’t cover.</p>
      <div class="actions">${link('/contact/#audit', 'Book an Audit', 'primary')}${link('/demo/#solidworks-films', 'Watch demos', 'plain', 'play')}${textLink('/checklist/', 'Check your readiness')}</div>
    </div>
  </div>
  ${heroShowcase()}
  <div class="home-studio-caption"><span>Procedural 3D workflow illustrations (not live CAD captures). Switch tabs above to compare CadKit and CadAI.</span><a href="/pricing/#roi-calculator">Estimate ROI ${icon('arrow')}</a></div>
</div></section>

<section class="trust-strip" aria-label="Key deployment guarantees"><div class="wrap trust-grid">
  <div data-tilt="subtle">${icon('cube')}<strong>Desktop SOLIDWORKS Native</strong><span>Runs on your licensed Windows seats. No cloud migration.</span></div>
  <div data-tilt="subtle">${icon('lock')}<strong>Private by design</strong><span>Runs on your own network. CAD files never go to a public cloud.</span></div>
  <div data-tilt="subtle">${icon('file')}<strong>Finished drawings</strong><span>Views, sections and dimensions placed for you, without overlaps.</span></div>
  <div data-tilt="subtle">${icon('check')}<strong>You Own Your Rules</strong><span>100% client-owned product logic with engineer sign-off.</span></div>
</div></section>

<section class="comparison-strip" id="compare" data-card-light><div class="wrap">
  <div><p class="kicker">How they fit</p><h2>Two products.<br>One job each.</h2></div>
  <article data-card-light><p class="product-name">CadKit · Core Engine</p><h3>Repeatable output.</h3><p>Custom automation for product families like pumps, valves, conveyors, skids and enclosures. The same inputs always give the same models, drawings and BOMs.</p>${textLink('/cadkit/','CadKit architecture')}</article>
  <article data-card-light><p class="product-name">CadAI · Intelligence</p><h3>Handle messy inputs.</h3><p>A private AI assistant in SOLIDWORKS that reads customer spec sheets and checks parts against your rules. An engineer approves every step before it runs.</p>${textLink('/cadai/','CadAI safety model')}</article>
</div></section>


<section class="solution-strip"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Where teams start</p><h2>Fix the biggest<br>bottleneck first.</h2></div>
  <div class="solution-rows">
    ${[['01','Automate 2D manufacturing drawings','Stop placing views and untangling dimensions by hand on every order.','/solutions/#drawings'],
        ['02','Configure-to-order assemblies & PDM','Turn repeatable custom orders into rule-driven assemblies checked straight into PDM with ERP BOMs.','/solutions/#configuration'],
        ['03','Local-first security & IP protection','Keep CAD on your own network, and own every product rule we write for you.','/security/']].map(([num,title,copy,url]) => `<a href="${url}" data-card-light><span>${num}</span><div><h3>${title}</h3><p>${copy}</p></div>${icon('arrow')}</a>`).join('')}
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
