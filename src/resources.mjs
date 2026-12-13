import { badge, codeBlock, cta, icon, image, intro, link, section, textLink } from './components.mjs';
import { accordions, sample } from './demos.mjs';

const solutionDetails = [
  ['design','cube','Design automation','Repeated feature edits can leave variants out of sync with the original rules.','Define inputs and constraints once, generate a native part, and verify the feature tree and critical dimensions.','Consistent geometry across related parts.','/cadkit/','CadKit'],
  ['ai','ai','AI-assisted CAD','Engineers can explain a design change faster than they can write a macro for it.','Describe the change, review the proposed operations, run them in a trusted environment, and inspect the result.','A reviewable path from an engineering request to native operations.','/cadai/#hole-revision','the CadAI revision demo'],
  ['configuration','grid','Parametric product configuration','Custom variants often reuse the same mounting patterns, interfaces and size rules.','Collect parameters, check allowed ranges, then create a variant from a validated parametric recipe.','A repeatable way to generate related variants.','/cadkit/#cadkit-spacer','the CadKit workbench'],
  ['assemblies','layers','Assembly automation','Manual placement and mating can become repetitive in modular assemblies.','Choose stable references, calculate component transforms, apply mates, and check alignment and interference.','More consistent placement and a reviewable assembly structure.','/cadkit/#spacer-stack','the spacer stack workbench'],
  ['drawings','file','Manufacturing drawings','Drawing layouts are often rebuilt even when part families share shop requirements.','Apply view and annotation rules, arrange views, check dimensions and layout, then export approved deliverables.','Reusable drawing conventions across drawing sets.','/cadkit/#spacer-stack','the assembly and section drawing demo'],
  ['validation','check','Engineering validation','Design rules can be hard to check consistently when they live in disconnected documents.','Express checkable requirements as rules, compare them with geometry and file outputs, and send exceptions for review.','Clearer evidence about what was checked.','/docs/#verification','verification guidance'],
  ['integration','terminal','CAD and PDM integration','Engineering applications often need to exchange structured inputs and document metadata with CAD.','Map inputs to CAD operations, validate the output, and plan a controlled handoff to a configured PDM workflow.','A clearer boundary between product logic and CAD document handling.','/contact/#integration','integration inquiries'],
  ['knowledge','layers','Engineering knowledge reuse','Project knowledge can get lost when procedures live only in one-off macros and notes.','Capture assumptions and design rules in reusable instructions, then document and refine validated workflows.','Reusable context for future automation and engineering reviews.','/cadai/','CadAI']
];

export const solutions = `
${intro('Solutions', 'Automate the engineering work you repeat.', 'Start with a bounded workflow, define what success looks like, and turn the rules behind it into reusable operations.')}
<section class="band"><div class="wrap resource-layout">
  <aside class="local-nav" aria-label="Solution topics"><p>Solutions</p>${solutionDetails.map(([id,,title]) => `<a href="#${id}">${title}</a>`).join('')}</aside>
  <div class="resource-body">${solutionDetails.map(([id,glyph,title,problem,workflow,benefit,url,product]) => `<article class="resource-item" id="${id}"><span class="square-icon">${icon(glyph)}</span><h2>${title}</h2><p>${problem}</p><p>${workflow}</p><p><strong>Potential benefit</strong> ${benefit}</p>${textLink(url,'Explore ' + product)}</article>`).join('')}</div>
</div></section>
${cta('Have a repeatable engineering task?', 'Bring an example, your inputs, and the checks you use to approve the result.','/contact/#integration','Discuss a workflow')}
`;

const docLinks = [['overview','Overview'],['requirements','Requirements'],['cadai','CadAI architecture'],['cadkit','CadKit architecture'],['example','C# recipe'],['verification','Verification'],['api-reference','API reference status']];
export const docs = `
${intro('Documentation', 'Technical guides.', 'Public architecture notes, platform requirements and example workflows for CadAI and CadKit.', link('/downloads/','Check release status'))}
<section class="band"><div class="wrap resource-layout">
  <aside class="local-nav" aria-label="Documentation sections"><p>On this page</p>${docLinks.map(([id,name]) => `<a href="#${id}">${name}</a>`).join('')}</aside>
  <div class="resource-body">
    <article class="resource-item" id="overview"><h2>Getting started</h2><p>Choose CadAI for AI-assisted CAD tasks or CadKit for programmatic workflows in your own application. Both products are in development, so start by reviewing the concepts and trying the browser examples.</p><div class="actions">${link('/cadai/#assistant-demo','CadAI simulation')}${link('/cadkit/#cadkit-spacer','CadKit workbench')}${link('/demo/','View all guided demos')}</div></article>
    <article class="resource-item" id="requirements"><h2>Platform requirements</h2><dl class="spec-list"><div><dt>CadAI target</dt><dd>Windows, a compatible SOLIDWORKS installation, and a configured AI provider or agent where applicable.</dd></div><div><dt>CadKit target</dt><dd>Windows x64, C# and .NET 10, and compatible SOLIDWORKS interop assemblies for native operations.</dd></div><div><dt>Compatibility</dt><dd>Exact SOLIDWORKS release and environment support will be documented after native validation.</dd></div></dl></article>
    <article class="resource-item" id="cadai"><h2>CadAI architecture</h2><p>CadAI’s native add-in, task pane and desktop app connect engineering intent and contextual rules to an agent and provider layer. Generated C# or macro operations are intended to run in a trusted SOLIDWORKS session after review. Results and errors inform iteration, replay and reusable engineering knowledge.</p><p>Generated code is executable and lacks inherent sandboxing. Protect provider credentials and engineering files, review the operations, and verify the result in native CAD.</p>${textLink('/cadai/','CadAI product overview')}</article>
    <article class="resource-item" id="cadkit"><h2>CadKit architecture</h2><p>Application-specific logic supplies validation rules and product parameters. Reusable geometry, model, assembly and drawing engines call native SOLIDWORKS operations. Supporting services cover lifecycle management, logging, metadata, exports and configurable PDM integration.</p><p>Standalone SDK compilation and execution in SOLIDWORKS remain pending.</p>${textLink('/cadkit/#engine-0','Explore the SDK engines')}</article>
    <article class="resource-item" id="example"><h2>Example recipe</h2><p>The illustrative C# recipe shows a spacer ring with a 100 mm outer diameter, a 35 mm bore and a 10 mm thickness. Parameters are expressed in meters. The sample awaits native compilation and execution.</p>${codeBlock('Spacer ring · C#', sample)}</article>
    <article class="resource-item" id="verification"><h2>Verify an engineering output</h2><ol class="guide-list"><li>Record the input parameters, units, constraints and acceptance criteria.</li><li>Review planned operations before executing them in a trusted CAD environment.</li><li>Inspect native geometry and confirm that dimensions, features and references match the intent.</li><li>For drawings, review views, annotations and exported files before release.</li></ol></article>
    <article class="resource-item" id="api-reference"><h2>API reference and interactive documentation</h2><p>The full CadKit API reference, method signatures, examples and interactive workbench are being validated. This portal will link to the published reference when it’s ready.</p>${textLink('/roadmap/','See validation milestones')}</article>
  </div>
</div></section>`;

export const downloads = `
${intro('Release center', 'Downloads and release status.', 'Public builds are pending. Review target requirements and follow the work needed for each product’s first release.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface gold" id="cadai"><span class="product-icon">${icon('ai')}</span>${badge('In development')}<h2>CadAI</h2><p>Native CAD assistant and desktop application.</p><dl class="spec-list"><div><dt>Public installer</dt><dd>Pending native validation.</dd></div><div><dt>Target environment</dt><dd>Windows and a compatible SOLIDWORKS installation.</dd></div><div><dt>Release record</dt><dd>Version, installer, compatibility, and change notes will accompany a public build.</dd></div></dl>${textLink('/cadai/','Explore CadAI')}</article>
  <article class="surface blue" id="cadkit"><span class="product-icon">${icon('layers')}</span>${badge('Standalone validation pending')}<h2>CadKit</h2><p>Engineering automation SDK for C# and .NET.</p><dl class="spec-list"><div><dt>Public SDK package</dt><dd>Pending build and example validation.</dd></div><div><dt>Target environment</dt><dd>Windows x64, .NET 10 and compatible SOLIDWORKS interop assemblies.</dd></div><div><dt>Release record</dt><dd>Version, SDK package, requirements, examples and change notes will accompany a public build.</dd></div></dl>${textLink('/cadkit/','Explore CadKit')}</article>
</div></section>
<section class="band"><div class="wrap split">${section('Build history', 'Track public releases.', 'Versioned release notes will accompany public builds as they become available.')}<div class="actions">${link('/releases/','View release notes')}${link('/contact/#early-access','Discuss early access','primary')}</div></div></section>`;

export const about = `
${intro('About AutoGenCAD', 'Engineering knowledge belongs in the tools we build.', 'AutoGenCAD is an independent engineering software initiative developing tools for intelligent, reusable CAD workflows.')}
<section class="band"><div class="wrap split about-story">
  <div>${section('Our approach','Make design intent reusable.','Engineering teams carry knowledge in rules, models, drawings and review practices. We build software that gives those practices a place in the design workflow.')}<p>CadAI explores how an assistant can connect natural-language engineering context to native CAD operations. CadKit gives developers a distinct approach through reusable, deterministic automation. Current development centers on SOLIDWORKS, with a longer-term interest in engineering workflows across CAD environments.</p></div>
  <figure class="about-art">${image('hero','Exploded planetary gearbox concept',{width:1440,height:960})}<figcaption>Planetary drive · Concept rendering</figcaption></figure>
</div></section>
<section class="band"><div class="wrap application-grid"><article><h3>Native CAD</h3><p>Work with the parts, assemblies and drawings engineering teams already use.</p></article><article><h3>Reusable operations</h3><p>Capture parameters and design rules so related workflows can share them.</p></article><article><h3>Engineering review</h3><p>Keep intent, execution and verification visible to the engineer.</p></article></div></section>
${cta('Talk to AutoGenCAD.', 'Contact us about engineering automation, technical collaboration, or future product access.','/contact/','Contact AutoGenCAD')}
`;

const founderChannel = 'https://www.linkedin.com/in/kareem-salah-933435221/';
const inquiries = [
  ['early-access','ai','Early access','Include the product you’re interested in, your SOLIDWORKS environment and a representative task.'],
  ['technical','terminal','Technical questions','Describe the expected workflow, requirements and the part of the product you want to understand.'],
  ['integration','layers','Enterprise integration','Share the systems involved, your deployment constraints and what you want the integration to produce.'],
  ['licensing','file','Licensing inquiries','Tell us who would use the product and how it would fit into your organization.'],
  ['collaboration','grid','Collaboration','Describe the opportunity and how it connects to engineering workflows.']
];
export const contact = `
${intro('Contact', 'Let’s talk about your engineering workflow.', 'Contact AutoGenCAD founder Kareem Salah on LinkedIn for early access, technical questions, licensing and integration inquiries.', link(founderChannel,'Message on LinkedIn','primary','external'))}
<section class="band"><div class="wrap">
  ${section('What to include','Choose an inquiry topic.')}
  <div class="application-grid contact-grid">${inquiries.map(([id,symbol,title,copy]) => `<article id="${id}"><span class="square-icon">${icon(symbol)}</span><h3>${title}</h3><p>${copy}</p>${link(founderChannel,'Message on LinkedIn','secondary','external')}</article>`).join('')}</div>
</div></section>`;

export const roadmap = `
${intro('Roadmap', 'Development priorities.', 'Follow the validation work that precedes public distribution of CadAI and CadKit. Milestones are subject to testing and carry no announced dates.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface gold"><span class="product-icon">${icon('ai')}</span><h2>CadAI</h2><ol class="milestones"><li><strong>In development</strong><p>Refine agent orchestration, execution feedback and workflow review.</p></li><li><strong>Native verification</strong><p>Validate representative workflows in a trusted SOLIDWORKS environment.</p></li><li><strong>Distribution preparation</strong><p>Document compatible environments and prepare packaging following validation.</p></li></ol></article>
  <article class="surface blue"><span class="product-icon">${icon('layers')}</span><h2>CadKit</h2><ol class="milestones"><li><strong>Standalone handover</strong><p>Organize the reusable engines in the standalone SDK.</p></li><li><strong>Build and native validation</strong><p>Compile the SDK and verify representative part, assembly and drawing scenarios.</p></li><li><strong>Reference and distribution</strong><p>Verify examples and API documentation, then prepare the public package.</p></li></ol></article>
</div></section>${cta()}`;

export const releases = `
${intro('Release center', 'Release notes.', 'Version histories will be listed here when public builds are available.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface gold">${badge('No public builds')}<h2>CadAI</h2><p>Native workflow validation and public distribution are pending.</p>${textLink('/downloads/#cadai','CadAI release status')}</article>
  <article class="surface blue">${badge('No public packages')}<h2>CadKit</h2><p>Standalone compilation, native testing and example verification are pending.</p>${textLink('/downloads/#cadkit','CadKit release status')}</article>
</div></section>`;

export const faq = `
${intro('FAQ', 'Frequently asked questions.', 'Find answers about platforms, early access and how to interpret the product previews.')}
<section class="band"><div class="wrap reading">
  ${accordions([
    ['Are CadAI and CadKit separate products?', '<p>Yes. CadAI is an AI-assisted CAD application. CadKit is a standalone SDK for developers building rule-driven projects. Both currently focus on native SOLIDWORKS workflows.</p>'],
    ['Can I download either product?', '<p>Public installers and SDK packages are pending. Check the <a href="/downloads/">release center</a> or <a href="/contact/#early-access">discuss early access</a>.</p>'],
    ['Which CAD platform is currently targeted?', '<p>Current development targets the native SOLIDWORKS API on Windows. Supported SOLIDWORKS versions will be documented after compatibility validation.</p>'],
    ['What do the simulations do?', '<p>The CadAI examples use prepared prompts and let you review simulated plans and revisions. The CadKit examples update geometry, a C# recipe, and assembly and drawing previews from parameters in your browser. The simulations run independently of SOLIDWORKS.</p>'],
    ['How should I review generated operations?', '<p>Inspect generated C# or macros before execution. Use a trusted environment, protect engineering files and credentials, and verify native geometry and deliverables against your acceptance criteria.</p>'],
    ['What will licensing cost?', '<p>See the <a href="/pricing/">proposed launch plans</a> for draft USD prices, plan scopes and licensing inquiries.</p>']
  ])}
</div></section>`;

export const privacy = `
${intro('Privacy', 'Website privacy.', 'How this informational website and its contact links handle information.')}
<section class="band"><div class="wrap reading">
  <h2>Website and simulations</h2><p>The site currently has no account registration, checkout, submission forms, or custom analytics scripts. Simulation controls run in your browser and send no input to a CAD application or AI provider.</p>
  <h2>Hosting and external channels</h2><p>Cloudflare Pages hosts this website. Hosting infrastructure may process network information to deliver and protect the site. Contact links take you to LinkedIn, where that provider’s privacy terms apply.</p>
  <h2>Questions</h2><p>Use the <a href="/contact/">contact page</a> to reach AutoGenCAD. Product-specific privacy and licensing terms will be published before commercial distribution.</p>
</div></section>`;

export const notFound = intro('404', 'This page couldn’t be found.', 'Return to the homepage or open the documentation to find what you were looking for.', link('/','Go to homepage','primary') + link('/docs/','Open documentation'));
