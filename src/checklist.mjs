import { cta, icon, intro, link } from './components.mjs';

// Each item: [id, statement, what to do if it is not true yet]
const groups = [
  ['Product family', [
    ['repeat', 'Most orders reuse the same product family, with changes in size, count or options rather than a new design.', 'List the options that change from order to order. Automation pays off on the repeatable core, not on one-off designs.'],
    ['rules', 'The sizing rules (what drives each dimension and option) are written down somewhere, even in a spreadsheet.', 'Write the rules down before any code. Rules that live only in senior engineers’ heads are the first thing an automation project has to capture.'],
    ['volume', 'Your team builds the same kind of variant several times a month or more.', 'Count last quarter’s variant orders. Low volume can still justify automation when each variant takes days, so note the hours too.']
  ]],
  ['Models', [
    ['defined', 'Master parts and assemblies are fully defined and rebuild without errors.', 'Fix rebuild errors and under-defined sketches in the master models first. Automation amplifies whatever state the models are in.'],
    ['naming', 'Key dimensions, features and configurations follow a consistent naming scheme.', 'Rename the dimensions and features that change per order (for example Flange_OD rather than D1@Sketch3), so code can find them reliably.'],
    ['mates', 'Assemblies use stable mates to planes and axes rather than to faces that change between variants.', 'Re-mate the main components to reference planes and axes. Face-based mates are a common cause of failed automated rebuilds.']
  ]],
  ['Drawings', [
    ['templates', 'Drawing templates, sheet formats and title blocks are standardised across the team.', 'Agree on one template and sheet format per drawing type. Automated drawings need one standard to place views and notes against.'],
    ['drawtime', 'Drawings for each variant take hours of manual view placement and dimension cleanup.', 'If drawings are already quick, start with models or BOMs instead. Drawing automation pays off most where manual cleanup is heavy.'],
    ['standards', 'Your drafting standard (views, dimensioning, GD&T, notes) is clear enough to explain to a new hire.', 'Write a one-page drafting guide with a good example drawing. It becomes the specification an automated drawing is checked against.']
  ]],
  ['Data and team', [
    ['pdm', 'Files are managed in SOLIDWORKS PDM or a consistent folder and numbering scheme.', 'Settle part numbering and file locations. Automated output has to land somewhere predictable.'],
    ['bom', 'Bills of materials are typed or copied into your ERP by hand today.', 'Note how BOMs reach your ERP now. Manual re-keying is often the quickest win to automate.'],
    ['owner', 'Someone on your team can own the product rules and approve automated output.', 'Name an engineer who signs off on rules and output. Automation still needs an engineer to review what it produces.']
  ]]
];

const total = groups.reduce((n, [, items]) => n + items.length, 0);

export const checklist = `
${intro('Readiness checklist', 'Is your SOLIDWORKS product line ready to automate?', `${total} quick checks on your product family, models, drawings and data. Tick what is already true. Your score and next steps update as you go, and nothing leaves your browser unless you choose to send it.`, link('#checks','Start the checklist','primary'))}
<section class="band" id="checks"><div class="wrap reading">
  <form class="intake-form checklist-form" action="/api/submit" method="post" data-intake-form="checklist" data-checklist data-card-light>
    <input type="hidden" name="formType" value="checklist">
    <input type="hidden" name="startedAt" value="">
    <input type="hidden" name="score" value="" data-checklist-score>
    <input type="hidden" name="gaps" value="" data-checklist-gaps>
    <div class="honeypot" hidden aria-hidden="true"><label>Leave blank<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
    ${groups.map(([title, items], g) => `<fieldset class="checklist-group">
      <legend><span class="checklist-num">0${g + 1}</span>${title}</legend>
      ${items.map(([id, statement, tip]) => `<label class="check-item"><input type="checkbox" name="check" value="${id}" data-tip="${tip.replace(/"/g, '&quot;')}" data-label="${statement.replace(/"/g, '&quot;')}"><span>${statement}</span></label>`).join('')}
    </fieldset>`).join('')}
    <div class="checklist-result" data-checklist-result aria-live="polite">
      <p class="kicker">Your result</p>
      <h2><span data-checklist-count>0</span> of ${total} ticked</h2>
      <p data-checklist-verdict>Tick the statements that are already true for your team.</p>
      <div data-checklist-next hidden><h3>What to do first</h3><ul class="checklist-next" data-checklist-list></ul></div>
    </div>
    <div class="checklist-send">
      <h3>Want a second opinion on your result?</h3>
      <p class="fine">Send your result and we will reply by email with the first step we would suggest for your product line. Only your email is needed.</p>
      <div class="field-grid">
        <div class="field"><label for="k-email">Work email</label><input id="k-email" name="email" type="email" required autocomplete="email" placeholder="alex@company.com"></div>
        <div class="field"><label for="k-company">Company (optional)</label><input id="k-company" name="company" type="text" autocomplete="organization" placeholder="Acme Industrial"></div>
      </div>
      <div class="field"><label for="k-message">What do you build? (optional)</label><input id="k-message" name="message" type="text" placeholder="Example: custom pump skids, about 20 variants a month"></div>
      <div class="form-turnstile" data-turnstile hidden></div>
      <div class="form-actions">
        <button type="submit" class="button primary" data-submit-btn>Send my result ${icon('arrow')}</button>
        <p class="fine">See <a href="/privacy/">Privacy</a> for how your email is used.</p>
      </div>
      <div class="form-status" data-form-status role="status" aria-live="polite" hidden></div>
    </div>
  </form>
</div></section>
${cta(undefined, undefined, undefined, undefined, null)}`;
