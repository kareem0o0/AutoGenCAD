import { icon, section, textLink } from './components.mjs';
import { film } from './studio.mjs';

const bar = (glyph, title) => `<div class="panel-bar"><span>${icon(glyph)}${title}</span><span class="panel-label">Browser simulation</span></div>`;
const holes = Array.from({ length: 4 }, (_, i) =>
  `<circle class="plate-hole" data-hole="${i}" cx="${i % 2 ? 241 : 79}" cy="${i < 2 ? 29 : 191}" r="6"/>`).join('');

export function revisionLab(id) {
  return `<div class="workbench lab revision-lab" id="${id}" data-revision-lab>
  ${bar('ai', 'CadAI / design revision')}
  <div class="lab-grid">
    <div class="lab-stage">
      <svg viewBox="0 0 320 220" role="img" aria-label="Mounting plate plan showing four holes and the nearest edge">
        <rect x="70" y="20" width="180" height="180" rx="2" class="plate-outline"/>
        <path d="M56 20h208M56 200h208M160 10v200" class="centerline"/>
        ${holes}
        <path data-edge-line d="M79 20h-25v9h25" class="lab-dimension-line"/>
        <text data-edge-dim class="lab-dimension" x="49" y="32" text-anchor="end">6 mm</text>
        <text x="160" y="118" text-anchor="middle" class="lab-svg-label">TOP VIEW</text>
      </svg>
      <p class="lab-stage-caption" data-revision-view>Proposed pattern · Ø8 mm holes</p>
    </div>
    <div class="lab-controls">
      <h3>Move the holes toward the edge.</h3>
      <p class="lab-prompt">“Keep Ø8 mm holes and move their centers to 6 mm from both adjacent edges.”</p>
      <p class="fine">This example requires at least 5 mm of material between a hole and the nearest edge.</p>
      <div class="actions lab-actions">
        <button class="button primary" type="button" data-check-revision>Check proposed revision</button>
        <button class="button secondary" type="button" data-apply-revision disabled>Review 9 mm offset</button>
        <button class="button plain" type="button" data-reset-revision hidden>Start over</button>
      </div>
      <div class="lab-result" data-revision-result aria-live="polite" hidden><strong></strong><p></p></div>
    </div>
  </div>
</div>`;
}

const slider = (id, key, title, min, max, value, unit) => `<div class="param"><label for="${id}-${key}">${title}</label><output for="${id}-${key}" data-stack-out="${key}">${value}${unit}</output><input id="${id}-${key}" data-stack-input="${key}" data-unit="${unit}" type="range" min="${min}" max="${max}" value="${value}" aria-valuetext="${value}${unit}"></div>`;

export function stackLab(id) {
  return `<div class="workbench lab stack-lab" id="${id}" data-stack-lab>
  ${bar('layers', 'CadKit / spacer assembly and drawing')}
  <div class="lab-grid">
    <div class="lab-stage stack-stage">
      <div class="lab-views" role="group" aria-label="Preview type">
        <button type="button" data-stack-view="assembly" aria-pressed="true">Assembly</button>
        <button type="button" data-stack-view="drawing" aria-pressed="false">Section drawing</button>
      </div>
      <svg viewBox="0 0 440 250" role="img" aria-label="Spacer stack with an available mounting space of 48 millimeters">
        <defs><pattern id="${id}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v6" stroke="#668774" stroke-width="2"/></pattern></defs>
        <g data-stack-scene="assembly">
          <path d="M114 202L221 222 326 202M220 42v181" class="centerline"/>
          <g data-stack-parts data-hatch="${id}-hatch">
            <g id="${id}-fallback-ring"><path d="M151 189Q152 220 220 220T289 189V199Q289 230 220 230T151 199Z" class="stack-side"/><ellipse cx="220" cy="189" rx="69" ry="20" class="stack-face"/><ellipse cx="220" cy="189" rx="22" ry="6" class="stack-bore"/></g>
            <use href="#${id}-fallback-ring" y="-26"/><use href="#${id}-fallback-ring" y="-52"/>
          </g>
        </g>
        <g data-stack-scene="drawing" hidden>
          <rect x="99" y="23" width="242" height="203" rx="1" class="drawing-sheet"/>
          <path d="M125 89h190M220 43v168" class="centerline"/>
          <path data-envelope d="M149 210h148M149 60h148M292 60v150" class="lab-dimension-line"/>
          <text x="156" y="51" class="lab-svg-label">SECTION A–A</text>
          <text data-envelope-label x="296" y="139" class="lab-dimension">48 mm</text>
          <g data-stack-section><rect x="164" y="187" width="43" height="24" class="stack-section" fill="url(#${id}-hatch)"/><rect x="233" y="187" width="43" height="24" class="stack-section" fill="url(#${id}-hatch)"/></g>
        </g>
        <text x="220" y="18" text-anchor="middle" class="lab-svg-label" data-stack-svg-label>3 SPACERS / ASSEMBLY</text>
      </svg>
      <p class="lab-stage-caption">Fixed mounting space · 48 mm</p>
    </div>
    <div class="lab-controls">
      <h3>Configure the stack.</h3>
      ${slider(id, 'count', 'Spacer quantity', 1, 6, 3, '')}
      ${slider(id, 'thickness', 'Spacer thickness', 4, 12, 8, ' mm')}
      ${slider(id, 'gap', 'Gap between spacers', 0, 4, 2, ' mm')}
      <dl class="lab-metrics"><div><dt>Stack height</dt><dd data-stack-height>28 mm</dd></div><div><dt>Space remaining</dt><dd data-stack-clearance>20 mm</dd></div><div><dt>BOM quantity</dt><dd data-stack-count>3</dd></div></dl>
      <p class="lab-result stack-result" data-stack-status role="status">Fits within the mounting space.</p>
    </div>
  </div>
  <div class="stack-recipe"><strong>Stack rule</strong><code>height = quantity × thickness + (quantity − 1) × gap</code></div>
</div>`;
}

const demoSections = {
  revision: { id:'revision-lab-section', product:'CadAI', title:'Catch a bad revision before it goes anywhere.', copy:'Move a mounting pattern toward the edge, inspect the failed clearance check, then review an offset that satisfies the example rule.', render:revisionLab, anchor:'hole-revision' },
  stack: { id:'stack-lab-section', product:'CadKit', title:'One rule set, two engineering outputs.', copy:'Configure a spacer stack, check fit against a fixed envelope, and switch between the assembly and its section drawing. Geometry, stack height and BOM quantity use the same inputs.', render:stackLab, anchor:'spacer-stack' }
};

export function labSection(key, { demoPage = false } = {}) {
  const { id, product, title, copy, render, anchor } = demoSections[key];
  return `<section class="band lab-band" id="${id}"><div class="wrap">
    ${section(product + ' workbench', title, copy)}
    ${render(demoPage ? 'demo-' + anchor : anchor)}
    ${demoPage ? '' : `<div class="lab-film">${film(key === 'revision' ? 'cadai-revision' : 'cadkit-stack')}</div>`}
  </div></section>`;
}

const capabilityMatrix = [
  ['Starting point', 'An unstructured RFQ spec, engineering change request, or geometry inspection question.', 'A configurable ETO product family with defined sizing rules, templates, and drawing standards.'],
  ['Who decides the steps?', 'CadAI proposes typed operations or parameters behind a mandatory engineer review gate.', 'Deterministic C#/.NET engines execute your exact rules identically on every valid input.'],
  ['Best fit', 'Variable tasks requiring interpretation, spec extraction, or quick design-rule checks.', 'High-volume custom variants needing reliable 3D assemblies, free-space .SLDDRW drawings, and BOMs.'],
  ['Privacy & deployment', 'Local on-premise LLM or customer-controlled Zero-Data-Retention tenant; zero cloud CAD uploads.', '100% offline deterministic C# inside your licensed Desktop SOLIDWORKS & PDM workstations.'],
  ['IP & commercial model', 'Private Team Pilot or CadKit expansion add-on with engineer review & audit logs.', '2-week Blueprint Audit → Turnkey Build (client owns rules) → Annual Runtime & Upgrade License.']
];

export function productComparison() {
  return `<section class="band product-matrix" id="workflow-comparison"><div class="wrap">
  ${section('Side-by-side comparison','Where does each layer add value?','Use CadKit for deterministic, repeatable production output. Add Private CadAI where messy inputs or ad-hoc engineering checks benefit from human-reviewed intelligence.')}
  <div class="table-scroll" role="region" aria-label="CadAI and CadKit workflow comparison" tabindex="0"><table class="comparison capability-table">
    <thead><tr><th scope="col">Decision</th><th scope="col">CadAI / Private Assistant</th><th scope="col">CadKit / Automation Platform</th></tr></thead>
    <tbody>${capabilityMatrix.map(([topic, assistant, sdk]) => `<tr><th scope="row">${topic}</th><td>${assistant}</td><td>${sdk}</td></tr>`).join('')}</tbody>
  </table></div>
  <div class="actions">${textLink('/cadkit/#spacer-stack','Try rule-driven configuration')}${textLink('/cadai/#hole-revision','Try engineering review')}</div>
</div></section>`;
}
