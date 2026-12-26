import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Crumb } from '@/lib/types';
import { Heading, type HeadingLayout } from '@/components/ui/Heading';

export function Breadcrumbs({ items, tone = 'default' }: { items: Crumb[]; tone?: 'default' | 'light' }) {
  return (
    <nav aria-label="Breadcrumb" className={`crumbs${tone === 'light' ? ' crumbs--light' : ''}`}>
      <ol>
        {items.map((c, i) => (
          <li key={i}>
            {c.href && i < items.length - 1 ? (
              <Link href={c.href}>{c.label}</Link>
            ) : (
              <span aria-current="page">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Generic inner-page hero (Typography System: hero heading, H1). */
export function PageHero({
  eyebrow,
  title,
  intro,
  crumbs,
  tone = 'light',
}: {
  eyebrow: string;
  title: string;
  intro?: string | string[];
  crumbs?: Crumb[];
  aside?: ReactNode;
  tone?: 'light' | 'dark';
  size?: 'lg' | 'xl';
}) {
  return (
    <section className={`page-hero page-hero--${tone}`} aria-labelledby="page-title">
      <div className="container">
        {crumbs && <Breadcrumbs items={crumbs} tone={tone === 'dark' ? 'light' : 'default'} />}
        <Heading id="page-title" label={eyebrow} title={title} intro={intro} layout="hero" dark={tone === 'dark'} />
      </div>
    </section>
  );
}

export function SectionHead({
  id,
  eyebrow,
  title,
  intro,
  link,
  tone,
  layout = 'stack',
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: string | string[];
  link?: ReactNode;
  tone?: 'light';
  layout?: HeadingLayout;
}) {
  return <Heading id={id} label={eyebrow} title={title} intro={intro} layout={layout} dark={tone === 'light'} action={link} />;
}
