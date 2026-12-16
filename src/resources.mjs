import { badge, earlyAccess, codeBlock, cta, icon, image, intro, link, section, textLink } from './components.mjs';
import { accordions, sample } from './demos.mjs';

export const security = `
${intro('Security, Privacy & IP', 'Built for strict IP boundaries.', 'Architected for Desktop SOLIDWORKS manufacturers that keep CAD strictly inside their own network.')}
<section class="band"><div class="wrap application-grid">
  <article data-tilt><span class="square-icon">${icon('cube')}</span><h3>Desktop SOLIDWORKS Native</h3><p>Runs locally on your licensed Windows SOLIDWORKS and PDM seats—no 3DEXPERIENCE cloud migration.</p></article>
  <article data-tilt><span class="square-icon">${icon('lock')}</span><h3>No cloud CAD uploads</h3><p>Automation systems run fully offline. CadAI sends requests only to the AI you choose: your own account, a model you host, or ours. Your CAD is never used to train models.</p></article>
  <article data-tilt><span class="square-icon">${icon('file')}</span><h3>Client-Owned Product Rules</h3><p>You own 100% of your product formulas, templates, and BOM mappings. Optional source escrow available.</p></article>
  <article data-tilt><span class="square-icon">${icon('check')}</span><h3>On-Premise VPN/RDP Delivery</h3><p>Under mutual NDA, we can build and test directly inside a scoped session on your workstation.</p></article>
  <article data-tilt><span class="square-icon">${icon('terminal')}</span><h3>CLR &amp; Process Isolation</h3><p>A thin .NET 4.8 shim talks over local IPC to .NET 10 engines—preventing PDM/CAM plugin clashes.</p></article>
  <article data-tilt><span class="square-icon">${icon('ai')}</span><h3>Mandatory Engineer Sign-Off</h3><p>Every generated model, drawing, and BOM passes human engineer review before manufacturing release.</p></article>
</div></section>
<section class="band"><div class="wrap reading">
  <h2>SOLIDWORKS EULA Compliance</h2>
  <p>AutoGenCAD never hosts multi-tenant cloud SOLIDWORKS instances. All automation runs strictly on your properly licensed internal SOLIDWORKS workstations.</p>
  <h2>Zero AI Training on Customer Geometry</h2>
  <p>We never harvest CAD files, properties, or drawings to train models. For defense, aerospace, or strict industrial networks, our automation systems can run completely air-gapped.</p>
</div></section>
${cta('Need an InfoSec walkthrough?', 'Share your SOLIDWORKS setup and security checklist before kicking off an Audit.', '/contact/#audit', 'Request Security Walkthrough')}`;

const docLinks = [['overview','Overview'],['requirements','Platform & CLR'],['cadkit','Automation systems'],['cadai','CadAI safety'],['example','C# recipe'],['verification','Verification'],['api-reference','Validation']];
export const docs = `
${intro('Documentation', 'Technical architecture & requirements.', 'Desktop SOLIDWORKS runtime design, .NET CLR isolation, illustrative C# recipes, and verification gates.', link('/security/','Security & IP model'))}
<section class="band"><div class="wrap resource-layout">
  <aside class="local-nav" aria-label="Documentation sections"><p>On this page</p>${docLinks.map(([id,name]) => `<a href="#${id}">${name}</a>`).join('')}</aside>
  <div class="resource-body">
    <article class="resource-item" id="overview"><h2>How the two offers fit together</h2><p><strong>CadAI</strong> is a self-serve AI assistant in the SOLIDWORKS Task Pane, with your own AI or ours. <strong>Automation services</strong> are custom systems we build for your product line on CadKit, our in-house C# toolkit. Native validation is underway alongside founding projects.</p><div class="actions">${link('/demo/#solidworks-films','Watch workflows')}${link('/automation/#engine-0','CadKit engines')}${link('/cadai/','CadAI')}</div></article>
    <article class="resource-item" id="requirements"><h2>Desktop SOLIDWORKS &amp; .NET CLR architecture</h2><dl class="spec-list"><div><dt>Target environment</dt><dd>Windows x64 with customer-licensed Desktop SOLIDWORKS and optional SOLIDWORKS PDM Standard/Professional.</dd></div><div><dt>CLR isolation model</dt><dd><code>sldworks.exe</code> hosts .NET Framework 4.8 in-process. Production deployments use a thin .NET 4.8 Task Pane / COM shim over local IPC (Named Pipes / gRPC) to out-of-process .NET 10 engines—preventing assembly conflicts with PDM and CAM add-ins.</dd></div><div><dt>AI providers (CadAI)</dt><dd>Your own AI account or API key, an OpenAI-compatible model you host (vLLM, Ollama), or the models we run on AI-included plans.</dd></div></dl></article>
    <article class="resource-item" id="cadkit"><h2>How automation systems are built</h2><p>Client-owned product rules supply checked parameters and templates. CadKit, our in-house toolkit, runs the geometry, model, assembly and free-space drawing steps as native SOLIDWORKS operations, then handles PDM data and PDF/DXF/BOM exports.</p>${textLink('/automation/#engine-0','See the CadKit engines')}</article>
    <article class="resource-item" id="cadai"><h2>CadAI safety architecture</h2><p>CadAI turns plain requests and specs into a step-by-step plan of SOLIDWORKS operations. Nothing runs until you approve the plan inside Desktop SOLIDWORKS.</p>${textLink('/cadai/','Explore CadAI')}</article>
    <article class="resource-item" id="example"><h2>Illustrative C# recipe</h2><p>High-level engineering operations in meters rather than 23-argument COM boilerplate. Native compilation and execution validation are underway.</p>${codeBlock('Spacer ring · C#', sample)}</article>
    <article class="resource-item" id="verification"><h2>Verification gates</h2><ol class="guide-list"><li>Validate parameter bounds, units, and sizing formulas before opening CAD.</li><li>Verify clearances, interference counts, mass, and envelopes after rebuild.</li><li>Audit .SLDDRW view placement, dimension collisions, BOM counts, and exports.</li><li>Require licensed engineer sign-off before PDM release.</li></ol></article>
    <article class="resource-item" id="api-reference"><h2>API reference &amp; validation</h2><p>CadKit is our in-house toolkit and is not sold on its own. Integration docs are shared with Audit clients and early CadAI users as native validation completes.</p>${textLink('/roadmap/','Validation milestones')}</article>
  </div>
</div></section>`;

export const downloads = `
${intro('Release & deployment status', 'How AutoGenCAD is deployed.', 'CadAI will ship as a SOLIDWORKS add-in for early users. Automation systems are installed in your own SOLIDWORKS environment as part of each project.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface blue" id="cadkit" data-tilt><span class="product-icon">${icon('layers')}</span>${badge('Founding projects open')}<h2>Automation services</h2><p>Custom SOLIDWORKS systems built for your product line.</p><dl class="spec-list"><div><dt>Delivery</dt><dd>Audit → Build → optional Support &amp; updates.</dd></div><div><dt>Environment</dt><dd>Windows x64, Desktop SOLIDWORKS, .NET 4.8 ↔ .NET 10 IPC.</dd></div><div><dt>Status</dt><dd>Native verification and founding scoping underway.</dd></div></dl>${textLink('/automation/','See automation services')}</article>
  <article class="surface gold" id="cadai" data-tilt><span class="product-icon">${icon('ai')}</span>${badge('In development · Early access')}<h2>CadAI assistant</h2><p>Self-serve AI assistant in the SOLIDWORKS Task Pane.</p><dl class="spec-list"><div><dt>Delivery</dt><dd>Monthly plans: your own AI, or AI included.</dd></div><div><dt>Environment</dt><dd>Windows Desktop SOLIDWORKS.</dd></div><div><dt>Status</dt><dd>Active development; early access sign-up open.</dd></div></dl>${textLink('/cadai/','Explore CadAI')}</article>
</div></section>
<section class="band"><div class="wrap split">${section('Next step', 'Start with one SOLIDWORKS assembly.', 'Schedule a 15-minute technical teardown on one configurable product line.')}<div class="actions">${link('/contact/#audit','Book an Audit','primary')}${link('/releases/','Release status')}</div></div></section>${earlyAccess()}`;

export const about = `
${intro('About AutoGenCAD', 'Turn recurring engineering rules into software.', 'An independent engineering software company eliminating repetitive SOLIDWORKS modeling, 2D drafting bottlenecks, and manual BOM errors.')}
<section class="band"><div class="wrap split about-story">
  <div>${section('Philosophy','Deterministic where manufacturing demands certainty. Intelligent where inputs are messy.')}<p><strong>CadAI</strong> gives engineers an AI assistant inside SOLIDWORKS. Our <strong>automation services</strong> turn product rules into systems that build models, drawings and BOMs, using CadKit, our in-house toolkit. Our current focus is Desktop SOLIDWORKS and PDM.</p></div>
  <figure class="about-art">${image('hero','Exploded planetary gearbox concept',{width:1440,height:960})}<figcaption>Planetary drive · Concept rendering</figcaption></figure>
</div></section>
<section class="band"><div class="wrap application-grid"><article data-tilt><h3>Desktop SOLIDWORKS First</h3><p>Built for production Windows CAD teams without forcing cloud migration.</p></article><article data-tilt><h3>Drawing Automation Depth</h3><p>Focused on the hardest bottleneck: clean .SLDDRW manufacturing drawings, GD&amp;T, and BOMs.</p></article><article data-tilt><h3>Aligned Delivery</h3><p>Fixed-fee Audits, client-owned rules, and optional monthly support across SOLIDWORKS releases.</p></article></div></section>
${cta()}`;

const inquiries = [
  ['audit','check','Automation Audit ($5k founding)','2-week audit and working proof on one SOLIDWORKS product family.'],
  ['custom-build','layers','Custom automation build','Models, assemblies, drawings and PDM or ERP BOMs for your product line.'],
  ['cadai-pilot','ai','CadAI early access & Teams','Questions about CadAI plans, team pricing or your own AI setup.'],
  ['licensing','file','Support & updates plan','Monthly support, SOLIDWORKS release updates and changes to a system we built.'],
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
      <li>${icon('check')}<span>Clear next step: a 15-minute call or a 2-week Audit.</span></li>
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

    <div class="form-turnstile" data-turnstile hidden></div>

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
  <article class="surface blue" data-tilt><span class="product-icon">${icon('layers')}</span><h2>Automation services</h2><ol class="milestones"><li><strong>Native SOLIDWORKS validation</strong><p>Benchmark the CadKit engines on Desktop SOLIDWORKS and publish live timed recordings.</p></li><li><strong>Founding projects</strong><p>Deliver the first Audits, builds and PDM/BOM handoffs, with optional monthly support.</p></li><li><strong>Drawing modules and partners</strong><p>Package drawing automation for faster projects and work with SOLIDWORKS resellers.</p></li></ol></article>
  <article class="surface gold" data-tilt><span class="product-icon">${icon('ai')}</span><h2>CadAI Assistant</h2><ol class="milestones"><li><strong>Plan review and safety gates</strong><p>Every CadAI step shown as a plan you approve, with your own AI or ours.</p></li><li><strong>Early access</strong><p>First users on the monthly plans, starting with a 14-day free trial.</p></li><li><strong>CadAI Teams</strong><p>Shared usage, admin controls and the option to run on a model you host.</p></li></ol></article>
</div></section>${earlyAccess()}${cta()}`;

export const releases = `
${intro('Release status', 'Release notes.', 'Version logs and verified SOLIDWORKS compatibility matrices will publish here after native validation.')}
<section class="band"><div class="wrap two-grid">
  <article class="surface blue" data-tilt>${badge('Validation underway')}<h2>Automation systems</h2><p>Native SOLIDWORKS testing of the CadKit engines and real-time benchmarks are in progress.</p>${textLink('/downloads/#cadkit','Deployment model')}</article>
  <article class="surface gold" data-tilt>${badge('In development')}<h2>CadAI Assistant</h2><p>Native Task Pane validation, your-own-AI connections and plan review are in active development.</p>${textLink('/downloads/#cadai','Deployment model')}</article>
</div></section>${earlyAccess('Get release notes by email.', 'Get an email when the first CadAI release and the first verified automation recordings publish here. Only your email is needed.')}`;

export const faq = `
${intro('FAQ', 'Frequently asked questions.', 'Direct answers on Desktop SOLIDWORKS compatibility, IP, privacy, and commercial terms.')}
<section class="band"><div class="wrap reading">
  ${accordions([
    ['What do you offer?', '<p>Two things. <strong>CadAI</strong> is a self-serve AI assistant in SOLIDWORKS with monthly plans, using your own AI or ours. <strong>Automation services</strong> are custom systems we build for your product line. We build them on CadKit, our in-house toolkit, which is not sold on its own.</p>'],
    ['Do we need 3DEXPERIENCE cloud?', '<p>No. AutoGenCAD runs strictly on Windows <strong>Desktop SOLIDWORKS</strong> and local SOLIDWORKS PDM.</p>'],
    ['Are the demo videos live SOLIDWORKS recordings?', '<p>Not yet. Every video is labeled <strong>Illustrated SOLIDWORKS workflow</strong> or <strong>Illustrated CAD workflow</strong>. Unedited native recordings will replace them as validation completes.</p>'],
    ['How is our CAD IP protected?', '<p>Automation systems run fully on your own network with no cloud uploads. Audits and builds can run over VPN/RDP under mutual NDA, and you own 100% of your product rules. See <a href="/security/">Security &amp; IP</a>.</p>'],
    ['What does it cost?', '<p>CadAI plans start at $25 per seat a month with your own AI, or $49 a month with AI included. Automation projects start with a $5,000 2-week Audit. See <a href="/pricing/">pricing</a>.</p>'],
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
  <h2>How submissions are kept</h2><p>Form submissions are saved in our Cloudflare database so none are lost, and uploaded resumes are kept in Cloudflare storage. To limit repeat sends we keep a one-way hash of the sending connection, never the address itself. Forms may use Cloudflare Turnstile to block spam. Reply to any email from us to have your submission deleted.</p>
  <h2>Site analytics</h2><p>We count page visits with Cloudflare Web Analytics, which uses no cookies and does not track you across sites.</p>
  <h2>Hosting &amp; NDAs</h2><p>Cloudflare Pages hosts this site and processes standard network metadata. Client audits and builds are governed by mutual NDAs. See <a href="/security/">Security &amp; IP</a>.</p>
</div></section>`;

export const notFound = intro('404', 'Page not found.', 'Return to the homepage, pricing, or documentation.', link('/','Go home','primary') + link('/pricing/','Engagements & ROI'));
