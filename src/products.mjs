import { badge, codeBlock, cta, icon, link, section, textLink } from './components.mjs';
import { accordions, sample, tabs } from './demos.mjs';
import { film } from './studio.mjs';
import { capabilityGrid } from './capabilities.mjs';

const productHero = ({name, title, copy, status, glyph, demo, demoLabel, ctaUrl, ctaLabel, video}) => `
<section class="product-hero" data-cad-field><div class="wrap product-hero-grid">
  <div><p class="kicker product-kicker">${icon(glyph)} ${name}</p><h1>${title}</h1><p class="lead">${copy}</p>
    <div class="actions">${link(ctaUrl, ctaLabel, 'primary')}${link(demo, demoLabel, 'plain', 'play')}</div>
    ${badge(status)}
  </div>
  ${film(video)}
</div></section>`;

const architecture = (items) => `<ol class="architecture">${items.map(([glyph, heading, copy]) => `<li data-card-light><span class="square-icon">${icon(glyph)}</span><div><h3>${heading}</h3><p>${copy}</p></div></li>`).join('')}</ol>`;

export const cadai = `
${productHero({
  name:'CadAI · Private SOLIDWORKS Assistant',
  title:'Local-first AI inside the SOLIDWORKS Task Pane.',
  copy:'Turn RFQ specs, design-rule checks, and revisions into native SOLIDWORKS operations using your own local LLM or ZDR tenant—always behind engineer review.',
  status:'In development · Private pilot track', glyph:'ai',
  ctaUrl:'/contact/#cadai-pilot', ctaLabel:'Discuss Private CadAI Pilot',
  demo:'#cadai-workflow', demoLabel:'Watch flange workflow', video:'cadai-solidworks'
})}
<section class="band" id="cadai-workflow"><div class="wrap">
  ${section('Additional workflow','Feature-by-feature flange modeling.','Illustrated workflow: constrained sketch, Boss-Extrude, Ø34 through-bore, bolt pattern, and bore chamfer.')}
  <div class="lab-film">${film('cadai')}</div>
</div></section>
${capabilityGrid('cadai')}
<section class="band"><div class="wrap">
  ${section('Safe execution','Human-in-the-loop over native CAD.')}
  ${architecture([
    ['ai','Capture intent','Ingest natural-language tasks, RFQs, company rules, and active model context locally.'],
    ['grid','Propose typed steps','Map intent to structured CadKit parameters or reviewable C# operations.'],
    ['lock','Engineer review gate','Inspect the plan and parameter diff before anything runs in SOLIDWORKS.'],
    ['cube','Rebuild feedback','Return native SOLIDWORKS rebuild results and checks for refinement.'],
    ['check','Approve before release','Licensed engineers verify geometry, tolerances, and drawings before fabrication.']
  ])}
</div></section>
<section class="band"><div class="wrap split">
  ${section('Technical foundation','Built for strict factory IP boundaries.','Runs independently of CadKit, or pairs with CadKit as an intelligent spec-intake layer.')}
  ${accordions([
    ['Task Pane & CLR isolation','<p>A thin .NET Framework 4.8 in-process SOLIDWORKS Task Pane shim talks over local IPC to an out-of-process .NET 10 engine—avoiding runtime conflicts with PDM, CAM, and ERP add-ins.</p>'],
    ['BYO-LLM & Zero-Data-Retention','<p>Connects only to customer-controlled models: local on-premise LLMs (vLLM / Ollama / OpenAI-compatible), private Azure OpenAI, or ZDR endpoints. Zero training on customer CAD.</p>'],
    ['Engineering memory & rulebooks','<p>Store company clearances, hole-spacing norms, and inspection checks so every engineer applies the same standards.</p>'],
    ['Execution safety','<p>Generated code is never silently released. Plans require engineer review inside a trusted Desktop SOLIDWORKS workstation.</p>']
  ])}
</div></section>
<section class="band"><div class="wrap split">
  ${section('Status','Native validation in progress.','Targeting Windows Desktop SOLIDWORKS for Private Team Pilots. No public self-serve download.')}
  <div class="actions">${link('/security/','Security & IP model')}${textLink('/downloads/#cadai','Release status')}</div>
</div></section>
${cta('Want private AI inside Desktop SOLIDWORKS?', 'Share your SOLIDWORKS setup, privacy rules, and the spec or inspection tasks you want to pilot.', '/contact/#cadai-pilot', 'Discuss Private CadAI Pilot')}
`;

const engines = [
  ['Drawing Engine (Core Moat)','<p>Automate production 2D drawings: standard, projected, section, and detail views, algorithmic <strong>free-space dimension collision avoidance</strong>, GD&amp;T, machining symbols, BOM tables, and verified PDF/DXF export.</p><p><strong>Impact</strong> Designed to remove manual dimension cleanup from every variant order.</p>'],
  ['Model Engine','<p><strong>Hybrid execution:</strong> drive existing parametric Master Models (dimensions, suppression, equations) or build variable topology programmatically—sketches, extrusions, cuts, holes, patterns, fillets, and chamfers.</p><p><strong>Impact</strong> Works with legacy factory CAD without a ground-up rewrite.</p>'],
  ['Assembly Engine','<p>Insert parts, apply 3D transforms and stable Concentric/Coincident/Width mates, pattern fasteners, and run automated interference and envelope checks.</p><p><strong>Impact</strong> Rebuild-clean .SLDASM packages for every custom variant.</p>'],
  ['Geometry Library','<p>Points, vectors, axes, coordinate systems, rigid-body transforms, and unit normalization (meters/mm) cleanly decoupled from raw COM boilerplate.</p><p><strong>Impact</strong> Shorter custom automation delivery, without raw COM boilerplate.</p>'],
  ['PDM, Validation & Runtime','<p>Pre-build bounds checks, post-build geometry verification, structured diagnostics, SNL-safe SOLIDWORKS COM cleanup, PDM Data Cards, and ERP BOM exports.</p><p><strong>Impact</strong> Production reliability backed by annual SOLIDWORKS upgrade support.</p>']
];

export const cadkit = `
${productHero({
  name:'CadKit · Engineering Automation Platform',
  title:'Custom SOLIDWORKS automation, built on C# engines.',
  copy:'The deterministic C#/.NET foundation behind our turnkey ETO systems—turning product rules into mated assemblies, collision-free .SLDDRW drawings, and PDM/ERP BOMs.',
  status:'Native validation & founding deployments', glyph:'layers',
  ctaUrl:'/contact/#audit', ctaLabel:'Book an Audit',
  demo:'#cadkit-workflow', demoLabel:'Watch assembly workflow', video:'cadkit-solidworks'
})}
<section class="band" id="cadkit-workflow"><div class="wrap">
  ${section('Additional workflow','Rule-driven spacer stack and Section A–A.','Illustrated workflow: C# recipe execution, concentric/coincident mating, envelope checks, and hatched Section A–A with BOM.')}
  <div class="lab-film">${film('cadkit')}</div>
</div></section>
<section class="band"><div class="wrap">
  ${section('Architecture','Your rules stay yours. Our engines do the heavy lifting.')}
  ${architecture([
    ['terminal','Your product rules (Client IP)','Sizing formulas, dimensional tables, templates, and BOM rules remain 100% client-owned.'],
    ['layers','CadKit engines','Reusable Geometry, Model, Assembly, and Free-Space Drawing Engines accelerate delivery.'],
    ['cube','Local SOLIDWORKS & PDM','Runs offline inside your licensed Windows seats via .NET 4.8 shim ↔ .NET 10 IPC.']
  ])}
</div></section>
<section class="band"><div class="wrap">
  ${section('Engine explorer','Five deterministic CadKit engines.')}
  ${tabs('engine', engines)}
</div></section>
<section class="band" id="cadkit-code"><div class="wrap split">
  ${section('Developer experience','Readable C#, not 23-argument COM calls.','Unit-normalized, version-controlled C# recipes keep product rules auditable across SOLIDWORKS releases.')}
  ${codeBlock('Illustrative C# recipe (meters)', sample)}
</div></section>
${capabilityGrid('cadkit')}
<section class="band"><div class="wrap split">
  ${section('Getting started','Start with a 2-week Blueprint Audit.','Windows x64, C#/.NET, Desktop SOLIDWORKS. Native validation is underway alongside founding ETO engagements.')}
  <div class="actions">${link('/pricing/#roi-calculator','Estimate ROI & pricing','primary')}${textLink('/security/','Security & IP model')}</div>
</div></section>
${cta('Automate your highest-volume product line.', 'Start with a $5,000 2-week Blueprint Audit—proving feasibility on one real assembly before committing.', '/contact/#audit', 'Book an Audit')}
`;
