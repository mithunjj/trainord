/**
 * Shared helper for /api/lead and /api/contact: parse, honeypot, Turnstile, SendGrid, responses.
 * Server-only (imports cloudflare:workers).
 */
import { env } from 'cloudflare:workers';
import { z } from 'astro/zod';

import { COUNTRIES, HONEYPOT, STAFF_COUNTS } from './form-constants';

const text = (label: string, max = 120) =>
  z
    .string({ error: `Enter your ${label}` })
    .trim()
    .min(1, { error: `Enter your ${label}` })
    .max(max, { error: `Keep your ${label} under ${max} characters` });

const email = z
  .string()
  .trim()
  .pipe(z.email({ error: 'Enter a full email, like name@business.com' }));

const utm = z
  .string()
  .trim()
  .max(200)
  .optional()
  .or(z.literal('').transform(() => undefined));

export const leadSchema = z.object({
  name: text('name'),
  email,
  business: text('business name', 160),
  staff_count: z.enum(STAFF_COUNTS, { error: 'Choose how many staff you have' }),
  role: text('role'),
  country: z.enum(COUNTRIES, { error: 'Choose your country' }),
  utm_source: utm,
  utm_medium: utm,
  utm_campaign: utm,
});

export const contactSchema = z.object({
  name: text('name'),
  email,
  message: z
    .string()
    .trim()
    .min(10, { error: 'Write a short message (at least 10 characters)' })
    .max(5000, { error: 'Keep your message under 5,000 characters' }),
});

export type FieldErrors = Record<string, string>;

export interface Submission {
  data: Record<string, string>;
  wantsJson: boolean;
  isBot: boolean;
  turnstileToken: string;
  referrer: string | null;
  ip: string | null;
}

export async function readSubmission(request: Request): Promise<Submission> {
  const form = await request.formData();
  const data: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (typeof v === 'string') data[k] = v;
  return {
    data,
    wantsJson: (request.headers.get('accept') ?? '').includes('application/json'),
    isBot: (data[HONEYPOT] ?? '').trim() !== '',
    turnstileToken: data['cf-turnstile-response'] ?? '',
    // The page's own document.referrer (set by the form script). The Referer header is just the form page.
    referrer: data.referrer?.trim() || null,
    ip: request.headers.get('cf-connecting-ip'),
  };
}

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    out[key] ??= issue.message;
  }
  return out;
}

/**
 * Returns 'pass' | 'fail' | 'missing'. Turnstile needs JS, so a no-JS POST has no token: those are
 * accepted (honeypot still applies) and flagged as unverified in the notification. See DECISIONS.md.
 */
export async function verifyTurnstile(token: string, ip: string | null): Promise<'pass' | 'fail' | 'missing'> {
  if (!token) return 'missing';
  const secret = env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.warn('[forms] TURNSTILE_SECRET_KEY is not set; skipping verification');
    return 'pass';
  }
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const json = (await res.json()) as { success?: boolean };
    return json.success ? 'pass' : 'fail';
  } catch (err) {
    console.error('[forms] Turnstile verify failed', err);
    return 'fail';
  }
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function notify(opts: {
  to?: string;
  subject: string;
  fields: Record<string, string | null | undefined>;
  replyTo?: string;
}) {
  const key = env.SENDGRID_API_KEY;
  if (!key || !opts.to) {
    console.warn('[forms] SENDGRID_API_KEY or notify address not set; skipping email');
    return;
  }
  // NOTIFY_FROM is "Name <email>" or a bare address.
  const fromRaw = env.NOTIFY_FROM ?? 'Trainord <notifications@trainord.com>';
  const m = fromRaw.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  const from = m ? { email: m[2], name: m[1] || undefined } : { email: fromRaw.trim() };
  const rows = Object.entries(opts.fields)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#4A5866">${escapeHtml(k)}</td><td>${escapeHtml(v ?? '')}</td></tr>`,
    )
    .join('');
  try {
    const res = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalizations: [{ to: opts.to.split(',').map((s) => ({ email: s.trim() })) }],
        from,
        ...(opts.replyTo ? { reply_to: { email: opts.replyTo } } : {}),
        subject: opts.subject,
        content: [
          {
            type: 'text/html',
            value: `<table style="font-family:system-ui,sans-serif;font-size:14px">${rows}</table>`,
          },
        ],
      }),
    });
    if (!res.ok) console.error('[forms] SendGrid error', res.status, await res.text());
  } catch (err) {
    // The row is already stored; a failed email must not fail the submission.
    console.error('[forms] SendGrid failed', err);
  }
}

/** Response helpers: JSON for enhanced (JS) submits, redirect / small HTML page without JS. */
export function success(sub: Submission, redirectTo: string, origin: string) {
  if (sub.wantsJson) return Response.json({ ok: true, redirect: redirectTo });
  return Response.redirect(new URL(redirectTo, origin), 303);
}

export function failure(sub: Submission, status: number, errors: FieldErrors, backTo: string) {
  if (sub.wantsJson) return Response.json({ ok: false, errors }, { status });
  const list = Object.values(errors)
    .map((e) => `<li>${escapeHtml(e)}</li>`)
    .join('');
  const html = `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Please check the form · Trainord</title>
<style>body{font-family:system-ui,sans-serif;color:#0F1A24;max-width:640px;margin:64px auto;padding:0 24px;line-height:1.6}h1{font-size:28px}li{color:#B42318}a{color:#0E5A4A;font-weight:600}</style></head>
<body><h1>Please check the form</h1><ul>${list}</ul><p><a href="${escapeHtml(backTo)}">Go back and try again</a></p></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
