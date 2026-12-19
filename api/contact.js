/**
 * Vercel Serverless Function — POST /api/contact
 *
 * Delivers contact form messages via Resend using strictly server-side
 * environment variables. Never exposes keys or recipient email to the client.
 *
 * Required Vercel environment variables:
 *   - RESEND_API_KEY
 *   - CONTACT_RECIPIENT_EMAIL
 *   - CONTACT_FROM_EMAIL (e.g. "Portfolio <onboarding@resend.dev>")
 * Optional:
 *   - CONTACT_ALLOWED_ORIGINS (comma-separated origins)
 */

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5;
const MIN_ELAPSED_MS = 2500; // reject instant bot submissions
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 160;
const MAX_SUBJECT_LENGTH = 160;
const MAX_MESSAGE_LENGTH = 2000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ipHits = new Map();

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  if (ipHits.size > 500) {
    for (const [key, list] of ipHits.entries()) {
      if (list.every((ts) => now - ts >= RATE_WINDOW_MS)) ipHits.delete(key);
    }
  }
  return false;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeLine(value, maxLen) {
  return String(value || '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeMessage(value, maxLen) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function checkOrigin(req) {
  const configured = process.env.CONTACT_ALLOWED_ORIGINS;
  if (!configured) return true;
  const origin = req.headers.origin;
  if (!origin) return false;
  const allowed = configured
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  return allowed.includes(origin);
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!checkOrigin(req)) {
    return res.status(403).json({ error: 'Origin not permitted.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL;
  const fromAddress = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !recipient || !fromAddress) {
    return res.status(503).json({
      error:
        'Contact delivery service is not configured yet. Please reach out directly via the listed email, GitHub, or LinkedIn links.',
    });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return res.status(429).json({
      error: 'Too many messages sent recently. Please wait a few minutes and try again.',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON payload.' });
    }
  }

  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'Missing request body.' });
  }

  // Honeypot trap — quietly acknowledge bots without dispatching email
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(200).json({ ok: true, message: 'Message received.' });
  }

  // Elapsed-time spam check
  const elapsedMs = Number(body.elapsedMs);
  if (!Number.isFinite(elapsedMs) || elapsedMs < MIN_ELAPSED_MS) {
    return res.status(400).json({ error: 'Please wait a moment before submitting the form.' });
  }

  const name = sanitizeLine(body.name, 100);
  const email = sanitizeLine(body.email, 160);
  const subject = sanitizeLine(body.subject, 160);
  const message = sanitizeMessage(body.message, 2000);

  const fieldErrors = {};
  if (name.length < 2) fieldErrors.name = 'Please enter your name (at least 2 characters).';
  if (String(body.name || '').trim().length > MAX_NAME_LENGTH) {
    fieldErrors.name = `Name cannot exceed ${MAX_NAME_LENGTH} characters.`;
  }
  if (!EMAIL_RE.test(email)) fieldErrors.email = 'Please enter a valid email address.';
  if (String(body.email || '').trim().length > MAX_EMAIL_LENGTH) {
    fieldErrors.email = `Email address cannot exceed ${MAX_EMAIL_LENGTH} characters.`;
  }
  if (subject.length < 3) fieldErrors.subject = 'Please enter a subject (at least 3 characters).';
  if (String(body.subject || '').trim().length > MAX_SUBJECT_LENGTH) {
    fieldErrors.subject = `Subject cannot exceed ${MAX_SUBJECT_LENGTH} characters.`;
  }
  if (message.length < 10) fieldErrors.message = 'Please enter a message (at least 10 characters).';
  if (String(body.message || '').trim().length > MAX_MESSAGE_LENGTH) {
    fieldErrors.message = `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return res.status(400).json({ error: 'Please check the highlighted fields.', fieldErrors });
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #18181b;">
            <h2 style="margin: 0 0 12px; color: #e11d48;">New Portfolio Inquiry</h2>
            <p><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
            <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 16px 0;" />
            <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
          </div>
        `,
      }),
    });

    if (!response.ok) {
      return res.status(502).json({
        error: 'Unable to dispatch your message right now. Please try again or use email directly.',
      });
    }

    return res.status(200).json({
      ok: true,
      message: 'Thank you — your message has been sent successfully.',
    });
  } catch {
    return res.status(502).json({
      error: 'A network error occurred while sending your message. Please try again later.',
    });
  }
}
