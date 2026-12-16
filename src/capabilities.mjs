import { icon, section, textLink } from './components.mjs';

const capabilities = {
  cadai: [
    ['cube', 'Model from intent', 'Describe dimensions and constraints; review planned sketches and features before CAD runs.'],
    ['grid', 'Revise existing parts', 'Update specific features like hole patterns while preserving thickness and clearance rules.'],
    ['check', 'Inspect geometry', 'Query faces, clearances, and model properties with traceable checks.'],
    ['terminal', 'Review every step', 'Check each planned step and its values before CadAI applies it.'],
    ['file', 'Assist with drawings', 'Request section views and annotations checked against shop standards.'],
    ['layers', 'Reusable rulebooks', 'Apply company norms and clearances consistently across every engineer.']
  ],
  cadkit: [
    ['grid', 'Coordinate geometry', 'Points, vectors, transforms, and unit normalization without COM boilerplate.'],
    ['cube', 'Part families', 'Drive Master Models or generate parametric geometry cleanly from inputs.'],
    ['layers', 'Assemblies & mates', 'Place components, apply stable mates, pattern fasteners, and check fit.'],
    ['file', 'Manufacturing drawings', 'Standard, projected, section, and detail views with free-space dimension layout.'],
    ['check', 'Automated validation', 'Block invalid inputs upfront and verify clearances, mass, and envelopes after rebuild.'],
    ['terminal', 'PDM & ERP handoff', 'Populate PDM Data Cards and export structured BOMs, PDFs, and DXFs.']
  ]
};

export function capabilityGrid(product) {
  const assistant = product === 'cadai';
  return `<section class="band capability-band"><div class="wrap">
    ${section(assistant ? 'CadAI capabilities' : 'CadKit capabilities', assistant ? 'Built for everyday CAD tasks.' : 'Every stage in one deterministic pipeline.')}
    <div class="capability-grid">${capabilities[product].map(([glyph,title,copy]) => `<article data-card-light><span class="square-icon">${icon(glyph)}</span><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>
  </div></section>`;
}

export const scenarios = `
<section class="band scenario-band"><div class="wrap">
  ${section('Two starting points','Same shop. Different jobs.')}
  <div class="two-grid">
    <article class="scenario" data-card-light>
      <p class="kicker">Engineering change / CadAI</p><h3>“Move the holes. Keep the plate.”</h3>
      <p>Revise a mounting pattern while enforcing hole size and minimum edge-clearance rules.</p>
      <dl><div><dt>Input</dt><dd>Active plate, requested offset, and clearance rule.</dd></div><div><dt>Review</dt><dd>Proposed revision and corrected offset before rebuild.</dd></div></dl>
      ${textLink('/cadai/#cadai-workflow','Explore CadAI')}
    </article>
    <article class="scenario" data-card-light>
      <p class="kicker">Product configuration / Automation</p><h3>“Configure every spacer stack.”</h3>
      <p>Generate assemblies and section drawings across variants under fixed envelope rules.</p>
      <dl><div><dt>Input</dt><dd>Quantity, thickness, gap, and envelope limit.</dd></div><div><dt>Output</dt><dd>Mated .SLDASM, Section A–A drawing, BOM, and fit check.</dd></div></dl>
      ${textLink('/automation/#automation-workflow','See automation services')}
    </article>
  </div>
</div></section>`;
