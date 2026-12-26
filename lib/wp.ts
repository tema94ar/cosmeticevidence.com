/**
 * WordPress client (stage 2). Server-side only (route handlers, server components).
 *
 *   WP_API_URL=https://cms.example.com/wp-json/ce/v1
 *
 * Every response is cached by Next.js (ISR) and tagged "wp"; WordPress calls
 * /api/revalidate on save, so edits appear within seconds. REVALIDATE_SECONDS is
 * only a safety net in case a webhook is missed.
 */

const BASE = process.env.WP_API_URL?.replace(/\/+$/, '') ?? '';
export const REVALIDATE_SECONDS = Number(process.env.REVALIDATE_SECONDS ?? 3600);
export const WP_TAG = 'wp';

export const wpEnabled = BASE !== '';

export class WpError extends Error {}

/** GET a ce/v1 endpoint. Returns `null` on 404. */
export async function wpGet<T>(path: string): Promise<T | null> {
  if (!wpEnabled) throw new WpError('WP_API_URL is not set');
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: 'application/json' },
    next: { revalidate: REVALIDATE_SECONDS, tags: [WP_TAG] },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new WpError(`WordPress ${path}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** POST to a ce/v1 endpoint (forms). Never cached. */
export async function wpPost(path: string, body: unknown, headers: Record<string, string> = {}) {
  if (!wpEnabled) throw new WpError('WP_API_URL is not set');
  return fetch(`${BASE}${path}`, {
    method: 'POST',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}
