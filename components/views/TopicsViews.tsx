import Link from 'next/link';
import type { AdSlotData, Article, Discipline, Format, HeadData, NewsletterBlock, PageHeroData } from '@/lib/types';
import { Button, IconArrow, TextLink } from '@/components/ui';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';
import { ResponsiveDetails } from '@/components/forms/ResponsiveDetails';
import { ArticleCards, BoxedArticleCard } from '@/components/cards';
import { PageHero } from '@/components/sections/PageHero';
import { FormatsSection, ScopeSection } from '@/components/sections/Scope';
import { Newsletter } from '@/components/sections/Newsletter';
import { AdSlot, Head } from '@/components/blocks';

/* ---------- /topics ---------- */

export function TopicsView({
  hero,
  map,
  formatsHead,
  preview,
  disciplines,
  formats,
  featured,
  ad,
  newsletter,
}: {
  hero: PageHeroData;
  map: HeadData;
  formatsHead: HeadData;
  preview: HeadData;
  disciplines: Discipline[];
  formats: Format[];
  featured: Article[];
  ad: AdSlotData;
  newsletter: NewsletterBlock;
}) {
  return (
    <>
      <PageHero {...hero} size="xl" />
      <ScopeSection head={map} items={disciplines} id="map-title" className="section--tight-top" />
      <AdSlot ad={ad} />
      <FormatsSection head={formatsHead} items={formats} taglines />
      <section className="section section--muted" aria-labelledby="preview-title">
        <div className="container">
          <Head id="preview-title" data={preview} />
          <ArticleCards items={featured} />
          <div className="section-foot">
            <Button href="/articles" variant="secondary">
              All articles &amp; series
            </Button>
          </div>
        </div>
      </section>
      <Newsletter data={newsletter} />
    </>
  );
}

/* ---------- /topics/[slug] ---------- */

export function TopicView({
  discipline,
  disciplines,
  articles,
  texts,
  ad,
  newsletter,
}: {
  discipline: Discipline;
  disciplines: Discipline[];
  articles: Article[];
  texts: { sidebar: string; scopeEyebrow: string; preview: HeadData };
  ad: AdSlotData;
  newsletter: NewsletterBlock;
}) {
  return (
    <>
      <section className="topic-hero" aria-labelledby="page-title">
        <div className="container">
          <div className="topic-hero__row">
            <span className="topic-hero__icon">
              <Icon name={discipline.icon} size={52} />
            </span>
            <Heading id="page-title" label="Editorial topic" title={discipline.title} intro={discipline.tagline} layout="hero" />
          </div>
        </div>
      </section>

      <div className="container topic-layout">
        <nav className="topic-nav" aria-label={texts.sidebar}>
          <ResponsiveDetails className="topic-nav__details ce-disclosure">
            <summary className="topic-nav__title">
              <span>{texts.sidebar}</span>
              <IconArrow type="chevron-down" className="topic-nav__chevron" />
            </summary>
            <ol>
              {disciplines.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/topics/${d.slug}`}
                    className={d.slug === discipline.slug ? 'is-active' : undefined}
                    aria-current={d.slug === discipline.slug ? 'page' : undefined}
                  >
                    <Icon name={d.icon} size={18} />
                    {d.title}
                  </Link>
                </li>
              ))}
            </ol>
          </ResponsiveDetails>
          <TextLink href="/topics" icon="back">
            All topics
          </TextLink>
        </nav>

        <div className="topic-main">
          <section aria-labelledby="scope-title" className="topic-scope">
            <Heading id="scope-title" label={texts.scopeEyebrow} title={discipline.tagline} intro={discipline.scope} />
          </section>

          <AdSlot ad={ad} className="ad-band--inline" />

          <section aria-labelledby="preview-title" className="topic-preview">
            <Head id="preview-title" data={texts.preview} />
            {articles.length > 0 ? (
              <ul className="bcards">
                {articles.map((a) => (
                  <li key={a.href} className="card">
                    <BoxedArticleCard a={a} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-note">Articles for this discipline are being prepared for the 2027 editions.</p>
            )}
          </section>
        </div>
      </div>

      <Newsletter data={newsletter} />
    </>
  );
}
