import { badge, cta, icon, link, section, textLink } from './components.mjs';
import { accordions, geometryDemo, tabs } from './demos.mjs';
import { film, studio } from './studio.mjs';
import { capabilityGrid } from './capabilities.mjs';
import { labSection } from './labs.mjs';

const productHero = ({name, title, copy, status, glyph, demo, demoLabel, ctaUrl, ctaLabel, video}) => `
<section class="product-hero"><div class="wrap product-hero-grid">
  <div><p class="kicker product-kicker">${icon(glyph)} ${name}</p><h1>${title}</h1><p class="lead">${copy}</p>
    <div class="actions">${link(ctaUrl, ctaLabel, 'primary')}${link(demo, demoLabel, 'plain', 'play')}</div>
    ${badge(status)}
  </div>
  ${film(video)}
</div></section>`;

const architecture = (items) => `<ol class="architecture">${items.map(([glyph, heading, copy]) => `<li><span class="square-icon">${icon(glyph)}</span><div><h3>${heading}</h3><p>${copy}</p></div></li>`).join('')}</ol>`;

export const cadai = `
${productHero({
  name:'CadAI · Private SOLIDWORKS Assistant',
  title:'Local-first AI inside the SOLIDWORKS Task Pane.',
  copy:'Translate unstructured RFQ specs, design-rule checks, and model revisions into proposed native SOLIDWORKS operations—connecting to your own local LLM or Zero-Data-Retention tenant with mandatory engineer review before execution.',
  status:'In development · Private pilot track', glyph:'ai',
  ctaUrl:'/contact/#cadai-pilot', ctaLabel:'Discuss Private CadAI Pilot',
  demo:'#assistant-demo', demoLabel:'Try simulation', video:'cadai-solidworks'
})}
<section class="band"><div class="wrap">
  ${section('Additional workflow','Feature-by-feature flange modeling.','Watch a second procedural workflow illustration showing sketch constraints, Boss-Extrude, through-bore cut, bolt pattern, and bore chamfer in the standalone workbench view.')}
  <div class="lab-film">${film('cadai')}</div>
</div></section>
<section class="band"><div class="wrap">
  ${section('Assistant preview','Walk through an engineering request.','Choose a prompt, review the proposed strategy, and run the browser simulation to see the planned steps.')}
  ${studio('assistant-demo')}
</div></section>
${labSection('revision')}
${capabilityGrid('cadai')}
<section class="band"><div class="wrap">
  ${section('Safe execution workflow','Human-in-the-loop intelligence over native CAD.')}
  ${architecture([
    ['ai','Capture intent & unstructured specs','Ingest natural-language tasks, RFQ requirements, company rulebooks, and active model context locally.'],
    ['grid','Propose typed operations','Translate requirements into structured CadKit parameters or reviewable C# operations—avoiding fragile blind macros.'],
    ['lock','Mandatory engineer review gate','Display the exact plan, parameter diff, and checks before anything executes inside your licensed Desktop SOLIDWORKS session.'],
    ['cube','Return native execution feedback','Feed SOLIDWORKS rebuild results and geometric validation back to refine or replay the workflow.'],
    ['check','Verify against manufacturing standards','Engineers inspect and approve final geometry, dimensions, tolerances, and drawings before shop release.']
  ])}
</div></section>
<section class="band"><div class="wrap split">
  ${section('Private-IP technical foundation','Built for factories that reject cloud CAD scraping.','CadAI has its own architecture, operates independently of CadKit, and can also pair with CadKit as an intelligent spec-intake front end.')}
  ${accordions([
    ['Desktop SOLIDWORKS Task Pane & IPC isolation','<p>Designed around a thin .NET Framework 4.8 in-process SOLIDWORKS Task Pane shim communicating over local IPC with an out-of-process modern .NET engine—avoiding CLR runtime conflicts with PDM, CAM, and ERP add-ins.</p>'],
    ['BYO-LLM & Zero-Data-Retention privacy','<p>CadAI is architected to connect to customer-controlled providers: on-premise local LLMs (OpenAI-compatible / vLLM / Ollama), private Azure OpenAI tenants, or Zero-Data-Retention enterprise endpoints. AutoGenCAD never scrapes or trains on your CAD files.</p>'],
    ['Engineering memory & reusable rulebooks','<p>Store company-specific wall-thickness clearances, hole-spacing norms, and repeatable inspection checks so every engineer benefits from shared tribal knowledge.</p>'],
    ['Execution safety & verification','<p>Generated code is never silently released to manufacturing. Review plans before execution, operate in a trusted Desktop SOLIDWORKS workstation, and verify native outputs against your engineering standards.</p>']
  ])}
</div></section>
<section class="band"><div class="wrap split">
  ${section('Product status','Native workflow validation is in progress.','CadAI targets Windows Desktop SOLIDWORKS installations and is being prepared for Private Team Pilots alongside CadKit deployments. Public self-serve downloads are not offered.')}
  <div class="actions">${link('/security/','Read Security & IP model')}${textLink('/downloads/#cadai','Check release status')}</div>
</div></section>
${cta('Want private AI inside Desktop SOLIDWORKS?', 'Share your IT/privacy constraints, SOLIDWORKS setup, and the repetitive spec or inspection tasks you want to pilot.', '/contact/#cadai-pilot', 'Discuss Private CadAI Pilot')}
`;

const engines = [
  ['Drawing Engine (Core Moat)','<p>Automate the hardest part of SOLIDWORKS engineering: production 2D manufacturing drawings. Includes standard, projected, section, and detail views, algorithmic <strong>free-space layout collision avoidance</strong>, smart dimension positioning, GD&amp;T and machining symbols, BOM tables, drawing verification, and PDF/DXF exports.</p><p><strong>Commercial impact</strong> Eliminates hours of manual dimension cleanup per variant order.</p>'],
  ['Model Engine','<p>Supports <strong>hybrid execution</strong>: drive clean parametric Master Models (dimensions, suppression, equations) or generate variable-topology geometry programmatically (sketches, extrusions, cuts, holes, patterns, fillets, chamfers, and topology queries).</p><p><strong>Commercial impact</strong> Fits legacy factory CAD without forcing a 100% ground-up model rewrite on Day 1.</p>'],
  ['Assembly Engine','<p>Insert components, calculate 3D rigid-body transforms, apply Concentric/Coincident/Width mates against stable references, pattern fasteners, and execute automated interference and envelope checks.</p><p><strong>Commercial impact</strong> Produces consistent, rebuild-clean .SLDASM structures for configure-to-order equipment.</p>'],
  ['Geometry Library','<p>Reusable mathematical foundation covering 3D points, vectors, axes, coordinate systems, rigid-body transformations, unit normalization (meters/mm), and geometric references—decoupled from low-level COM boilerplate.</p><p><strong>Commercial impact</strong> Compresses custom automation delivery timelines by 2–3×.</p>'],
  ['PDM, Validation & Runtime Infrastructure','<p>Pre-build parameter bounds validation, post-build geometry checks, structured logging, SOLIDWORKS session &amp; COM lifecycle cleanup (protecting floating SNL pools), Data Card metadata mapping, ERP BOM export, and configurable SOLIDWORKS PDM Professional handoffs.</p><p><strong>Commercial impact</strong> Enterprise-grade reliability with annual SOLIDWORKS release upgrade assurance.</p>']
];

export const cadkit = `
${productHero({
  name:'CadKit · Engineering Automation Platform',
  title:'Custom SOLIDWORKS automation, built on deterministic C# engines.',
  copy:'CadKit is the reusable C#/.NET foundation behind AutoGenCAD’s turnkey ETO automation systems—turning your product rules into repeatable Desktop SOLIDWORKS parts, mated assemblies, collision-free .SLDDRW drawings, and PDM/ERP BOMs.',
  status:'Native validation & founding deployments', glyph:'layers',
  ctaUrl:'/contact/#audit', ctaLabel:'Book an Automation Audit',
  demo:'#cadkit-spacer', demoLabel:'Try workbench', video:'cadkit-solidworks'
})}
<section class="band"><div class="wrap">
  ${section('Additional workflow','Rule-driven spacer stack and Section A–A.','Watch a second procedural workflow illustration showing C# recipe execution, concentric and coincident mating, envelope verification, and section drawing output.')}
  <div class="lab-film">${film('cadkit')}</div>
</div></section>
<section class="band"><div class="wrap">
  ${section('Platform architecture','Your product rules stay yours. Our engines do the heavy lifting.','Instead of billing 400 hours to rebuild drawing layout and COM wrappers from scratch—or fighting rigid Excel-style configurator rules—AutoGenCAD builds your tailored system on top of CadKit Core.')}
  ${architecture([
    ['terminal','Your product rules (Client-owned IP)','Your sizing formulas, dimensional tables, templates, BOM logic, and acceptance gates stay 100% owned by your company.'],
    ['layers','CadKit deterministic engines','AutoGenCAD’s reusable Geometry, Model, Assembly, and Free-Space Drawing Engines accelerate build delivery and standardize reliability.'],
    ['cube','Licensed Desktop SOLIDWORKS & PDM','Executes strictly inside your existing Windows Desktop SOLIDWORKS seats via isolated .NET 4.8 shim ↔ .NET 10 IPC—zero cloud lock-in.']
  ])}
</div></section>
<section class="band"><div class="wrap">
  ${section('Engine explorer','Explore the five CadKit engines.')}
  ${tabs('engine', engines)}
</div></section>
<section class="band workbench-band"><div class="wrap">
  ${section('Illustrative parametric workbench','From engineering parameters to deterministic C#.','A spacer ring illustrates how application inputs map to concise, maintainable engineering recipes rather than fragile 23-parameter COM calls.')}
  ${geometryDemo('cadkit-spacer')}
</div></section>
${labSection('stack')}
${capabilityGrid('cadkit')}
<section class="band"><div class="wrap split">
  ${section('How we deploy CadKit','Start with a 2-week Blueprint Audit.','CadKit targets Windows x64, C#/.NET, and Desktop SOLIDWORKS. Native compilation, test execution, and documentation verification are underway alongside founding ETO engagements.')}
  <div class="actions">${link('/pricing/#roi-calculator','Estimate ROI & pricing','primary')}${textLink('/security/','Review IP & deployment security')}</div>
</div></section>
${cta('Automate your most repetitive SOLIDWORKS product line.', 'Start with a $5,000 2-week Automation Blueprint Audit—proving feasibility on one of your actual assemblies before any full build.', '/contact/#audit', 'Book an Automation Audit')}
`;
