import { createHash, timingSafeEqual } from 'node:crypto';

/** Shared secret between WordPress (CE_SECRET) and Next.js (WP_SHARED_SECRET). */
export const SHARED_SECRET = process.env.WP_SHARED_SECRET ?? '';

export function secretMatches(given: string | null): boolean {
  if (!SHARED_SECRET || !given) return false;
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(SHARED_SECRET).digest();
  return timingSafeEqual(a, b);
}
