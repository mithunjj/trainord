import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { failure, fieldErrors, leadSchema, notify, readSubmission, success, verifyTurnstile } from '../../lib/forms';

export const prerender = false;

export const POST: APIRoute = async ({ request, url }) => {
  const sub = await readSubmission(request);
  // Honeypot: pretend it worked.
  if (sub.isBot) return success(sub, '/pilot/thanks/', url.origin);

  const parsed = leadSchema.safeParse(sub.data);
  if (!parsed.success) return failure(sub, 400, fieldErrors(parsed.error), '/pilot/');

  const turnstile = await verifyTurnstile(sub.turnstileToken, sub.ip);
  if (turnstile === 'fail') {
    return failure(sub, 400, { form: 'We couldn’t confirm you’re not a bot. Please try again.' }, '/pilot/');
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  try {
    await env.DB.prepare(
      `INSERT INTO leads (id, created_at, name, email, business, staff_count, role, country, utm_source, utm_medium, utm_campaign, referrer)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        createdAt,
        d.name,
        d.email,
        d.business,
        d.staff_count,
        d.role,
        d.country,
        d.utm_source ?? null,
        d.utm_medium ?? null,
        d.utm_campaign ?? null,
        sub.referrer,
      )
      .run();
  } catch (err) {
    console.error('[lead] D1 insert failed', err);
    return failure(sub, 500, { form: 'Something went wrong on our side. Please try again in a minute.' }, '/pilot/');
  }

  await notify({
    to: env.LEAD_NOTIFY_EMAIL,
    replyTo: d.email,
    subject: `New pilot lead: ${d.business} (${d.staff_count} staff)`,
    fields: { ...d, referrer: sub.referrer, verified: turnstile === 'pass' ? 'yes' : 'no (submitted without JS)', id },
  });

  return success(sub, '/pilot/thanks/', url.origin);
};
