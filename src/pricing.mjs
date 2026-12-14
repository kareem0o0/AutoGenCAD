import { cta, icon, link } from './components.mjs';
import { accordions } from './demos.mjs';

// Commercial B2B engagement tiers in USD (Founding Partner vs. Standard Commercial rates).
const tiers = [
  {
    name: 'Automation Blueprint Audit',
    audience: 'Layer 1 · Fixed-fee discovery',
    founding: '$5,000',
    standard: '$7,500',
    unit: '2-week fixed fee',
    foundingSub: '50% ($2,500) credited to Phase 1 within 30 days',
    standardSub: '50% ($3,750) credited to Phase 1 within 30 days',
    description: 'Prove feasibility and CFO payback on one of your actual SOLIDWORKS assemblies before committing to a full build.',
    items: [
      '25-point CAD, mate, PDM & drawing template hygiene audit',
      'Working proof-of-concept on 1 representative part or sub-assembly',
      'Rule separation (repeatable core vs. custom engineering)',
      'CFO ROI model & fixed-price Phase 1 milestone proposal'
    ],
    action: 'Book Blueprint Audit',
    url: '/contact/#audit'
  },
  {
    name: 'Turnkey CadKit System',
    audience: 'Layer 2 · Custom delivery',
    primary: true,
    founding: 'From $24,000',
    standard: 'From $32,000',
    unit: '6–12 weeks · 40/30/30 milestones',
    foundingSub: 'Full ETO assembly + drawing + PDM typically $35k founding',
    standardSub: 'Full ETO assembly + drawing + PDM typically $48k standard',
    description: 'Tailored deterministic C#/.NET SOLIDWORKS automation built for your product family on top of CadKit engines.',
    items: [
      'Parametric 3D parts & assemblies (hybrid Master-Model + API)',
      'Automated collision-free .SLDDRW manufacturing drawings & BOM',
      'Deterministic validation rules, PDM check-in & PDF/DXF exports',
      'You retain 100% ownership of your product rules & templates'
    ],
    action: 'Scope a Custom Build',
    url: '/contact/#custom-build'
  },
  {
    name: 'CadKit Runtime & Drawing License',
    audience: 'Layer 3 · Annual site license',
    founding: 'From $8,000',
    standard: 'From $9,000',
    unit: 'per year · site license',
    foundingSub: 'Includes annual SOLIDWORKS release upgrade assurance',
    standardSub: 'Scales by product lines & automated workstation nodes',
    description: 'Commercial runtime authorization for CadKit Core & Drawing Engine libraries running inside your Desktop SOLIDWORKS seats.',
    items: [
      'Runs strictly on your licensed local Desktop SOLIDWORKS seats',
      'Annual SOLIDWORKS version upgrade compatibility (e.g., 2026 → 2027)',
      'Free-space drawing layout solver & verification engine updates',
      'Priority engineering bug-fix & technical support SLA'
    ],
    action: 'Discuss Runtime Licensing',
    url: '/contact/#licensing'
  },
  {
    name: 'Private CadAI & Multi-Line Enterprise',
    audience: 'Layer 4 · Expansion & AI intake',
    founding: 'From $12,000',
    standard: 'Custom',
    unit: 'per year · scoped deployment',
    foundingSub: 'Optional BYO-LLM / local on-prem CadAI pilot for engineering teams',
    standardSub: 'Multi-line automation, ERP BOM sync & source-escrow option',
    description: 'Add private, local-first AI spec intake and rule checking on top of deterministic CadKit execution—zero cloud CAD uploads.',
    items: [
      'Local LLM or customer-owned Azure OpenAI / Zero-Data-Retention API',
      'Unstructured RFQ/PDF spec extraction into validated CadKit inputs',
      'Multi-family product rollouts & ERP BOM integration',
      'Optional third-party source escrow & InfoSec architecture review'
    ],
    action: 'Discuss Private CadAI',
    url: '/contact/#cadai-pilot'
  }
];

const comparisons = [
  ['Commercial purpose', 'Validate ROI & CAD readiness on 1 real family', 'Deliver production automation for 1 product line', 'Run & maintain deployed CadKit systems annually', 'Scale multi-line systems + private AI intake'],
  ['Deliverables', 'Audit report, live PoC demo, fixed quote', '3D parts/assemblies, .SLDDRW drawings, BOM, PDM', 'Compiled CadKit runtime, SW annual upgrades, SLA', 'Private CadAI Task Pane, ERP sync, multi-line'],
  ['Deployment environment', 'Mutual NDA · local or client VPN/RDP', 'Client-owned licensed Desktop SOLIDWORKS', 'Client-owned licensed Desktop SOLIDWORKS', 'On-prem / private tenant · zero cloud CAD upload'],
  ['IP ownership', '100% client-owned report & product data', 'Client owns foreground rules; AutoGenCAD owns Core', 'Non-exclusive annual site runtime license', 'Optional third-party source escrow available'],
  ['Typical payback target', 'De-risks Phase 1 before major spend', '4–8 months vs. hiring 1 additional engineer', 'Protects system across annual SW releases', 'Compounds capacity across engineering & quoting']
];

export const pricing = `
<section class="page-intro pricing-intro" data-cad-field><div class="wrap">
  <p class="kicker"><span class="status-dot"></span> Proposed commercial engagements</p><h1>Built for measurable<br>engineering ROI<span>.</span></h1>
  <p class="lead">AutoGenCAD does not sell fragile $29 chatbots or require 3DEXPERIENCE migration. Start with a fixed-fee 2-week Blueprint Audit on your actual SOLIDWORKS models, then deploy deterministic automation with transparent milestones.</p>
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
    </article>`).join('')}
  </div>
</div></section>

<section class="band" id="roi-calculator"><div class="wrap">
  <div class="editorial-head">
    <p class="kicker">Illustrative ROI estimator</p>
    <h2>Compare automation against hiring headcount.</h2>
    <p class="section-copy">Adjust your engineering team inputs below to model illustrative annual capacity reclaimed and payback period against a representative $35,000 founding deployment. Actual project scope and ROI are verified during the 2-week Blueprint Audit.</p>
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
        <div><dt>Illustrative annual capacity reclaimed</dt><dd data-roi-val="savings">$147,000 / yr</dd></div>
        <div><dt>Equivalent engineering capacity</dt><dd data-roi-val="fte">1.05 FTE</dd></div>
        <div><dt>Illustrative payback (vs. $35k build)</dt><dd data-roi-val="payback">3.1 months</dd></div>
        <div><dt>Representative Year-1 net ROI</dt><dd data-roi-val="roi">292%</dd></div>
      </dl>
      <p class="roi-note">Illustrative browser calculation only (assumes $5,000 Audit with 50% credit toward a $35,000 Founding Tier-B build = $37,500 net Year-1 outlay; excludes upside from faster RFQ win rates and avoided shop-floor rework).</p>
      <div class="actions">${link('/contact/#audit', 'Verify your numbers in a 2-week Audit', 'primary')}${link('/security/', 'Review IP & local-first security', 'plain')}</div>
    </div>
  </div>
</div></section>

<section class="band"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Engagement comparison</p><h2>From low-risk audit to compounding automation.</h2></div>
  <div class="table-scroll" role="region" aria-label="Engagement tier comparison" tabindex="0"><table class="comparison pricing-comparison">
    <thead><tr><th scope="col">Dimension</th>${tiers.map(tier => `<th scope="col">${tier.name}</th>`).join('')}</tr></thead>
    <tbody>${comparisons.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>
</div></section>

<section class="band"><div class="wrap split">
  <div class="editorial-head"><p class="kicker">Commercial &amp; licensing FAQ</p><h2>Clear terms before day one.</h2></div>
  ${accordions([
    ['Why start with a $5,000 Automation Blueprint Audit?', '<p>The #1 cause of budget overruns in SOLIDWORKS and DriveWorks projects is jumping into code before auditing legacy model hygiene, tribal engineering rules, and drawing layout crowding. The 2-week Blueprint Audit proves feasibility on one of your actual components and gives leadership a fixed-price Phase 1 quote—with 50% credited back if you proceed within 30 days.</p>'],
    ['Who owns the intellectual property?', '<p>Clean split: you retain 100% ownership of your proprietary product rules, dimensional formulas, SOLIDWORKS templates, title blocks, and BOM mappings (Foreground IP). AutoGenCAD retains ownership of CadKit Core and CadAI platform libraries (Background IP), licensed to you annually with optional third-party source escrow for enterprise accounts.</p>'],
    ['Are SOLIDWORKS licenses or AI API costs included?', '<p>No. Automation systems run strictly inside your existing licensed Desktop SOLIDWORKS and PDM environment so you stay compliant with Dassault Systèmes licensing terms. For optional Private CadAI deployments, you connect your own local LLM server or Zero-Data-Retention enterprise AI tenant.</p>'],
    ['How does this compare to DriveWorks Pro + consulting?', '<p>DriveWorks Pro is strong for web CPQ forms, but multi-module licenses plus 200–600 consulting hours often push Year-1 costs to $60k–$120k+ while leaving teams fighting rigid Excel-like rules and manual .SLDDRW drawing cleanup. CadKit delivers maintainable C#/.NET logic and algorithmic free-space drawing layout at faster payback.</p>']
  ])}
</div></section>
${cta('Ready to scope your highest-pain product line?', 'Share one representative SOLIDWORKS product family and your current drawing or quoting bottleneck to schedule a 15-minute technical teardown.', '/contact/#audit', 'Book an Automation Audit')}
`;
