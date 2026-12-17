// CadAI backend: accounts, license keys, downloads and updates, AI gateway, Paddle billing.
// Runs as its own Cloudflare Worker (not part of the autogencad.com Pages site).
//
// Bindings:  DB (D1)
// Vars:      APP_ORIGIN, ADMIN_EMAILS, MAIL_FROM, DEV_RETURN_CODES ("1" only on a test deploy),
//            PADDLE_ENV ("sandbox" | "production"), PADDLE_PRICES (JSON: price id -> plan),
//            LICENSE_PUBLIC_KEY (base64 raw Ed25519), PLAN_LIMITS (optional JSON override)
// Secrets:   LICENSE_SIGNING_KEY (base64 PKCS8 Ed25519), RESEND_API_KEY,
//            PADDLE_WEBHOOK_SECRET, PADDLE_API_KEY, ANTHROPIC_API_KEY

const DAY = 86400;
const SESSION_TTL = 30 * DAY;
const CODE_TTL = 10 * 60;
const OFFLINE_GRACE = 7 * DAY;        // how long the app keeps working offline after a check
const TRIAL_DAYS = 14;
const ANTHROPIC_VERSION = '2026-10-21';

// Prices in micro-USD per token (USD per million tokens). Source: Anthropic price list, Nov 2026.
const MODEL_PRICES = {
  'claude-haiku-5-5':  { in: 0.10, out: 0.50 },
  'claude-sonnet-5-5': { in: 2.00, out: 10.00 },
  'claude-opus-5-5':   { in: 4.00, out: 20.00 }
};

// Plan rules. ai_budget_usd is per seat per month and is a placeholder until kareem sets it.
const DEFAULT_PLANS = {
  byo:      { name: 'Your own AI', ai: false, models: [], ai_budget_usd: 0 },
  standard: { name: 'Standard', ai: true, models: ['claude-haiku-5-5', 'claude-sonnet-5-5'], ai_budget_usd: 15 },
  pro:      { name: 'Pro', ai: true, models: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'], ai_budget_usd: 40 },
  teams:    { name: 'Teams', ai: true, models: ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-opus-5-5'], ai_budget_usd: 40 }
};

const ACTIVE_STATUSES = new Set(['active', 'trialing', 'past_due']);

// ---------- small helpers ----------

const now = () => Math.floor(Date.now() / 1000);
const enc = new TextEncoder();

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra }
  });
}
const fail = (status, error, detail) => json(detail ? { error, detail } : { error }, status);

function b64url(bytes) {
  let s = '';
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64decode(str) {
  const s = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(s + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}
async function sha256hex(text) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function randomToken(bytes = 32) {
  return b64url(crypto.getRandomValues(new Uint8Array(bytes)));
}
function id(prefix) {
  return `${prefix}_${randomToken(12)}`;
}
// License keys look like CADAI-XXXXX-XXXXX-XXXXX-XXXXX (no 0/O/1/I).
function newLicenseKey() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(20));
  const chars = [...bytes].map(b => alphabet[b % alphabet.length]).join('');
  return `CADAI-${chars.slice(0, 5)}-${chars.slice(5, 10)}-${chars.slice(10, 15)}-${chars.slice(15, 20)}`;
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}
const cleanEmail = e => (typeof e === 'string' ? e.trim().toLowerCase() : '');
const validEmail = e => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e);
const period = (t = now()) => new Date(t * 1000).toISOString().slice(0, 7);

function plans(env) {
  if (!env.PLAN_LIMITS) return DEFAULT_PLANS;
  try { return { ...DEFAULT_PLANS, ...JSON.parse(env.PLAN_LIMITS) }; } catch { return DEFAULT_PLANS; }
}

// ---------- license token signing (Ed25519) ----------

let signingKey;
async function getSigningKey(env) {
  if (!signingKey) {
    if (!env.LICENSE_SIGNING_KEY) throw new Error('LICENSE_SIGNING_KEY missing');
    signingKey = await crypto.subtle.importKey('pkcs8', b64decode(env.LICENSE_SIGNING_KEY), { name: 'Ed25519' }, false, ['sign']);
  }
  return signingKey;
}
let verifyKey;
async function getVerifyKey(env) {
  if (!verifyKey) verifyKey = await crypto.subtle.importKey('raw', b64decode(env.LICENSE_PUBLIC_KEY), { name: 'Ed25519' }, false, ['verify']);
  return verifyKey;
}
// Token = base64url(JSON payload) + "." + base64url(signature over the first part).
async function signToken(env, payload) {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign({ name: 'Ed25519' }, await getSigningKey(env), enc.encode(body));
  return `${body}.${b64url(sig)}`;
}
async function verifyToken(env, token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const ok = await crypto.subtle.verify({ name: 'Ed25519' }, await getVerifyKey(env), b64decode(sig), enc.encode(body));
  if (!ok) return null;
  const payload = JSON.parse(new TextDecoder().decode(b64decode(body)));
  if (payload.exp && payload.exp < now()) return null;
  return payload;
}

// ---------- email ----------

async function sendLoginCode(env, email, code) {
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) return 'unconfigured';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [email],
      subject: `Your CadAI sign-in code: ${code}`,
      text: `Your CadAI sign-in code is ${code}\n\nIt works for 10 minutes. If you didn't ask for it, you can ignore this email.`
    })
  });
  return res.ok ? 'sent' : 'failed';
}

// ---------- data access ----------

async function userByEmail(env, email) {
  return env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
}
async function getOrCreateUser(env, email) {
  let user = await userByEmail(env, email);
  if (!user) {
    user = { id: id('usr'), email, created_at: now() };
    await env.DB.prepare('INSERT INTO users (id, email, created_at) VALUES (?, ?, ?)').bind(user.id, email, user.created_at).run();
    user = await userByEmail(env, email);
  }
  return user;
}
async function sessionUser(env, request) {
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) return null;
  const row = await env.DB.prepare(
    'SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?'
  ).bind(await sha256hex(token), now()).first();
  return row || null;
}
// A license joined with its subscription, which decides whether it is valid.
async function licenseByKey(env, key) {
  return env.DB.prepare(
    `SELECT l.id, l.key, l.user_id, s.id AS subscription_id, s.plan, s.seats, s.status, s.current_period_end, s.provider
       FROM licenses l JOIN subscriptions s ON s.id = l.subscription_id WHERE l.key = ?`
  ).bind(key).first();
}
async function licenseById(env, licenseId) {
  return env.DB.prepare(
    `SELECT l.id, l.key, l.user_id, s.id AS subscription_id, s.plan, s.seats, s.status, s.current_period_end, s.provider
       FROM licenses l JOIN subscriptions s ON s.id = l.subscription_id WHERE l.id = ?`
  ).bind(licenseId).first();
}
function licenseIsUsable(lic, t = now()) {
  if (!lic || !ACTIVE_STATUSES.has(lic.status)) return false;
  // Allow 3 days past the period end for renewals that are a little late.
  if (lic.current_period_end && lic.current_period_end + 3 * DAY < t) return false;
  return true;
}
async function createSubscriptionWithLicense(env, { userId, provider, providerId, plan, seats, status, periodEnd }) {
  const t = now();
  const subId = id('sub');
  const licId = id('lic');
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO subscriptions (id, user_id, provider, provider_id, plan, seats, status, current_period_end, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(subId, userId, provider, providerId, plan, seats, status, periodEnd, t, t),
    env.DB.prepare('INSERT INTO licenses (id, key, user_id, subscription_id, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(licId, newLicenseKey(), userId, subId, t)
  ]);
  return { subId, licId };
}

// ---------- accounts ----------

async function authStart(env, request) {
  const body = await readJson(request);
  const email = cleanEmail(body?.email);
  if (!validEmail(email)) return fail(400, 'invalid_email');
  const t = now();
  const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM login_codes WHERE email = ? AND created_at > ?')
    .bind(email, t - 600).first();
  if (recent.n >= 3) return fail(429, 'too_many_codes', 'Wait 10 minutes and try again.');
  const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
  await env.DB.prepare('INSERT INTO login_codes (id, email, code_hash, expires_at, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(id('code'), email, await sha256hex(`${email}:${code}`), t + CODE_TTL, t).run();
  const mail = await sendLoginCode(env, email, code);
  const out = { ok: true, email_status: mail };
  // Test deploys only: hand back the code so the flow can be tested without a mailbox.
  if (env.DEV_RETURN_CODES === '1') out.dev_code = code;
  else if (mail !== 'sent') return fail(503, 'email_unavailable');
  return json(out);
}

async function authVerify(env, request) {
  const body = await readJson(request);
  const email = cleanEmail(body?.email);
  const code = String(body?.code || '').trim();
  if (!validEmail(email) || !/^\d{6}$/.test(code)) return fail(400, 'invalid_input');
  const t = now();
  const row = await env.DB.prepare(
    'SELECT * FROM login_codes WHERE email = ? AND used = 0 AND expires_at > ? ORDER BY created_at DESC LIMIT 1'
  ).bind(email, t).first();
  if (!row || row.attempts >= 5) return fail(400, 'code_expired');
  const ok = timingSafeEqual(row.code_hash, await sha256hex(`${email}:${code}`));
  if (!ok) {
    await env.DB.prepare('UPDATE login_codes SET attempts = attempts + 1 WHERE id = ?').bind(row.id).run();
    return fail(400, 'wrong_code');
  }
  await env.DB.prepare('UPDATE login_codes SET used = 1 WHERE id = ?').bind(row.id).run();
  const user = await getOrCreateUser(env, email);
  const token = randomToken();
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(await sha256hex(token), user.id, t + SESSION_TTL, t).run();
  return json({ ok: true, session: token, expires_at: t + SESSION_TTL, user: { id: user.id, email: user.email } });
}

async function authLogout(env, request) {
  const auth = request.headers.get('authorization') || '';
  if (auth.startsWith('Bearer ')) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256hex(auth.slice(7))).run();
  }
  return json({ ok: true });
}

async function me(env, user) {
  const subs = await env.DB.prepare(
    `SELECT s.id, s.provider, s.plan, s.seats, s.status, s.current_period_end, l.key AS license_key, l.id AS license_id,
            (SELECT COUNT(*) FROM activations a WHERE a.license_id = l.id) AS machines
       FROM subscriptions s JOIN licenses l ON l.subscription_id = s.id
      WHERE s.user_id = ? ORDER BY s.created_at DESC`
  ).bind(user.id).all();
  const p = plans(env);
  return json({
    user: { id: user.id, email: user.email, trial_used: !!user.trial_used, admin: isAdmin(env, user) },
    subscriptions: subs.results.map(s => ({ ...s, plan_name: p[s.plan]?.name || s.plan, usable: licenseIsUsable(s) }))
  });
}

async function startTrial(env, user, request) {
  if (user.trial_used) return fail(409, 'trial_used');
  const body = (await readJson(request)) || {};
  const plan = body.plan === 'byo' ? 'byo' : 'standard';
  const res = await env.DB.prepare('UPDATE users SET trial_used = 1 WHERE id = ? AND trial_used = 0').bind(user.id).run();
  if (!res.meta.changes) return fail(409, 'trial_used');
  const { licId } = await createSubscriptionWithLicense(env, {
    userId: user.id, provider: 'trial', providerId: null, plan, seats: 1, status: 'trialing', periodEnd: now() + TRIAL_DAYS * DAY
  });
  const lic = await licenseById(env, licId);
  return json({ ok: true, license_key: lic.key, plan, expires_at: lic.current_period_end });
}

// ---------- licenses (called by the CadAI app) ----------

async function activate(env, request) {
  const body = await readJson(request);
  const key = String(body?.license_key || '').trim().toUpperCase();
  const machine = String(body?.machine_id || '');
  if (!key || machine.length < 8 || machine.length > 256) return fail(400, 'invalid_input');
  const lic = await licenseByKey(env, key);
  if (!lic) return fail(404, 'unknown_license');
  if (!licenseIsUsable(lic)) return fail(403, 'license_inactive', lic.status);
  const machineHash = await sha256hex(`${lic.id}:${machine}`);
  const t = now();
  const existing = await env.DB.prepare('SELECT id FROM activations WHERE license_id = ? AND machine_hash = ?')
    .bind(lic.id, machineHash).first();
  if (existing) {
    await env.DB.prepare('UPDATE activations SET last_seen = ?, app_version = ?, machine_name = ? WHERE id = ?')
      .bind(t, String(body.app_version || '').slice(0, 32), String(body.machine_name || '').slice(0, 80), existing.id).run();
  } else {
    const used = await env.DB.prepare('SELECT COUNT(*) AS n FROM activations WHERE license_id = ?').bind(lic.id).first();
    if (used.n >= lic.seats) return fail(409, 'seats_full', `${used.n} of ${lic.seats} seats in use`);
    await env.DB.prepare(
      'INSERT INTO activations (id, license_id, machine_hash, machine_name, app_version, last_seen, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(id('act'), lic.id, machineHash, String(body.machine_name || '').slice(0, 80), String(body.app_version || '').slice(0, 32), t, t).run();
  }
  return json(await licenseResponse(env, lic, machineHash));
}

async function licenseResponse(env, lic, machineHash) {
  const p = plans(env)[lic.plan] || DEFAULT_PLANS.byo;
  const t = now();
  const exp = Math.min(t + OFFLINE_GRACE, (lic.current_period_end || t + OFFLINE_GRACE) + 3 * DAY);
  const payload = {
    v: 1, lic: lic.id, plan: lic.plan, seats: lic.seats, status: lic.status, mach: machineHash,
    ai: p.ai, models: p.models, iat: t, exp
  };
  return { ok: true, token: await signToken(env, payload), plan: lic.plan, plan_name: p.name, status: lic.status, expires_at: exp };
}

// The app sends its current token to refresh it before it runs out.
async function refresh(env, request) {
  const body = await readJson(request);
  const payload = await verifyTokenAllowExpired(env, body?.token);
  if (!payload) return fail(401, 'invalid_token');
  const lic = await licenseById(env, payload.lic);
  if (!licenseIsUsable(lic)) return fail(403, 'license_inactive', lic?.status || 'missing');
  const act = await env.DB.prepare('SELECT id FROM activations WHERE license_id = ? AND machine_hash = ?').bind(lic.id, payload.mach).first();
  if (!act) return fail(403, 'machine_removed');
  await env.DB.prepare('UPDATE activations SET last_seen = ? WHERE id = ?').bind(now(), act.id).run();
  return json(await licenseResponse(env, lic, payload.mach));
}
// For refresh, an expired token is fine as long as the signature is good.
async function verifyTokenAllowExpired(env, token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const ok = await crypto.subtle.verify({ name: 'Ed25519' }, await getVerifyKey(env), b64decode(sig), enc.encode(body));
  return ok ? JSON.parse(new TextDecoder().decode(b64decode(body))) : null;
}

async function deactivate(env, request) {
  const body = await readJson(request);
  const key = String(body?.license_key || '').trim().toUpperCase();
  const lic = key && (await licenseByKey(env, key));
  if (!lic) return fail(404, 'unknown_license');
  const machineHash = await sha256hex(`${lic.id}:${String(body?.machine_id || '')}`);
  const res = await env.DB.prepare('DELETE FROM activations WHERE license_id = ? AND machine_hash = ?').bind(lic.id, machineHash).run();
  return json({ ok: true, removed: res.meta.changes });
}

// Signed-in user frees a seat from the account page (e.g. an old PC).
async function removeMachine(env, user, request) {
  const body = await readJson(request);
  const lic = await licenseById(env, String(body?.license_id || ''));
  if (!lic || lic.user_id !== user.id) return fail(404, 'unknown_license');
  const res = await env.DB.prepare('DELETE FROM activations WHERE id = ? AND license_id = ?').bind(String(body?.activation_id || ''), lic.id).run();
  return json({ ok: true, removed: res.meta.changes });
}
async function listMachines(env, user, url) {
  const lic = await licenseById(env, url.searchParams.get('license_id') || '');
  if (!lic || lic.user_id !== user.id) return fail(404, 'unknown_license');
  const rows = await env.DB.prepare('SELECT id, machine_name, app_version, last_seen, created_at FROM activations WHERE license_id = ?').bind(lic.id).all();
  return json({ machines: rows.results, seats: lic.seats });
}

// ---------- downloads and updates ----------

function compareVersions(a, b) {
  const pa = String(a).split(/[.-]/).map(n => parseInt(n, 10) || 0);
  const pb = String(b).split(/[.-]/).map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}
async function latestRelease(env, channel, platform) {
  const rows = await env.DB.prepare('SELECT * FROM releases WHERE channel = ? AND platform = ?').bind(channel, platform).all();
  return rows.results.sort((x, y) => compareVersions(y.version, x.version))[0] || null;
}
const publicRelease = r => r && ({ version: r.version, url: r.url, sha256: r.sha256, size: r.size, notes: r.notes, mandatory: !!r.mandatory, published_at: r.published_at });

async function checkUpdate(env, url) {
  const current = url.searchParams.get('version') || '0';
  const channel = url.searchParams.get('channel') || 'stable';
  const platform = url.searchParams.get('platform') || 'windows-x64';
  const r = await latestRelease(env, channel, platform);
  if (!r || compareVersions(r.version, current) <= 0) return json({ update: false, current });
  return json({ update: true, current, latest: publicRelease(r) });
}
// Download page: only for signed-in users with a usable license.
async function download(env, user, url) {
  const subs = await env.DB.prepare(
    `SELECT s.status, s.current_period_end FROM subscriptions s WHERE s.user_id = ?`
  ).bind(user.id).all();
  if (!subs.results.some(s => licenseIsUsable(s))) return fail(403, 'no_active_license');
  const r = await latestRelease(env, url.searchParams.get('channel') || 'stable', url.searchParams.get('platform') || 'windows-x64');
  if (!r) return fail(404, 'no_release');
  return json({ release: publicRelease(r) });
}

// ---------- AI gateway (plans with AI included) ----------

async function aiMessages(env, request) {
  const auth = request.headers.get('authorization') || '';
  const payload = await verifyToken(env, auth.startsWith('Bearer ') ? auth.slice(7) : '');
  if (!payload) return fail(401, 'invalid_token');
  const lic = await licenseById(env, payload.lic);
  if (!licenseIsUsable(lic)) return fail(403, 'license_inactive');
  const plan = plans(env)[lic.plan];
  if (!plan?.ai) return fail(403, 'plan_has_no_ai', 'This plan uses your own AI subscription.');
  const body = await readJson(request);
  if (!body || !Array.isArray(body.messages)) return fail(400, 'invalid_input');
  const model = body.model || plan.models[0];
  if (!plan.models.includes(model) || !MODEL_PRICES[model]) return fail(403, 'model_not_in_plan', plan.models.join(', '));

  const per = period();
  const usage = await env.DB.prepare('SELECT cost_micro_usd FROM ai_usage WHERE license_id = ? AND period = ?').bind(lic.id, per).first();
  const budget = Math.round(plan.ai_budget_usd * 1e6 * lic.seats);
  if ((usage?.cost_micro_usd || 0) >= budget) return fail(402, 'ai_budget_used', `Monthly AI allowance for ${per} is used up.`);
  if (!env.ANTHROPIC_API_KEY) return fail(503, 'ai_not_configured');

  // Only forward the fields the app is allowed to set.
  const allowed = ['system', 'messages', 'max_tokens', 'tools', 'tool_choice', 'stream', 'thinking', 'output_config', 'stop_sequences', 'metadata'];
  const upstream = { model };
  for (const k of allowed) if (body[k] !== undefined) upstream[k] = body[k];
  upstream.max_tokens = Math.min(Number(body.max_tokens) || 16000, 64000);
  upstream.metadata = { user_id: lic.id };

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': ANTHROPIC_VERSION },
    body: JSON.stringify(upstream)
  });
  if (!res.ok) return new Response(res.body, { status: res.status, headers: { 'content-type': 'application/json' } });

  if (upstream.stream) {
    // Pass the event stream through and read usage from message_start / message_delta.
    const totals = { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 };
    let buf = '';
    const dec = new TextDecoder();
    const ts = new TransformStream({
      transform(chunk, ctrl) {
        ctrl.enqueue(chunk);
        buf += dec.decode(chunk, { stream: true });
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const line = buf.slice(0, i).trim();
          buf = buf.slice(i + 1);
          if (!line.startsWith('data:')) continue;
          try {
            const ev = JSON.parse(line.slice(5));
            const u = ev.type === 'message_start' ? ev.message?.usage : ev.type === 'message_delta' ? ev.usage : null;
            if (u) addUsage(totals, u);
          } catch { /* partial line */ }
        }
      },
      async flush() { await recordUsage(env, lic.id, per, model, totals); }
    });
    return new Response(res.body.pipeThrough(ts), { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' } });
  }
  const data = await res.json();
  const totals = { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 };
  addUsage(totals, data.usage || {});
  await recordUsage(env, lic.id, per, model, totals);
  return json(data);
}
function addUsage(t, u) {
  // message_delta repeats cumulative counts, so keep the largest value seen for each field.
  t.input = Math.max(t.input, u.input_tokens || 0);
  t.output = Math.max(t.output, u.output_tokens || 0);
  t.cacheWrite = Math.max(t.cacheWrite, u.cache_creation_input_tokens || 0);
  t.cacheRead = Math.max(t.cacheRead, u.cache_read_input_tokens || 0);
}
async function recordUsage(env, licenseId, per, model, t) {
  const p = MODEL_PRICES[model];
  // Cache writes counted at 1.25x input, cache reads at 0.1x (on the safe side of the list price).
  const cost = Math.ceil(t.input * p.in + t.cacheWrite * p.in * 1.25 + t.cacheRead * p.in * 0.1 + t.output * p.out);
  await env.DB.prepare(
    `INSERT INTO ai_usage (license_id, period, requests, input_tokens, output_tokens, cost_micro_usd) VALUES (?, ?, 1, ?, ?, ?)
     ON CONFLICT (license_id, period) DO UPDATE SET requests = requests + 1, input_tokens = input_tokens + excluded.input_tokens,
       output_tokens = output_tokens + excluded.output_tokens, cost_micro_usd = cost_micro_usd + excluded.cost_micro_usd`
  ).bind(licenseId, per, t.input + t.cacheWrite + t.cacheRead, t.output, cost).run();
}
async function aiUsage(env, request) {
  const auth = request.headers.get('authorization') || '';
  const payload = await verifyToken(env, auth.startsWith('Bearer ') ? auth.slice(7) : '');
  if (!payload) return fail(401, 'invalid_token');
  const lic = await licenseById(env, payload.lic);
  const plan = plans(env)[lic?.plan];
  const per = period();
  const row = await env.DB.prepare('SELECT * FROM ai_usage WHERE license_id = ? AND period = ?').bind(payload.lic, per).first();
  const budget = Math.round((plan?.ai_budget_usd || 0) * 1e6 * (lic?.seats || 1));
  return json({ period: per, used_micro_usd: row?.cost_micro_usd || 0, budget_micro_usd: budget, requests: row?.requests || 0 });
}

// ---------- billing (Paddle) ----------

function paddlePrices(env) {
  try { return JSON.parse(env.PADDLE_PRICES || '{}'); } catch { return {}; }
}
// Gives the account page what Paddle.js needs to open checkout for this user.
async function checkoutInfo(env, user, url) {
  const plan = url.searchParams.get('plan');
  const yearly = url.searchParams.get('interval') === 'year';
  const entry = Object.entries(paddlePrices(env)).find(([, v]) => v.plan === plan && (v.interval === 'year') === yearly);
  if (!entry) return fail(404, 'price_not_configured');
  return json({
    environment: env.PADDLE_ENV || 'sandbox',
    client_token: env.PADDLE_CLIENT_TOKEN || null,
    price_id: entry[0],
    customer_email: user.email,
    custom_data: { cadai_user_id: user.id }
  });
}

async function verifyPaddleSignature(env, raw, header) {
  if (!env.PADDLE_WEBHOOK_SECRET || !header) return false;
  const parts = Object.fromEntries(header.split(';').map(p => p.split('=')));
  const ts = parts.ts, h1 = parts.h1;
  if (!ts || !h1) return false;
  if (Math.abs(now() - Number(ts)) > 300) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(env.PADDLE_WEBHOOK_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(`${ts}:${raw}`));
  const hex = [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, '0')).join('');
  return timingSafeEqual(hex, h1);
}

async function paddleWebhook(env, request) {
  const raw = await request.text();
  if (!(await verifyPaddleSignature(env, raw, request.headers.get('paddle-signature')))) return fail(401, 'bad_signature');
  const event = JSON.parse(raw);
  const seen = await env.DB.prepare('SELECT id FROM webhook_events WHERE id = ?').bind(event.event_id).first();
  if (seen) return json({ ok: true, duplicate: true });
  // If this throws, the event is not marked seen, so Paddle's retry gets another try.
  if (event.event_type?.startsWith('subscription.')) await applyPaddleSubscription(env, event.data);
  await env.DB.prepare('INSERT OR IGNORE INTO webhook_events (id, type, received_at) VALUES (?, ?, ?)')
    .bind(event.event_id, event.event_type, now()).run();
  return json({ ok: true });
}

async function applyPaddleSubscription(env, sub) {
  const prices = paddlePrices(env);
  const item = (sub.items || []).find(i => prices[i.price?.id]);
  if (!item) return;
  const plan = prices[item.price.id].plan;
  const seats = Math.max(1, Number(item.quantity) || 1);
  const status = sub.status === 'canceled' ? 'canceled' : sub.status;
  const periodEnd = sub.current_billing_period?.ends_at ? Math.floor(Date.parse(sub.current_billing_period.ends_at) / 1000) : null;
  const t = now();
  const existing = await env.DB.prepare('SELECT id, user_id FROM subscriptions WHERE provider = ? AND provider_id = ?').bind('paddle', sub.id).first();
  if (existing) {
    await env.DB.prepare('UPDATE subscriptions SET plan = ?, seats = ?, status = ?, current_period_end = ?, updated_at = ? WHERE id = ?')
      .bind(plan, seats, status, periodEnd, t, existing.id).run();
    // Fewer seats than machines: drop the machines seen least recently.
    await env.DB.prepare(
      `DELETE FROM activations WHERE license_id = (SELECT id FROM licenses WHERE subscription_id = ?)
         AND id NOT IN (SELECT id FROM activations WHERE license_id = (SELECT id FROM licenses WHERE subscription_id = ?)
                        ORDER BY last_seen DESC LIMIT ?)`
    ).bind(existing.id, existing.id, seats).run();
    return;
  }
  // New subscription: find the account from checkout custom data, else by the customer's email.
  let user = null;
  const uid = sub.custom_data?.cadai_user_id;
  if (uid) user = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(uid).first();
  if (!user && sub.customer_id && env.PADDLE_API_KEY) {
    const base = env.PADDLE_ENV === 'production' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com';
    const r = await fetch(`${base}/customers/${sub.customer_id}`, { headers: { authorization: `Bearer ${env.PADDLE_API_KEY}` } });
    if (r.ok) {
      const email = cleanEmail((await r.json()).data?.email);
      if (validEmail(email)) user = await getOrCreateUser(env, email);
    }
  }
  if (!user) throw new Error(`No account for Paddle subscription ${sub.id}`);
  if (sub.customer_id) await env.DB.prepare('UPDATE users SET paddle_customer_id = ? WHERE id = ?').bind(sub.customer_id, user.id).run();
  await createSubscriptionWithLicense(env, { userId: user.id, provider: 'paddle', providerId: sub.id, plan, seats, status, periodEnd });
}

// ---------- admin ----------

function isAdmin(env, user) {
  return (env.ADMIN_EMAILS || '').split(',').map(cleanEmail).filter(Boolean).includes(user.email);
}
async function adminAddRelease(env, request) {
  const b = await readJson(request);
  if (!b?.version || !/^https:\/\//.test(b?.url || '')) return fail(400, 'invalid_input', 'version and an https url are required');
  await env.DB.prepare(
    `INSERT INTO releases (id, version, channel, platform, url, sha256, size, notes, mandatory, published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (version, channel, platform) DO UPDATE SET url = excluded.url, sha256 = excluded.sha256,
       size = excluded.size, notes = excluded.notes, mandatory = excluded.mandatory`
  ).bind(id('rel'), String(b.version), b.channel || 'stable', b.platform || 'windows-x64', b.url, b.sha256 || null,
    b.size || null, b.notes || null, b.mandatory ? 1 : 0, now()).run();
  return json({ ok: true });
}
async function adminStats(env) {
  const q = sql => env.DB.prepare(sql).first();
  return json({
    users: (await q('SELECT COUNT(*) AS n FROM users')).n,
    active_subscriptions: (await q("SELECT COUNT(*) AS n FROM subscriptions WHERE status IN ('active','trialing','past_due')")).n,
    machines: (await q('SELECT COUNT(*) AS n FROM activations')).n,
    ai_cost_this_month_usd: (await env.DB.prepare('SELECT COALESCE(SUM(cost_micro_usd),0) AS n FROM ai_usage WHERE period = ?').bind(period()).first()).n / 1e6
  });
}
// Lets kareem give someone a license by hand (a beta tester, a partner).
async function adminGrant(env, request) {
  const b = await readJson(request);
  const email = cleanEmail(b?.email);
  if (!validEmail(email) || !DEFAULT_PLANS[b?.plan]) return fail(400, 'invalid_input');
  const user = await getOrCreateUser(env, email);
  const days = Math.min(Math.max(Number(b.days) || 30, 1), 3650);
  const { licId } = await createSubscriptionWithLicense(env, {
    userId: user.id, provider: 'manual', providerId: null, plan: b.plan, seats: Math.max(1, Number(b.seats) || 1),
    status: 'active', periodEnd: now() + days * DAY
  });
  return json({ ok: true, license_key: (await licenseById(env, licId)).key });
}

// ---------- router ----------

function cors(env, request, response) {
  const origin = request.headers.get('origin');
  const allowed = (env.APP_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
  if (origin && allowed.includes(origin)) {
    response.headers.set('access-control-allow-origin', origin);
    response.headers.set('vary', 'origin');
  }
  return response;
}

async function route(env, request) {
  const url = new URL(request.url);
  const { pathname: p } = url;
  const m = request.method;

  if (m === 'OPTIONS') {
    return new Response(null, { headers: {
      'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '86400'
    } });
  }
  if (p === '/' || p === '/v1/health') return json({ ok: true, service: 'cadai-api', env: env.PADDLE_ENV || 'sandbox' });
  if (p === '/v1/public-key' && m === 'GET') return json({ alg: 'Ed25519', public_key: env.LICENSE_PUBLIC_KEY });

  if (p === '/v1/auth/start' && m === 'POST') return authStart(env, request);
  if (p === '/v1/auth/verify' && m === 'POST') return authVerify(env, request);
  if (p === '/v1/auth/logout' && m === 'POST') return authLogout(env, request);

  if (p === '/v1/licenses/activate' && m === 'POST') return activate(env, request);
  if (p === '/v1/licenses/refresh' && m === 'POST') return refresh(env, request);
  if (p === '/v1/licenses/deactivate' && m === 'POST') return deactivate(env, request);
  if (p === '/v1/updates/check' && m === 'GET') return checkUpdate(env, url);
  if (p === '/v1/ai/messages' && m === 'POST') return aiMessages(env, request);
  if (p === '/v1/ai/usage' && m === 'GET') return aiUsage(env, request);
  if (p === '/v1/webhooks/paddle' && m === 'POST') return paddleWebhook(env, request);

  // Everything below needs a signed-in account.
  const user = await sessionUser(env, request);
  if (!user) return fail(401, 'sign_in_required');
  if (p === '/v1/me' && m === 'GET') return me(env, user);
  if (p === '/v1/trial' && m === 'POST') return startTrial(env, user, request);
  if (p === '/v1/machines' && m === 'GET') return listMachines(env, user, url);
  if (p === '/v1/machines/remove' && m === 'POST') return removeMachine(env, user, request);
  if (p === '/v1/download' && m === 'GET') return download(env, user, url);
  if (p === '/v1/billing/checkout' && m === 'GET') return checkoutInfo(env, user, url);

  if (p.startsWith('/v1/admin/')) {
    if (!isAdmin(env, user)) return fail(403, 'admin_only');
    if (p === '/v1/admin/stats' && m === 'GET') return adminStats(env);
    if (p === '/v1/admin/releases' && m === 'POST') return adminAddRelease(env, request);
    if (p === '/v1/admin/grant' && m === 'POST') return adminGrant(env, request);
  }
  return fail(404, 'not_found');
}

// Browser preflight for the account pages (JSON bodies and the Authorization header need it).
function preflight(env, request) {
  const origin = request.headers.get('origin');
  const allowed = (env.APP_ORIGIN || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return new Response(null, { status: 403 });
  return new Response(null, {
    status: 204,
    headers: {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST',
      'access-control-allow-headers': 'authorization, content-type',
      'access-control-max-age': '86400',
      vary: 'origin'
    }
  });
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return preflight(env, request);
    try {
      return cors(env, request, await route(env, request));
    } catch (err) {
      console.error(err);
      return cors(env, request, fail(500, 'server_error'));
    }
  }
};
