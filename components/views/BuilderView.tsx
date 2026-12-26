import Link from 'next/link';
import type { AdSlotData, Article, BuilderSection, Discipline, NewsletterBlock } from '@/lib/types';
import { Button } from '@/components/ui';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';
import { PageHero } from '@/components/sections/PageHero';
import { ScopeSection } from '@/components/sections/Scope';
import { Newsletter } from '@/components/sections/Newsletter';
import { AdSlot, Stats } from '@/components/blocks';
import { ArticleCards } from '@/components/cards';
import { Pillars, Split } from '@/components/views/StaticViews';

/**
 * Standard pages the client builds in WordPress (Pages → Page sections).
 * Every section reuses an existing component, so new pages follow the design system.
 */
export function BuilderView({
  title,
  sections,
  disciplines,
  articles,
  ads,
  newsletter,
}: {
  title: string;
  sections: BuilderSection[];
  disciplines: Discipline[];
  articles: Record<string, Article>;
  ads: Record<string, AdSlotData>;
  newsletter: NewsletterBlock;
}) {
  const hasHero = sections.some((s) => s.layout === 'hero');
  return (
    <>
      {!hasHero && <PageHero eyebrow="" title={title} crumbs={[{ label: 'Home', href: '/' }, { label: title }]} />}
      {sections.map((s, i) => {
        const id = `s${i}-title`;
        const muted = i % 2 === 1 ? ' section--muted' : '';
        switch (s.layout) {
          case 'hero':
            return (
              <PageHero
                key={i}
                eyebrow={s.eyebrow}
                title={s.title || title}
                intro={s.intro}
                tone={s.tone === 'dark' ? 'dark' : 'light'}
                crumbs={[{ label: 'Home', href: '/' }, { label: title }]}
              />
            );
          case 'text':
            return s.arrangement === 'split' ? (
              <Split key={i} id={id} className={muted} eyebrow={s.eyebrow} title={s.title} text={s.text} link={s.link} />
            ) : (
              <section key={i} className={`section${muted}`} aria-labelledby={id}>
                <div className="container">
                  <Heading id={id} label={s.eyebrow} title={s.title} intro={s.text} />
                  {s.link && (
                    <div className="section-foot section-foot--tight">
                      <Button href={s.link.href} variant="secondary">
                        {s.link.label}
                      </Button>
                    </div>
                  )}
                </div>
              </section>
            );
          case 'richtext':
            return (
              <section key={i} className="section">
                <div className="container">
                  {/* Sanitised in WordPress (wp_kses_post). */}
                  <div className="prose prose--page" dangerouslySetInnerHTML={{ __html: s.content }} />
                </div>
              </section>
            );
          case 'cards':
            return (
              <section key={i} className={`section${muted}`} aria-labelledby={id}>
                <div className="container">
                  <Heading id={id} label={s.eyebrow} title={s.title} intro={s.intro} />
                  <ul className="ce-grid">
                    {s.items.map((c, j) => {
                      const inner = (
                        <>
                          {c.icon && (
                            <span className="ce-card__top">
                              <Icon name={c.icon} size={32} className="ce-card__icon" />
                            </span>
                          )}
                          <span className="ce-card__copy">
                            <span className="ce-card__title">{c.title}</span>
                            {c.text && <span className="ce-card__text">{c.text}</span>}
                          </span>
                          {c.href && <Icon name="arrow-right" size={18} className="ce-card__arrow" />}
                        </>
                      );
                      return (
                        <li key={j}>
                          {c.href ? (
                            <Link href={c.href} className="ce-card ce-card--editorial ce-card--action">
                              {inner}
                            </Link>
                          ) : (
                            <div className="ce-card ce-card--reader">{inner}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>
            );
          case 'pillars':
            return (
              <section key={i} className={`section${muted}`} aria-labelledby={id}>
                <div className="container">
                  <Pillars id={id} data={s} />
                </div>
              </section>
            );
          case 'stats':
            return (
              <section key={i} className="section section--muted section--numbers">
                <div className="container">
                  <Stats items={s.items} note={s.note} />
                </div>
              </section>
            );
          case 'cta':
            return (
              <section key={i} className="section section--dark section--ink ce-on-dark" aria-labelledby={id}>
                <div className="container">
                  <Heading id={id} label={s.eyebrow} title={s.title} intro={s.text} dark />
                  <div className="btn-row">
                    <Button href={s.primary.href}>{s.primary.label}</Button>
                    {s.secondary && (
                      <Button href={s.secondary.href} variant="secondary">
                        {s.secondary.label}
                      </Button>
                    )}
                  </div>
                </div>
              </section>
            );
          case 'disciplines':
            return (
              <ScopeSection key={i} id={id} head={{ eyebrow: s.eyebrow, title: s.title, intro: s.intro }} items={disciplines} />
            );
          case 'articles': {
            const items = s.articleSlugs.map((slug) => articles[slug]).filter((a): a is Article => a !== undefined);
            return items.length ? (
              <section key={i} className={`section${muted}`} aria-labelledby={id}>
                <div className="container">
                  <Heading id={id} label={s.eyebrow} title={s.title} />
                  <ArticleCards items={items} />
                </div>
              </section>
            ) : null;
          }
          case 'ad':
            return ads[s.code] ? <AdSlot key={i} ad={ads[s.code]} /> : null;
          case 'newsletter':
            return s.show ? <Newsletter key={i} data={newsletter} /> : null;
          default:
            return null;
        }
      })}
    </>
  );
}
