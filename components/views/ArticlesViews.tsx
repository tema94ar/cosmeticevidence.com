import Link from 'next/link';
import Image from 'next/image';
import type { AdSlotData, Article, ArticleFull, Discipline, Format, Issue, NewsletterBlock, PageHeroData } from '@/lib/types';
import { ExternalLink, TextLink } from '@/components/ui';
import { TocNav } from '@/components/forms/TocNav';
import { Heading } from '@/components/ui/Heading';
import { ArticleArt } from '@/components/art/ArticleArt';
import { ArticleCard, ArticleCards } from '@/components/cards';
import { Explorer } from '@/components/forms/Explorer';
import { Breadcrumbs, PageHero, SectionHead } from '@/components/sections/PageHero';
import { AdSlot } from '@/components/blocks';
import { Icon } from '@/components/ui/Icon';
import { Newsletter } from '@/components/sections/Newsletter';

/* ---------- /articles ---------- */

export function JournalView({
  hero,
  disciplines,
  formats,
  issues,
  articles,
  cards,
  ad,
  newsletter,
}: {
  hero: PageHeroData;
  disciplines: Discipline[];
  formats: Format[];
  issues: Issue[];
  articles: ArticleFull[];
  cards: Article[];
  ad: AdSlotData;
  newsletter: NewsletterBlock;
}) {
  return (
    <>
      <PageHero {...hero} size="xl" />
      <AdSlot ad={ad} />
      <section className="section section--tight-top" aria-label="Articles">
        <div className="container">
          <Explorer
            search={{ placeholder: 'Search editorial concepts' }}
            filters={[
              {
                name: 'topic',
                label: 'Filter by topic',
                type: 'select',
                allLabel: 'All topics',
                options: disciplines.map((d) => ({ value: d.slug, label: d.title })),
              },
              {
                name: 'format',
                label: 'Filter by format',
                type: 'select',
                allLabel: 'All formats',
                options: formats.map((f) => ({ value: f.slug, label: f.title })),
              },
              {
                name: 'issue',
                label: 'Filter by issue',
                type: 'select',
                allLabel: 'All issues',
                options: issues.map((i) => ({ value: i.id, label: `Issue ${i.id} · ${i.quarter} ${i.year}` })),
              },
            ]}
            countLabel={['article', 'articles']}
            showCount
            clearLabel="Clear filters"
            emptyText="No matching articles. Try another topic, format or keyword."
            listClassName="cards"
            itemClassName="card"
            items={articles.map((a, n) => ({
              id: a.slug,
              facets: { topic: [a.discipline], format: [a.format], issue: [a.issue] },
              text: `${a.title} ${a.excerpt} ${cards[n].category} ${cards[n].format ?? ''}`,
              node: <ArticleCard a={cards[n]} headingLevel={2} />,
            }))}
          />
        </div>
      </section>
      <Newsletter data={newsletter} />
    </>
  );
}

/* ---------- /articles/[slug] ---------- */

export function ArticleView({
  article,
  section,
  format,
  issue,
  related,
  ad,
  newsletter,
}: {
  article: ArticleFull;
  section: Discipline;
  format?: Format;
  issue?: Issue;
  related: Article[];
  ad: AdSlotData;
  newsletter: NewsletterBlock;
}) {
  const toc = (article.body ?? []).filter((b): b is { type: 'h2'; id: string; text: string } => b.type === 'h2');
  return (
    <>
      <article className="article" aria-labelledby="page-title">
        <header className="article__head">
          <div className="container container--narrow">
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/' },
                { label: 'Articles', href: '/articles' },
                { label: section.title, href: `/topics/${section.slug}` },
              ]}
            />
            <Heading
              id="page-title"
              label={
                <>
                  <Link href={`/topics/${section.slug}`}>{section.title}</Link>
                  {format && (
                    <>
                      {' · '}
                      <Link href={`/articles#format-${format.slug}`}>{format.title}</Link>
                    </>
                  )}
                </>
              }
              title={article.title}
              intro={article.lead}
              layout="article"
            />
            <div className="article__meta">
              <span>Cosmetic Evidence</span>
              {issue && (
                <Link href={`/issues/${issue.id}`}>
                  Issue {issue.id} · {issue.quarter} {issue.year}
                </Link>
              )}
              <span className="article__meta-icon">
                <Icon name="clock" size={16} />
                {article.readTime}
              </span>
            </div>
          </div>
        </header>

        <div className="container">
          <div className="article__media">
            {article.image ? (
              <Image src={article.image.src} alt={article.image.alt} fill priority sizes="(max-width: 1280px) 100vw, 1192px" />
            ) : (
              <ArticleArt variant={article.art} />
            )}
          </div>
        </div>

        <div className="container article__layout">
          <aside className="article__aside">
            {toc.length > 0 && (
              <TocNav
                title="In this article"
                items={[
                  ...toc.map((h) => ({ id: h.id, text: h.text })),
                  ...(article.references ? [{ id: 'references', text: 'References' }] : []),
                ]}
              />
            )}
            {issue && (
              <TextLink href={`/issues/${issue.id}`}>
                Explore Issue {issue.id}
              </TextLink>
            )}
          </aside>

          <div className="prose">
            {article.body ? (
              article.body.map((b, i) => {
                switch (b.type) {
                  case 'h2':
                    return (
                      <h2 key={i} id={b.id}>
                        {b.text}
                      </h2>
                    );
                  case 'h3':
                    return <h3 key={i}>{b.text}</h3>;
                  case 'quote':
                    return (
                      <blockquote key={i}>
                        <p>{b.text}</p>
                      </blockquote>
                    );
                  case 'list': {
                    const L = b.ordered ? 'ol' : 'ul';
                    return (
                      <L key={i}>
                        {b.items.map((t, j) => (
                          <li key={j}>{t}</li>
                        ))}
                      </L>
                    );
                  }
                  case 'image':
                    return (
                      <figure key={i}>
                        <Image
                          src={b.src}
                          alt={b.alt}
                          width={b.width ?? 1600}
                          height={b.height ?? 900}
                          sizes="(max-width: 768px) 100vw, 760px"
                        />
                        {b.caption && <figcaption>{b.caption}</figcaption>}
                      </figure>
                    );
                  default:
                    return <p key={i}>{b.text}</p>;
                }
              })
            ) : (
              <>
                <p>{article.excerpt}</p>
                <p className="prose__soon">
                  The full article will be published in Issue {article.issue}. Subscribe to the editorial letter to
                  be notified on release.
                </p>
              </>
            )}

            {article.references && (
              <section className="refs" id="references" aria-labelledby="refs-title">
                <h2 id="refs-title" className="refs__title">
                  <Icon name="reference" size={20} />
                  References
                </h2>
                <ol>
                  {article.references.map((r) => (
                    <li key={r.href}>
                      <ExternalLink href={r.href} underline>
                        {r.label}
                      </ExternalLink>
                    </li>
                  ))}
                </ol>
              </section>
            )}

          </div>
        </div>
      </article>

      <AdSlot ad={ad} className="ad-band--article" />

      {related.length > 0 && (
        <section className="section section--muted" aria-labelledby="related-title">
          <div className="container">
            <SectionHead id="related-title" eyebrow="Continue reading" title="Related perspectives." />
            <ArticleCards items={related} />
          </div>
        </section>
      )}

      <Newsletter data={newsletter} />
    </>
  );
}
