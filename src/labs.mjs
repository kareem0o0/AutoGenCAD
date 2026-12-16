import { section, textLink } from './components.mjs';

const capabilityMatrix = [
  ['Starting point', 'Unstructured RFQ, change request, or inspection query.', 'Configurable ETO product family with settled sizing rules.'],
  ['Execution', 'Proposes typed operations behind mandatory engineer review.', 'Deterministic C#/.NET engines run your exact rules identically.'],
  ['Best fit', 'Spec extraction, ad-hoc edits, and design-rule checks.', 'High-volume assemblies, collision-free .SLDDRW drawings, and BOMs.'],
  ['Privacy', 'Local LLM or private ZDR tenant; zero cloud CAD uploads.', '100% offline inside licensed Desktop SOLIDWORKS & PDM.'],
  ['Commercial model', 'Private Team Pilot or CadKit add-on.', 'Blueprint Audit → Turnkey Build → Annual Runtime License.']
];

export function productComparison() {
  return `<section class="band product-matrix" id="workflow-comparison"><div class="wrap">
  ${section('Comparison','Where each layer fits.')}
  <div class="table-scroll" role="region" aria-label="CadAI and CadKit comparison" tabindex="0"><table class="comparison capability-table">
    <thead><tr><th scope="col">Dimension</th><th scope="col">CadAI / Private Assistant</th><th scope="col">CadKit / Automation Platform</th></tr></thead>
    <tbody>${capabilityMatrix.map(([topic, assistant, sdk]) => `<tr><th scope="row">${topic}</th><td>${assistant}</td><td>${sdk}</td></tr>`).join('')}</tbody>
  </table></div>
  <div class="actions">${textLink('/automation/#engine-0','See automation services')}${textLink('/cadai/#cadai-workflow','Watch CadAI workflows')}</div>
</div></section>`;
}
