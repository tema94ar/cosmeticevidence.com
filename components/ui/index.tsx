import Image from 'next/image';
import Link from 'next/link';
import { Icon as CeIcon } from '@/components/ui/Icon';
import type { ReactNode } from 'react';

/** Renders "*text*" fragments as the italic serif accent. */
export function RichTitle({ text }: { text: string }) {
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('*') && p.endsWith('*') ? (
          <em key={i} className="accent">
            {p.slice(1, -1)}
          </em>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

export function Eyebrow({
  children,
  note,
  tone = 'default',
}: {
  children: ReactNode;
  note?: string;
  tone?: 'default' | 'light';
}) {
  return (
    <p className={`eyebrow${tone === 'light' ? ' eyebrow--light' : ''}`}>
      <span className="eyebrow__line" aria-hidden="true" />
      <span className="eyebrow__text">{children}</span>
      {note && <span className="eyebrow__note">{note}</span>}
    </p>
  );
}

/**
 * Direction rule (Button & Interaction System 1.0):
 *  arrow  → internal navigation        down   ↓ same-page scroll
 *  back   ← return to parent list      external ↗ leaves the site
 *  chevron ⌄ expand / disclosure
 */
type Icon = 'arrow' | 'down' | 'back' | 'external' | 'arrow-up-right' | 'chevron-down';

export function IconArrow({ type = 'arrow', className, size = 18 }: { type?: Icon; className?: string; size?: number }) {
  const name = type === 'external' || type === 'arrow-up-right' ? 'arrow-up-right' : type === 'chevron-down' ? 'chevron-down' : 'arrow-right';
  const dir = type === 'down' ? ' icon--down' : type === 'back' ? ' icon--back' : '';
  return <CeIcon name={name} size={size} className={`icon${dir} ${className ?? ''}`} />;
}

/** Action button. primary = main action, secondary = alternative, commercial = partner entry only. */
export function Button({
  href,
  children,
  variant = 'primary',
  icon = 'arrow',
}: {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'commercial';
  icon?: Icon | null;
}) {
  const back = icon === 'back';
  return (
    <Link href={href} className={`btn btn--${variant}${back ? ' btn--back' : ''}`}>
      {back && <IconArrow type="back" />}
      <span>{children}</span>
      {icon && !back && <IconArrow type={icon} />}
    </Link>
  );
}

/** Text link (internal →, or same-page ↓ / return ←). */
export function TextLink({
  href,
  children,
  tone = 'default',
  icon = 'arrow',
}: {
  href: string;
  children: ReactNode;
  tone?: 'default' | 'light';
  icon?: 'arrow' | 'down' | 'back';
}) {
  const back = icon === 'back';
  return (
    <Link href={href} className={`text-link${tone === 'light' ? ' text-link--light' : ''}${back ? ' text-link--back' : ''}`}>
      {back && <IconArrow type="back" />}
      <span>{children}</span>
      {!back && <IconArrow type={icon} />}
    </Link>
  );
}

/** External link ↗ (new tab). `underline` for sources / references. */
export function ExternalLink({
  href,
  children,
  label,
  underline = false,
}: {
  href: string;
  children: ReactNode;
  label?: string;
  underline?: boolean;
}) {
  return (
    <a
      href={href}
      className={`text-link text-link--external${underline ? ' text-link--underline' : ''}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span>{children}</span>
      <span className="sr-only">{label ? ` ${label}` : ''} (opens in a new tab)</span>
      <IconArrow type="external" />
    </a>
  );
}

export function Logo({ tone = 'dark', priority = false }: { tone?: 'dark' | 'light'; priority?: boolean }) {
  return (
    <Image
      src={tone === 'light' ? '/logo-white.png' : '/logo.png'}
      alt="Cosmetic Evidence Magazine"
      width={640}
      height={248}
      priority={priority}
      sizes="200px"
      className={`logo logo--${tone}`}
    />
  );
}
