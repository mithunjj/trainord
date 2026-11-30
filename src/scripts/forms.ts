/**
 * Progressive enhancement for the pilot and contact forms:
 * validate on blur, "Sending…" + disabled submit, inline success/error, analytics events.
 * Without this script the forms still POST and redirect.
 */
type Track = (event: string, props?: Record<string, unknown>) => void;
const track: Track = (e, p) => (window as unknown as { trainordTrack?: Track }).trainordTrack?.(e, p);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const messages: Record<string, string> = {
  name: 'Enter your name',
  email: 'Enter a full email, like name@business.com',
  business: 'Enter your business name',
  staff_count: 'Choose how many staff you have',
  role: 'Enter your role',
  country: 'Choose your country',
  message: 'Write a short message (at least 10 characters)',
};

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function check(field: Field): string {
  const v = field.value.trim();
  if (!v) return messages[field.name] ?? 'This field is required';
  if (field.name === 'email' && !EMAIL.test(v)) return messages.email!;
  if (field.name === 'message' && v.length < 10) return messages.message!;
  return '';
}

function show(field: Field, msg: string) {
  const err = document.getElementById(`${field.id}-error`);
  if (err) err.textContent = msg;
  if (msg) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
}

export function enhanceForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form) => {
    if (form.dataset.enhanced) return;
    form.dataset.enhanced = '1';
    const kind = form.dataset.form as 'pilot' | 'contact';
    const fields = Array.from(form.querySelectorAll<Field>('.field-input'));
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const formError = form.querySelector<HTMLElement>('[data-form-error]')!;
    const wrap = form.closest('[data-form-wrap]')!;
    const successBox = wrap.querySelector<HTMLElement>('[data-form-success]')!;

    // Attribution: referrer + UTM params from this URL (no storage: campaign links should point at /pilot/).
    const ref = form.querySelector<HTMLInputElement>('input[name="referrer"]');
    if (ref) ref.value = document.referrer || '';
    if (kind === 'pilot') {
      const params = new URLSearchParams(location.search);
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
        const val = params.get(key);
        if (!val) continue;
        const input = Object.assign(document.createElement('input'), {
          type: 'hidden',
          name: key,
          value: val.slice(0, 200),
        });
        form.append(input);
      }
    }

    let started = false;
    form.addEventListener('focusin', () => {
      if (!started && kind === 'pilot') track('pilot_form_started');
      started = true;
    });

    fields.forEach((f) => {
      f.addEventListener('blur', () => show(f, check(f)));
      f.addEventListener('input', () => f.getAttribute('aria-invalid') && show(f, check(f)));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      formError.textContent = '';
      const invalid = fields.filter((f) => {
        const msg = check(f);
        show(f, msg);
        return !!msg;
      });
      if (invalid.length) {
        invalid[0]!.focus();
        return;
      }

      button.disabled = true;
      button.textContent = 'Sending…';
      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        const json = (await res.json().catch(() => ({}))) as { ok?: boolean; errors?: Record<string, string> };
        if (res.ok && json.ok) {
          track(kind === 'pilot' ? 'pilot_form_submitted' : 'contact_form_submitted');
          form.hidden = true;
          successBox.hidden = false;
          successBox.focus();
          return;
        }
        const errors = json.errors ?? { form: 'Something went wrong. Please try again.' };
        for (const [name, msg] of Object.entries(errors)) {
          const f = fields.find((x) => x.name === name);
          if (f) show(f, msg);
          else formError.textContent = msg;
        }
        track(kind === 'pilot' ? 'pilot_form_error' : 'contact_form_error', { status: res.status });
        (window as unknown as { turnstile?: { reset: () => void } }).turnstile?.reset();
      } catch {
        formError.textContent = 'We couldn’t send that. Check your connection and try again.';
        track(kind === 'pilot' ? 'pilot_form_error' : 'contact_form_error', { status: 0 });
      } finally {
        button.disabled = false;
        button.textContent = button.dataset.label ?? 'Send';
      }
    });
  });
}
