import { NextResponse, type NextRequest } from 'next/server';
import { wpEnabled, wpPost } from '@/lib/wp';
import { SHARED_SECRET } from '@/lib/secret';

/**
 * Form proxy: browser → /api/forms/{form} → WordPress /ce/v1/forms/{form}.
 * Keeps the CMS address private and forwards the visitor IP (for rate limiting and
 * Turnstile) with the shared secret, so WordPress can trust it.
 * Validation, spam protection, storage and email happen in WordPress.
 */
const FORMS = new Set(['enquiry', 'newsletter', 'bid', 'book-call', 'become-client']);

export async function POST(req: NextRequest, { params }: { params: Promise<{ form: string }> }) {
  const { form } = await params;
  if (!FORMS.has(form)) return NextResponse.json({ ok: false }, { status: 404 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Invalid request.' }, { status: 400 });
  }
  if (!body || typeof body !== 'object' || JSON.stringify(body).length > 20_000) {
    return NextResponse.json({ ok: false, message: 'Invalid request.' }, { status: 400 });
  }

  if (!wpEnabled) {
    // Markup stage / local preview without WordPress: accept, nothing is sent.
    return NextResponse.json({ ok: true, preview: true });
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? req.headers.get('x-real-ip') ?? '';
  try {
    const res = await wpPost(`/forms/${form}`, body, {
      'x-ce-secret': SHARED_SECRET,
      'x-ce-client-ip': ip,
    });
    const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    return NextResponse.json(
      res.ok ? { ok: true } : { ok: false, errors: data.errors, message: data.message },
      { status: res.status },
    );
  } catch {
    return NextResponse.json(
      { ok: false, message: 'The form could not be sent. Please try again in a moment.' },
      { status: 502 },
    );
  }
}
