import { icon, section, textLink } from './components.mjs';

const capabilities = {
  cadai: [
    ['cube', 'Model from intent', 'Describe a part in terms of dimensions, constraints, and references. Review the planned sketches and features before they reach the CAD session.'],
    ['grid', 'Revise existing geometry', 'Specify what to change and what to preserve. A mounting-pattern revision can keep the hole diameter fixed while the center locations change.'],
    ['check', 'Inspect and explain', 'Ask where a feature sits or whether a hole passes through. Review the faces, properties, or measurements on which the proposed answer depends.'],
    ['terminal', 'Review generated operations', 'Inspect a proposed macro or C# operation before executing it in a trusted environment. Review native results and errors before attempting a revision.'],
    ['file', 'Assist with drawings', 'Describe a drawing task such as adding a section view. Review view references and annotations against the document and shop requirements.'],
    ['layers', 'Reuse engineering context', 'Keep applicable rules and instructions with the request. Refine or replay a successful workflow once its assumptions and outputs have been checked.']
  ],
  cadkit: [
    ['grid', 'Coordinate geometry', 'Work with points, directions, axes, and transformations. Normalize units and map locations across part and assembly coordinate systems.'],
    ['cube', 'Build part families', 'Write reusable sketch, feature, and topology operations. Expose dimensions as inputs so one recipe can build a family of variants.'],
    ['layers', 'Place and mate components', 'Calculate positions and reuse stable references. Compose component insertion, transforms, plane alignment, and mating in an assembly workflow.'],
    ['file', 'Generate manufacturing drawings', 'Create standard, projected, section, and detail views. Apply view-placement rules, dimensions, annotations, machining symbols, and layout checks before export.'],
    ['check', 'Validate at each boundary', 'Reject invalid parameters before modeling, then verify outputs against the application’s acceptance rules. Use logs and diagnostics to investigate failed runs.'],
    ['terminal', 'Integrate with engineering systems', 'Use document metadata and export utilities to prepare outputs for another application or a configured PDM handoff.']
  ]
};

export function capabilityGrid(product) {
  const assistant = product === 'cadai';
  return `<section class="band capability-band"><div class="wrap">
    ${section(assistant ? 'CadAI capabilities' : 'CadKit capabilities', assistant ? 'Work through changing CAD tasks.' : 'Build every stage into the application.', assistant ? 'CadAI is designed for requests that need interpretation, review, or refinement.' : 'Each engine handles part of a workflow. Your application decides which operations to run, in what order, and what counts as a valid result.')}
    <div class="capability-grid">${capabilities[product].map(([glyph,title,copy]) => `<article data-card-light><span class="square-icon">${icon(glyph)}</span><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>
  </div></section>`;
}

export const scenarios = `
<section class="band scenario-band"><div class="wrap">
  ${section('Two real starting points','The same shop. Different jobs.','A one-off engineering change and a configurable product family call for different tools.')}
  <div class="two-grid">
    <article class="scenario" data-card-light>
      <p class="kicker">Engineering change / CadAI</p><h3>“Move the holes. Keep the plate.”</h3>
      <p>An engineer receives a revised mounting pattern for an existing plate. The new locations are negotiable, but the hole diameters and edge-clearance rule still apply.</p>
      <dl><div><dt>Engineer supplies</dt><dd>The existing context, requested offset, and material-clearance rule.</dd></div><div><dt>Engineer reviews</dt><dd>The proposed revision, clearance check, and corrected offset before SOLIDWORKS rebuilds.</dd></div></dl>
      ${textLink('/cadai/#cadai-workflow','Explore Private CadAI')}
    </article>
    <article class="scenario" data-card-light>
      <p class="kicker">Product configuration / CadKit</p><h3>“Configure every spacer stack.”</h3>
      <p>A team needs assemblies and drawings for several stack heights. The rules for spacing and envelope checks are settled, and every configuration must follow them deterministically.</p>
      <dl><div><dt>Engineer supplies</dt><dd>Quantity, spacer thickness, gap, and fixed installation envelope.</dd></div><div><dt>CadKit produces</dt><dd>A mated .SLDASM, hatched Section A–A drawing, BOM table, and envelope fit check.</dd></div></dl>
      ${textLink('/cadkit/#cadkit-workflow','Explore CadKit automation')}
    </article>
  </div>
</div></section>`;
