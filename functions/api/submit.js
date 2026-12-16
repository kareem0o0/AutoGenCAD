// Cloudflare Pages Function: POST /api/submit
// Privacy-first backend relay for Contact Inquiries and Career Applications (with PDF/DOCX resume attachments).
// Destination email and provider credentials stay strictly in Cloudflare Pages
// Encrypted Environment Variables — never exposed in HTML, JS, or Git.
//
// Supported $0 delivery backends (configure ONE in Cloudflare Pages → Settings → Variables and Secrets):
//   Option 1 (Recommended for Resume PDF attachments, 3k emails/mo free):
//            RESEND_API_KEY + CONTACT_TO_EMAIL (+ optional CONTACT_FROM_EMAIL)
//   Option 2 (Zero DNS, text forms or Web3Forms Pro attachments):
//            WEB3FORMS_ACCESS_KEY
//   Option 3 (Cloudflare native):
//            EMAIL (send_email binding) + CONTACT_TO_EMAIL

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

  const email = buildEmailPayload(data, resumeMeta);

  try {
    // Backend 1: Resend API (Free tier: 3,000 emails/mo + native PDF/DOCX attachments up to 40 MB)
    if (env.RESEND_API_KEY && env.CONTACT_TO_EMAIL) {
      const fromAddr = clean(env.CONTACT_FROM_EMAIL, 200) || 'AutoGenCAD Website <onboarding@resend.dev>';
      const resendBody = {
        from: fromAddr,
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
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(resendBody)
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => '');
        console.error('Resend delivery failed:', res.status, detail);
        return json({ ok: false, error: 'Unable to deliver your submission right now. Please try again shortly.' }, 502);
      }

      return json({
        ok: true,
        attached: Boolean(resumeMeta),
        message: isEarly ? (data.formType === 'checklist' ? "Result sent. We'll reply by email with a suggested first step." : "You're on the list. We'll email you when there is real progress to show.") : data.formType === 'careers'
          ? (resumeMeta
              ? 'Application and resume received. We will review your background and reply by email.'
              : 'Application received. We will review your background and reply by email.')
          : 'Inquiry received. We will review your requirements and reply by email.'
      }, 200);
    }

    // Backend 2: Web3Forms server-side relay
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
        return json({ ok: false, error: 'Unable to deliver your submission right now. Please try again shortly.' }, 502);
      }

      return json({
        ok: true,
        attached: Boolean(resumeMeta),
        message: isEarly ? (data.formType === 'checklist' ? "Result sent. We'll reply by email with a suggested first step." : "You're on the list. We'll email you when there is real progress to show.") : data.formType === 'careers'
          ? 'Application received. We will review your background and reply by email.'
          : 'Inquiry received. We will review your requirements and reply by email.'
      }, 200);
    }

    // Backend 3: Native Cloudflare Email Service binding
    if (env.EMAIL && typeof env.EMAIL.send === 'function' && env.CONTACT_TO_EMAIL) {
      await env.EMAIL.send({
        to: clean(env.CONTACT_TO_EMAIL, 200),
        from: { email: clean(env.CONTACT_FROM_EMAIL, 200) || 'no-reply@autogencad.com', name: 'AutoGenCAD Website' },
        replyTo: data.email,
        subject: email.subject,
        html: email.html,
        text: email.text
      });

      return json({
        ok: true,
        attached: false,
        message: isEarly ? (data.formType === 'checklist' ? "Result sent. We'll reply by email with a suggested first step." : "You're on the list. We'll email you when there is real progress to show.") : data.formType === 'careers'
          ? 'Application received. We will review your background and reply by email.'
          : 'Inquiry received. We will review your requirements and reply by email.'
      }, 200);
    }

    return json({
      ok: false,
      error: 'Direct inbox routing is not configured on /api/submit.'
    }, 503);
  } catch (err) {
    console.error('Submission handler error:', err);
    return json({ ok: false, error: 'Unexpected error while sending. Please try again shortly.' }, 500);
  }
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
