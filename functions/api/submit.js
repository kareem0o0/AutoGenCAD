// Cloudflare Pages Function: POST /api/submit
// Backend for every form on autogencad.com: contact, careers (with resume), early access and checklist.
// Secrets and bindings live in Cloudflare Pages settings, never in HTML, JS or Git.
//
// Each piece switches on by itself once its setting exists, so nothing breaks before setup:
//   DB                    D1 database binding: saves every submission (table "leads") and limits repeat sends
//   RESUMES               R2 bucket binding: keeps uploaded resumes
//   TURNSTILE_SECRET_KEY  Cloudflare Turnstile secret: blocks bots (pair with the TURNSTILE_SITE_KEY build variable)
//   IP_HASH_SALT          optional: salt for the hashed IP used by the send limit (raw IPs are never stored)
// Owner notification, configure ONE:
//   RESEND_API_KEY + CONTACT_TO_EMAIL (+ CONTACT_FROM_EMAIL on a verified domain, which also enables confirmations)
//   WEB3FORMS_ACCESS_KEY
//   EMAIL (send_email binding) + CONTACT_TO_EMAIL
//   SEND_CONFIRMATIONS=false turns off the visitor confirmation email.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_RESUME_RE = /\.(pdf|doc|docx|txt)$/i;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function clean(value, maxLen = 500) {
  return String(value ?? '').trim().replace(/\r\n/g, '\n').slice(0, maxLen);
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function bytesToBase64(uint8) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < uint8.length; i += chunk) {
    binary += String.fromCharCode(...uint8.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function buildEmailPayload(data, resumeMeta) {
  const isCareers = data.formType === 'careers';
  const isChecklist = data.formType === 'checklist';
  const isEarly = data.formType === 'early-access';
  const subject = isChecklist
    ? `[AutoGenCAD Checklist] ${data.company || data.email}`
    : isEarly
    ? `[AutoGenCAD Early Access] ${data.topic || 'Updates'} — ${data.company || data.email}`
    : isCareers
    ? `[AutoGenCAD Careers] ${data.role || 'General Application'} — ${data.name}`
    : `[AutoGenCAD Inquiry] ${data.topic || 'General Inquiry'} — ${data.company || data.name}`;

  const rows = isChecklist
    ? [
        ['Submission Type', 'Readiness checklist result'],
        ['Email', data.email],
        ['Company', data.company || 'Not provided'],
        ['Result', data.message]
      ]
    : isEarly
    ? [
        ['Submission Type', 'Early-access signup'],
        ['Interested In', data.topic || 'CadKit and CadAI'],
        ['Name', data.name],
        ['Email', data.email],
        ['Company', data.company || 'Not provided']
      ]
    : isCareers
    ? [
        ['Submission Type', 'Career Application'],
        ['Position', data.role || 'General Application'],
        ['Applicant Name', data.name],
        ['Reply Email', data.email],
        ['Location / Time Zone', data.location || 'Not provided'],
        ['Engagement Preference', data.availability || 'Not specified'],
        ['Resume / CV', resumeMeta ? `${resumeMeta.name} (${formatBytes(resumeMeta.size)}) — attached` : 'Not uploaded'],
        ['Portfolio / GitHub / Link', data.portfolio || 'Not provided'],
        ['Experience & Notes', data.message]
      ]
    : [
        ['Submission Type', 'Client / Partner Inquiry'],
        ['Inquiry Topic', data.topic || 'General / Technical Question'],
        ['Contact Name', data.name],
        ['Reply Email', data.email],
        ['Company & Role', data.company || 'Not provided'],
        ['SOLIDWORKS Environment', data.cadEnvironment || 'Not specified'],
        ['Project Needs & Details', data.message]
      ];

  const text = rows.map(([k, v]) => `${k}:\n${v}`).join('\n\n');
  const html = `
    <div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:640px;color:#111827;line-height:1.5">
      <h2 style="margin:0 0 16px;padding-bottom:8px;border-bottom:2px solid #0f1c2e;font-size:18px">${escapeHtml(subject)}</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        ${rows.map(([k, v]) => `
          <tr>
            <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;font-weight:700;width:34%;vertical-align:top;color:#374151">${escapeHtml(k)}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;white-space:pre-wrap">${escapeHtml(v)}</td>
          </tr>
        `).join('')}
      </table>
      <p style="margin-top:16px;font-size:12px;color:#6b7280">Submitted via autogencad.com · Reply directly to respond to ${escapeHtml(data.email)}</p>
    </div>
  `.trim();

  return { subject, text, html, rows };
}

const RATE_WINDOW_MIN = 10;
const RATE_MAX = 5;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, form_type TEXT NOT NULL, name TEXT, email TEXT NOT NULL, company TEXT, topic TEXT, role TEXT, message TEXT, details TEXT, resume_key TEXT, ip_hash TEXT, email_status TEXT)`,
  `CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at)`,
  `CREATE INDEX IF NOT EXISTS leads_ip_time ON leads (ip_hash, created_at)`
];
let schemaReady = false;

async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map(sql => db.prepare(sql)));
  schemaReady = true;
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyTurnstile(env, token, ip) {
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET_KEY);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const out = await res.json().catch(() => ({}));
    return Boolean(out.success);
  } catch (err) {
    console.error('Turnstile check failed:', err);
    return false;
  }
}

function successMessage(data, attached) {
  if (data.formType === 'checklist') return "Result sent. We'll reply by email with a suggested first step.";
  if (data.formType === 'early-access') return "You're on the list. We'll email you when there is real progress to show.";
  if (data.formType === 'careers') {
    return attached
      ? 'Application and resume received. We will review your background and reply by email.'
      : 'Application received. We will review your background and reply by email.';
  }
  return 'Inquiry received. We will review your requirements and reply by email.';
}

function resendFrom(env) {
  return clean(env.CONTACT_FROM_EMAIL, 200) || 'AutoGenCAD Website <onboarding@resend.dev>';
}

// Tells the owner about the submission. Returns 'sent', 'failed' or 'unconfigured'.
async function notifyOwner(env, data, email, resumeMeta) {
  if (env.RESEND_API_KEY && env.CONTACT_TO_EMAIL) {
    const resendBody = {
      from: resendFrom(env),
      to: [clean(env.CONTACT_TO_EMAIL, 200)],
      reply_to: data.email,
      subject: email.subject,
      html: email.html,
      text: email.text
    };
    if (resumeMeta) {
      const bytes = new Uint8Array(await resumeMeta.file.arrayBuffer());
      resendBody.attachments = [{ filename: resumeMeta.name, content: bytesToBase64(bytes) }];
    }
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(resendBody)
    });
    if (!res.ok) {
      console.error('Resend delivery failed:', res.status, await res.text().catch(() => ''));
      return 'failed';
    }
    return 'sent';
  }

  if (env.WEB3FORMS_ACCESS_KEY) {
    let res;
    if (resumeMeta) {
      const fd = new FormData();
      fd.append('access_key', env.WEB3FORMS_ACCESS_KEY);
      fd.append('subject', email.subject);
      fd.append('from_name', 'AutoGenCAD Website');
      fd.append('replyto', data.email);
      fd.append('name', data.name);
      fd.append('email', data.email);
      fd.append('message', email.text);
      fd.append('attachment', resumeMeta.file, resumeMeta.name);
      res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: fd });
    } else {
      res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: env.WEB3FORMS_ACCESS_KEY,
          subject: email.subject,
          from_name: 'AutoGenCAD Website',
          replyto: data.email,
          name: data.name,
          email: data.email,
          message: email.text
        })
      });
    }
    const result = await res.json().catch(() => ({}));
    if (!res.ok || !result.success) {
      console.error('Web3Forms delivery failed:', res.status, JSON.stringify(result));
      return 'failed';
    }
    return 'sent';
  }

  if (env.EMAIL && typeof env.EMAIL.send === 'function' && env.CONTACT_TO_EMAIL) {
    await env.EMAIL.send({
      to: clean(env.CONTACT_TO_EMAIL, 200),
      from: { email: clean(env.CONTACT_FROM_EMAIL, 200) || 'no-reply@autogencad.com', name: 'AutoGenCAD Website' },
      replyTo: data.email,
      subject: email.subject,
      html: email.html,
      text: email.text
    });
    return 'sent';
  }

  return 'unconfigured';
}

function confirmationEmail(data) {
  const first = data.name && data.name !== 'Not provided' ? data.name.split(/\s+/)[0] : '';
  const greeting = first ? `Hi ${first},` : 'Hi,';
  const copy = {
    'early-access': { subject: "You're on the AutoGenCAD updates list", body: "Thanks for signing up. We'll email you when there is real progress to show.", closing: 'Reply to this email at any time to be removed.' },
    checklist: { subject: 'We received your readiness checklist result', body: 'Thanks for sending your checklist result. We will reply by email with a suggested first step.', closing: 'Reply to this email if you want to add anything.' },
    careers: { subject: 'We received your application', body: 'Thanks for applying to AutoGenCAD. We will review your background and reply by email.', closing: 'Reply to this email if you want to add anything.' },
    contact: { subject: 'We received your message', body: 'Thanks for contacting AutoGenCAD. We will review your requirements and reply by email.', closing: 'Reply to this email if you want to add anything.' }
  }[data.formType];
  if (!copy) return {};
  const { subject, body, closing } = copy;
  const text = `${greeting}\n\n${body}\n\n${closing}\n\nAutoGenCAD\nhttps://autogencad.com`;
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:560px;color:#111827;line-height:1.55">
<p>${escapeHtml(greeting)}</p><p>${escapeHtml(body)}</p><p>${escapeHtml(closing)}</p>
<p style="margin-top:20px">AutoGenCAD<br><a href="https://autogencad.com" style="color:#a73a29">autogencad.com</a></p></div>`;
  return { subject, text, html };
}

// Sends the visitor a short receipt. Only with Resend on a verified sending domain, and only when
// a spam guard (Turnstile or the database send limit) is on, so the form can't be used to mail strangers.
async function sendConfirmation(env, data) {
  if (String(env.SEND_CONFIRMATIONS || '').toLowerCase() === 'false') return;
  if (!env.RESEND_API_KEY || !clean(env.CONTACT_FROM_EMAIL, 200)) return;
  if (/resend\.dev/i.test(env.CONTACT_FROM_EMAIL)) return;
  if (!env.TURNSTILE_SECRET_KEY && !env.DB) return;
  const mail = confirmationEmail(data);
  if (!mail.subject) return;
  const body = { from: resendFrom(env), to: [data.email], subject: mail.subject, html: mail.html, text: mail.text };
  if (env.CONTACT_TO_EMAIL) body.reply_to = clean(env.CONTACT_TO_EMAIL, 200);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) console.error('Confirmation email failed:', res.status, await res.text().catch(() => ''));
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let raw = {};
  let resumeFile = null;
  const contentType = request.headers.get('content-type') || '';
  try {
    if (contentType.includes('application/json')) {
      raw = await request.json();
    } else if (contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data')) {
      const fd = await request.formData();
      for (const [key, value] of fd.entries()) {
        if (key === 'resume' && value && typeof value === 'object' && typeof value.arrayBuffer === 'function') {
          if (value.size > 0) resumeFile = value;
        } else {
          raw[key] = value;
        }
      }
    } else {
      return json({ ok: false, error: 'Unsupported content type.' }, 415);
    }
  } catch {
    return json({ ok: false, error: 'Invalid submission payload.' }, 400);
  }

  // Silent anti-spam honeypot check
  if (clean(raw.website, 200).length > 0) {
    return json({ ok: true, message: 'Thank you. Your submission has been received.' }, 200);
  }

  // Anti-bot minimum fill timing guard
  const startedAt = Number(raw.startedAt || 0);
  if (startedAt > 0 && Date.now() - startedAt < 1200) {
    return json({ ok: false, error: 'Please review your message and submit again.' }, 429);
  }

  const ip = request.headers.get('cf-connecting-ip') || '';

  // Cloudflare Turnstile human check, once its secret is set
  if (env.TURNSTILE_SECRET_KEY) {
    const passed = await verifyTurnstile(env, clean(raw['cf-turnstile-response'], 2048), ip);
    if (!passed) {
      return json({ ok: false, error: 'Please complete the spam check and send again.' }, 403);
    }
  }

  // Validate optional resume file
  let resumeMeta = null;
  if (resumeFile) {
    const safeName = clean(resumeFile.name || 'resume.pdf', 160).replace(/[^\w.\-() ]+/g, '_');
    if (!ALLOWED_RESUME_RE.test(safeName)) {
      return json({ ok: false, error: 'Resume must be a PDF, DOC, DOCX, or TXT file.' }, 400);
    }
    if (resumeFile.size > MAX_RESUME_BYTES) {
      return json({ ok: false, error: 'Resume file exceeds the 5 MB limit.' }, 400);
    }
    resumeMeta = { name: safeName, size: resumeFile.size, file: resumeFile };
  }

  const data = {
    formType: ['careers', 'early-access', 'checklist'].includes(clean(raw.formType, 20)) ? clean(raw.formType, 20) : 'contact',
    name: clean(raw.name, 140),
    email: clean(raw.email, 200),
    topic: clean(raw.topic, 140),
    company: clean(raw.company, 180),
    cadEnvironment: clean(raw.cadEnvironment, 140),
    role: clean(raw.role, 160),
    location: clean(raw.location, 140),
    portfolio: clean(raw.portfolio, 300),
    availability: clean(raw.availability, 100),
    message: clean(raw.message, 5000)
  };

  const isEarly = data.formType === 'early-access' || data.formType === 'checklist';
  if (isEarly) {
    data.name = data.name || 'Not provided';
    data.message = data.formType === 'checklist'
      ? [`Score: ${clean(raw.score, 20) || 'Not scored'}`, `Not yet in place: ${clean(raw.gaps, 2000) || 'None listed'}`, `What they build: ${data.message || 'Not provided'}`].join('\n')
      : 'Early-access signup';
  }
  if (data.name.length < 2) {
    return json({ ok: false, error: 'Please enter your name.' }, 400);
  }
  if (!EMAIL_RE.test(data.email)) {
    return json({ ok: false, error: 'Please enter a valid email address so we can reply.' }, 400);
  }
  if (!isEarly && data.message.length < 10) {
    return json({ ok: false, error: 'Please provide a brief summary (at least 10 characters).' }, 400);
  }

  const id = crypto.randomUUID();
  const now = new Date();
  const ipHash = ip ? (await sha256Hex(`${env.IP_HASH_SALT || 'autogencad-leads'}|${ip}`)).slice(0, 32) : '';
  let stored = false;

  // Save the lead first, so it survives even if every email fails
  if (env.DB) {
    try {
      await ensureSchema(env.DB);
      if (ipHash) {
        const since = new Date(now.getTime() - RATE_WINDOW_MIN * 60000).toISOString();
        const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM leads WHERE ip_hash = ? AND created_at > ?').bind(ipHash, since).first();
        if (row && Number(row.n) >= RATE_MAX) {
          return json({ ok: false, error: 'Too many submissions from this connection. Please try again in a few minutes.' }, 429);
        }
      }
      const details = JSON.stringify({
        cadEnvironment: data.cadEnvironment, location: data.location, portfolio: data.portfolio,
        availability: data.availability, score: clean(raw.score, 20), gaps: clean(raw.gaps, 2000)
      });
      await env.DB.prepare('INSERT INTO leads (id, created_at, form_type, name, email, company, topic, role, message, details, ip_hash, email_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(id, now.toISOString(), data.formType, data.name, data.email, data.company, data.topic, data.role, data.message, details, ipHash, 'pending')
        .run();
      stored = true;
    } catch (err) {
      console.error('Lead storage failed:', err);
    }
  }

  // Keep the resume file in R2
  if (resumeMeta && env.RESUMES) {
    try {
      const key = `resumes/${now.toISOString().slice(0, 10)}/${id}/${resumeMeta.name}`;
      await env.RESUMES.put(key, await resumeMeta.file.arrayBuffer(), {
        httpMetadata: { contentType: resumeMeta.file.type || 'application/octet-stream', contentDisposition: `attachment; filename="${resumeMeta.name}"` },
        customMetadata: { leadId: id, email: data.email }
      });
      resumeMeta.key = key;
      if (stored) await env.DB.prepare('UPDATE leads SET resume_key = ? WHERE id = ?').bind(key, id).run();
    } catch (err) {
      console.error('Resume storage failed:', err);
    }
  }

  const email = buildEmailPayload(data, resumeMeta);
  if (resumeMeta && resumeMeta.key) {
    email.text += `\n\nResume stored in R2 at:\n${resumeMeta.key}`;
  }

  let status = 'unconfigured';
  try {
    status = await notifyOwner(env, data, email, resumeMeta);
  } catch (err) {
    console.error('Owner notification error:', err);
    status = 'failed';
  }

  if (stored) {
    context.waitUntil(env.DB.prepare('UPDATE leads SET email_status = ? WHERE id = ?').bind(status, id).run().catch(err => console.error('Status update failed:', err)));
  }

  if (status === 'sent') {
    context.waitUntil(sendConfirmation(env, data).catch(err => console.error('Confirmation error:', err)));
    return json({ ok: true, stored, attached: Boolean(resumeMeta), message: successMessage(data, Boolean(resumeMeta)) }, 200);
  }

  if (status === 'failed' && stored) {
    // The lead is saved, but the owner email did not go out (for example a bad Resend key).
    // Answer with an error so the browser sends its backup email and the owner still hears about it.
    return json({ ok: false, stored, emailFailed: true, error: 'Saved, but the notification email failed.' }, 502);
  }

  if (status === 'unconfigured') {
    // No server-side email yet: the browser falls back to its own email relay. The lead is saved either way.
    return json({ ok: false, notConfigured: true, stored, error: 'Direct inbox routing is not configured on /api/submit.' }, 503);
  }

  return json({ ok: false, stored, error: 'Unable to deliver your submission right now. Please try again shortly.' }, 502);
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'POST, OPTIONS',
      'Cache-Control': 'no-store'
    }
  });
}
