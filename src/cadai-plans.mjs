import { icon, link } from './components.mjs';

// CadAI self-serve plans. Planned launch prices in USD, set against similar
// SOLIDWORKS AI assistants (extrudo: EUR 24 own-key, EUR 49 and 99 with AI;
// MecAgent: $84 and $417 per seat) in December 2026.
export const cadaiPlans = [
  {
    name: 'Your own AI',
    mode: 'Bring your own AI',
    price: '$25',
    unit: 'per seat / month',
    billing: '$250 per seat a year if you pay yearly',
    description: 'Use CadAI with your own AI subscription or API key. You pay us for the tool and your AI provider for usage.',
    items: ['Every CadAI feature inside SOLIDWORKS', 'Connect your own AI account or key', 'No usage limits from us', 'Email support'],
    action: 'Join early access',
    url: '/cadai/#updates'
  },
  {
    name: 'Standard',
    mode: 'AI included',
    price: '$49',
    unit: 'per seat / month',
    billing: '$490 per seat a year if you pay yearly',
    description: 'AI included. A monthly usage allowance on fast everyday models, with nothing else to set up.',
    items: ['Everything in Your own AI', 'Monthly AI usage included', 'Fast everyday models', 'Email support'],
    action: 'Join early access',
    url: '/cadai/#updates'
  },
  {
    name: 'Pro',
    mode: 'AI included',
    primary: true,
    price: '$99',
    unit: 'per seat / month',
    billing: '$990 per seat a year if you pay yearly',
    description: 'Our strongest models and a bigger allowance, for complex parts, assemblies and drawings.',
    items: ['Everything in Standard', 'Strongest models for complex work', 'Larger monthly usage allowance', 'Priority support'],
    action: 'Join early access',
    url: '/cadai/#updates'
  },
  {
    name: 'Teams',
    mode: 'For engineering teams',
    price: 'Custom',
    unit: 'per team',
    billing: 'Yearly contract and invoice billing',
    description: 'Shared usage, admin controls and private models for teams with strict IT rules.',
    items: ['Shared usage across the team', 'Admin controls and invoice billing', 'Option to run on a model you host', 'Setup for your company standards'],
    action: 'Talk to us',
    url: '/contact/#cadai-pilot'
  }
];

export const cadaiPlanNote = 'Every plan starts with a 14-day free trial. Pay yearly and get 2 months free. Planned launch prices in USD while CadAI is in early access.';

export const cadaiPlanGrid = () => `<div class="pricing-grid">
  ${cadaiPlans.map(plan => `<article class="plan${plan.primary ? ' plan-primary' : ''}" data-tilt>
    <p class="plan-audience">${plan.mode}</p>
    <h3 class="plan-name">${plan.name}</h3>
    <p class="plan-description">${plan.description}</p>
    <p class="plan-price"><strong>${plan.price}</strong><span> ${plan.unit}</span></p>
    <p class="plan-billing">${plan.billing}</p>
    ${link(plan.url, plan.action, plan.primary ? 'primary' : 'secondary')}
    <ul>${plan.items.map(item => `<li>${icon('check')}<span>${item}</span></li>`).join('')}</ul>
  </article>`).join('')}
</div>
<p class="plan-note">${cadaiPlanNote}</p>`;

export const aiModes = () => `<div class="two-grid mode-grid">
  <article class="scenario" data-card-light><p class="kicker">Mode 1 · Bring your own AI</p><h3>Pay for the tool only.</h3><p>Already pay for an AI subscription or API key? Connect it to CadAI and pay a lower monthly price for the tool. Your AI usage is billed by your own provider.</p></article>
  <article class="scenario" data-card-light><p class="kicker">Mode 2 · AI included</p><h3>One price, nothing to set up.</h3><p>Use CadAI with the models we pick for each plan. Standard runs fast everyday models, and Pro runs our strongest models with a bigger monthly allowance.</p></article>
</div>`;
