import { badge, earlyAccess, codeBlock, cta, icon, image, intro, link, section, textLink } from './components.mjs';
import { accordions, sample } from './demos.mjs';

const solutionDetails = [
  ['drawings','file','Automated 2D drawings','Manual view placement and overlapping dimensions drain senior engineering hours.','CadKit applies your .DRWDOT templates, runs free-space layout sweeps, places GD&T and BOMs, and exports PDF/DXF packets.','Drawings generated from your rules, not hand-placed.','/cadkit/#engine-0','CadKit Drawing Engine'],
  ['configuration','grid','Configure-to-order product families','Custom quotes stall when engineering rebuilds repeatable variants from scratch.','Isolate the repeatable core (pumps, valves, conveyors, AHUs, skids, enclosures) and generate models deterministically.','Faster quotes without extra headcount.','/pricing/#roi-calculator','ROI estimator'],
  ['assemblies','layers','Modular assemblies & mating','Manual mating, fastener patterning, and clearance checks introduce avoidable errors.','Compute 3D transforms, apply stable mates, pattern hardware, and check interferences automatically.','Rebuild-clean .SLDASM structures.','/cadkit/#cadkit-workflow','assembly workflow'],
  ['integration','terminal','PDM & ERP BOM handoff','Manual BOM re-keying between SOLIDWORKS and ERP causes revision mismatches.','Populate PDM Data Cards, enforce numbering, and export structured ERP BOMs (CSV/JSON/XML/API).','No manual BOM re-keying.','/contact/#custom-build','PDM/ERP scoping'],
  ['ai','ai','Private AI spec intake & checks','Unstructured RFQ PDFs slow engineers, while IP rules block public cloud AI.','Connect CadAI to an AI model you host yourself, or a private one that keeps no data, to extract validated inputs behind human sign-off.','Flexible intake, deterministic output.','/cadai/#cadai-workflow','Private CadAI'],
  ['design','cube','DriveWorks & macro modernization','Teams outgrow fragile VBA macros and rigid spreadsheet configurators.','Move product rules into clean, version-controlled C#/.NET on CadKit Core with annual upgrade support.','Maintainable engineering software.','/pricing/','engagement options'],
  ['validation','check','Deterministic validation','Edge clearances, wall thicknesses, and envelope limits are easy to miss under pressure.','Encode non-negotiable acceptance rules before modeling and verify clearances after rebuild.','Catch mistakes before fabrication.','/docs/#verification','verification gates'],
  ['knowledge','layers','Capture tribal knowledge','Unwritten sizing rules and drafting habits risk leaving when veteran engineers retire.','Formalize product rules during a 2-week Blueprint Audit into client-owned code.','Permanent institutional capability.','/contact/#audit','Blueprint Audit']
];

export const solutions = `
${intro('Solutions', 'Solve the ETO engineering bottleneck.', 'Built for Desktop SOLIDWORKS manufacturers slowed down by repetitive variants, 2D drawings, and manual BOM handoffs.')}
<section class="band"><div class="wrap resource-layout">
  <aside class="local-nav" aria-label="Solution topics"><p>Solutions</p>${solutionDetails.map(([id,,title]) => `<a href="#${id}">${title}</a>`).join('')}</aside>
  <div class="resource-body">${solutionDetails.map(([id,glyph,title,problem,workflow,benefit,url,product]) => `<article class="resource-item" id="${id}"><span class="square-icon">${icon(glyph)}</span><h2>${title}</h2><p>${problem} ${workflow}</p><p><strong>Outcome:</strong> ${benefit}</p>${textLink(url,'Explore ' + product)}</article>`).join('')}</div>
</div></section>
${cta()}`;

export const security = `
${intro('Security, Privacy & IP', 'Built for strict IP boundaries.', 'Architected for Desktop SOLIDWORKS manufacturers that keep CAD strictly inside their own network.')}
<section class="band"><div class="wrap application-grid">
  <article data-tilt><span class="square-icon">${icon('cube')}</span><h3>Desktop SOLIDWORKS Native</h3><p>Runs locally on your licensed Windows SOLIDWORKS and PDM seats—no 3DEXPERIENCE cloud migration.</p></article>
  <article data-tilt><span class="square-icon">${icon('lock')}</span><h3>Zero Cloud CAD Uploads</h3><p>CadKit runs 100% offline. Optional CadAI connects only to an AI model you host or a private one that keeps no data.</p></article>
  <article data-tilt><span class="square-icon">${icon('file')}</span><h3>Client-Owned Product Rules</h3><p>You own 100% of your product formulas, templates, and BOM mappings. Optional source escrow available.</p></article>
  <article data-tilt><span class="square-icon">${icon('check')}</span><h3>On-Premise VPN/RDP Delivery</h3><p>Under mutual NDA, we can build and test directly inside a scoped session on your workstation.</p></article>
  <article data-tilt><span class="square-icon">${icon('terminal')}</span><h3>CLR &amp; Process Isolation</h3><p>A thin .NET 4.8 shim talks over local IPC to .NET 10 engines—preventing PDM/CAM plugin clashes.</p></article>
  <article data-tilt><span class="square-icon">${icon('ai')}</span><h3>Mandatory Engineer Sign-Off</h3><p>Every generated model, drawing, and BOM passes human engineer review before manufacturing release.</p></article>
</div></section>
<section class="band"><div class="wrap reading">
  <h2>SOLIDWORKS EULA Compliance</h2>
  <p>AutoGenCAD never hosts multi-tenant cloud SOLIDWORKS instances. All automation runs strictly on your properly licensed internal SOLIDWORKS workstations.</p>
  <h2>Zero AI Training on Customer Geometry</h2>
  <p>We never harvest CAD files, properties, or drawings to train models. For defense, aerospace, or strict industrial networks, CadKit operates completely air-gapped.</p>
</div></section>
${cta('Need an InfoSec walkthrough?', 'Share your SOLIDWORKS setup and security checklist before kicking off an Audit.', '/contact/#audit', 'Request Security Walkthrough')}`;

const docLinks = [['overview','Overview'],['requirements','Platform & CLR'],['cadkit','CadKit'],['cadai','CadAI safety'],['example','C# recipe'],['verification','Verification'],['api-reference','Validation']];
export const docs = `
${intro('Documentation', 'Technical architecture & requirements.', 'Desktop SOLIDWORKS runtime design, .NET CLR isolation, illustrative C# recipes, and verification gates.', link('/security/','Security & IP model'))}
<section class="band"><div class="wrap resource-layout">
  <aside class="local-nav" aria-label="Documentation sections"><p>On this page</p>${docLinks.map(([id,name]) => `<a href="#${id}">${name}</a>`).join('')}</aside>
  <div class="resource-body">
    <article class="resource-item" id="overview"><h2>How CadKit and CadAI fit together</h2><p><strong>CadKit</strong> runs deterministic C#/.NET engines for parts, assemblies, free-space drawings, and PDM. Optional <strong>CadAI</strong> adds local-first AI intake and inspection. Native validation is underway alongside founding engagements.</p><div class="actions">${link('/demo/#solidworks-films','Watch workflows')}${link('/cadkit/#engine-0','CadKit engines')}${link('/cadai/','Private CadAI')}</div></article>
    <article class="resource-item" id="requirements"><h2>Desktop SOLIDWORKS &amp; .NET CLR architecture</h2><dl class="spec-list"><div><dt>Target environment</dt><dd>Windows x64 with customer-licensed Desktop SOLIDWORKS and optional SOLIDWORKS PDM Standard/Professional.</dd></div><div><dt>CLR isolation model</dt><dd><code>sldworks.exe</code> hosts .NET Framework 4.8 in-process. Production deployments use a thin .NET 4.8 Task Pane / COM shim over local IPC (Named Pipes / gRPC) to out-of-process .NET 10 engines—preventing assembly conflicts with PDM and CAM add-ins.</dd></div><div><dt>AI providers (CadAI)</dt><dd>Customer-controlled local OpenAI-compatible LLM (vLLM/Ollama), private Azure OpenAI, or Zero-Data-Retention API.</dd></div></dl></article>
    <article class="resource-item" id="cadkit"><h2>CadKit architecture</h2><p>Client-owned product rules supply validated parameters and templates. CadKit’s Geometry, Model, Assembly, and Free-Space Drawing Engines execute native SOLIDWORKS operations, then handle PDM metadata and PDF/DXF/BOM exports.</p>${textLink('/cadkit/#engine-0','Explore the five CadKit engines')}</article>
    <article class="resource-item" id="cadai"><h2>CadAI safety architecture</h2><p>CadAI maps unstructured RFQ specs or requests to structured CadKit recipes or reviewable operations behind a mandatory human approval gate inside Desktop SOLIDWORKS.</p>${textLink('/cadai/','Explore Private CadAI')}</article>
    <article class="resource-item" id="example"><h2>Illustrative C# recipe</h2><p>High-level engineering operations in meters rather than 23-argument COM boilerplate. Native compilation and execution validation are underway.</p>${codeBlock('Spacer ring · C#', sample)}</article>
    <article class="resource-item" id="verification"><h2>Verification gates</h2><ol class="guide-list"><li>Validate parameter bounds, units, and sizing formulas before opening CAD.</li><li>Verify clearances, interference counts, mass, and envelopes after rebuild.</li><li>Audit .SLDDRW view placement, dimension collisions, BOM counts, and exports.</li><li>Require licensed engineer sign-off before PDM release.</li></ol></article>
    <article class="resource-item" id="api-reference"><h2>API reference &amp; validation</h2><p>CadKit is delivered through turnkey engagements and site runtime licenses. Integration docs are shared with Blueprint Audit and pilot teams as native validation completes.</p>${textLink('/roadmap/','Validation milestones')}</article>
  </div>
</div></section>`;

export const downloads = `
${intro('Release & deployment status', 'How AutoGenCAD is deployed.', 'Deployed inside customer Desktop SOLIDWORKS environments through scoped engagements rather than public consumer installers.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface blue" id="cadkit" data-tilt><span class="product-icon">${icon('layers')}</span>${badge('Validation & founding deployments')}<h2>CadKit Platform</h2><p>Deterministic C#/.NET engines for custom SOLIDWORKS automation.</p><dl class="spec-list"><div><dt>Delivery</dt><dd>Blueprint Audit → Turnkey Build → Annual Site License.</dd></div><div><dt>Environment</dt><dd>Windows x64, Desktop SOLIDWORKS, .NET 4.8 ↔ .NET 10 IPC.</dd></div><div><dt>Status</dt><dd>Native verification and founding scoping underway.</dd></div></dl>${textLink('/cadkit/','Explore CadKit')}</article>
  <article class="surface gold" id="cadai" data-tilt><span class="product-icon">${icon('ai')}</span>${badge('In development · Private pilot')}<h2>CadAI Private Assistant</h2><p>Local-first SOLIDWORKS Task Pane assistant &amp; RFQ intake.</p><dl class="spec-list"><div><dt>Delivery</dt><dd>Private Team Pilot (BYO-LLM / local) or CadKit add-on.</dd></div><div><dt>Environment</dt><dd>Windows Desktop SOLIDWORKS + customer local/ZDR LLM.</dd></div><div><dt>Status</dt><dd>Active development; no public consumer installer.</dd></div></dl>${textLink('/cadai/','Explore CadAI')}</article>
</div></section>
<section class="band"><div class="wrap split">${section('Next step', 'Start with one SOLIDWORKS assembly.', 'Schedule a 15-minute technical teardown on one configurable product line.')}<div class="actions">${link('/contact/#audit','Book an Audit','primary')}${link('/releases/','Release status')}</div></div></section>${earlyAccess()}`;

export const about = `
${intro('About AutoGenCAD', 'Turn recurring engineering rules into software.', 'An independent engineering software company eliminating repetitive SOLIDWORKS modeling, 2D drafting bottlenecks, and manual BOM errors.')}
<section class="band"><div class="wrap split about-story">
  <div>${section('Philosophy','Deterministic where manufacturing demands certainty. Intelligent where inputs are messy.')}<p><strong>CadKit</strong> provides the deterministic C# engines behind custom factory automation. <strong>CadAI</strong> adds private, local-first AI intake behind mandatory engineer review. Our current focus is 100% Desktop SOLIDWORKS and PDM.</p></div>
  <figure class="about-art">${image('hero','Exploded planetary gearbox concept',{width:1440,height:960})}<figcaption>Planetary drive · Concept rendering</figcaption></figure>
</div></section>
<section class="band"><div class="wrap application-grid"><article data-tilt><h3>Desktop SOLIDWORKS First</h3><p>Built for production Windows CAD teams without forcing cloud migration.</p></article><article data-tilt><h3>Drawing Automation Depth</h3><p>Focused on the hardest bottleneck: clean .SLDDRW manufacturing drawings, GD&amp;T, and BOMs.</p></article><article data-tilt><h3>Aligned Delivery</h3><p>Fixed-fee Blueprint Audits, client-owned rules, and annual SOLIDWORKS upgrade assurance.</p></article></div></section>
${cta()}`;

const inquiries = [
  ['audit','check','Automation Blueprint Audit ($5k Founding)','2-week feasibility audit & PoC on one SOLIDWORKS product family.'],
  ['custom-build','layers','Turnkey CadKit Automation Build','End-to-end 3D assemblies, .SLDDRW drawings, and PDM/ERP BOMs.'],
  ['cadai-pilot','ai','Private CadAI Team Pilot','Private AI for reading RFQs and checking design rules.'],
  ['licensing','file','CadKit Runtime & Enterprise Licensing','Annual site licensing, SOLIDWORKS upgrades, or source escrow.'],
  ['partners','grid','SOLIDWORKS VAR & Partnerships','Custom .NET automation overflow or drawing-engine collaboration.'],
  ['early-access','terminal','Technical Questions & Early Access','Ask about SOLIDWORKS compatibility, CLR architecture, or security.']
];

export const contact = `
${intro('Contact', 'Tell us what you need to automate.', 'Share your SOLIDWORKS workflow or inquiry below. Every message is read and answered directly by email.', link('#inquiry-form','Open inquiry form','primary') + link('/careers/','Open roles','plain') + textLink('/checklist/','Not sure yet? Check your readiness'))}
<section class="band" id="inquiry-form"><div class="wrap intake-shell">
  <div class="intake-aside">
    <p class="kicker">Direct engineering intake</p>
    <h2>Start the conversation.</h2>
    <p class="section-copy">Describe your workflow, deliverables, and IT constraints. We review every message directly and reply by email.</p>
    <ul class="intake-points">
      <li>${icon('lock')}<span>Confidential; mutual NDA available before any CAD review.</span></li>
      <li>${icon('cube')}<span>Supports Desktop SOLIDWORKS, local PDM, and air-gapped networks.</span></li>
      <li>${icon('check')}<span>Clear next step: 15-minute teardown or 2-week Blueprint Audit.</span></li>
    </ul>
  </div>
  <form class="intake-form" action="/api/submit" method="post" data-intake-form="contact" data-card-light>
    <input type="hidden" name="formType" value="contact">
    <input type="hidden" name="startedAt" value="">
    <div class="honeypot" hidden aria-hidden="true"><label>Leave blank<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>

    <div class="field">
      <label for="c-topic">Topic</label>
      <select id="c-topic" name="topic" data-topic-select required>
        ${inquiries.map(([id,,title]) => `<option value="${title}" data-hash="${id}">${title}</option>`).join('')}
      </select>
    </div>

    <div class="field-grid">
      <div class="field">
        <label for="c-name">Your name</label>
        <input id="c-name" name="name" type="text" required autocomplete="name" placeholder="Alex Rivera">
      </div>
      <div class="field">
        <label for="c-email">Work email</label>
        <input id="c-email" name="email" type="email" required autocomplete="email" placeholder="alex@company.com">
      </div>
    </div>

    <div class="field-grid">
      <div class="field">
        <label for="c-company">Company &amp; role</label>
        <input id="c-company" name="company" type="text" autocomplete="organization" placeholder="Director of Engineering, Acme Industrial">
      </div>
      <div class="field">
        <label for="c-cad">SOLIDWORKS environment</label>
        <select id="c-cad" name="cadEnvironment">
          <option value="Desktop SOLIDWORKS + PDM Professional">Desktop SOLIDWORKS + PDM Professional</option>
          <option value="Desktop SOLIDWORKS (Local / Network Folders)">Desktop SOLIDWORKS (Local / Network Folders)</option>
          <option value="SOLIDWORKS + DriveWorks">SOLIDWORKS + DriveWorks</option>
          <option value="3DEXPERIENCE SOLIDWORKS">3DEXPERIENCE SOLIDWORKS</option>
          <option value="Evaluating / Other CAD">Evaluating / Other CAD</option>
        </select>
      </div>
    </div>

    <div class="field">
      <label for="c-message">Workflow or project details</label>
      <textarea id="c-message" name="message" rows="4" required minlength="10" placeholder="Example: Custom flanged pump skids (8 engineers). Variant 2D drawings and BOMs take 2–3 days per quote..."></textarea>
    </div>

    <div class="form-actions">
      <button type="submit" class="button primary" data-submit-btn>Send inquiry ${icon('arrow')}</button>
      <p class="fine">Replies go directly to the email address above.</p>
    </div>
    <div class="form-status" data-form-status role="status" aria-live="polite" hidden></div>
  </form>
</div></section>
<section class="band"><div class="wrap">
  ${section('Inquiry tracks','Select a track to pre-fill the form above.')}
  <div class="application-grid contact-grid" id="integration">${inquiries.map(([id,symbol,title,copy]) => `<article id="${id}" data-tilt><span class="square-icon">${icon(symbol)}</span><h3>${title}</h3><p>${copy}</p><a class="button secondary" href="#inquiry-form" data-select-option="${title}">Select ${icon('arrow')}</a></article>`).join('')}</div>
  <span id="technical" class="sr-only"></span><span id="collaboration" class="sr-only"></span>
</div></section>`;

export const roadmap = `
${intro('Roadmap', 'Validation & rollout milestones.', 'Engineering milestones from native Desktop SOLIDWORKS validation to founding deployments. No invented calendar guarantees.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface blue" data-tilt><span class="product-icon">${icon('layers')}</span><h2>CadKit Platform</h2><ol class="milestones"><li><strong>Native SOLIDWORKS validation</strong><p>Benchmark all four engines on Desktop SOLIDWORKS via .NET 4.8 ↔ .NET 10 IPC and publish live timed recordings.</p></li><li><strong>Founding ETO deployments</strong><p>Deliver initial Blueprint Audits, turnkey systems, PDM/BOM handoffs, and annual Runtime Licenses.</p></li><li><strong>Modular Drawing Engine &amp; VARs</strong><p>Package standalone drawing modules and expand partner delivery.</p></li></ol></article>
  <article class="surface gold" data-tilt><span class="product-icon">${icon('ai')}</span><h2>CadAI Assistant</h2><ol class="milestones"><li><strong>Typed execution &amp; safety gates</strong><p>Bind CadAI outputs to audited CadKit recipes with plan review and local/ZDR adapters.</p></li><li><strong>RFQ-to-parameter pilots</strong><p>Extract structured parameters from unstructured customer spec sheets inside founding accounts.</p></li><li><strong>Private Team licensing</strong><p>Expand on-premise / private-tenant licensing for Desktop SOLIDWORKS teams.</p></li></ol></article>
</div></section>${earlyAccess()}${cta()}`;

export const releases = `
${intro('Release status', 'Release notes.', 'Version logs and verified SOLIDWORKS compatibility matrices will publish here after native validation.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface blue" data-tilt>${badge('Validation underway')}<h2>CadKit Platform</h2><p>Standalone compilation, native SOLIDWORKS testing, and real-time benchmarks are in progress.</p>${textLink('/downloads/#cadkit','Deployment model')}</article>
  <article class="surface gold" data-tilt>${badge('In development')}<h2>CadAI Assistant</h2><p>Native Task Pane validation, BYO-LLM adapters, and review gates are in active development.</p>${textLink('/downloads/#cadai','Deployment model')}</article>
</div></section>${earlyAccess('Get release notes by email.', 'Get an email when the first verified CadKit and CadAI releases publish here. Only your email is needed.')}`;

export const faq = `
${intro('FAQ', 'Frequently asked questions.', 'Direct answers on Desktop SOLIDWORKS compatibility, IP, privacy, and commercial terms.')}
<section class="band"><div class="wrap reading">
  ${accordions([
    ['How do CadKit and CadAI relate?', '<p><strong>CadKit</strong> is our deterministic C#/.NET automation engine for parts, assemblies, drawings, and PDM. <strong>CadAI</strong> is an optional local-first AI layer for RFQ intake and rule checks. CadKit runs completely without AI.</p>'],
    ['Do we need 3DEXPERIENCE cloud?', '<p>No. AutoGenCAD runs strictly on Windows <strong>Desktop SOLIDWORKS</strong> and local SOLIDWORKS PDM.</p>'],
    ['Are the demo videos live SOLIDWORKS recordings?', '<p>Not yet. Every video is labeled <strong>Illustrated SOLIDWORKS workflow</strong> or <strong>Illustrated CAD workflow</strong>. Unedited native recordings will replace them as validation completes.</p>'],
    ['How is our CAD IP protected?', '<p>CadKit runs 100% locally with zero cloud uploads. Audits and builds can run over VPN/RDP under mutual NDA, and you own 100% of your product rules. See <a href="/security/">Security &amp; IP</a>.</p>'],
    ['Why fixed-fee B2B engagements instead of $29/mo?', '<p>Production drawings, mates, PDM metadata, and BOMs require real engineering rigor. Our <a href="/pricing/">engagements</a> start with a $5,000 2-week Blueprint Audit targeting 4–8 month payback.</p>'],
    ['Which industries fit best?', '<p>25–250 person Configure-to-Order Desktop SOLIDWORKS manufacturers: pumps, valves, gearboxes, conveyors, HVAC/AHUs, heat exchangers, and custom enclosures.</p>']
  ])}
</div></section>`;

export const privacy = `
${intro('Privacy', 'Website privacy.', 'How this site, the ROI estimator, and our contact, careers, early-access, and checklist forms handle data.')}
<section class="band"><div class="wrap reading">
  <h2>Website &amp; local tools</h2><p>No account registration, ad trackers, or third-party analytics cookies. The ROI estimator runs 100% locally in your browser.</p>
  <h2>Contact &amp; career submissions</h2><p>Submissions from <a href="/contact/">Contact</a> and <a href="/careers/">Careers</a> (including uploaded resumes) are used solely to respond to your inquiry or evaluate your application. We never sell or share submitted data.</p>
  <h2>Early-access updates</h2><p>If you sign up for updates, we keep your email (and the optional name and company you give) only to send AutoGenCAD product updates. Reply to any update to be removed.</p>
  <h2>Readiness checklist</h2><p>The checklist scores your answers in your browser. Nothing is sent unless you choose to send your result, and then we receive your answers, your email and anything optional you add, only to reply to you.</p>
  <h2>Hosting &amp; NDAs</h2><p>Cloudflare Pages hosts this site and processes standard network metadata. Client audits and builds are governed by mutual NDAs. See <a href="/security/">Security &amp; IP</a>.</p>
</div></section>`;

export const notFound = intro('404', 'Page not found.', 'Return to the homepage, pricing, or documentation.', link('/','Go home','primary') + link('/pricing/','Engagements & ROI'));
