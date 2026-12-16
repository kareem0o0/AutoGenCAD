import { cta, earlyAccess, icon, intro, link, textLink } from './components.mjs';
import { film, heroShowcase } from './studio.mjs';

export const home = `
<section class="home-lead" data-cad-field><div class="wrap">
  <div class="home-head">
    <div class="home-title">
      <p class="kicker"><span class="status-dot"></span> AI and automation for SOLIDWORKS teams</p>
      <h1>Automate the engineering<br>you repeat<span>.</span></h1>
    </div>
    <div class="home-context">
      <p class="lead">Use <strong>CadAI</strong>, our AI assistant, to model and edit parts yourself. Or have us <strong>automate a whole workflow</strong> for you: models, drawings, BOMs and checks built from your rules.</p>
      <div class="actions">${link('/cadai/', 'Try CadAI', 'primary')}${link('/automation/', 'Automate a workflow')}${link('/demo/#solidworks-films', 'Watch demos', 'plain', 'play')}</div>
    </div>
  </div>
  ${heroShowcase()}
  <div class="home-studio-caption"><span>Procedural 3D workflow illustrations (not live CAD captures). Switch tabs above to see both.</span><a href="/pricing/#roi-calculator">Estimate ROI ${icon('arrow')}</a></div>
</div></section>

<section class="trust-strip" aria-label="Key deployment guarantees"><div class="wrap trust-grid">
  <div data-tilt="subtle">${icon('cube')}<strong>Desktop SOLIDWORKS Native</strong><span>Runs on your licensed Windows seats. No cloud migration.</span></div>
  <div data-tilt="subtle">${icon('ai')}<strong>Your AI or ours</strong><span>Bring your own AI subscription, or use the models we run for you.</span></div>
  <div data-tilt="subtle">${icon('file')}<strong>Finished drawings</strong><span>Views, sections and dimensions placed for you, without overlaps.</span></div>
  <div data-tilt="subtle">${icon('check')}<strong>You own your rules</strong><span>The product logic we write for you is yours.</span></div>
</div></section>

<section class="comparison-strip" id="compare" data-card-light><div class="wrap">
  <div><p class="kicker">Two ways to work with us</p><h2>Do it yourself,<br>or let us build it.</h2></div>
  <article data-card-light><p class="product-name">CadAI · AI assistant · from $25 a month</p><h3>Do it yourself.</h3><p>An AI assistant in the SOLIDWORKS Task Pane. Describe a part or a change, check the plan, and CadAI builds it as normal features. Use your own AI subscription or ours.</p>${textLink('/cadai/','See CadAI and plans')}</article>
  <article data-card-light><p class="product-name">Automation services · from a $5,000 Audit</p><h3>We build it for you.</h3><p>For product families like pumps, valves, conveyors, skids and enclosures, we build a system that turns each order into models, drawings and BOMs, the same way every time.</p>${textLink('/automation/','See how a project runs')}</article>
</div></section>


<section class="solution-strip"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Where teams start</p><h2>Fix the biggest<br>bottleneck first.</h2></div>
  <div class="solution-rows">
    ${[['01','Automate 2D manufacturing drawings','Stop placing views and untangling dimensions by hand on every order.','/automation/#drawings'],
        ['02','Configure-to-order assemblies & PDM','Turn repeatable custom orders into rule-driven assemblies checked straight into PDM with ERP BOMs.','/automation/#configuration'],
        ['03','Faster modeling and edits with AI','Let CadAI handle quick parts, feature edits and rule checks inside SOLIDWORKS.','/cadai/']].map(([num,title,copy,url]) => `<a href="${url}" data-card-light><span>${num}</span><div><h3>${title}</h3><p>${copy}</p></div>${icon('arrow')}</a>`).join('')}
  </div>
</div></section>
${earlyAccess()}
${cta()}
`;

export const demoPage = `
${intro('Demo library', 'SOLIDWORKS workflows in motion.', 'Four procedural 3D workflow illustrations: automated assemblies and Section A–A drawings, and CadAI modeling in the Task Pane. Not live recorded CAD captures.')}
<div class="wrap actions lab-jump">${link('#solidworks-films','SOLIDWORKS workflows','primary')}${link('#workflow-films','Workbench workflows')}${link('/pricing/#roi-calculator','Estimate ROI','plain')}</div>
<section class="band film-library" id="solidworks-films"><div class="wrap">
  <div class="section-head"><p class="kicker">Illustrated SOLIDWORKS workflows</p><h2>Desktop SOLIDWORKS &amp; Task Pane.</h2></div>
  <div class="two-grid">${film('cadkit-solidworks')}${film('cadai-solidworks')}</div>
  <div class="film-subhead" id="workflow-films"><p class="kicker">Illustrated CAD workflows</p><h3>Standalone modeling, mating &amp; Section A–A</h3></div>
  <div class="two-grid">${film('cadkit')}${film('cadai')}</div>
</div></section>
${cta()}`;
