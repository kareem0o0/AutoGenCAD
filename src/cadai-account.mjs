import { icon } from './components.mjs';
import { cadaiPlans } from './cadai-plans.mjs';

// CadAI account and checkout page. Not linked from the site and kept out of search
// until launch. Talks to the CadAI API (cadai-api/) and opens Paddle checkout.
export const cadaiApiBase = 'https://cadai-api.pages.dev';

const planKeys = { 'Your own AI': 'byo', Standard: 'standard', Pro: 'pro' };
const yearly = price => '$' + Number(price.replace('$', '')) * 10;

const planCards = () => cadaiPlans.filter(plan => planKeys[plan.name]).map(plan => `<article class="plan${plan.primary ? ' plan-primary' : ''}">
    <p class="plan-audience">${plan.mode}</p>
    <h3 class="plan-name">${plan.name}</h3>
    <p class="plan-price"><strong data-price-month="${plan.price}" data-price-year="${yearly(plan.price)}">${plan.price}</strong><span data-unit> per seat / month</span></p>
    <p class="plan-description">${plan.description}</p>
    <button class="button ${plan.primary ? 'primary' : 'secondary'}" type="button" data-checkout="${planKeys[plan.name]}">Subscribe to ${plan.name}${icon('arrow')}</button>
  </article>`).join('');

export const cadaiAccount = `<section class="page-intro" data-cad-field><div class="wrap">
  <p class="kicker">CadAI account</p>
  <h1>Your CadAI account</h1>
  <p class="lead">Sign in with your email to start a free trial, pick a plan and get your license key.</p>
  <p class="acct-test" data-test-banner hidden>Test mode. Payments use Paddle's test cards and nothing is charged.</p>
</div></section>

<section class="band"><div class="wrap acct" data-cadai-account data-api="${cadaiApiBase}">

  <form class="intake-form acct-card" data-step="email">
    <h2>Sign in</h2>
    <p class="fine">We'll email you a 6-digit code. No password needed.</p>
    <div class="field"><label for="acct-email">Email</label><input id="acct-email" name="email" type="email" required autocomplete="email" placeholder="alex@company.com"></div>
    <button class="button primary" type="submit">Email me a code${icon('arrow')}</button>
    <p class="acct-msg" role="status"></p>
  </form>

  <form class="intake-form acct-card" data-step="code" hidden>
    <h2>Enter your code</h2>
    <p class="fine">We sent it to <strong data-email-shown></strong>. It works for 10 minutes.</p>
    <div class="field"><label for="acct-code">6-digit code</label><input id="acct-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></div>
    <button class="button primary" type="submit">Sign in${icon('arrow')}</button>
    <button class="button plain" type="button" data-restart>Use another email</button>
    <p class="acct-msg" role="status"></p>
  </form>

  <div class="acct-signed" data-step="account" hidden>
    <div class="acct-head">
      <p>Signed in as <strong data-user-email></strong></p>
      <button class="button plain" type="button" data-signout>Sign out</button>
    </div>

    <section class="acct-block">
      <h2>Your licenses</h2>
      <div data-licenses><p class="fine">You don't have a plan yet.</p></div>
      <p class="acct-msg" role="status" data-license-msg></p>
    </section>

    <section class="acct-block" data-trial-block hidden>
      <h2>Try CadAI free for 14 days</h2>
      <p class="fine">No card needed. One trial per account.</p>
      <div class="acct-actions">
        <button class="button primary" type="button" data-trial="standard">Start trial with AI included${icon('arrow')}</button>
        <button class="button secondary" type="button" data-trial="byo">Start trial with your own AI</button>
      </div>
      <p class="acct-msg" role="status" data-trial-msg></p>
    </section>

    <section class="acct-block">
      <h2>Choose a plan</h2>
      <div class="acct-options">
        <fieldset class="acct-toggle"><legend class="sr-only">Billing period</legend>
          <label><input type="radio" name="interval" value="month" checked> Monthly</label>
          <label><input type="radio" name="interval" value="year"> Yearly, 2 months free</label>
        </fieldset>
        <div class="field acct-seats"><label for="acct-seats">Seats</label><input id="acct-seats" type="number" min="1" max="50" value="1"></div>
      </div>
      <div class="pricing-grid acct-plans">${planCards()}</div>
      <p class="fine">Need more than 50 seats, invoices or a private model? <a href="/contact/#cadai-pilot">Talk to us about Teams</a>.</p>
      <p class="acct-msg" role="status" data-checkout-msg></p>
    </section>

    <section class="acct-block">
      <h2>Download CadAI</h2>
      <p class="fine">For SOLIDWORKS on Windows. You need an active trial or plan.</p>
      <button class="button secondary" type="button" data-download>Get the installer${icon('arrow')}</button>
      <p class="acct-msg" role="status" data-download-msg></p>
    </section>
  </div>
</div></section>

<style>
.acct{display:grid;gap:1.5rem;max-width:980px}
.acct-card{max-width:460px}
.acct-card h2,.acct-block h2{font-size:1.3rem;margin:0}
.acct-msg{min-height:1.2em;margin:0;font-size:.88rem;color:var(--accent)}
.acct-test{display:inline-block;margin-top:1rem;padding:.4rem .7rem;border:1px dashed var(--accent);border-radius:6px;font-size:.85rem}
.acct-head{display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap}
.acct-block{display:grid;gap:.8rem;padding:1.4rem 0;border-top:1px solid var(--line)}
.acct-actions,.acct-options{display:flex;gap:.8rem;flex-wrap:wrap;align-items:end}
.acct-toggle{display:flex;gap:1rem;border:0;padding:0;margin:0}
.acct-toggle label{display:flex;gap:.4rem;align-items:center;font-size:.92rem}
.acct-seats{width:110px}
.acct-plans{grid-template-columns:repeat(auto-fit,minmax(230px,1fr))}
.acct-license{display:grid;gap:.35rem;padding:1rem;border:1px solid var(--line);border-radius:8px;background:var(--panel)}
.acct-license code{font:600 1rem/1.3 var(--mono);letter-spacing:.04em;word-break:break-all}
.acct-license ul{margin:.3rem 0 0;padding-left:1.1rem;font-size:.88rem}
.acct-license .button{justify-self:start;min-height:34px;padding:.35rem .7rem}
</style>
<script defer src="/assets/cadai-account.js"></script>`;
