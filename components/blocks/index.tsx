import Image from 'next/image';
import Link from 'next/link';
import type { AdSlotData, Discipline, EventItem, Format, HeadData, IconName, Stat } from '@/lib/types';
import { ExternalLink, IconArrow, RichTitle } from '@/components/ui';
import { Icon } from '@/components/ui/Icon';
import { Heading, type HeadingLayout } from '@/components/ui/Heading';

/* ---------- Reserved advertising space ---------- */

export function AdSlot({ ad, className = '' }: { ad: AdSlotData; className?: string }) {
  return (
    <div className={`ad-band ${className}`}>
      <div className="container">
        <aside className="ad" aria-label={`Advertisement: ${ad.creative?.alt || ad.title}`} style={{ maxWidth: ad.width }}>
          <div className="ad__head">
            <span>Advertisement</span>
            {!ad.creative && (
              <span>
                {ad.code} · {ad.width} × {ad.height} px
              </span>
            )}
          </div>
          {ad.creative ? (
            <a
              href={ad.creative.href || undefined}
              className="ad__box ad__box--creative"
              style={{ aspectRatio: `${ad.width} / ${ad.height}` }}
              target="_blank"
              rel="sponsored noopener"
            >
              <Image src={ad.creative.src} alt={ad.creative.alt} fill sizes={`(max-width: ${ad.width}px) 100vw, ${ad.width}px`} />
            </a>
          ) : (
            <div className="ad__box" style={{ aspectRatio: `${ad.width} / ${ad.height}` }}>
              <span className="ad__kicker">Reserved advertising space</span>
              <span className="ad__title">{ad.title}</span>
              <span className="ad__caption">{ad.caption} · Placeholder only</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

/* ---------- Heading block (Typography System 1.0) ---------- */

export function Head({
  id,
  data,
  link,
  layout = 'stack',
  tone,
}: {
  id: string;
  data: HeadData & { intro2?: string };
  link?: React.ReactNode;
  layout?: HeadingLayout;
  tone?: 'light';
}) {
  return (
    <Heading
      id={id}
      label={data.eyebrow}
      title={data.title}
      intro={data.intro ? (data.intro2 ? [data.intro, data.intro2] : data.intro) : undefined}
      layout={layout}
      dark={tone === 'light'}
      action={link}
    />
  );
}

/* ---------- Magazine metrics (information, not interactive) ---------- */

export function Stats({ items, note }: { items: Stat[]; note?: string }) {
  return (
    <div className="ce-metrics-wrap">
      <ul className="ce-metrics">
        {items.map((s) => (
          <li key={s.label} className="ce-metric">
            <span className="ce-metric__value">
              {s.value}
              {s.icon && <Icon name={s.icon} size={28} />}
            </span>
            <span className="ce-metric__label">{s.label}</span>
          </li>
        ))}
      </ul>
      {note && <p className="ce-metric-note">{note}</p>}
    </div>
  );
}

/* ---------- Topic (discipline) cards: one link per card, internal → ---------- */

export function DisciplineCards({ items, active }: { items: Discipline[]; active?: string }) {
  return (
    <ul className="ce-grid">
      {items.map((d) => (
        <li key={d.slug}>
          <Link
            href={`/topics/${d.slug}`}
            className="ce-card ce-card--editorial"
            aria-current={active === d.slug ? 'page' : undefined}
          >
            <span className="ce-card__top">
              <Icon name={d.icon} size={38} className="ce-card__icon" />
              <IconArrow className="ce-card__arrow" />
            </span>
            <span className="ce-card__copy">
              <span className="ce-card__title">{d.title}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Format cards (light violet) → articles filtered by format ---------- */

export function FormatCards({ items, taglines = false }: { items: Format[]; taglines?: boolean }) {
  return (
    <ul className="ce-grid">
      {items.map((f) => (
        <li key={f.slug}>
          <Link href={`/articles#format-${f.slug}`} className="ce-card ce-card--format">
            <span className="ce-card__top">
              <Icon name={f.icon} size={34} className="ce-card__icon" />
              <IconArrow className="ce-card__arrow" />
            </span>
            <span className="ce-card__copy">
              <span className="ce-card__title">{f.title}</span>
              {taglines && <span className="ce-card__text">{f.tagline}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Readership cards (dark, information only) ---------- */

export function ReaderCards({ items }: { items: { icon: IconName; title: string }[] }) {
  return (
    <ul className="ce-grid">
      {items.map((a) => (
        <li key={a.title} className="ce-card ce-card--reader">
          <span className="ce-card__top">
            <Icon name={a.icon} size={32} className="ce-card__icon" />
          </span>
          <span className="ce-card__copy">
            <span className="ce-card__title">{a.title}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Industry events ---------- */

export function EventCards({ items }: { items: EventItem[] }) {
  return (
    <ul className="events">
      {items.map((e) => (
        <li key={e.name} className="event">
          <div className="event__visual" style={{ backgroundColor: e.color }} aria-hidden="true">
            <svg viewBox="0 0 240 120" preserveAspectRatio="xMidYMid slice">
              <g fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="0.8">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ellipse key={i} cx="190" cy="60" rx={18 + i * 9} ry={30 + i * 6} transform={`rotate(${-20 + i * 8} 190 60)`} />
                ))}
              </g>
            </svg>
            <span className="event__region">{e.region}</span>
            <span className="event__year">{e.year}</span>
            <span className="event__city">{e.city}</span>
            <span className="event__theme">{e.theme}</span>
          </div>
          <div className="event__body">
            <p className="event__label">Advertisement · Example</p>
            <h3 className="event__name">{e.name}</h3>
            <p className="event__meta">
              <Icon name="calendar" size={18} />
              {e.date}
            </p>
            <p className="event__meta">
              <Icon name="location" size={18} />
              {e.place}
            </p>
            <div className="event__link">
              <ExternalLink href={e.href} label={`for ${e.name}`}>
                Visit event website
              </ExternalLink>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
