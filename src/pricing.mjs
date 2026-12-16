import { cta, icon, link, textLink } from './components.mjs';
import { accordions } from './demos.mjs';

// Commercial B2B engagement tiers in USD (Founding Partner vs. Standard Commercial rates).
const tiers = [
  {
    name: 'Automation Blueprint Audit',
    audience: 'Layer 1 · Discovery',
    founding: '$5,000',
    standard: '$7,500',
    unit: '2-week fixed fee',
    foundingSub: '50% ($2,500) credited to Phase 1 within 30 days',
    standardSub: '50% ($3,750) credited to Phase 1 within 30 days',
    description: 'Prove feasibility and payback on one real SOLIDWORKS assembly before a full build.',
    items: [
      '25-point CAD, mate, PDM & drawing audit',
      'Working PoC on 1 representative part/sub-assembly',
      'Core vs. custom rule scoping',
      'CFO payback model & fixed-price Phase 1 quote'
    ],
    action: 'Book Blueprint Audit',
    url: '/contact/#audit',
    sample: '/sample-audit/'
  },
  {
    name: 'Turnkey CadKit System',
    audience: 'Layer 2 · Custom build',
    primary: true,
    founding: 'From $24,000',
    standard: 'From $32,000',
    unit: '6–12 weeks · 40/30/30',
    foundingSub: 'Full assembly + drawing + PDM typically $35k founding',
    standardSub: 'Full assembly + drawing + PDM typically $48k standard',
    description: 'Custom deterministic C#/.NET SOLIDWORKS automation built for your product line.',
    items: [
      'Hybrid Master-Model + API 3D parts & assemblies',
      'Collision-free .SLDDRW drawings, GD&T & BOM',
      'Validation gates, PDM check-in & PDF/DXF export',
      '100% client-owned product rules & templates'
    ],
    action: 'Scope a Custom Build',
    url: '/contact/#custom-build'
  },
  {
    name: 'CadKit Runtime License',
    audience: 'Layer 3 · Annual license',
    founding: 'From $8,000',
    standard: 'From $9,000',
    unit: 'per year · site license',
    foundingSub: 'Includes annual SOLIDWORKS upgrade assurance',
    standardSub: 'Scales by product lines & automation nodes',
    description: 'Annual site runtime license for deployed CadKit Core & Drawing Engines.',
    items: [
      'Runs on your licensed local Desktop SOLIDWORKS',
      'Annual SOLIDWORKS version upgrade compatibility',
      'Drawing layout solver & validation updates',
      'Priority engineering support SLA'
    ],
    action: 'Discuss Licensing',
    url: '/contact/#licensing'
  },
  {
    name: 'Private CadAI & Enterprise',
    audience: 'Layer 4 · Expansion',
    founding: 'From $12,000',
    standard: 'Custom',
    unit: 'per year · scoped',
    foundingSub: 'Optional BYO-LLM / local CadAI pilot',
    standardSub: 'Multi-line rollouts, ERP sync & source escrow',
    description: 'Add private local-first AI spec intake and multi-line automation.',
    items: [
      'Local LLM or private Azure / ZDR AI tenant',
      'Unstructured RFQ extraction into CadKit inputs',
      'Multi-family rollouts & ERP BOM sync',
      'Optional source escrow & InfoSec review'
    ],
    action: 'Discuss Private CadAI',
    url: '/contact/#cadai-pilot'
  }
];

const comparisons = [
  ['Purpose', 'Validate ROI & CAD readiness on 1 line', 'Production automation for 1 product line', 'Run & upgrade deployed systems annually', 'Scale multi-line + private AI intake'],
  ['Deliverables', 'Audit report, live PoC, fixed quote', '3D CAD, .SLDDRW drawings, BOM, PDM', 'Runtime license, SW upgrades, SLA', 'Private CadAI, ERP sync, multi-line'],
  ['Deployment', 'Mutual NDA · local or VPN/RDP', 'Client Desktop SOLIDWORKS', 'Client Desktop SOLIDWORKS', 'On-prem / ZDR · zero cloud CAD'],
  ['IP ownership', '100% client-owned report', 'Client rules; AutoGenCAD Core', 'Annual site runtime license', 'Optional third-party source escrow'],
  ['Payback', 'De-risks Phase 1 spend', '4–8 months vs. 1 engineering hire', 'Protects across SW releases', 'Compounds quoting capacity']
];

export const pricing = `
<section class="page-intro pricing-intro" data-cad-field><div class="wrap">
  <p class="kicker"><span class="status-dot"></span> Proposed commercial engagements</p><h1>Built for measurable<br>engineering ROI<span>.</span></h1>
  <p class="lead">Start with a fixed-fee 2-week Blueprint Audit on your real SOLIDWORKS models, then deploy deterministic automation with transparent milestones.</p>
</div></section>

<section class="pricing-section"><div class="wrap" data-pricing>
  <div class="pricing-controls">
    <div role="group" aria-label="Commercial rate schedule" class="billing-toggle">
      <button type="button" data-stage="founding" aria-pressed="true">Founding Partner <span>First deployments</span></button>
      <button type="button" data-stage="standard" aria-pressed="false">Standard Commercial</button>
    </div>
    <p>USD · Proposed B2B terms (native validation underway)</p>
    <p class="sr-only" data-price-status role="status"></p>
  </div>
  <div class="pricing-grid">
    ${tiers.map(tier => `<article class="plan${tier.primary ? ' plan-primary' : ''}" data-tilt>
      <p class="plan-audience">${tier.audience}</p>
      <h2>${tier.name}</h2>
      <p class="plan-description">${tier.description}</p>
      <p class="plan-price" data-tier-price data-founding="${tier.founding}" data-standard="${tier.standard}" data-unit="${tier.unit}"><strong data-amount>${tier.founding}</strong><span data-price-unit> ${tier.unit}</span></p>
      <p class="plan-billing" data-tier-sub data-founding-sub="${tier.foundingSub}" data-standard-sub="${tier.standardSub}">${tier.foundingSub}</p>
      ${link(tier.url, tier.action, tier.primary ? 'primary' : 'secondary')}
      <ul>${tier.items.map(item => `<li>${icon('check')}<span>${item}</span></li>`).join('')}</ul>
      ${tier.sample ? textLink(tier.sample, 'See a sample report') : ''}
    </article>`).join('')}
  </div>
</div></section>

<section class="band" id="roi-calculator"><div class="wrap">
  <div class="editorial-head">
    <p class="kicker">Illustrative ROI estimator</p>
    <h2>Compare automation against hiring headcount.</h2>
    <p class="section-copy">Model illustrative annual engineering capacity reclaimed against a representative $35,000 founding build. Exact scope is verified in the Blueprint Audit.</p>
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
  <div class="editorial-head"><p class="kicker">Engagement comparison</p><h2>From audit to compounding automation.</h2></div>
  <div class="table-scroll" role="region" aria-label="Engagement tier comparison" tabindex="0"><table class="comparison pricing-comparison">
    <thead><tr><th scope="col">Dimension</th>${tiers.map(tier => `<th scope="col">${tier.name}</th>`).join('')}</tr></thead>
    <tbody>${comparisons.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>
</div></section>

<section class="band"><div class="wrap split">
  <div class="editorial-head"><p class="kicker">Commercial FAQ</p><h2>Clear terms before day one.</h2></div>
  ${accordions([
    ['Why start with a $5,000 Blueprint Audit?', '<p>Auditing legacy model hygiene, tribal rules, and drawing clutter up front prevents overruns. You get a working PoC on your real geometry and a fixed Phase-1 quote—with 50% credited back if you proceed within 30 days.</p>'],
    ['Who owns the IP?', '<p>You own 100% of your product rules, formulas, templates, and BOM mappings. AutoGenCAD retains only general-purpose CadKit Core/CadAI libraries, with optional source escrow for enterprise accounts.</p>'],
    ['Are SOLIDWORKS or AI API licenses included?', '<p>No. Automation runs inside your licensed Desktop SOLIDWORKS and PDM seats. Optional Private CadAI connects to your own local LLM or ZDR enterprise tenant.</p>'],
    ['How does this compare to DriveWorks Pro?', '<p>DriveWorks is a mature, rules-based configurator. CadKit takes a different route: your product rules live in version-controlled C#/.NET code, with a dedicated free-space drawing layout engine. The Blueprint Audit compares both routes on your real product line before you commit.</p>']
  ])}
</div></section>
${cta()}
`;
