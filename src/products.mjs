import { badge, codeBlock, cta, earlyAccess, icon, link, section, textLink } from './components.mjs';
import { accordions, sample, tabs } from './demos.mjs';
import { film } from './studio.mjs';
import { capabilityGrid } from './capabilities.mjs';
import { aiModes, cadaiPlanGrid } from './cadai-plans.mjs';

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
  name:'CadAI · AI assistant for SOLIDWORKS',
  title:'Describe the part. CadAI builds it in SOLIDWORKS.',
  copy:'An AI assistant in the SOLIDWORKS Task Pane that models parts, edits features and checks your design rules from plain requests. Use your own AI subscription or ours, and review every step before it runs.',
  status:'In development · Early access open', glyph:'ai',
  ctaUrl:'#updates', ctaLabel:'Join early access',
  demo:'#cadai-workflow', demoLabel:'Watch flange workflow', video:'cadai-solidworks'
})}
<section class="band" id="cadai-workflow"><div class="wrap">
  ${section('Workflow','Feature by feature, the way you would model it.','Illustrated workflow: constrained sketch, Boss-Extrude, Ø34 through-bore, bolt pattern and bore chamfer.')}
  <div class="lab-film">${film('cadai')}</div>
</div></section>
<section class="band" id="modes"><div class="wrap">
  ${section('Two ways to run it','Your own AI, or ours.')}
  ${aiModes()}
</div></section>
${capabilityGrid('cadai')}
<section class="band"><div class="wrap">
  ${section('How it works','You stay in charge of every change.')}
  ${architecture([
    ['ai','Ask','Type what you need, or paste a spec. CadAI reads the open model for context.'],
    ['grid','Plan','CadAI proposes the sketches, features and edits it will make, step by step.'],
    ['lock','Review','You check the plan and the values before anything runs in SOLIDWORKS.'],
    ['cube','Build','CadAI runs the steps as native SOLIDWORKS features and shows the rebuild result.'],
    ['check','Check','Run your design rules on the result and ask for fixes until it is right.']
  ])}
</div></section>
<section class="band" id="plans"><div class="wrap">
  ${section('Plans','Simple monthly plans.','Pick the mode that suits you. You can switch plans at any time.')}
  ${cadaiPlanGrid()}
  <div class="actions">${textLink('/pricing/#cadai-plans','Compare plans and FAQ')}</div>
</div></section>
<section class="band"><div class="wrap split">
  ${section('Technical details','Built to sit quietly next to your other add-ins.')}
  ${accordions([
    ['Task Pane and add-in isolation','<p>A thin .NET Framework 4.8 Task Pane add-in talks over local IPC to a separate .NET 10 process, so CadAI does not clash with PDM, CAM or ERP add-ins.</p>'],
    ['Your own AI or ours','<p>With your own AI, CadAI connects to the account or key you give it, including models you host yourself. With AI included, we run the models for you and pick them per plan. Your CAD files are never used to train models.</p>'],
    ['Company rules','<p>Save your clearances, hole spacing norms and checks once, so every engineer on the team works to the same standards.</p>'],
    ['Safe by default','<p>Nothing changes in your model until you approve the plan. Every step shows up as a normal SOLIDWORKS feature you can edit or undo.</p>']
  ])}
</div></section>
<section class="band"><div class="wrap split">
  ${section('Need more than an assistant?','We can automate the whole workflow for you.','For repeat product families, drawings and BOMs, we build a system around your rules.')}
  <div class="actions">${link('/automation/','Automation services')}${textLink('/security/','Security and privacy')}</div>
</div></section>
${earlyAccess('Be one of the first CadAI users.', 'Get an email when CadAI opens to early users, with your 14-day free trial. Only your email is needed.', 'CadAI assistant')}
`;

const engines = [
  ['Drawing Engine','<p>Production 2D drawings: standard, projected, section and detail views, <strong>free-space dimension layout</strong> so dimensions never overlap, GD&amp;T, machining symbols, BOM tables and PDF/DXF export.</p><p><strong>What it saves</strong> Manual dimension cleanup on every variant order.</p>'],
  ['Model Engine','<p>Drive your existing master models (dimensions, suppression, equations) or build changing geometry in code: sketches, extrusions, cuts, holes, patterns, fillets and chamfers.</p><p><strong>What it saves</strong> Rebuilding your CAD from scratch to automate it.</p>'],
  ['Assembly Engine','<p>Insert parts, place them in 3D, apply stable mates, pattern fasteners, and run interference and envelope checks.</p><p><strong>What it saves</strong> Manual mating and fit checks on every variant.</p>'],
  ['Geometry Library','<p>Points, vectors, axes, coordinate systems, transforms and unit handling, kept apart from raw SOLIDWORKS API calls.</p><p><strong>What it saves</strong> Weeks of low-level code on every project.</p>'],
  ['PDM, Validation &amp; Export','<p>Input checks before building, geometry checks after, clear logs, PDM data cards and ERP BOM exports.</p><p><strong>What it saves</strong> Re-keying data and catching mistakes by eye.</p>']
];

const automates = [
  ['drawings','file','2D manufacturing drawings','Views placed, sections cut, dimensions laid out without overlaps, GD&T, BOM tables and PDF/DXF packs, from your templates.'],
  ['configuration','grid','Configure-to-order product families','Pumps, valves, conveyors, skids, AHUs and enclosures: the repeatable core of each order built from your sizing rules.'],
  ['assemblies','layers','Assemblies and mating','Parts placed, mated and patterned, with interference and clearance checks on every variant.'],
  ['integration','terminal','PDM and ERP handoff','PDM data cards filled, numbering applied, and BOMs exported to your ERP as CSV, JSON, XML or through its API.'],
  ['validation','check','Design rule checks','Edge clearances, wall thickness and envelope limits checked before and after every rebuild.'],
  ['design','cube','Revisions and data entry','Revision bumps, property updates, file naming and the copy and paste work between tools, done for you.'],
  ['knowledge','layers','Your tribal knowledge in code','Sizing rules and drafting habits written down as software you own, so they stay when people move on.'],
  ['ai','ai','AI for messy inputs','Where specs arrive as PDFs and emails, CadAI can read them into clean inputs for your system, with an engineer approving.']
];

export const automation = `
${productHero({
  name:'Automation services · Built for your product line',
  title:'We automate the SOLIDWORKS work you repeat.',
  copy:'Variant models, drawings, BOM entry, checks and revisions. We build a system around your product rules that does them in minutes, on your own SOLIDWORKS seats.',
  status:'Founding projects open', glyph:'layers',
  ctaUrl:'/contact/#audit', ctaLabel:'Book an Audit',
  demo:'#automation-workflow', demoLabel:'Watch assembly workflow', video:'cadkit-solidworks'
})}
<section class="band" id="automation-workflow"><div class="wrap">
  ${section('Workflow','Rule-driven spacer stack and Section A–A.','Illustrated workflow: rules run in C#, parts mate, the envelope is checked, and a hatched Section A–A drawing comes out with its BOM.')}
  <div class="lab-film">${film('cadkit')}</div>
</div></section>
<section class="band" id="what-we-automate"><div class="wrap">
  ${section('What we automate','The slow, repeat work between an order and a release.')}
  <div class="capability-grid">${automates.map(([id,glyph,title,copy]) => `<article id="${id}" data-card-light><span class="square-icon">${icon(glyph)}</span><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>
  <div class="actions">${textLink('/cadai/','About CadAI')}${textLink('/checklist/','Check your readiness')}</div>
</div></section>
<section class="band" id="how-it-works"><div class="wrap">
  ${section('How a project runs','Proof first, then the build.')}
  ${architecture([
    ['check','1. Audit · 2 weeks, fixed fee','We review one real product line under NDA, build a working proof on one assembly, and give you a fixed price and payback plan.'],
    ['layers','2. Build · usually 6 to 12 weeks','We build your system: models, assemblies, drawings, checks and PDM or ERP handoff, paid in milestones.'],
    ['cube','3. Support and updates · optional','We keep it working across SOLIDWORKS releases and add the changes your products need, on a monthly plan.']
  ])}
  <div class="actions">${link('/pricing/#automation-services','See prices')}</div>
</div></section>
<section class="band" id="why-fast"><div class="wrap">
  ${section('Why it is fast','Built on CadKit, our in-house toolkit.','CadKit is the C# toolkit we built for SOLIDWORKS. It already handles geometry, modeling, assemblies, drawings and PDM, so your project time goes into your rules instead of low-level code.')}
  ${tabs('engine', engines)}
</div></section>
<section class="band" id="automation-code"><div class="wrap split">
  ${section('Readable rules','Your rules in plain C#.','Your product rules end up as short, version-controlled code that is easy to read, review and change.')}
  ${codeBlock('Illustrative C# recipe (meters)', sample)}
</div></section>
<section class="band"><div class="wrap">
  ${section('Who you work with','The person who audits your workflow builds your system.')}
  <div class="two-grid mode-grid">
    <article class="scenario" data-card-light><p class="kicker">Founder-built</p><h3>One engineer from audit to handover.</h3><p>Your audit, your build and your support are done by the founder of AutoGenCAD, so nothing gets lost between sales, design and delivery.</p></article>
    <article class="scenario" data-card-light><p class="kicker">You own your rules</p><h3>Your logic stays yours.</h3><p>You own your product rules, templates and BOM mappings. CadKit stays ours, and your system includes the right to use the CadKit parts inside it for as long as you use the system.</p></article>
  </div>
</div></section>
${cta('Automate your highest-volume product line.', 'Start with a 2-week Audit that proves it works on one real assembly before you commit to a build.', '/contact/#audit', 'Book an Audit')}
`;
