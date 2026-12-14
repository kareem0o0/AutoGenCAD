import { section, textLink } from './components.mjs';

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
  <div class="actions">${textLink('/cadkit/#engine-0','Explore CadKit engines')}${textLink('/cadai/#cadai-workflow','Watch CadAI workflows')}</div>
</div></section>`;
}
