'use client';

export type SubmitResult = { ok: true } | { ok: false; errors?: Record<string, string>; message?: string };

/**
 * Where forms are sent:
 *   static build (dhosting) → WordPress directly: NEXT_PUBLIC_FORMS_URL=https://cms…/wp-json/ce/v1/forms
 *   Node / Vercel           → the Next.js proxy /api/forms (→ WordPress)
 */
const FORMS_URL = (process.env.NEXT_PUBLIC_FORMS_URL ?? '/api/forms').replace(/\/+$/, '');

export async function submitForm(form: string, data: Record<string, string>): Promise<SubmitResult> {
  try {
    const res = await fetch(`${FORMS_URL}/${form}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const json = (await res.json().catch(() => ({}))) as Partial<SubmitResult> & { errors?: Record<string, string> };
    if (res.ok) return { ok: true };
    return {
      ok: false,
      errors: json.errors,
      message:
        (json as { message?: string }).message ??
        (res.status === 429 ? 'Too many attempts. Please try again later.' : 'Something went wrong. Please try again.'),
    };
  } catch {
    return { ok: false, message: 'No connection. Please check your network and try again.' };
  }
}

/** FormData → plain object of strings. */
export function formValues(form: HTMLFormElement): Record<string, string> {
  const out: Record<string, string> = {};
  new FormData(form).forEach((v, k) => {
    if (typeof v === 'string') out[k === 'cf-turnstile-response' ? 'turnstileToken' : k] = v;
  });
  return out;
}
