import { cta, icon, link, textLink } from './components.mjs';
import { accordions } from './demos.mjs';
import { cadaiPlanGrid } from './cadai-plans.mjs';

// Automation services in USD (founding vs. standard rates). Market check, Dec 2026:
// custom SOLIDWORKS API automation commonly runs $15k to $100k+, and yearly upkeep about 15 to 20% of the build.
const tiers = [
  {
    name: 'Automation Audit',
    audience: 'Step 1 · Proof',
    founding: '$5,000',
    standard: '$7,500',
    unit: '2-week fixed fee',
    foundingSub: '50% ($2,500) credited to the build within 30 days',
    standardSub: '50% ($3,750) credited to the build within 30 days',
    description: 'Prove it works and pays back on one real SOLIDWORKS assembly before a full build.',
    items: [
      'Review of your models, drawings, PDM and rules',
      'Working proof on one real part or assembly',
      'Clear scope of what to automate first',
      'Payback model and a fixed price for the build'
    ],
    action: 'Book an Audit',
    url: '/contact/#audit'
  },
  {
    name: 'Automation Build',
    audience: 'Step 2 · Your system',
    primary: true,
    founding: 'From $24,000',
    standard: 'From $32,000',
    unit: '6–12 weeks · paid 40/30/30',
    foundingSub: 'A full assembly, drawing and PDM system is typically $35k',
    standardSub: 'A full assembly, drawing and PDM system is typically $48k',
    description: 'A custom system that builds your product line in SOLIDWORKS from your rules.',
    items: [
      'Parts and assemblies from your master models',
      'Finished drawings with GD&T and BOM tables',
      'Rule checks, PDM check-in and PDF/DXF export',
      'You own your rules and templates'
    ],
    action: 'Scope a build',
    url: '/contact/#custom-build'
  },
  {
    name: 'Support & updates',
    audience: 'Step 3 · Optional',
    founding: 'From $400',
    standard: 'From $600',
    unit: 'per month · cancel anytime',
    foundingSub: 'Scales with the number of systems we look after',
    standardSub: 'Scales with the number of systems we look after',
    description: 'Keep your system working across SOLIDWORKS releases and changing products.',
    items: [
      'Updates for each new SOLIDWORKS release',
      'Small rule and template changes each month',
      'Fixes and priority email support',
      'Bigger additions quoted at a set price'
    ],
    action: 'Ask about support',
    url: '/contact/#licensing'
  }
];

const comparisons = [
  ['Purpose', 'Prove it works on one product line', 'Automate one product line', 'Keep it working and growing'],
  ['You get', 'Audit report, working proof, fixed quote', 'Models, assemblies, drawings, BOMs, PDM', 'Release updates, changes, support'],
  ['Where it runs', 'Under NDA, on your machine or by remote session', 'Your own SOLIDWORKS seats', 'Your own SOLIDWORKS seats'],
  ['Ownership', 'The report is yours', 'Your rules are yours; CadKit parts are licensed with the system', 'Same as the build'],
  ['Payback', 'Lowers the risk of the build', 'Often 4–8 months against one new hire', 'Protects the build over time']
];

export const pricing = `
<section class="page-intro pricing-intro" data-cad-field><div class="wrap">
  <p class="kicker"><span class="status-dot"></span> Two ways to work with us</p><h1>Pricing<span>.</span></h1>
  <p class="lead">Use CadAI yourself for a monthly fee, or have us automate a whole workflow for you, starting with a fixed-fee Audit.</p>
  <div class="actions">${link('#cadai-plans', 'CadAI plans', 'primary')}${link('#automation-services', 'Automation services')}</div>
</div></section>

<section class="pricing-section" id="cadai-plans"><div class="wrap">
  <div class="editorial-head"><p class="kicker">CadAI · do it yourself</p><h2>CadAI plans.</h2><p class="section-copy">Bring your own AI and pay for the tool only, or pick a plan with AI included.</p></div>
  ${cadaiPlanGrid()}
</div></section>

<section class="pricing-section" id="automation-services"><div class="wrap" data-pricing>
  <div class="editorial-head"><p class="kicker">Automation · we build it</p><h2>Automation services.</h2><p class="section-copy">A fixed-fee Audit first, then a build with clear milestones, then optional monthly support.</p></div>
  <div class="pricing-controls">
    <div role="group" aria-label="Rate schedule" class="billing-toggle">
      <button type="button" data-stage="founding" aria-pressed="true">Founding client <span>First projects</span></button>
      <button type="button" data-stage="standard" aria-pressed="false">Standard</button>
    </div>
    <p>USD · Proposed terms</p>
    <p class="sr-only" data-price-status role="status"></p>
  </div>
  <div class="pricing-grid pricing-grid-3">
    ${tiers.map(tier => `<article class="plan${tier.primary ? ' plan-primary' : ''}" data-tilt>
      <p class="plan-audience">${tier.audience}</p>
      <h3 class="plan-name">${tier.name}</h3>
      <p class="plan-description">${tier.description}</p>
      <p class="plan-price" data-tier-price data-founding="${tier.founding}" data-standard="${tier.standard}" data-unit="${tier.unit}"><strong data-amount>${tier.founding}</strong><span data-price-unit> ${tier.unit}</span></p>
      <p class="plan-billing" data-tier-sub data-founding-sub="${tier.foundingSub}" data-standard-sub="${tier.standardSub}">${tier.foundingSub}</p>
      ${link(tier.url, tier.action, tier.primary ? 'primary' : 'secondary')}
      <ul>${tier.items.map(item => `<li>${icon('check')}<span>${item}</span></li>`).join('')}</ul>
    </article>`).join('')}
  </div>
</div></section>

<section class="band" id="roi-calculator"><div class="wrap">
  <div class="editorial-head">
    <p class="kicker">Illustrative ROI estimator</p>
    <h2>Compare automation against hiring headcount.</h2>
    <p class="section-copy">Model illustrative annual engineering capacity reclaimed against a representative $35,000 founding build. Exact scope is verified in the Audit.</p>
  </div>
  <div class="roi-panel" data-roi-calc data-card-light>
    <div class="roi-inputs">
      <div class="param"><label for="roi-eng">SOLIDWORKS design engineers</label><output for="roi-eng" data-roi-out="eng">6 engineers</output><input id="roi-eng" data-roi-in="eng" type="range" min="2" max="25" step="1" value="6"></div>
      <div class="param"><label for="roi-cost">Avg fully loaded cost / engineer</label><output for="roi-cost" data-roi-out="cost">$140,000 / yr</output><input id="roi-cost" data-roi-in="cost" type="range" min="60000" max="170000" step="5000" value="140000"></div>
      <div class="param"><label for="roi-rep">Time spent on repetitive variants &amp; drawings</label><output for="roi-rep" data-roi-out="rep">35%</output><input id="roi-rep" data-roi-in="rep" type="range" min="15" max="65" step="5" value="35"></div>
      <div class="param"><label for="roi-save">Conservative Phase-1 reduction</label><output for="roi-save" data-roi-out="save">50%</output><input id="roi-save" data-roi-in="save" type="range" min="25" max="70" step="5" value="50"></div>
    </div>
    <div class="roi-outputs">
      <dl class="roi-metrics">
        <div><dt>Annual capacity reclaimed</dt><dd data-roi-val="savings">$147,000 / yr</dd></div>
        <div><dt>Equivalent headcount</dt><dd data-roi-val="fte">1.05 FTE</dd></div>
        <div><dt>Payback (vs. $35k build)</dt><dd data-roi-val="payback">3.1 months</dd></div>
        <div><dt>Year-1 net ROI</dt><dd data-roi-val="roi">292%</dd></div>
      </dl>
      <p class="roi-note">Illustrative local calculation ($5,000 Audit with 50% credit + $35,000 Founding Tier-B build = $37,500 net Year-1 outlay; excludes faster quoting win-rate upside).</p>
      <div class="actions">${link('/contact/#audit', 'Verify in a 2-week Audit', 'primary')}${link('/security/', 'Security & IP', 'plain')}${textLink('/checklist/', 'Check your readiness')}</div>
    </div>
  </div>
</div></section>

<section class="band"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Automation services compared</p><h2>From proof to a system that keeps paying back.</h2></div>
  <div class="table-scroll" role="region" aria-label="Automation services comparison" tabindex="0"><table class="comparison pricing-comparison">
    <thead><tr><th scope="col">Dimension</th>${tiers.map(tier => `<th scope="col">${tier.name}</th>`).join('')}</tr></thead>
    <tbody>${comparisons.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>
</div></section>

<section class="band"><div class="wrap split">
  <div class="editorial-head"><p class="kicker">Pricing FAQ</p><h2>Clear terms before day one.</h2></div>
  ${accordions([
    ['What is the difference between Your own AI and AI included?', '<p>With <strong>Your own AI</strong>, you connect your own AI subscription or API key and pay us only for the tool. Your AI provider bills you for usage. With <strong>AI included</strong>, we run the models for you, and each plan comes with a monthly usage allowance.</p>'],
    ['Can I switch CadAI plans?', '<p>Yes. You can move between plans at any time, and the change applies from your next billing period. Every plan starts with a 14-day free trial.</p>'],
    ['Are SOLIDWORKS licenses included?', '<p>No. CadAI and our automation systems run inside your own licensed SOLIDWORKS seats.</p>'],
    ['Why start automation with a paid Audit?', '<p>Checking your models, rules and drawings first stops surprises later. You get a working proof on your real geometry and a fixed build price, and 50% of the Audit fee is credited if you go ahead within 30 days.</p>'],
    ['Who owns what?', '<p>You own your product rules, formulas, templates and BOM mappings. CadKit, our in-house toolkit, stays ours, and your system includes the right to use the CadKit parts inside it for as long as you use the system.</p>'],
    ['Do I need Support &amp; updates?', '<p>No, it is optional. Without it, your system keeps running as delivered. With it, we update it for new SOLIDWORKS releases and make small changes each month.</p>'],
    ['How does this compare to DriveWorks?', '<p>DriveWorks is a mature rules-based configurator. We write your rules as version-controlled C# with our own drawing layout engine. The Audit compares both routes on your real product line before you commit.</p>']
  ])}
</div></section>
${cta()}
`;
