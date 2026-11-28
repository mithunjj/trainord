import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { contactSchema, failure, fieldErrors, notify, readSubmission, success, verifyTurnstile } from '../../lib/forms';

export const prerender = false;

export const POST: APIRoute = async ({ request, url }) => {
  const sub = await readSubmission(request);
  if (sub.isBot) return success(sub, '/contact/thanks/', url.origin);

  const parsed = contactSchema.safeParse(sub.data);
  if (!parsed.success) return failure(sub, 400, fieldErrors(parsed.error), '/contact/');

  const turnstile = await verifyTurnstile(sub.turnstileToken, sub.ip);
  if (turnstile === 'fail') {
    return failure(sub, 400, { form: 'We couldn’t confirm you’re not a bot. Please try again.' }, '/contact/');
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  try {
    await env.DB.prepare(
      `INSERT INTO messages (id, created_at, name, email, message, referrer) VALUES (?, ?, ?, ?, ?, ?)`,
    )
      .bind(id, new Date().toISOString(), d.name, d.email, d.message, sub.referrer)
      .run();
  } catch (err) {
    console.error('[contact] D1 insert failed', err);
    return failure(sub, 500, { form: 'Something went wrong on our side. Please try again in a minute.' }, '/contact/');
  }

  await notify({
    to: env.CONTACT_NOTIFY_EMAIL || env.LEAD_NOTIFY_EMAIL,
    replyTo: d.email,
    subject: `New message from ${d.name}`,
    fields: { ...d, referrer: sub.referrer, verified: turnstile === 'pass' ? 'yes' : 'no (submitted without JS)', id },
  });

  return success(sub, '/contact/thanks/', url.origin);
};
