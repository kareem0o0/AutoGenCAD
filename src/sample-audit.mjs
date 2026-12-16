import { cta, intro, link, textLink } from './components.mjs';

// A fictional example of a Blueprint Audit report. Every name and figure here is illustrative.
const areas = [
  ['Models', [
    ['Master parts and assemblies rebuild without errors', 'fix', '3 of 41 parts rebuild with warnings after a size change.'],
    ['Sketches are fully defined', 'pass', ''],
    ['Dimensions that change per order are named consistently', 'fix', 'Baseplate dimensions still use default names such as D1@Sketch3.'],
    ['Configurations and design tables are used the same way across the family', 'pass', ''],
    ['A master model holds the shared geometry', 'pass', '']
  ]],
  ['Mates', [
    ['Main components mate to planes and axes', 'blocker', '14 mates on the pump housing reference faces that change between sizes, so larger frames fail to rebuild.'],
    ['No redundant or over-defined mates', 'pass', ''],
    ['Sub-assembly structure matches the BOM', 'pass', ''],
    ['Flexible sub-assemblies are set where parts must move', 'pass', ''],
    ['Assemblies are interference-free at the smallest and largest sizes', 'fix', 'The coupling guard touches the motor at the largest frame size.']
  ]],
  ['Drawings', [
    ['One template per drawing type', 'fix', 'Three different assembly templates are in use.'],
    ['Title blocks read from file properties', 'pass', ''],
    ['A written view standard exists', 'fix', 'View layout is agreed verbally but not written down.'],
    ['Dimensioning and GD&T follow one standard', 'pass', ''],
    ['A shared BOM table template is used', 'pass', '']
  ]],
  ['PDM and data', [
    ['Vault or folder structure is consistent', 'pass', ''],
    ['Part numbering follows one scheme', 'pass', ''],
    ['Custom properties are filled on every part', 'fix', 'Material and finish are blank on 9 purchased parts.'],
    ['Revision scheme is defined', 'pass', ''],
    ['Data cards match file properties', 'pass', '']
  ]],
  ['Product rules', [
    ['Sizing rules are written down', 'blocker', 'Impeller trim and baseplate size rules are known only to one senior engineer.'],
    ['Rules agree with recent orders', 'pass', ''],
    ['The full option list is known', 'pass', ''],
    ['An engineer owns the rules', 'pass', ''],
    ['A sign-off step exists before release', 'pass', '']
  ]]
];

const label = { pass: 'Pass', fix: 'Fix first', blocker: 'Blocker' };
const all = areas.flatMap(([, rows]) => rows);
const count = (s) => all.filter(([, status]) => status === s).length;

const scoping = [
  ['Part sizing from order parameters', 'Core', 'Standard CadKit part engine'],
  ['Assembly placement and mates', 'Core', 'Standard CadKit assembly engine'],
  ['Drawing views, dimensions and BOM table', 'Core', 'Standard CadKit drawing engine'],
  ['Impeller trim selection', 'Custom', 'Rule written with the client engineer'],
  ['Baseplate bolt pattern by frame size', 'Custom', 'Rule written with the client engineer'],
  ['BOM export in the ERP import format', 'Custom', 'Mapped to the client’s ERP columns']
];

const payback = [
  ['Variant orders a month', '24', 'Client estimate from last quarter'],
  ['Engineering hours per variant today', '6 h', 'Models 2 h, drawings 3.5 h, BOM 0.5 h'],
  ['Hours per variant after automation', '1 h', 'Engineer review and sign-off'],
  ['Hours saved a month', '120 h', '24 × 5 h'],
  ['Loaded cost per engineering hour', '$55', 'Client figure'],
  ['Value of hours saved a month', '$6,600', '120 h × $55'],
  ['Phase 1 fixed price', '$28,000', 'Within the published Turnkey range'],
  ['Payback on Phase 1', 'About 4.2 months', '$28,000 ÷ $6,600, before the annual license']
];

export const sampleAudit = `
${intro('Sample audit report', 'What a Blueprint Audit hands you.', 'An example of the report you get at the end of the 2-week Blueprint Audit. The company, files and figures are made up to show the format.', link('/contact/#audit', 'Book an Audit', 'primary') + textLink('/pricing/', 'See audit pricing'))}
<section class="band"><div class="wrap reading sample-report">
  <p class="sample-banner"><strong>Sample report.</strong> Example Pumps Ltd is a fictional company, and every figure below is illustrative. It is not a real client or a real result.</p>

  <h2>1. Scope</h2>
  <ul class="guide-list">
    <li><strong>Product family:</strong> end-suction pump skids in 8 frame sizes.</li>
    <li><strong>Proof of concept:</strong> the baseplate and motor mount sub-assembly.</li>
    <li><strong>Access:</strong> read-only vault copy over VPN, under mutual NDA.</li>
    <li><strong>Week 1:</strong> kickoff, file access and the 25-point audit.</li>
    <li><strong>Week 2:</strong> proof of concept, rule scoping, payback model and readout call.</li>
  </ul>

  <h2>2. 25-point CAD, mate, PDM and drawing audit</h2>
  <p>${count('pass')} checks pass, ${count('fix')} need fixing before or during the build, and ${count('blocker')} block automation until they are resolved.</p>
  ${areas.map(([area, rows]) => `<h3>${area}</h3>
  <div class="table-scroll" role="region" aria-label="${area} checks" tabindex="0"><table class="comparison audit-table">
    <thead><tr><th scope="col">Check</th><th scope="col">Result</th><th scope="col">Finding</th></tr></thead>
    <tbody>${rows.map(([check, status, note]) => `<tr><td>${check}</td><td><span class="audit-status audit-${status}">${label[status]}</span></td><td>${note || '–'}</td></tr>`).join('')}</tbody>
  </table></div>`).join('')}

  <h2>3. Proof of concept</h2>
  <p>The baseplate and motor mount sub-assembly is generated from 6 order inputs: frame size, motor frame, coupling type, pump model, mounting holes and finish. The output is the part files, the sub-assembly and one drawing sheet with its BOM table.</p>
  <p>It is checked against three past orders. In this example, the geometry matches all three, and the drawing needs two dimensions moved by hand, which goes on the Phase 1 list.</p>

  <h2>4. Core and custom rules</h2>
  <p>Core work uses the standard CadKit engines. Custom work is written for this product line, and the client owns those rules.</p>
  <div class="table-scroll" role="region" aria-label="Rule scoping" tabindex="0"><table class="comparison audit-table">
    <thead><tr><th scope="col">Area</th><th scope="col">Type</th><th scope="col">How it is built</th></tr></thead>
    <tbody>${scoping.map(([a, t, h]) => `<tr><td>${a}</td><td>${t}</td><td>${h}</td></tr>`).join('')}</tbody>
  </table></div>

  <h2>5. Payback model</h2>
  <p>The model uses the client’s own numbers, so the finance team can check every line.</p>
  <div class="table-scroll" role="region" aria-label="Payback model" tabindex="0"><table class="comparison audit-table">
    <thead><tr><th scope="col">Line</th><th scope="col">Value</th><th scope="col">Source</th></tr></thead>
    <tbody>${payback.map(([l, v, s]) => `<tr><td>${l}</td><td><strong>${v}</strong></td><td>${s}</td></tr>`).join('')}</tbody>
  </table></div>

  <h2>6. Fixed-price Phase 1 quote</h2>
  <ul class="guide-list">
    <li><strong>Scope:</strong> parts, assemblies, drawings and BOM export for all 8 frame sizes.</li>
    <li><strong>Before the build:</strong> the client fixes the 2 blockers, with our checklist for each.</li>
    <li><strong>Price:</strong> $28,000 fixed, paid 40/30/30 over about 8 weeks.</li>
    <li><strong>Audit credit:</strong> half the audit fee is credited if Phase 1 starts within 30 days.</li>
  </ul>
  <p class="fine">Prices follow the founding rates on the <a href="/pricing/">pricing page</a>. A real quote depends on your product line.</p>
</div></section>
${cta()}`;
