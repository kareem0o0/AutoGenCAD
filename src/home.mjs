import { cta, icon, intro, link, textLink } from './components.mjs';
import { film, heroShowcase } from './studio.mjs';
import { productComparison } from './labs.mjs';
import { scenarios } from './capabilities.mjs';

export const home = `
<section class="home-lead" data-cad-field><div class="wrap">
  <div class="home-head">
    <div class="home-title">
      <p class="kicker"><span class="status-dot"></span> Deterministic SOLIDWORKS automation for ETO manufacturers</p>
      <h1>Automate the engineering<br>you repeat<span>.</span></h1>
    </div>
    <div class="home-context">
      <p class="lead">AutoGenCAD builds custom, deterministic Desktop SOLIDWORKS automation systems powered by <strong>CadKit</strong>—covering 3D parts, assemblies, and collision-free manufacturing drawings—paired with private, local-first <strong>CadAI</strong> intelligence where AI genuinely adds value.</p>
      <div class="actions">${link('/contact/#audit', 'Book an Automation Audit', 'primary')}${link('/demo/#solidworks-films', 'Watch all workflow demos', 'plain', 'play')}</div>
    </div>
  </div>
  ${heroShowcase()}
  <div class="home-studio-caption"><span>Procedural 3D workflow illustrations (not live native SOLIDWORKS captures). Switch tabs above to compare CadKit and CadAI.</span><a href="/pricing/#roi-calculator">Estimate your ROI ${icon('arrow')}</a></div>
</div></section>

<section class="trust-strip" aria-label="Security and deployment guarantees"><div class="wrap trust-grid">
  <div data-tilt="subtle">${icon('cube')}<strong>Desktop SOLIDWORKS Native</strong><span>Runs on your existing licensed Windows seats—no 3DEXPERIENCE cloud migration required.</span></div>
  <div data-tilt="subtle">${icon('lock')}<strong>Local-First &amp; Zero Cloud CAD</strong><span>Deterministic offline C# execution; optional BYO-LLM / local AI keeps CAD geometry off external servers.</span></div>
  <div data-tilt="subtle">${icon('file')}<strong>Free-Space Drawing Layout</strong><span>Algorithmic .SLDDRW view placement, section cuts, BOMs, and dimension avoidance built in.</span></div>
  <div data-tilt="subtle">${icon('check')}<strong>Clean IP Ownership</strong><span>You own 100% of your product rules &amp; templates; licensed engineers review every deliverable.</span></div>
</div></section>

<section class="feature-section" id="products"><div class="wrap">
  <div class="editorial-head"><p class="kicker">One platform, two complementary layers</p><h2>Deterministic execution.<br>Intelligent intake.</h2></div>
  <article class="product-story">
    <div class="story-copy"><p class="product-name">${icon('layers')} CadKit Platform</p><h3>Custom SOLIDWORKS systems built on reusable C# engines.</h3><p>Instead of writing brittle one-off macros from scratch, we build tailored configure-to-order automation for your product lines on top of CadKit’s Geometry, Model, Assembly, and Free-Space Drawing Engines—delivering faster builds, native PDM/BOM handoffs, and annual SOLIDWORKS upgrade assurance.</p>${textLink('/cadkit/', 'Explore CadKit automation')}</div>
    ${film('cadkit')}
  </article>
  <article class="product-story reversed">
    <div class="story-copy"><p class="product-name">${icon('ai')} CadAI Assistant</p><h3>Private, local-first AI inside the SOLIDWORKS Task Pane.</h3><p>Bridge unstructured customer RFQ specs, model inspections, and company design rules to verified native SOLIDWORKS operations—connecting to your own local LLM or Zero-Data-Retention enterprise tenant with mandatory engineer review before execution.</p>${textLink('/cadai/', 'Explore Private CadAI')}</div>
    ${film('cadai')}
  </article>
</div></section>

<section class="comparison-strip" id="compare" data-card-light><div class="wrap">
  <div><p class="kicker">Why manufacturers choose both</p><h2>AI proposes.<br>Deterministic code builds.</h2></div>
  <article data-card-light><p class="product-name">CadKit · Core Engine</p><h3>100% repeatable manufacturing output.</h3><p>For ETO product families—pumps, valves, conveyors, AHUs, skids, and enclosures—that need identical drawing standards, interference checks, and BOMs every single time.</p>${textLink('/cadkit/','See CadKit architecture')}</article>
  <article data-card-light><p class="product-name">CadAI · Intelligence Layer</p><h3>Handle messy inputs &amp; ad-hoc checks.</h3><p>Parse customer spec sheets into validated parameters, check existing geometry against company rules, and review proposed operations before anything touches production CAD.</p>${textLink('/cadai/','See CadAI safety model')}</article>
</div></section>

${scenarios}
${productComparison()}

<section class="solution-strip"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Where ETO teams start</p><h2>Fix the highest-cost<br>engineering bottleneck first.</h2></div>
  <div class="solution-rows">
    ${[['01','Automate 2D manufacturing drawings','Eliminate manual view placement, overlapping dimensions, section cuts, and BOM balloons with CadKit’s free-space drawing layout engine.','/solutions/#drawings'],
        ['02','Configure-to-order parts, assemblies & PDM','Turn 65–85% repeatable custom orders into rule-driven .SLDPRT/.SLDASM packages checked straight into SOLIDWORKS PDM with ERP-ready BOMs.','/solutions/#configuration'],
        ['03','Deploy local-first security & IP protection','Keep CAD geometry strictly inside your licensed Desktop SOLIDWORKS network with clean Foreground/Background IP terms and engineer sign-off gates.','/security/']].map(([num,title,copy,url]) => `<a href="${url}" data-card-light><span>${num}</span><div><h3>${title}</h3><p>${copy}</p></div>${icon('arrow')}</a>`).join('')}
  </div>
</div></section>
${cta('Start with a 2-week Automation Blueprint Audit.', 'We audit one representative SOLIDWORKS product family under NDA, build a working proof-of-concept on your geometry, and deliver a CFO payback model before you commit to a full build.')}
`;

export const demoPage = `
${intro('Demo library', 'See SOLIDWORKS workflows take shape.', 'Watch our four procedural 3D workflow illustrations for CadKit assemblies, Section A–A drawings, and Private CadAI Task Pane modeling. Every video is clearly labeled as an illustrated workflow render—not a live recorded SOLIDWORKS capture.')}
<div class="wrap actions lab-jump">${link('#solidworks-films','SOLIDWORKS workflows','primary')}${link('#workflow-films','Workbench workflows')}${link('/pricing/#roi-calculator','Estimate your ROI','plain')}</div>
<section class="band film-library" id="solidworks-films"><div class="wrap">
  <div class="section-head"><p class="kicker">Illustrated SOLIDWORKS workflows</p><h2>Native Desktop SOLIDWORKS &amp; Task Pane workflows.</h2><p class="section-copy">Procedural 3D workflow illustrations showing the CadKit .NET 10 SDK (<code>.SLDASM</code> to <code>.SLDDRW</code> with GD&amp;T, BOM, and Rev A PDF) and the CadAI SOLIDWORKS Task Pane add-in (<code>.SLDPRT</code>).</p></div>
  <div class="two-grid">${film('cadkit-solidworks')}${film('cadai-solidworks')}</div>
  <div class="film-subhead" id="workflow-films"><p class="kicker">Illustrated CAD workflows</p><h3>Standalone workbench modeling, mating &amp; Section A–A</h3></div>
  <div class="two-grid">${film('cadkit')}${film('cadai')}</div>
</div></section>
${cta()}`;
