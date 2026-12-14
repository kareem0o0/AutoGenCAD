import { badge, codeBlock, cta, icon, image, intro, link, section, textLink } from './components.mjs';
import { accordions, sample } from './demos.mjs';

const solutionDetails = [
  ['drawings','file','Automated 2D manufacturing drawings (Core Wedge)','In ETO factories, senior mechanical engineers lose huge blocks of time rebuilding 2D views and fixing overlapping native AutoDimension clutter on repeatable variants.','CadKit’s Drawing Engine applies corporate .DRWDOT templates, creates Front/Projected/Section/Detail views, runs algorithmic free-space layout sweeps to avoid collisions, inserts GD&T, machining symbols, and BOM balloons, and exports verified PDF/DXF packets.','Shop-ready drawings in minutes without manual layout rework.','/cadkit/#engine-0','the CadKit Drawing Engine'],
  ['configuration','grid','Configure-to-order (ETO) product families','Growing custom order demand forces engineering to act as the bottleneck for sales quoting—slowing proposals to days or weeks.','Isolate the 65–85% repeatable product core (pumps, valves, conveyors, AHUs, skids, enclosures), validate sizing rules, and drive hybrid Master-Model + programmatic SOLIDWORKS generation deterministically.','Compress quote-to-drawing cycles and reclaim engineering headcount for true custom R&D.','/pricing/#roi-calculator','the ROI estimator'],
  ['assemblies','layers','Modular assembly & mating automation','Manual component insertion, plane alignment, fastener patterning, and clearance checks introduce avoidable errors across multi-part assemblies.','Calculate rigid-body component transforms, apply stable Concentric/Coincident/Width mates, pattern hardware, and execute interference and envelope fit checks automatically.','Rebuild-clean .SLDASM structures with verified clearances before fabrication.','/cadkit/#cadkit-workflow','the assembly & section workflow'],
  ['integration','terminal','Desktop SOLIDWORKS PDM & ERP BOM handoff','Disconnected spreadsheets and manual BOM transcription between SOLIDWORKS and ERP systems create costly revision mismatches and shop-floor scrap.','Populate SOLIDWORKS PDM Data Cards, enforce part-numbering and revision rules, and output structured ERP-ready BOMs (CSV/JSON/XML/API) directly from validated native assemblies.','Zero manual re-keying between engineering CAD and production purchasing.','/contact/#custom-build','custom PDM/ERP scoping'],
  ['ai','ai','Private, local-first AI spec intake & design review','Sales RFQs arrive as messy PDFs and emails, and engineers need fast rule checks—yet strict IP rules forbid uploading CAD geometry to public clouds.','Deploy CadAI against your own local LLM or Zero-Data-Retention enterprise tenant to parse specifications into validated CadKit parameters or inspect existing parts—always gated by human engineer sign-off.','AI flexibility where inputs are messy, deterministic C# reliability where manufacturing matters.','/cadai/#cadai-workflow','Private CadAI workflows'],
  ['design','cube','DriveWorks & legacy macro modernization','Teams frequently outgrow fragile VBA macros or hit ceilings with rigid Excel-style configurator rules and expensive modular web-configurator stacks.','Migrate core product logic into clean, version-controlled C#/.NET backed by CadKit Core—running natively on Desktop SOLIDWORKS with annual release upgrade assurance.','Maintainable software engineering instead of unmaintainable spreadsheets and macros.','/pricing/','engagement options'],
  ['validation','check','Deterministic engineering validation','Critical rules—minimum edge distance, wall thickness, spigot clearances, and installation envelopes—are easy to miss during rush quoting.','Encode non-negotiable acceptance rules directly inside CadKit pre-build and post-build checks so invalid configurations are blocked before drawings reach the floor.','Catch costly geometric mistakes in seconds, not on the CNC machine.','/docs/#verification','verification architecture'],
  ['knowledge','layers','Capturing tribal engineering knowledge','When a veteran lead engineer retires, decades of unwritten sizing formulas and drafting conventions risk walking out the door.','Document and formalize product rules during a structured 2-week Blueprint Audit, turning tribal knowledge into client-owned, version-controlled engineering logic.','Permanent institutional capability independent of individual memory.','/contact/#audit','a 2-week Blueprint Audit']
];

export const solutions = `
${intro('Solutions', 'Solve the ETO engineering bottleneck.', 'Built for 25–250 person Desktop SOLIDWORKS manufacturers whose growth is throttled by repetitive variant modeling, 2D manufacturing drawings, and slow sales quoting.')}
<section class="band"><div class="wrap resource-layout">
  <aside class="local-nav" aria-label="Solution topics"><p>Solutions</p>${solutionDetails.map(([id,,title]) => `<a href="#${id}">${title}</a>`).join('')}</aside>
  <div class="resource-body">${solutionDetails.map(([id,glyph,title,problem,workflow,benefit,url,product]) => `<article class="resource-item" id="${id}"><span class="square-icon">${icon(glyph)}</span><h2>${title}</h2><p>${problem}</p><p>${workflow}</p><p><strong>Commercial outcome</strong> ${benefit}</p>${textLink(url,'Explore ' + product)}</article>`).join('')}</div>
</div></section>
${cta('Not sure which product family to automate first?', 'Our $5,000 2-week Automation Blueprint Audit evaluates your real SOLIDWORKS models and ranks exact payback before you commit to a full build.', '/contact/#audit', 'Book an Automation Audit')}
`;

export const security = `
${intro('Security, Privacy & IP', 'Built for factories with strict IP boundaries.', 'Industrial engineering files are your crown jewels. AutoGenCAD is architected from day one for Desktop SOLIDWORKS environments that cannot upload proprietary CAD to third-party clouds.')}
<section class="band"><div class="wrap application-grid">
  <article data-tilt><span class="square-icon">${icon('cube')}</span><h3>Desktop SOLIDWORKS Native</h3><p>Everything runs locally inside your existing licensed Windows Desktop SOLIDWORKS and PDM environment. Zero requirement to migrate your vault or seats to 3DEXPERIENCE cloud.</p></article>
  <article data-tilt><span class="square-icon">${icon('lock')}</span><h3>Zero Cloud CAD Uploads</h3><p>Core CadKit automation is 100% offline deterministic C#. When optional CadAI is enabled, it connects only to your configured local on-premise LLM or private Zero-Data-Retention enterprise tenant.</p></article>
  <article data-tilt><span class="square-icon">${icon('file')}</span><h3>100% Client-Owned Product Rules</h3><p>Under our clean IP split, you own all foreground product formulas, dimensional tables, templates, and BOM mappings. AutoGenCAD retains only general-purpose CadKit Core/CadAI libraries—with optional source escrow for enterprise deployments.</p></article>
  <article data-tilt><span class="square-icon">${icon('check')}</span><h3>On-Premise VPN/RDP Delivery</h3><p>Prefer that CAD files never leave your corporate network during an Audit or Build? Under mutual NDA, we build and test directly inside a scoped VPN/RDP session on one of your licensed workstations.</p></article>
  <article data-tilt><span class="square-icon">${icon('terminal')}</span><h3>Process &amp; CLR Isolation</h3><p>A thin .NET Framework 4.8 SOLIDWORKS add-in shim communicates over local IPC with an out-of-process modern .NET engine—preventing runtime clashes with PDM, CAM, or ERP add-ins and cleanly releasing SNL licenses.</p></article>
  <article data-tilt><span class="square-icon">${icon('ai')}</span><h3>Mandatory Engineer Sign-Off</h3><p>Automation accelerates drafting and modeling, never replaces licensed engineering accountability. Every generated model, drawing, tolerance, and BOM passes human engineer review prior to manufacturing release.</p></article>
</div></section>
<section class="band"><div class="wrap reading">
  <h2>SOLIDWORKS Licensing &amp; EULA Compliance</h2>
  <p>Standard Desktop SOLIDWORKS licenses are granted for internal business use on authorized workstations. AutoGenCAD never hosts shared multi-tenant SOLIDWORKS instances on external cloud servers. All deployed automation runs strictly inside your own properly licensed internal SOLIDWORKS workstations or dedicated internal automation nodes.</p>
  <h2>Zero AI Training on Customer Geometry</h2>
  <p>AutoGenCAD never harvests open CAD assemblies, custom properties, or drawing files to train foundation models. For security-sensitive teams (defense/aerospace Tier 2–3, industrial OEMs, medical equipment), CadKit operates completely air-gapped from the internet.</p>
</div></section>
${cta('Need an InfoSec or IT architecture walkthrough?', 'Share your SOLIDWORKS version, PDM setup, and security checklist before kicking off an Automation Blueprint Audit.', '/contact/#audit', 'Request Security Walkthrough')}
`;

const docLinks = [['overview','Overview'],['requirements','Platform & CLR architecture'],['cadkit','CadKit architecture'],['cadai','CadAI safety architecture'],['example','Illustrative C# recipe'],['verification','Verification gates'],['api-reference','Validation status']];
export const docs = `
${intro('Documentation', 'Technical architecture & requirements.', 'Public architecture notes, Desktop SOLIDWORKS runtime design, illustrative C# recipes, and verification standards for CadKit and CadAI.', link('/security/','Read Security & IP model'))}
<section class="band"><div class="wrap resource-layout">
  <aside class="local-nav" aria-label="Documentation sections"><p>On this page</p>${docLinks.map(([id,name]) => `<a href="#${id}">${name}</a>`).join('')}</aside>
  <div class="resource-body">
    <article class="resource-item" id="overview"><h2>How CadKit and CadAI fit together</h2><p>AutoGenCAD delivers turnkey ETO automation systems built on <strong>CadKit</strong> (deterministic C#/.NET engines for parts, assemblies, free-space drawings, and PDM) and optionally augmented by <strong>CadAI</strong> (local-first AI intake and inspection). Both products are currently undergoing native SOLIDWORKS validation alongside founding engagements.</p><div class="actions">${link('/demo/#solidworks-films','Watch SOLIDWORKS workflows')}${link('/cadkit/#engine-0','Explore CadKit engines')}${link('/cadai/','Explore Private CadAI')}</div></article>
    <article class="resource-item" id="requirements"><h2>Desktop SOLIDWORKS &amp; .NET CLR architecture</h2><dl class="spec-list"><div><dt>Target CAD environment</dt><dd>Windows x64 with a customer-licensed Desktop SOLIDWORKS installation (and optional SOLIDWORKS PDM Standard/Professional).</dd></div><div><dt>CLR isolation model</dt><dd>Because <code>sldworks.exe</code> hosts .NET Framework 4.8 in-process, production deployments use a lightweight .NET Framework 4.8 Task Pane / COM shim paired over local IPC (Named Pipes / gRPC) with out-of-process modern .NET 10 CadKit/CadAI engines—avoiding assembly or CLR conflicts with PDM and CAM add-ins.</dd></div><div><dt>AI provider options (CadAI)</dt><dd>Optional local OpenAI-compatible LLM server, private Azure OpenAI tenant, or Zero-Data-Retention API key controlled by the customer.</dd></div></dl></article>
    <article class="resource-item" id="cadkit"><h2>CadKit architecture</h2><p>Client-owned product logic supplies validated inputs, sizing formulas, and templates. AutoGenCAD’s reusable Geometry, Model (hybrid Master-Model + programmatic), Assembly, and Free-Space Drawing Engines execute deterministic native SOLIDWORKS operations, followed by metadata mapping, PDM check-in, and PDF/DXF/BOM exports.</p>${textLink('/cadkit/#engine-0','Explore the five CadKit engines')}</article>
    <article class="resource-item" id="cadai"><h2>CadAI safety architecture</h2><p>CadAI connects unstructured engineering requests or RFQ specs to a provider-abstracted agent layer. Rather than blindly firing unrestricted low-level macros, CadAI proposes structured CadKit recipes or reviewable operations behind a mandatory human approval gate inside a trusted Desktop SOLIDWORKS workstation.</p>${textLink('/cadai/','Explore Private CadAI')}</article>
    <article class="resource-item" id="example"><h2>Illustrative C# recipe</h2><p>This concise example illustrates how a product parameter set maps to high-level engineering operations in meters rather than 23-argument COM boilerplate. Native compilation and execution validation are underway.</p>${codeBlock('Spacer ring · C#', sample)}</article>
    <article class="resource-item" id="verification"><h2>Engineering verification gates</h2><ol class="guide-list"><li>Validate input parameter bounds, units, and dependent engineering formulas before opening CAD.</li><li>Verify geometry clearances, interference counts, mass properties, and installation envelopes automatically after rebuild.</li><li>Audit .SLDDRW drawing view placement, dimension collisions, BOM counts, and exported PDF/DXF deliverables.</li><li>Require licensed human engineer sign-off before PDM release to procurement or shop-floor manufacturing.</li></ol></article>
    <article class="resource-item" id="api-reference"><h2>API reference &amp; validation status</h2><p>CadKit is delivered primarily through turnkey automation engagements and annual site runtime licenses rather than an unsupported retail SDK. Detailed integration documentation is provided to Blueprint Audit and pilot engineering teams as native validation completes.</p>${textLink('/roadmap/','See validation milestones')}</article>
  </div>
</div></section>`;

export const downloads = `
${intro('Release & deployment status', 'How AutoGenCAD is deployed.', 'AutoGenCAD is deployed directly inside customer Desktop SOLIDWORKS environments through scoped engagements and pilots rather than generic public consumer downloads.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface blue" id="cadkit" data-tilt><span class="product-icon">${icon('layers')}</span>${badge('Native validation & founding engagements')}<h2>CadKit Platform &amp; Runtime</h2><p>Deterministic C#/.NET engines for custom SOLIDWORKS automation systems.</p><dl class="spec-list"><div><dt>Delivery model</dt><dd>Deployed via 2-week Blueprint Audit → Turnkey Build → Annual Site Runtime License.</dd></div><div><dt>Target environment</dt><dd>Windows x64, Desktop SOLIDWORKS, .NET 4.8 shim ↔ .NET 10 IPC.</dd></div><div><dt>Current status</dt><dd>Standalone compilation, native SOLIDWORKS verification, and founding partner scoping underway.</dd></div></dl>${textLink('/cadkit/','Explore CadKit Platform')}</article>
  <article class="surface gold" id="cadai" data-tilt><span class="product-icon">${icon('ai')}</span>${badge('In development · Private pilot')}<h2>CadAI Private Assistant</h2><p>Local-first SOLIDWORKS Task Pane assistant &amp; RFQ spec intake.</p><dl class="spec-list"><div><dt>Delivery model</dt><dd>Private Team Pilot (BYO-LLM / on-premise model) and CadKit expansion add-on.</dd></div><div><dt>Target environment</dt><dd>Windows Desktop SOLIDWORKS + customer-controlled local or ZDR enterprise LLM.</dd></div><div><dt>Current status</dt><dd>Active development and native workflow validation; no public consumer installer.</dd></div></dl>${textLink('/cadai/','Explore Private CadAI')}</article>
</div></section>
<section class="band"><div class="wrap split">${section('Next step', 'Start with one real SOLIDWORKS assembly.', 'Track validation progress or schedule a 15-minute technical teardown on one of your configurable product lines.')}<div class="actions">${link('/contact/#audit','Book an Automation Audit','primary')}${link('/releases/','View release status')}</div></div></section>`;

export const about = `
${intro('About AutoGenCAD', 'Turn recurring engineering knowledge into deterministic software.', 'AutoGenCAD is an independent engineering software company helping mid-market SOLIDWORKS manufacturers eliminate repetitive modeling, 2D drafting bottlenecks, and manual BOM errors.')}
<section class="band"><div class="wrap split about-story">
  <div>${section('Our philosophy','Deterministic where manufacturing demands certainty. Intelligent where inputs are messy.','ETO manufacturers do not need another fragile cloud chatbot—nor should they spend $120,000 fighting rigid legacy configurators that still leave engineers fixing overlapping 2D drawings.')}<p>We combine deep mechanical engineering pragmatism with modern .NET software architecture. <strong>CadKit</strong> provides the deterministic Geometry, Model, Assembly, and Free-Space Drawing Engines that power custom factory automation systems. <strong>CadAI</strong> adds private, local-first AI intake and inspection with mandatory human sign-off. Current focus is 100% on Desktop SOLIDWORKS and PDM ecosystems.</p></div>
  <figure class="about-art">${image('hero','Exploded planetary gearbox concept',{width:1440,height:960})}<figcaption>Planetary drive · Concept rendering</figcaption></figure>
</div></section>
<section class="band"><div class="wrap application-grid"><article data-tilt><h3>Desktop SOLIDWORKS First</h3><p>Built for the 240,000+ organizations running real production CAD on Windows desktops without forcing cloud migration.</p></article><article data-tilt><h3>Drawing Automation Depth</h3><p>Focused squarely on the hardest industrial bottleneck: collision-free .SLDDRW manufacturing drawings, GD&amp;T, and BOMs.</p></article><article data-tilt><h3>Partner-Grade Alignment</h3><p>Fixed-fee Blueprint Audits, clean client IP ownership, and annual upgrade assurance aligned with measurable factory payback.</p></article></div></section>
${cta('Talk with the AutoGenCAD engineering team.', 'Bring one configurable SOLIDWORKS product line and let’s evaluate whether deterministic automation pays back inside 6 months—or explore open engineering roles on our Careers page.', '/contact/#audit', 'Book an Automation Audit')}
`;

const inquiries = [
  ['audit','check','Automation Blueprint Audit ($5k Founding)','Share your SOLIDWORKS version, product family (e.g., valves, pumps, conveyors, AHUs, enclosures), and current drafting/quoting bottleneck to scope a 2-week Audit.'],
  ['custom-build','layers','Turnkey CadKit Automation Build','Tell us about the configurable parts, assemblies, manufacturing drawings, and PDM/ERP BOM handoffs you want to automate end-to-end.'],
  ['cadai-pilot','ai','Private CadAI Team Pilot','Share your IT/privacy requirements (local LLM vs. private Azure/ZDR tenant) and the RFQ intake or design-check workflows you want to pilot.'],
  ['licensing','file','CadKit Runtime & Enterprise Licensing','Discuss annual site runtime licensing, SOLIDWORKS version upgrade assurance, multi-line rollouts, or third-party source escrow terms.'],
  ['partners','grid','SOLIDWORKS VAR & Industry Partnerships','Regional SOLIDWORKS resellers or engineering firms seeking custom .NET automation overflow or drawing-engine collaboration.'],
  ['early-access','terminal','Technical Questions & Early Access','Ask about Desktop SOLIDWORKS compatibility, .NET 4.8/10 IPC architecture, security reviews, or upcoming native demos.']
];

export const contact = `
${intro('Contact', 'Tell us what you need to automate.', 'Share your SOLIDWORKS product family, drafting bottleneck, or partnership request below. No sales clutter—your message routes directly to our engineering team.', link('#inquiry-form','Open inquiry form','primary') + link('/careers/','Looking for open roles?','plain'))}
<section class="band" id="inquiry-form"><div class="wrap intake-shell">
  <div class="intake-aside">
    <p class="kicker">Direct engineering intake</p>
    <h2>Start the conversation.</h2>
    <p class="section-copy">Describe your engineering workflow, target deliverables, and any IT or on-premise constraints. We review every inquiry personally and follow up by email.</p>
    <ul class="intake-points">
      <li>${icon('lock')}<span>Handled confidentially; mutual NDA available prior to reviewing any CAD files.</span></li>
      <li>${icon('cube')}<span>Supports Desktop SOLIDWORKS, local PDM Professional, and air-gapped environments.</span></li>
      <li>${icon('check')}<span>Clear next step: a 15-minute technical teardown or 2-week Blueprint Audit scope.</span></li>
    </ul>
  </div>
  <form class="intake-form" action="/api/submit" method="post" data-intake-form="contact" data-card-light>
    <input type="hidden" name="formType" value="contact">
    <input type="hidden" name="startedAt" value="">
    <div class="honeypot" hidden aria-hidden="true"><label>Leave blank<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>

    <div class="field">
      <label for="c-topic">What do you need help with?</label>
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
        <label for="c-email">Work email (for our reply)</label>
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
      <label for="c-message">Tell us about your workflow or project</label>
      <textarea id="c-message" name="message" rows="5" required minlength="10" placeholder="Example: We build custom flanged pump skids (8 SOLIDWORKS engineers). Variant 2D drawings and BOM cleanup take 2–3 days per quote..."></textarea>
    </div>

    <div class="form-actions">
      <button type="submit" class="button primary" data-submit-btn>Send inquiry ${icon('arrow')}</button>
      <p class="fine">Replies are sent directly to the email address you enter above.</p>
    </div>
    <div class="form-status" data-form-status role="status" aria-live="polite" hidden></div>
  </form>
</div></section>
<section class="band"><div class="wrap">
  ${section('Inquiry tracks','Select a topic to pre-fill the form above.','Choose the engagement track that best fits where you are today.')}
  <div class="application-grid contact-grid" id="integration">${inquiries.map(([id,symbol,title,copy]) => `<article id="${id}" data-tilt><span class="square-icon">${icon(symbol)}</span><h3>${title}</h3><p>${copy}</p><a class="button secondary" href="#inquiry-form" data-select-option="${title}">Select this topic ${icon('arrow')}</a></article>`).join('')}</div>
  <span id="technical" class="sr-only"></span><span id="collaboration" class="sr-only"></span>
</div></section>`;

const openRoles = [
  {
    id: 'role-sw-api',
    number: '01',
    title: 'Senior C# / .NET SOLIDWORKS API Engineer',
    team: 'Core Platform · CadKit & Delivery',
    type: 'Remote · Full-Time or Project',
    mission: 'Own the deterministic .NET engines behind AutoGenCAD’s custom SOLIDWORKS systems—from Geometry, Model, and Assembly automation to our algorithmic Free-Space Drawing Engine and PDM/ERP handoffs.',
    responsibilities: [
      'Harden the .NET Framework 4.8 Task Pane shim ↔ .NET 10 IPC architecture so add-ins run cleanly alongside PDM, CAM, and ERP plugins without CLR conflicts.',
      'Advance CadKit’s hybrid Model Engine (Master-Model driving + programmatic topology) and algorithmic free-space .SLDDRW dimension collision avoidance.',
      'Build turnkey Configure-to-Order SOLIDWORKS assemblies, automated validation checks, and PDM/ERP BOM exports for industrial ETO manufacturers.',
      'Maintain clean COM RCW lifecycle management, SNL license safety, and annual SOLIDWORKS release compatibility.'
    ],
    requirements: [
      'Proven production experience with C# / .NET and the SOLIDWORKS COM / Interop API (or SOLIDWORKS PDM Professional API).',
      'Strong command of 3D coordinate geometry, rigid-body transforms, and drawing sheet-to-view coordinate math.',
      'Disciplined software engineering habits: automated verification, clean abstractions, and maintainable architecture over fragile macros.'
    ],
    niceToHave: 'Experience migrating teams off DriveWorks or legacy VBA macros; ERP BOM integrations (Epicor, SAP, NetSuite, Dynamics).',
    skills: ['C# / .NET 10 & .NET 4.8', 'SOLIDWORKS COM API', 'Free-Space .SLDDRW Layout', 'PDM Professional API', 'Named Pipes / gRPC IPC']
  },
  {
    id: 'role-cad-specialist',
    number: '02',
    title: 'Mechanical CAD Automation & Drawing Engineer (CSWP / CSWE)',
    team: 'Client Engineering · Blueprint Audits',
    type: 'Remote · Full-Time or Contract',
    mission: 'Bridge factory-floor mechanical engineering reality and deterministic automation—auditing client SOLIDWORKS vaults, codifying tribal design rules, and verifying shop-ready manufacturing drawing packages.',
    responsibilities: [
      'Lead 25-point CAD & drawing hygiene audits during 2-week Automation Blueprint engagements across rotating equipment, conveyors, HVAC/AHUs, skids, and enclosures.',
      'Restructure legacy SOLIDWORKS Master Models, mate references, configurations, and equation tables so assemblies rebuild cleanly across full parameter ranges.',
      'Codify ASME Y14.5 / ISO GD&T detailing conventions, section/detail views, .DRWDOT templates, weld symbols, and BOM tables for automated drawing output.',
      'Run Factory Acceptance Tests (FAT) against real historical manufacturing orders to verify tolerances, clearances, and shop readiness before release.'
    ],
    requirements: [
      'Deep production mastery of Desktop SOLIDWORKS (CSWP/CSWE caliber), including complex assemblies, sheet metal/weldments, and fabrication drawings.',
      'Hands-on background in Configure-to-Order or Engineer-to-Order industrial equipment manufacturing.',
      'Ability to distill unwritten senior-engineer tribal rules into explicit parameter bounds, sizing formulas, and pass/fail validation gates.'
    ],
    niceToHave: 'Experience with SOLIDWORKS PDM Professional workflows, DriveWorks implementations, or C#/VBA CAD scripting.',
    skills: ['Desktop SOLIDWORKS', 'ASME / ISO GD&T', 'Master-Model Hygiene', 'ETO Product Rules', 'Drawing Templates & BOMs']
  },
  {
    id: 'role-ai-systems',
    number: '03',
    title: 'AI Systems & Industrial Solutions Engineer',
    team: 'CadAI Intelligence · Private Deployments',
    type: 'Remote · Full-Time or Project',
    mission: 'Build CadAI’s local-first, human-reviewed engineering intelligence layer—translating unstructured RFQs and company design rules into verified CadKit operations—while helping technical buyers scope private deployments.',
    responsibilities: [
      'Architect BYO-LLM and on-premise model orchestration (local vLLM/Ollama, private Azure OpenAI, Zero-Data-Retention endpoints) with strict zero-cloud-CAD privacy.',
      'Build schema-constrained extraction pipelines turning customer RFQ PDFs, spec sheets, and change requests into validated CadKit parameter payloads.',
      'Implement typed execution boundaries, mandatory plan/diff review gates, engineering memory, and evaluation harnesses that prevent geometric hallucinations.',
      'Partner on 15-minute technical teardowns with Engineering Directors to scope high-ROI CadAI + CadKit pilot workflows.'
    ],
    requirements: [
      'Strong applied engineering in C# or Python building structured tool-calling agents, eval suites, and reliable production LLM pipelines.',
      'Solid understanding of enterprise security, private/local LLM hosting, and combining probabilistic intake with deterministic execution.',
      'Genuine technical interest in mechanical engineering, CAD systems, and solving real manufacturing bottlenecks.'
    ],
    niceToHave: 'Exposure to CAD APIs, computational geometry, industrial B2B solutions engineering, or manufacturing software.',
    skills: ['C# / Python Agents', 'Local LLMs (vLLM / Ollama)', 'Private Azure / ZDR APIs', 'Eval Harnesses', 'Human-in-the-Loop Safety']
  }
];

export const careers = `
${intro('Careers', 'Build deterministic software for real factories.', 'AutoGenCAD is building a focused, remote-first engineering team at the intersection of Desktop SOLIDWORKS automation, algorithmic 2D drafting, and private industrial AI. We are currently focused on three core founding roles—apply directly below.', link('#open-positions','Explore the 3 roles','primary') + link('#apply-form','Jump to application','plain'))}

<section class="band" id="open-positions"><div class="wrap">
  ${section('Open positions (3)','Three focused founding roles.','We keep our team small, senior, and high-ownership—hiring across both project engagements and long-term core roles. Select any position below to pre-fill your application.')}
  <div class="roles-stack">
    ${openRoles.map(role => `<article class="role-card role-detailed" id="${role.id}" data-card-light>
      <header class="role-header">
        <div>
          <div class="role-meta"><span>${role.number} · ${role.team}</span><span>${role.type}</span></div>
          <h3>${role.title}</h3>
          <p class="role-mission">${role.mission}</p>
        </div>
        <a class="button primary" href="#apply-form" data-select-option="${role.title}">Apply for this role ${icon('arrow')}</a>
      </header>
      <div class="role-columns">
        <div>
          <h4>What you’ll build &amp; own</h4>
          <ul class="role-list">${role.responsibilities.map(item => `<li>${item}</li>`).join('')}</ul>
        </div>
        <div>
          <h4>What we look for</h4>
          <ul class="role-list">${role.requirements.map(item => `<li>${item}</li>`).join('')}</ul>
          <p class="role-bonus"><strong>Nice to have:</strong> ${role.niceToHave}</p>
        </div>
      </div>
      <footer class="role-footer">
        <ul class="role-tags">${role.skills.map(s => `<li>${s}</li>`).join('')}</ul>
      </footer>
    </article>`).join('')}
  </div>
</div></section>

<section class="band" id="apply-form"><div class="wrap intake-shell">
  <div class="intake-aside">
    <p class="kicker">Direct application</p>
    <h2>Apply to AutoGenCAD.</h2>
    <p class="section-copy">Tell us what you’ve built in SOLIDWORKS, C#/.NET, PDM, computational geometry, or industrial B2B engineering. Real technical artifacts (GitHub, portfolios, sample macros/drawings) matter far more than buzzwords.</p>
    <ul class="intake-points">
      <li>${icon('terminal')}<span>Reviewed directly by engineering leadership—not automated keyword filters.</span></li>
      <li>${icon('cube')}<span>Remote-first with flexible full-time, contract, and project-based pathways.</span></li>
      <li>${icon('lock')}<span>Applications are handled strictly confidentially and used solely for hiring evaluation.</span></li>
    </ul>
  </div>
  <form class="intake-form" action="/api/submit" method="post" data-intake-form="careers" data-card-light>
    <input type="hidden" name="formType" value="careers">
    <input type="hidden" name="startedAt" value="">
    <div class="honeypot" hidden aria-hidden="true"><label>Leave blank<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>

    <div class="field">
      <label for="a-role">Position</label>
      <select id="a-role" name="role" data-topic-select required>
        ${openRoles.map(role => `<option value="${role.title}" data-hash="${role.id}">${role.title}</option>`).join('')}
      </select>
    </div>

    <div class="field-grid">
      <div class="field">
        <label for="a-name">Full name</label>
        <input id="a-name" name="name" type="text" required autocomplete="name" placeholder="Jordan Patel">
      </div>
      <div class="field">
        <label for="a-email">Email address</label>
        <input id="a-email" name="email" type="email" required autocomplete="email" placeholder="jordan@example.com">
      </div>
    </div>

    <div class="field-grid">
      <div class="field">
        <label for="a-location">Location &amp; time zone</label>
        <input id="a-location" name="location" type="text" placeholder="Munich, Germany (CET) / Remote">
      </div>
      <div class="field">
        <label for="a-avail">Engagement preference</label>
        <select id="a-avail" name="availability">
          <option value="Full-time">Full-time</option>
          <option value="Contract / Project-based">Contract / Project-based</option>
          <option value="Part-time / Advisory">Part-time / Advisory</option>
          <option value="Open to either">Open to either</option>
        </select>
      </div>
    </div>

    <div class="field">
      <label for="a-portfolio">Portfolio, GitHub, or profile URL (optional)</label>
      <input id="a-portfolio" name="portfolio" type="url" placeholder="https://github.com/username">
    </div>

    <div class="field">
      <label for="a-message">Relevant experience &amp; what you’ve built</label>
      <textarea id="a-message" name="message" rows="5" required minlength="10" placeholder="Share relevant SOLIDWORKS API, C#/.NET, drawing automation, PDM/ERP, AI systems, or ETO sales projects you’ve shipped..."></textarea>
    </div>

    <div class="form-actions">
      <button type="submit" class="button primary" data-submit-btn>Submit application ${icon('arrow')}</button>
      <p class="fine">We review every application directly and follow up by email.</p>
    </div>
    <div class="form-status" data-form-status role="status" aria-live="polite" hidden></div>
  </form>
</div></section>`;

export const roadmap = `
${intro('Roadmap', 'Validation & commercial rollout milestones.', 'Follow our disciplined engineering milestones from native Desktop SOLIDWORKS validation to founding ETO deployments and modular software expansion. Milestones carry no invented calendar guarantees.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface blue" data-tilt><span class="product-icon">${icon('layers')}</span><h2>CadKit Automation Platform</h2><ol class="milestones"><li><strong>Native SOLIDWORKS validation</strong><p>Compile and benchmark Geometry, Model, Assembly, and Free-Space Drawing Engines on Desktop SOLIDWORKS via isolated .NET 4.8 shim ↔ .NET 10 IPC, publishing live timed screen recordings.</p></li><li><strong>Founding ETO customer deployments</strong><p>Deliver initial Automation Blueprint Audits and turnkey product-line systems with PDM/BOM handoffs and annual Runtime Upgrade Licensing.</p></li><li><strong>Modular Drawing Engine &amp; VAR channel</strong><p>Package standalone CadKit Drawing Engine modules and graduate to Certified SOLIDWORKS Solution Partner with verified customer references.</p></li></ol></article>
  <article class="surface gold" data-tilt><span class="product-icon">${icon('ai')}</span><h2>CadAI Private Assistant</h2><ol class="milestones"><li><strong>Typed CadKit execution &amp; safety gates</strong><p>Bind CadAI outputs to audited CadKit recipes with mandatory plan/diff review and local/ZDR provider adapters.</p></li><li><strong>RFQ-to-parameter pilot deployments</strong><p>Embed Private CadAI into founding CadKit accounts to extract structured parameters from unstructured customer spec sheets.</p></li><li><strong>Standalone Private Team licensing</strong><p>Expand on-premise / private-tenant CadAI licensing for security-conscious Desktop SOLIDWORKS teams.</p></li></ol></article>
</div></section>${cta()}`;

export const releases = `
${intro('Release status', 'Release notes.', 'Public release logs and verified SOLIDWORKS version compatibility matrices will be published here following native validation.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface blue" data-tilt>${badge('Native validation underway')}<h2>CadKit Platform</h2><p>Standalone compilation, native Desktop SOLIDWORKS testing, and real-time video benchmarks are currently in progress ahead of founding deployments.</p>${textLink('/downloads/#cadkit','CadKit deployment model')}</article>
  <article class="surface gold" data-tilt>${badge('In development')}<h2>CadAI Private Assistant</h2><p>Native Task Pane validation, BYO-LLM adapters, and human review workflows are in active development ahead of Private Team Pilots.</p>${textLink('/downloads/#cadai','CadAI deployment model')}</article>
</div></section>`;

export const faq = `
${intro('FAQ', 'Frequently asked questions.', 'Straight answers for Engineering Directors, CAD Managers, IT/InfoSec leads, and manufacturing owners evaluating AutoGenCAD.')}
<section class="band"><div class="wrap reading">
  ${accordions([
    ['How do CadKit and CadAI relate—are we buying one platform or two?', '<p>Both live under AutoGenCAD as independent yet complementary layers. <strong>CadKit</strong> is our deterministic C#/.NET automation engine powering custom SOLIDWORKS parts, assemblies, free-space drawings, and PDM handoffs. <strong>CadAI</strong> is our optional private, local-first AI layer for parsing unstructured RFQs, checking rules, and proposing reviewed operations. You can deploy CadKit completely without AI.</p>'],
    ['Do we have to migrate to 3DEXPERIENCE cloud?', '<p>No. AutoGenCAD is built specifically for manufacturers running Windows <strong>Desktop SOLIDWORKS</strong> and local SOLIDWORKS PDM who want modern automation without cloud migration or forced platform changes.</p>'],
    ['Are the demo videos live SOLIDWORKS screen captures?', '<p>Not yet. Every workflow video currently on this site is explicitly labeled as an <strong>Illustrated SOLIDWORKS workflow</strong> or <strong>Illustrated CAD workflow</strong>. Live unedited Desktop SOLIDWORKS recordings with real rebuild timers will replace procedural illustrations as native validation completes.</p>'],
    ['How does AutoGenCAD protect our confidential CAD files and IP?', '<p>Core CadKit runs 100% locally inside your network with zero cloud CAD uploads. Under mutual NDA, audits and builds can run inside a scoped VPN/RDP session on your own workstation. You retain 100% ownership of your product rules, formulas, and templates. See our <a href="/security/">Security &amp; IP page</a>.</p>'],
    ['Why don’t you offer a $29/month self-serve plan?', '<p>Real industrial manufacturing drawings, mates, PDM metadata, and ERP BOMs cannot be solved reliably by cheap generic chatbots. We deliver structured, fixed-fee <a href="/pricing/">B2B engagements</a> starting with a $5,000 2-week Blueprint Audit designed to achieve 4–8 month payback against engineering labor costs.</p>'],
    ['Which SOLIDWORKS versions and industries are the best fit?', '<p>Best fit is 25–250 person Configure-to-Order / Engineer-to-Order manufacturers running Desktop SOLIDWORKS—such as rotating equipment (pumps, valves, gearboxes, motors), conveyors and material handling, HVAC/AHUs, heat exchangers, and custom industrial enclosures.</p>']
  ])}
</div></section>`;

export const privacy = `
${intro('Privacy', 'Website privacy.', 'How this website, its interactive tools, and its inquiry and career forms handle information.')}
<section class="band"><div class="wrap reading">
  <h2>Website and browser tools</h2><p>This website has no account registration, checkout, advertising trackers, or third-party analytics cookies. The interactive ROI estimator runs 100% locally in your browser and transmits zero engineering inputs.</p>
  <h2>Contact inquiries &amp; career applications</h2><p>When you submit the <a href="/contact/">Contact</a> or <a href="/careers/">Careers</a> form, your message is relayed via Web3Forms solely to deliver it to the AutoGenCAD team and reply to your request. We do not sell, rent, or share submitted information with third-party marketers.</p>
  <h2>Hosting &amp; commercial confidentiality</h2><p>Cloudflare Pages hosts this website and may process standard network metadata to deliver and protect the site. All client Blueprint Audits, CAD reviews, and automation builds are governed by mutual Non-Disclosure Agreements (NDAs). Review our <a href="/security/">Security &amp; IP page</a>.</p>
</div></section>`;

export const notFound = intro('404', 'This page couldn’t be found.', 'Return to the homepage, explore our B2B engagement tiers, or review the technical architecture.', link('/','Go to homepage','primary') + link('/pricing/','View engagements & ROI'));
