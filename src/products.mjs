import { badge, cta, icon, link, section, textLink } from './components.mjs';
import { accordions, geometryDemo, tabs } from './demos.mjs';
import { film, studio } from './studio.mjs';

const productHero = ({name, title, copy, status, glyph, demo, video}) => `
<section class="product-hero"><div class="wrap product-hero-grid">
  <div><p class="kicker product-kicker">${icon(glyph)} ${name}</p><h1>${title}</h1><p class="lead">${copy}</p>
    <div class="actions">${link(demo, 'Try the simulation', 'primary', 'play')}${link('/contact/#early-access', 'Discuss early access')}</div>
    ${badge(status)}
  </div>
  ${film(video)}
</div></section>`;

const architecture = (items) => `<ol class="architecture">${items.map(([glyph, heading, copy]) => `<li><span class="square-icon">${icon(glyph)}</span><div><h3>${heading}</h3><p>${copy}</p></div></li>`).join('')}</ol>`;

export const cadai = `
${productHero({
  name:'CadAI', title:'From engineering intent to native CAD.', copy:'Describe what you need in SOLIDWORKS. CadAI is designed to propose native operations, use feedback to refine them, and keep the engineer in control of the result.',
  status:'In development', glyph:'ai', demo:'#assistant-demo', video:'cadai'
})}
<section class="band"><div class="wrap">
  ${section('Assistant preview','Walk through an engineering request.','Choose a prompt, review the proposed strategy, and run the browser simulation to see the next steps.')}
  ${studio('assistant-demo')}
</div></section>
<section class="band"><div class="wrap">
  ${section('Execution workflow','An agent with a CAD feedback loop.')}
  ${architecture([
    ['ai','Capture intent and context','Start with the engineering request, applicable rules, and available model context.'],
    ['grid','Propose an implementation','Choose a strategy and generate native operations, a macro, or executable C#.'],
    ['terminal','Review and execute','Inspect the generated operations before running them through a trusted SOLIDWORKS session.'],
    ['cube','Return native feedback','Pass results and errors back to the agent to refine or replay the workflow.'],
    ['check','Verify the engineering result','Review the resulting model, geometry, dimensions and constraints against the original intent.']
  ])}
</div></section>
<section class="band"><div class="wrap split">
  ${section('Technical foundation','Designed for native execution.','CadAI has its own architecture and is designed to operate independently of CadKit.')}
  ${accordions([
    ['Desktop app and SOLIDWORKS task pane','<p>CadAI’s architecture includes a standalone Windows desktop application and a native SOLIDWORKS add-in with a task pane. C# and .NET components connect agent-generated actions to the SOLIDWORKS API.</p>'],
    ['Provider and agent interfaces','<p>The project includes or explores OpenAI-compatible providers, Anthropic, Codex CLI, Claude CLI, and other external agent environments through provider abstractions. Availability varies by integration and remains subject to validation.</p>'],
    ['Engineering memory and replay','<p>Contextual instructions and reusable engineering rules can inform a run. Execution feedback and errors feed iteration, and replay is intended to make useful operations repeatable.</p>'],
    ['Execution and security','<p>Generated C# and macros are executable and lack inherent sandboxing. Review operations first, use a trusted CAD environment, protect credentials and engineering files, and verify the native result before relying on it.</p>']
  ])}
</div></section>
<section class="band"><div class="wrap">
  ${section('Example applications','Give the assistant a bounded CAD task.')}
  <div class="application-grid">
    <article><span class="square-icon">${icon('cube')}</span><h3>Build or modify a part</h3><p>Propose a sketch, apply dimensions, and add features or update an existing model under engineering constraints.</p></article>
    <article><span class="square-icon">${icon('check')}</span><h3>Inspect geometry</h3><p>Query model properties and topology to check features against a defined set of engineering rules.</p></article>
    <article><span class="square-icon">${icon('terminal')}</span><h3>Reuse a CAD operation</h3><p>Develop macros for repetitive part, assembly, or drawing tasks, then review and refine their use.</p></article>
  </div>
</div></section>
<section class="band"><div class="wrap split">
  ${section('Product status','Native workflow validation is in progress.','CadAI targets Windows with a compatible SOLIDWORKS installation. Public installers and commercial access are pending.')}
  <div class="actions">${link('/docs/#cadai','Read technical overview')}${textLink('/downloads/#cadai','Check release status')}</div>
</div></section>
${cta('Have a workflow for CadAI?', 'Share a representative task and explain how you verify a successful result.','/contact/#early-access','Discuss CadAI access')}
`;

const engines = [
  ['Geometry','<p>Build reusable operations on 3D points, vectors, axes, geometric references, coordinate systems, rigid-body transforms and unit conversions.</p><p><strong>Example</strong> Transform an attachment point from part coordinates into assembly space.</p>'],
  ['Model Engine','<p>Build sketches, constraints and standard primitives, then create features such as extrusions, cuts, holes, patterns, fillets and chamfers. Use references, topology queries and geometric selection to build and save parts.</p><p><strong>Example</strong> Generate a spacer ring or a mounting plate from a parameter set.</p>'],
  ['Assembly Engine','<p>Insert components, position them using coordinate transforms, and apply mates or align standard planes and references. Use repeated placement for common structures.</p><p><strong>Example</strong> Define a spacer stack and locate each instance along the assembly axis.</p>'],
  ['Drawing Engine','<p>Build reusable drawing infrastructure around standard, projected, section and detail views. Configure positioning, dimensions, annotations, machining symbols and free-space layout rules. Verify the sheet and prepare PDF or manufacturing exports.</p><p><strong>Example</strong> Generate a consistent drawing sheet for each variant in a flange family.</p>'],
  ['Validation & integration','<p>Compose engineering validation and geometry verification with session management, logging, diagnostics, metadata, exports, reusable configuration and configurable PDM integration.</p><p><strong>Example</strong> Check inputs and required drawing output before passing documents to a release workflow.</p>']
];

export const cadkit = `
${productHero({
  name:'CadKit', title:'Build engineering software with reusable CAD engines.', copy:'A C#/.NET SDK for engineering teams and developers building repeatable parts, assemblies and manufacturing drawings on native SOLIDWORKS APIs.',
  status:'Standalone validation pending', glyph:'layers', demo:'#cadkit-spacer', video:'cadkit'
})}
<section class="band"><div class="wrap">
  ${section('SDK architecture','Keep design rules in your application.','CadKit is designed to give application-specific logic access to reusable CAD operations.')}
  ${architecture([
    ['terminal','Your application','Define product parameters, design requirements and application-specific validation rules.'],
    ['layers','CadKit engines','Compose reusable geometry, model, assembly and drawing operations in C#.'],
    ['cube','Native SOLIDWORKS API','Use a compatible SOLIDWORKS installation to create, inspect and export engineering documents.']
  ])}
</div></section>
<section class="band"><div class="wrap">
  ${section('Engine explorer','Explore the SDK building blocks.')}
  ${tabs('engine', engines)}
</div></section>
<section class="band workbench-band"><div class="wrap">
  ${section('Developer workbench','From dimensions to an engineering recipe.','A spacer ring shows how application parameters can map to a concise, engineering-oriented C# call.')}
  ${geometryDemo('cadkit-spacer')}
</div></section>
<section class="band"><div class="wrap">
  ${section('Developer documentation','Explore the current technical guides.','The public portal covers architecture, requirements and illustrative recipes. Generated API reference and the full interactive documentation workbench are under validation.')}
  <div class="actions">${link('/docs/#cadkit','Explore CadKit documentation','primary')}${link('/docs/#example','View the C# example')}</div>
</div></section>
<section class="band"><div class="wrap split">
  ${section('Product status','Standalone SDK validation is next.','CadKit targets C#, .NET 10 and Windows x64 with compatible SOLIDWORKS interop assemblies. Compilation, native SOLIDWORKS testing, example execution and documentation verification are pending.')}
  <div class="actions">${link('/downloads/#cadkit','Check SDK release status')}</div>
</div></section>
${cta('Building a CAD automation tool?', 'Tell us about your application, CAD environment and the operations you want to reuse.','/contact/#integration','Discuss integration')}
`;
