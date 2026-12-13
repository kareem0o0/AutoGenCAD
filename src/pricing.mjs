import { cta, icon, link } from './components.mjs';
import { accordions } from './demos.mjs';

// Planning prices in USD. Change the amounts and scopes here before publishing.
const plans = [
  { name:'CadAI Solo', audience:'Individual engineers', month:29, year:290, unit:'seat', description:'Review AI-proposed operations for your own SOLIDWORKS work.', items:['CadAI for one named user','Modeling and inspection workflows','Generated operation review','Personal rules and workflow replay'], action:'Discuss Solo', url:'/contact/#early-access' },
  { name:'CadKit Developer', audience:'CAD automation developers', month:79, year:790, unit:'developer', description:'Build and maintain custom internal CAD automation in C#.', items:['CadKit for one named developer','Geometry, model, assembly and drawing engines','Examples and API reference when published','Internal application development'], action:'Discuss Developer', url:'/contact/#licensing' },
  { name:'CadAI Team', audience:'Engineering teams', month:59, year:590, unit:'seat', minimum:'3-seat minimum', description:'Standardize how a small team proposes and reviews CAD work.', items:['CadAI for each licensed engineer','Shared workflow and rule templates','Seat administration','Team onboarding'], action:'Discuss Team', url:'/contact/#licensing' },
  { name:'Enterprise', audience:'Engineering organizations', description:'Scope deployment, licensing and integration around your environment.', items:['CadAI, CadKit, or both','Deployment and security review','Integration and rollout planning','Custom commercial and support terms'], action:'Discuss Enterprise', url:'/contact/#integration' }
];

const comparisons = [
  ['Product','CadAI','CadKit','CadAI','CadAI and/or CadKit'],
  ['License scope','1 named engineer','1 named developer','Named seats, 3 minimum','Agreed during scoping'],
  ['Rules and workflows','Personal','Defined in your application','Shared team templates','Organization-specific requirements'],
  ['SDK development','—','Internal applications','Available separately','Scoped per agreement'],
  ['Onboarding','Self-guided','Developer documentation','Team onboarding','Deployment and rollout planning']
];

export const pricing = `
<section class="page-intro pricing-intro"><div class="wrap">
  <p class="kicker"><span class="status-dot"></span> Proposed launch pricing</p><h1>Plans for the way<br>you build<span>.</span></h1>
  <p class="lead">Compare the proposed USD prices and licensing terms for CadAI and CadKit. Both products are in development.</p>
</div></section>
<section class="pricing-section"><div class="wrap" data-pricing>
  <div class="pricing-controls">
    <div role="group" aria-label="Billing period" class="billing-toggle"><button type="button" data-period="month" aria-pressed="true">Monthly</button><button type="button" data-period="year" aria-pressed="false">Yearly <span>2 months less</span></button></div>
    <p>USD · Proposed terms</p>
    <p class="sr-only" data-price-status role="status"></p>
  </div>
  <div class="pricing-grid">
    ${plans.map(plan => `<article class="plan${plan.name === 'CadAI Solo' ? ' plan-primary' : ''}">
      <p class="plan-audience">${plan.audience}</p><h2>${plan.name}</h2>
      <p class="plan-description">${plan.description}</p>
      ${plan.month ? `<p class="plan-price" data-plan-price data-month="${plan.month}" data-year="${plan.year}" data-unit="${plan.unit}"><strong data-amount>$${plan.month}</strong><span data-price-unit> / ${plan.unit} / month</span></p><p class="plan-billing" data-plan-billing data-minimum="${plan.minimum ?? ''}">Yearly option: $${plan.year} per ${plan.unit}${plan.minimum ? ' · ' + plan.minimum : ''}</p>` : '<p class="plan-price"><strong>Custom</strong></p><p class="plan-billing">Quote after scoping</p>'}
      ${link(plan.url, plan.action, plan.name === 'CadAI Solo' ? 'primary' : 'secondary')}
      <ul>${plan.items.map(item => `<li>${icon('check')}<span>${item}</span></li>`).join('')}</ul>
    </article>`).join('')}
  </div>
</div></section>
<section class="band"><div class="wrap">
  <div class="editorial-head"><p class="kicker">Plan comparison</p><h2>Find your fit.</h2></div>
  <div class="table-scroll" role="region" aria-label="Plan comparison" tabindex="0"><table class="comparison pricing-comparison">
    <thead><tr><th scope="col">Scope</th>${plans.map(plan => `<th scope="col">${plan.name}</th>`).join('')}</tr></thead>
    <tbody>${comparisons.map(([name,...cells]) => `<tr><th scope="row">${name}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>
</div></section>
<section class="band"><div class="wrap split">
  <div class="editorial-head"><p class="kicker">Licensing questions</p><h2>Before you choose.</h2></div>
  ${accordions([
    ['Can I buy a plan today?','<p>The amounts and plan scopes are proposed for launch. You can discuss early access or licensing while the software is in development.</p>'],
    ['Are SOLIDWORKS or AI usage included?','<p>The proposals cover AutoGenCAD licensing. Plan to provide your own SOLIDWORKS license and, for CadAI, pay any charges from the AI provider you use.</p>'],
    ['Can I license one product on its own?','<p>Yes. CadAI and CadKit are independent products. CadKit Developer is oriented toward internal use. If you need redistribution rights or a custom deployment, discuss your requirements under Enterprise.</p>'],
    ['How is yearly pricing calculated?','<p>The proposed yearly term bills once per year at ten times the monthly price. For example, CadAI Solo would be $290 per year, compared with $348 across twelve monthly payments.</p>']
  ])}
</div></section>
${cta('Need to license an internal CAD workflow?', 'Tell us what you need to deploy, how many people will use it, and whether you need integration or redistribution rights.', '/contact/#licensing', 'Discuss licensing')}
`;
