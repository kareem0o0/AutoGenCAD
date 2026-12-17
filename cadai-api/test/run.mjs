// Local end-to-end test: runs the Worker against an in-memory SQLite stand-in for D1.
// node --experimental-sqlite cadai-api/test/run.mjs
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHmac, webcrypto } from 'node:crypto';
import assert from 'node:assert/strict';

const worker = (await import('../src/index.js')).default;
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../migrations/0001_init.sql', import.meta.url), 'utf8'));

// Minimal D1 API over node:sqlite.
function stmt(sql, args = []) {
  return {
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; }
  };
}
const DB = { prepare: sql => stmt(sql), batch: async list => { for (const s of list) await s.run(); } };

const kp = await webcrypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify']);
const b64 = buf => Buffer.from(buf).toString('base64');
const env = {
  DB,
  DEV_RETURN_CODES: '1',
  ADMIN_EMAILS: 'owner@example.com',
  LICENSE_SIGNING_KEY: b64(await webcrypto.subtle.exportKey('pkcs8', kp.privateKey)),
  LICENSE_PUBLIC_KEY: b64(await webcrypto.subtle.exportKey('raw', kp.publicKey)),
  PADDLE_WEBHOOK_SECRET: 'pdl_ntfset_test',
  PADDLE_PRICES: JSON.stringify({ pri_std_m: { plan: 'standard', interval: 'month' }, pri_byo_m: { plan: 'byo', interval: 'month' } }),
  ANTHROPIC_API_KEY: 'test-key',
  APP_ORIGIN: 'https://autogencad.com, https://preview.example'
};

// Fake upstream for the AI gateway.
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).startsWith('https://api.anthropic.com/')) {
    const body = JSON.parse(init.body);
    assert.equal(init.headers['anthropic-version'], '2026-10-21');
    if (body.stream) {
      const sse = ['event: message_start', 'data: {"type":"message_start","message":{"usage":{"input_tokens":200,"output_tokens":1}}}', '',
        'event: content_block_delta', 'data: {"type":"content_block_delta","delta":{"type":"text_delta","text":"hi"}}', '',
        'event: message_delta', 'data: {"type":"message_delta","delta":{"stop_reason":"end_turn"},"usage":{"output_tokens":100}}', '', ''].join('\n');
      return new Response(sse, { status: 200, headers: { 'content-type': 'text/event-stream' } });
    }
    return new Response(JSON.stringify({ id: 'msg_1', model: body.model, content: [{ type: 'text', text: 'ok' }],
      usage: { input_tokens: 1000, output_tokens: 500 } }), { status: 200, headers: { 'content-type': 'application/json' } });
  }
  return realFetch(url, init);
};

const call = async (method, path, { body, token, headers = {} } = {}) => {
  const req = new Request(`https://cadai.test${path}`, {
    method, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers }
  });
  const res = await worker.fetch(req, env);
  return { status: res.status, data: await res.json() };
};

async function signIn(email) {
  const s = await call('POST', '/v1/auth/start', { body: { email } });
  assert.equal(s.status, 200, JSON.stringify(s.data));
  const bad = await call('POST', '/v1/auth/verify', { body: { email, code: s.data.dev_code === '123456' ? '654321' : '123456' } });
  assert.equal(bad.status, 400);
  const v = await call('POST', '/v1/auth/verify', { body: { email, code: s.data.dev_code } });
  assert.equal(v.status, 200);
  return v.data.session;
}

let n = 0; const ok = m => console.log(`ok ${++n} - ${m}`);

assert.equal((await call('GET', '/v1/health')).status, 200); ok('health');
assert.equal((await call('GET', '/v1/me')).status, 401); ok('me needs sign-in');

const session = await signIn('buyer@example.com'); ok('sign in with emailed code');
const replay = await call('POST', '/v1/auth/verify', { body: { email: 'buyer@example.com', code: '000000' } });
assert.equal(replay.status, 400); ok('used code cannot be reused');

const trial = await call('POST', '/v1/trial', { token: session });
assert.equal(trial.status, 200); assert.match(trial.data.license_key, /^CADAI(-[A-Z2-9]{5}){4}$/); ok('14-day trial gives a license key');
assert.equal((await call('POST', '/v1/trial', { token: session })).status, 409); ok('only one trial per account');

const act = await call('POST', '/v1/licenses/activate', { body: { license_key: trial.data.license_key, machine_id: 'machine-aaaa-1111', machine_name: 'PC 1', app_version: '1.0.0' } });
assert.equal(act.status, 200); ok('activate on first machine');
const second = await call('POST', '/v1/licenses/activate', { body: { license_key: trial.data.license_key, machine_id: 'machine-bbbb-2222' } });
assert.equal(second.status, 409); ok('second machine refused on a 1-seat license');
const again = await call('POST', '/v1/licenses/activate', { body: { license_key: trial.data.license_key, machine_id: 'machine-aaaa-1111' } });
assert.equal(again.status, 200); ok('same machine can activate again');

const token = act.data.token;
const pub = await webcrypto.subtle.importKey('raw', Buffer.from(env.LICENSE_PUBLIC_KEY, 'base64'), { name: 'Ed25519' }, false, ['verify']);
const [p1, sig] = token.split('.');
assert.ok(await webcrypto.subtle.verify({ name: 'Ed25519' }, pub, Buffer.from(sig, 'base64url'), new TextEncoder().encode(p1)));
const payload = JSON.parse(Buffer.from(p1, 'base64url').toString());
assert.equal(payload.plan, 'standard'); assert.equal(payload.ai, true); ok('token verifies offline with the public key');

const tampered = Buffer.from(JSON.stringify({ ...payload, plan: 'pro' })).toString('base64url') + '.' + sig;
assert.equal((await call('POST', '/v1/licenses/refresh', { body: { token: tampered } })).status, 401); ok('edited token is rejected');
assert.equal((await call('POST', '/v1/licenses/refresh', { body: { token } })).status, 200); ok('refresh works');

const ai = await call('POST', '/v1/ai/messages', { token, body: { model: 'claude-sonnet-5-5', max_tokens: 1000, messages: [{ role: 'user', content: 'hi' }] } });
assert.equal(ai.status, 200, JSON.stringify(ai.data)); ok('AI call goes through on Standard');
const opus = await call('POST', '/v1/ai/messages', { token, body: { model: 'claude-opus-5-5', messages: [{ role: 'user', content: 'hi' }] } });
assert.equal(opus.status, 403); ok('model outside the plan is refused');
const usage = await call('GET', '/v1/ai/usage', { token });
assert.equal(usage.data.used_micro_usd, 1000 * 2 + 500 * 10); ok('usage is metered ($0.007 for that call)');
const sreq = new Request('https://cadai.test/v1/ai/messages', { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
  body: JSON.stringify({ model: 'claude-haiku-5-5', stream: true, messages: [{ role: 'user', content: 'hi' }] }) });
const sres = await worker.fetch(sreq, env);
assert.match(await sres.text(), /text_delta/);
const usage2 = await call('GET', '/v1/ai/usage', { token });
assert.equal(usage2.data.used_micro_usd, 7000 + Math.ceil(200 * 0.1 + 100 * 0.5)); ok('streamed call passes through and is metered');
db.prepare('UPDATE ai_usage SET cost_micro_usd = ?').run(15e6);
assert.equal((await call('POST', '/v1/ai/messages', { token, body: { messages: [{ role: 'user', content: 'hi' }] } })).status, 402); ok('monthly allowance stops further calls');

// Releases and updates
const admin = await signIn('owner@example.com');
assert.equal((await call('POST', '/v1/admin/releases', { token: session, body: { version: '1.1.0', url: 'https://x' } })).status, 403); ok('non-admin cannot publish releases');
assert.equal((await call('POST', '/v1/admin/releases', { token: admin, body: { version: '1.1.0', url: 'https://github.com/x/releases/download/v1.1.0/CadAI-Setup.exe', notes: 'Fixes' } })).status, 200);
assert.equal((await call('POST', '/v1/admin/releases', { token: admin, body: { version: '1.10.0', url: 'https://github.com/x/releases/download/v1.10.0/CadAI-Setup.exe' } })).status, 200);
const upd = await call('GET', '/v1/updates/check?version=1.0.0');
assert.equal(upd.data.update, true); assert.equal(upd.data.latest.version, '1.10.0'); ok('update check finds 1.10.0 (newer than 1.1.0)');
assert.equal((await call('GET', '/v1/updates/check?version=1.10.0')).data.update, false); ok('no update when current');
assert.equal((await call('GET', '/v1/download', { token: session })).status, 200); ok('download for a licensed account');
assert.equal((await call('GET', '/v1/download', { token: admin })).status, 403); ok('no download without a license');

// Paddle webhook
const sign = raw => { const ts = Math.floor(Date.now() / 1000); return `ts=${ts};h1=${createHmac('sha256', env.PADDLE_WEBHOOK_SECRET).update(`${ts}:${raw}`).digest('hex')}`; };
const me = await call('GET', '/v1/me', { token: session });
const evt = { event_id: 'evt_1', event_type: 'subscription.created', data: {
  id: 'sub_paddle_1', status: 'active', customer_id: 'ctm_1', custom_data: { cadai_user_id: me.data.user.id },
  items: [{ price: { id: 'pri_std_m' }, quantity: 3 }], current_billing_period: { ends_at: new Date(Date.now() + 30 * 864e5).toISOString() } } };
const raw = JSON.stringify(evt);
assert.equal((await call('POST', '/v1/webhooks/paddle', { body: raw, headers: { 'paddle-signature': 'ts=1;h1=00' } })).status, 401); ok('webhook with a bad signature is refused');
assert.equal((await call('POST', '/v1/webhooks/paddle', { body: raw, headers: { 'paddle-signature': sign(raw) } })).status, 200);
const dup = await call('POST', '/v1/webhooks/paddle', { body: raw, headers: { 'paddle-signature': sign(raw) } });
assert.equal(dup.data.duplicate, true); ok('Paddle subscription creates a license, repeats are ignored');
const me2 = await call('GET', '/v1/me', { token: session });
const paid = me2.data.subscriptions.find(s => s.provider === 'paddle');
assert.equal(paid.seats, 3); assert.equal(paid.usable, true); ok('3-seat Standard license on the account');
for (const mid of ['m-one-0001', 'm-two-0002', 'm-three-003']) assert.equal((await call('POST', '/v1/licenses/activate', { body: { license_key: paid.license_key, machine_id: mid } })).status, 200);
assert.equal((await call('POST', '/v1/licenses/activate', { body: { license_key: paid.license_key, machine_id: 'm-four-0004' } })).status, 409); ok('3 seats = 3 machines');

const cancel = { ...evt, event_id: 'evt_2', event_type: 'subscription.canceled', data: { ...evt.data, status: 'canceled', items: [{ price: { id: 'pri_std_m' }, quantity: 1 }] } };
const raw2 = JSON.stringify(cancel);
assert.equal((await call('POST', '/v1/webhooks/paddle', { body: raw2, headers: { 'paddle-signature': sign(raw2) } })).status, 200);
assert.equal((await call('POST', '/v1/licenses/activate', { body: { license_key: paid.license_key, machine_id: 'm-one-0001' } })).status, 403); ok('canceled subscription stops the license');

const ck = await call('GET', '/v1/billing/checkout?plan=standard', { token: session });
assert.equal(ck.data.price_id, 'pri_std_m'); ok('checkout info for Paddle.js');

const grant = await call('POST', '/v1/admin/grant', { token: admin, body: { email: 'tester@example.com', plan: 'pro', days: 60 } });
assert.equal(grant.status, 200); ok('admin can grant a tester license');
const stats = await call('GET', '/v1/admin/stats', { token: admin });
assert.equal(stats.status, 200); ok(`admin stats: ${JSON.stringify(stats.data)}`);

const pre = await worker.fetch(new Request('https://cadai.test/v1/me', { method: 'OPTIONS', headers: { origin: 'https://preview.example' } }), env);
assert.equal(pre.status, 204); assert.equal(pre.headers.get('access-control-allow-origin'), 'https://preview.example');
assert.match(pre.headers.get('access-control-allow-headers'), /authorization/);
const preBad = await worker.fetch(new Request('https://cadai.test/v1/me', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }), env);
assert.equal(preBad.status, 403); ok('browser preflight allowed only for the site and preview');

console.log(`\nall ${n} checks passed`);
