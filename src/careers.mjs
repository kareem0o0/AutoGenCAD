import { icon, intro, link, section } from './components.mjs';

export const openRoles = [
  {
    slug: 'solidworks-api-engineer',
    path: '/careers/solidworks-api-engineer/',
    id: 'role-sw-api',
    number: '01',
    title: 'Senior C# / .NET SOLIDWORKS API Engineer',
    team: 'Core Platform · CadKit',
    type: 'Full-Time or Project',
    location: 'Remote',
    summary: 'Own our deterministic C#/.NET SOLIDWORKS engines, IPC isolation, and algorithmic free-space drawing layout.',
    overview: 'You will own the deterministic .NET engines powering AutoGenCAD’s custom SOLIDWORKS systems—from Geometry, Model, and Assembly automation to our Free-Space Drawing Engine and PDM/ERP BOM handoffs.',
    responsibilities: [
      'Harden the .NET Framework 4.8 Task Pane shim ↔ .NET 10 IPC architecture so add-ins run cleanly alongside PDM, CAM, and ERP plugins without CLR conflicts.',
      'Advance CadKit’s hybrid Model Engine (Master-Model driving + programmatic topology) and algorithmic free-space .SLDDRW dimension collision avoidance.',
      'Deliver turnkey Configure-to-Order SOLIDWORKS assemblies, validation gates, and PDM/ERP BOM exports for industrial ETO manufacturers.',
      'Maintain clean COM RCW lifecycle management, SNL license safety, and annual SOLIDWORKS release compatibility.'
    ],
    requirements: [
      'Production experience with C# / .NET and the SOLIDWORKS COM / Interop API (or SOLIDWORKS PDM Professional API).',
      'Strong command of 3D coordinate geometry, rigid-body transforms, and drawing sheet-to-view math.',
      'Disciplined engineering habits: automated verification, clean abstractions, and maintainable software over brittle macros.'
    ],
    niceToHave: 'Experience migrating teams off DriveWorks or legacy VBA macros; ERP BOM integrations (Epicor, SAP, NetSuite, Dynamics).',
    skills: ['C# / .NET 10 & .NET 4.8', 'SOLIDWORKS COM API', 'Free-Space .SLDDRW Layout', 'PDM Professional API', 'Named Pipes / gRPC IPC']
  },
  {
    slug: 'cad-automation-engineer',
    path: '/careers/cad-automation-engineer/',
    id: 'role-cad-specialist',
    number: '02',
    title: 'Mechanical CAD Automation & Drawing Engineer (CSWP / CSWE)',
    team: 'Client Engineering · Blueprint Audits',
    type: 'Full-Time or Contract',
    location: 'Remote',
    summary: 'Audit client SOLIDWORKS vaults, codify mechanical design rules, and verify automated 2D manufacturing drawings.',
    overview: 'You will bridge factory-floor mechanical engineering and deterministic automation—auditing client SOLIDWORKS vaults, structuring Master Models, and verifying shop-ready drawing packages.',
    responsibilities: [
      'Lead 25-point CAD & drawing hygiene audits during 2-week Blueprint engagements across pumps, valves, conveyors, AHUs, skids, and enclosures.',
      'Restructure legacy SOLIDWORKS Master Models, mate references, configurations, and equations so assemblies rebuild cleanly across full parameter ranges.',
      'Codify ASME Y14.5 / ISO GD&T detailing conventions, section/detail views, .DRWDOT templates, weld symbols, and BOM tables.',
      'Run Factory Acceptance Tests (FAT) against historical orders to verify tolerances, clearances, and fabrication readiness.'
    ],
    requirements: [
      'Deep production mastery of Desktop SOLIDWORKS (CSWP/CSWE caliber), including complex assemblies, sheet metal/weldments, and fabrication drawings.',
      'Hands-on background in Configure-to-Order or Engineer-to-Order industrial equipment manufacturing.',
      'Ability to translate unwritten senior-engineer tribal rules into explicit parameter bounds, sizing formulas, and validation gates.'
    ],
    niceToHave: 'SOLIDWORKS PDM Professional workflows, DriveWorks implementations, or C#/VBA CAD scripting.',
    skills: ['Desktop SOLIDWORKS', 'ASME / ISO GD&T', 'Master-Model Hygiene', 'ETO Product Rules', 'Drawing Templates & BOMs']
  },
  {
    slug: 'ai-solutions-engineer',
    path: '/careers/ai-solutions-engineer/',
    id: 'role-ai-systems',
    number: '03',
    title: 'AI Systems & Industrial Solutions Engineer',
    team: 'CadAI Intelligence · Private Deployments',
    type: 'Full-Time or Project',
    location: 'Remote',
    summary: 'Build local-first LLM orchestration, RFQ spec extraction, and human-reviewed execution gates for CadAI.',
    overview: 'You will build CadAI’s private, local-first engineering intelligence layer—translating unstructured RFQs and company design rules into verified CadKit operations—while helping technical buyers scope pilots.',
    responsibilities: [
      'Architect BYO-LLM and on-premise model orchestration (vLLM, Ollama, private Azure OpenAI, ZDR endpoints) with strict zero-cloud-CAD privacy.',
      'Build schema-constrained extraction pipelines turning RFQ PDFs, spec sheets, and change requests into validated CadKit payloads.',
      'Implement typed execution boundaries, mandatory plan/diff review gates, engineering memory, and evaluation harnesses that prevent geometric hallucinations.',
      'Partner on technical teardowns with Engineering Directors to scope high-ROI CadAI + CadKit pilot workflows.'
    ],
    requirements: [
      'Applied engineering experience in C# or Python building structured tool-calling agents, eval suites, and reliable production LLM pipelines.',
      'Understanding of enterprise security, private/local LLM hosting, and pairing probabilistic intake with deterministic execution.',
      'Strong technical curiosity around mechanical engineering, CAD systems, and industrial workflows.'
    ],
    niceToHave: 'Exposure to CAD APIs, computational geometry, industrial B2B solutions engineering, or manufacturing software.',
    skills: ['C# / Python Agents', 'Local LLMs (vLLM / Ollama)', 'Private Azure / ZDR APIs', 'Eval Harnesses', 'Human-in-the-Loop Safety']
  }
];

function applicationForm({ selectedTitle = '', heading = 'Apply directly.', copy = 'Share your background, attach your resume, and include links to code, CAD work, or projects.' } = {}) {
  return `<section class="band" id="apply-form"><div class="wrap intake-shell">
  <div class="intake-aside">
    <p class="kicker">Direct application</p>
    <h2>${heading}</h2>
    <p class="section-copy">${copy}</p>
    <ul class="intake-points">
      <li>${icon('terminal')}<span>Reviewed directly and answered by email.</span></li>
      <li>${icon('cube')}<span>Remote-first · full-time, contract, or project pathways.</span></li>
      <li>${icon('lock')}<span>Handled strictly confidentially for hiring only.</span></li>
    </ul>
  </div>
  <form class="intake-form" action="/api/submit" method="post" enctype="multipart/form-data" data-intake-form="careers" data-card-light>
    <input type="hidden" name="formType" value="careers">
    <input type="hidden" name="startedAt" value="">
    <div class="honeypot" hidden aria-hidden="true"><label>Leave blank<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>

    <div class="field">
      <label for="a-role">Position</label>
      <select id="a-role" name="role" data-topic-select required>
        ${openRoles.map(role => `<option value="${role.title}" data-hash="${role.id}"${role.title === selectedTitle ? ' selected' : ''}>${role.title}</option>`).join('')}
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
        <input id="a-location" name="location" type="text" placeholder="Munich (CET) / Remote">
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
      <label for="a-resume">Resume / CV (PDF, DOCX, or TXT · up to 5 MB)</label>
      <div class="upload-dropzone" data-upload-zone>
        <input id="a-resume" name="resume" type="file" accept=".pdf,.doc,.docx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" data-resume-input>
        <div class="upload-prompt" data-upload-prompt>
          ${icon('upload')}
          <div><strong>Upload resume</strong><span>Drag &amp; drop or browse · PDF, DOC, DOCX, or TXT (max 5 MB)</span></div>
        </div>
        <div class="upload-file" data-upload-file hidden>
          ${icon('file')}
          <span data-upload-name></span>
          <button type="button" class="upload-clear" data-upload-clear aria-label="Remove resume">${icon('close')} Remove</button>
        </div>
      </div>
    </div>

    <div class="field">
      <label for="a-portfolio">Portfolio, GitHub, or online CV link (optional)</label>
      <input id="a-portfolio" name="portfolio" type="url" placeholder="https://github.com/username">
    </div>

    <div class="field">
      <label for="a-message">Relevant experience &amp; what you’ve built</label>
      <textarea id="a-message" name="message" rows="4" required minlength="10" placeholder="Briefly share your SOLIDWORKS API, C#/.NET, drawing automation, PDM/ERP, or AI systems experience..."></textarea>
    </div>

    <div class="form-turnstile" data-turnstile hidden></div>

    <div class="form-actions">
      <button type="submit" class="button primary" data-submit-btn>Submit application ${icon('arrow')}</button>
      <p class="fine">We review every application directly and reply by email.</p>
    </div>
    <div class="form-status" data-form-status role="status" aria-live="polite" hidden></div>
  </form>
</div></section>`;
}

export const careers = `
${intro('Careers', 'Build software for real factories.', 'A small, remote company building Desktop SOLIDWORKS automation and private industrial AI.')}

<section class="band" id="open-positions"><div class="wrap">
  ${section('Open positions (3)','Three focused founding roles.','Click any role for full details, or apply directly below.')}
  <div class="roles-list">
    ${openRoles.map(role => `<article class="role-row" id="${role.id}" data-card-light>
      <div class="role-row-main">
        <p class="role-meta"><span>${role.number} · ${role.team}</span><span>${role.location} · ${role.type}</span></p>
        <h3><a href="${role.path}">${role.title}</a></h3>
        <p class="role-row-summary">${role.summary}</p>
      </div>
      <div class="role-row-action">
        ${link(role.path, 'More info', 'secondary', 'arrow')}
      </div>
    </article>`).join('')}
  </div>
</div></section>

${applicationForm()}`;

function roleDetailPage(role) {
  return `
<section class="page-intro role-intro" data-cad-field><div class="wrap">
  <a class="back-link" href="/careers/#open-positions">${icon('back')} All open roles</a>
  <p class="kicker">${role.number} · ${role.team}</p>
  <h1>${role.title}</h1>
  <p class="lead">${role.overview}</p>
  <div class="role-pills">
    <span>${role.location}</span>
    <span>${role.type}</span>
    <span>${role.team}</span>
  </div>
  <div class="actions">${link('#apply-form', 'Apply for this role', 'primary')}${link('/careers/#open-positions', 'View all 3 roles', 'plain', '')}</div>
</div></section>

<section class="band"><div class="wrap role-detail-grid">
  <div class="role-detail-body">
    <section class="role-section">
      <h2>What you’ll build &amp; own</h2>
      <ul class="role-list">${role.responsibilities.map(item => `<li>${item}</li>`).join('')}</ul>
    </section>
    <section class="role-section">
      <h2>What we look for</h2>
      <ul class="role-list">${role.requirements.map(item => `<li>${item}</li>`).join('')}</ul>
    </section>
    <section class="role-section">
      <h2>Nice to have</h2>
      <p class="role-bonus-copy">${role.niceToHave}</p>
    </section>
  </div>
  <aside class="role-sidebar" data-card-light>
    <h3>Role summary</h3>
    <dl class="spec-list">
      <div><dt>Team</dt><dd>${role.team}</dd></div>
      <div><dt>Location</dt><dd>${role.location} (flexible time zones)</dd></div>
      <div><dt>Engagement</dt><dd>${role.type}</dd></div>
    </dl>
    <h4>Core stack</h4>
    <ul class="role-tags">${role.skills.map(s => `<li>${s}</li>`).join('')}</ul>
    ${link('#apply-form', 'Apply now', 'primary')}
  </aside>
</div></section>

${applicationForm({
  selectedTitle: role.title,
  heading: 'Apply for this role.',
  copy: `Applying for ${role.title}. Attach your resume below and share relevant technical work.`
})}`;
}

export const rolePages = openRoles.map(role => [
  role.path,
  `${role.title} — Careers`,
  `${role.summary} Remote · ${role.type} at AutoGenCAD.`,
  roleDetailPage(role)
]);
