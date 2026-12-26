import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { secretMatches } from '@/lib/secret';

/**
 * Called by WordPress (plugin ce-headless) after every save:
 *   POST /api/revalidate   header x-ce-secret: <WP_SHARED_SECRET>
 * The site is small, so the whole cache is refreshed; the next visit renders fresh pages.
 */
export async function POST(req: NextRequest) {
  if (!secretMatches(req.headers.get('x-ce-secret'))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true, revalidated: true, now: Date.now() });
}
