import { ceIcons, type CeIconId } from '@/lib/icons';

/**
 * Client icon library (COSMETIC EVIDENCE Icon Library Final v2.1).
 * Inline SVG with currentColor, so colour follows CSS. Decorative by default (aria-hidden);
 * icon-only controls must carry their own accessible name.
 */
export function Icon({
  name,
  size = 24,
  className = '',
}: {
  name: CeIconId;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={`ce-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      // Trusted, build-time asset from lib/icons.ts (generated from the client's SVG sources).
      dangerouslySetInnerHTML={{ __html: ceIcons[name] }}
    />
  );
}
