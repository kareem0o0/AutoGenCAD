// CadAI account page: email-code sign-in, trial, Paddle checkout, licenses and download.
(() => {
  const root = document.querySelector('[data-cadai-account]');
  if (!root) return;
  const api = root.dataset.api;
  const store = window.localStorage;
  const $ = (sel, el = root) => el.querySelector(sel);
  const $$ = (sel, el = root) => [...el.querySelectorAll(sel)];
  const steps = { email: $('[data-step="email"]'), code: $('[data-step="code"]'), account: $('[data-step="account"]') };
  let email = '';
  let paddleReady = null;

  const messages = {
    invalid_email: 'That email address doesn\'t look right.',
    too_many_codes: 'Too many codes asked for. Wait 10 minutes and try again.',
    email_unavailable: 'We couldn\'t send the email just now. Try again in a few minutes.',
    wrong_code: 'That code isn\'t right. Check the email and try again.',
    code_expired: 'That code has run out. Ask for a new one.',
    invalid_input: 'Check what you typed and try again.',
    trial_used: 'This account has already used its free trial.',
    price_not_configured: 'Checkout for this plan isn\'t switched on yet.',
    no_active_license: 'Start a trial or a plan first.',
    no_release: 'The first installer isn\'t published yet.',
    unauthorized: 'Your sign-in ran out. Sign in again.',
    network: 'We couldn\'t reach CadAI. Check your connection and try again.'
  };
  const say = (el, key, fallback) => { if (el) el.textContent = key ? (messages[key] || fallback || 'Something went wrong. Try again.') : ''; };

  async function call(method, path, body) {
    const token = store.getItem('cadai_session');
    let res;
    try {
      res = await fetch(api + path, {
        method,
        headers: { ...(body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: 'Bearer ' + token } : {}) },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch {
      return { ok: false, error: 'network' };
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== '/v1/auth/verify') { store.removeItem('cadai_session'); show('email'); }
    return { ok: res.ok, status: res.status, error: data.error || (res.status === 401 ? 'unauthorized' : null), data };
  }

  function show(step) {
    for (const [name, el] of Object.entries(steps)) el.hidden = name !== step;
  }

  // Test banner when the API runs on Paddle's sandbox.
  call('GET', '/v1/health').then(r => { if (r.data?.env === 'sandbox') document.querySelector('[data-test-banner]').hidden = false; });

  steps.email.addEventListener('submit', async event => {
    event.preventDefault();
    const msg = $('.acct-msg', steps.email);
    email = $('#acct-email').value.trim();
    say(msg);
    const r = await call('POST', '/v1/auth/start', { email });
    if (!r.ok) return say(msg, r.error);
    $('[data-email-shown]').textContent = email;
    show('code');
    const codeMsg = $('.acct-msg', steps.code);
    // Test deploys hand the code back because no email is sent yet.
    say(codeMsg);
    if (r.data.dev_code) codeMsg.textContent = 'Test mode: your code is ' + r.data.dev_code;
    $('#acct-code').focus();
  });

  steps.code.addEventListener('submit', async event => {
    event.preventDefault();
    const msg = $('.acct-msg', steps.code);
    const r = await call('POST', '/v1/auth/verify', { email, code: $('#acct-code').value.trim() });
    if (!r.ok) return say(msg, r.error);
    store.setItem('cadai_session', r.data.session);
    $('#acct-code').value = '';
    await loadAccount();
  });

  $('[data-restart]').addEventListener('click', () => show('email'));
  $('[data-signout]').addEventListener('click', async () => {
    await call('POST', '/v1/auth/logout');
    store.removeItem('cadai_session');
    show('email');
  });

  const dateText = seconds => seconds ? new Date(seconds * 1000).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '';
  const statusText = s => ({ trialing: 'Free trial', active: 'Active', past_due: 'Payment due', paused: 'Paused', canceled: 'Canceled' }[s.status] || s.status);

  async function loadAccount() {
    const r = await call('GET', '/v1/me');
    if (!r.ok) return show('email');
    show('account');
    $('[data-user-email]').textContent = r.data.user.email;
    $('[data-trial-block]').hidden = r.data.user.trial_used;
    renderLicenses(r.data.subscriptions);
    return r.data;
  }

  function renderLicenses(subs) {
    const box = $('[data-licenses]');
    if (!subs.length) { box.innerHTML = '<p class="fine">You don\'t have a plan yet.</p>'; return; }
    box.replaceChildren(...subs.map(s => {
      const card = document.createElement('article');
      card.className = 'acct-license';
      const ends = s.current_period_end ? (s.status === 'trialing' ? 'Trial ends ' : s.status === 'canceled' ? 'Ended ' : 'Renews ') + dateText(s.current_period_end) : '';
      card.innerHTML = `<p><strong></strong> · <span></span></p><code></code><p class="fine"></p>
        <button class="button secondary" type="button" data-copy-key>Copy key</button><ul hidden></ul>`;
      card.querySelector('strong').textContent = s.plan_name;
      card.querySelector('span').textContent = `${statusText(s)}${s.usable ? '' : ' (not usable)'}`;
      card.querySelector('code').textContent = s.license_key;
      card.querySelector('.fine').textContent = `${s.machines} of ${s.seats} seat${s.seats === 1 ? '' : 's'} in use${ends ? '. ' + ends : ''}`;
      card.querySelector('[data-copy-key]').addEventListener('click', async event => {
        await navigator.clipboard?.writeText(s.license_key);
        event.currentTarget.textContent = 'Copied';
      });
      if (s.machines) loadMachines(s, card.querySelector('ul'));
      return card;
    }));
  }

  async function loadMachines(sub, list) {
    const r = await call('GET', '/v1/machines?license_id=' + encodeURIComponent(sub.license_id));
    if (!r.ok || !r.data.machines.length) return;
    list.hidden = false;
    list.replaceChildren(...r.data.machines.map(m => {
      const li = document.createElement('li');
      li.textContent = `${m.machine_name || 'Unnamed PC'}, last seen ${dateText(m.last_seen)} `;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button plain';
      remove.textContent = 'Remove';
      remove.addEventListener('click', async () => {
        const res = await call('POST', '/v1/machines/remove', { license_id: sub.license_id, activation_id: m.id });
        if (res.ok) loadAccount();
        else say($('[data-license-msg]'), res.error);
      });
      li.append(remove);
      return li;
    }));
  }

  $$('[data-trial]').forEach(button => button.addEventListener('click', async () => {
    const msg = $('[data-trial-msg]');
    const r = await call('POST', '/v1/trial', { plan: button.dataset.trial });
    if (!r.ok) return say(msg, r.error);
    say(msg);
    await loadAccount();
  }));

  // Monthly or yearly prices on the plan cards.
  const interval = () => $('input[name="interval"]:checked').value;
  $$('input[name="interval"]').forEach(input => input.addEventListener('change', () => {
    const yearly = interval() === 'year';
    $$('[data-price-month]').forEach(el => { el.textContent = yearly ? el.dataset.priceYear : el.dataset.priceMonth; });
    $$('[data-unit]').forEach(el => { el.textContent = yearly ? ' per seat / year' : ' per seat / month'; });
  }));

  function loadPaddle() {
    if (!paddleReady) {
      paddleReady = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
        script.onload = () => resolve(window.Paddle);
        script.onerror = () => { paddleReady = null; reject(new Error('paddle')); };
        document.head.append(script);
      });
    }
    return paddleReady;
  }

  let paddleToken = null;
  $$('[data-checkout]').forEach(button => button.addEventListener('click', async () => {
    const msg = $('[data-checkout-msg]');
    say(msg);
    const seats = Math.min(50, Math.max(1, parseInt($('#acct-seats').value, 10) || 1));
    const r = await call('GET', `/v1/billing/checkout?plan=${button.dataset.checkout}&interval=${interval()}`);
    if (!r.ok) return say(msg, r.error);
    if (!r.data.client_token) return say(msg, 'price_not_configured');
    let Paddle;
    try { Paddle = await loadPaddle(); } catch { return say(msg, 'network'); }
    if (paddleToken !== r.data.client_token) {
      if (r.data.environment === 'sandbox') Paddle.Environment.set('sandbox');
      Paddle.Initialize({
        token: r.data.client_token,
        eventCallback: event => { if (event.name === 'checkout.completed') waitForLicense(); }
      });
      paddleToken = r.data.client_token;
    }
    Paddle.Checkout.open({
      items: [{ priceId: r.data.price_id, quantity: seats }],
      customer: { email: r.data.customer_email },
      customData: r.data.custom_data
    });
  }));

  // Paddle tells the API about the new subscription a few seconds after payment.
  async function waitForLicense() {
    const msg = $('[data-checkout-msg]');
    msg.textContent = 'Payment received. Your license key will show here in a moment.';
    const before = $$('.acct-license').length;
    for (let i = 0; i < 20; i++) {
      await new Promise(done => setTimeout(done, 3000));
      const data = await loadAccount();
      if (data && data.subscriptions.length > before) { msg.textContent = 'Your new license key is ready above.'; return; }
    }
    msg.textContent = 'Payment received. Your license key is taking longer than usual. Refresh this page in a minute.';
  }

  $('[data-download]').addEventListener('click', async () => {
    const msg = $('[data-download-msg]');
    const r = await call('GET', '/v1/download');
    if (!r.ok) return say(msg, r.error);
    say(msg);
    window.location.href = r.data.release.url;
  });

  if (store.getItem('cadai_session')) loadAccount(); else show('email');
})();
