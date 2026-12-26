import Link from 'next/link';
import type {
  AdSlotData,
  Article,
  Discipline,
  EditionItem,
  EditionsBlock,
  Format,
  HeadData,
  Issue,
  NewsletterBlock,
  PageHeroData,
} from '@/lib/types';
import { Button, IconArrow } from '@/components/ui';
import { Heading } from '@/components/ui/Heading';
import { IssueCover } from '@/components/art/IssueCover';
import { EditionCard, EditionCards } from '@/components/cards';
import { Explorer } from '@/components/forms/Explorer';
import { PageHero, SectionHead } from '@/components/sections/PageHero';
import { EditionsHead } from '@/components/sections/Editions';
import { FormatsSection, ScopeSection } from '@/components/sections/Scope';
import { Newsletter } from '@/components/sections/Newsletter';
import { AdSlot } from '@/components/blocks';
import { Icon } from '@/components/ui/Icon';

/* ---------- /issues ---------- */

export function IssuesArchiveView({
  hero,
  editions,
  issues,
  scope,
  formatsHead,
  disciplines,
  formats,
  ads,
  newsletter,
}: {
  hero: PageHeroData;
  editions: EditionsBlock;
  issues: Issue[];
  scope: HeadData;
  formatsHead: HeadData;
  disciplines: Discipline[];
  formats: Format[];
  ads: { partner: AdSlotData; issue: AdSlotData };
  newsletter: NewsletterBlock;
}) {
  const years = Array.from(new Set(issues.map((i) => i.year)));
  return (
    <>
      <PageHero {...hero} />
      <AdSlot ad={ads.partner} />
      <section className="section section--tight-top" aria-label="Editions">
        <div className="container">
          <Explorer
            filters={[
              {
                name: 'year',
                label: 'Filter editions by year',
                type: 'chips',
                allLabel: 'All editions',
                allIcon: 'archive',
                options: years.map((y) => ({ value: y, label: y })),
              },
            ]}
            countLabel={['edition', 'editions']}
            emptyText="No editions match this filter."
            header={<EditionsHead data={editions} />}
            listClassName="editions editions--3"
            itemClassName="edition"
            items={issues.map((i, n) => ({
              id: i.id,
              facets: { year: [i.year] },
              text: `${i.cardTitle} ${i.cover.kicker}`,
              node: <EditionCard e={editions.items[n]} />,
            }))}
          />
        </div>
      </section>
      <AdSlot ad={ads.issue} />
      <ScopeSection head={scope} items={disciplines} />
      <FormatsSection head={formatsHead} items={formats} />
      <Newsletter data={newsletter} />
    </>
  );
}

/* ---------- /issues/[id] ---------- */

export function IssueView({
  issue,
  contents,
  others,
  ads,
  newsletter,
}: {
  issue: Issue;
  contents: Article[];
  others: EditionItem[];
  ads: { partner: AdSlotData; issue: AdSlotData };
  newsletter: NewsletterBlock;
}) {
  return (
    <>
      <section className="issue-hero" aria-labelledby="page-title">
        <div className="container">
          <div className="issue-hero__grid">
            <div className="issue-hero__cover">
              <IssueCover cover={issue.cover} size="md" />
            </div>
            <div className="issue-hero__content">
              <Heading
                id="page-title"
                label={`Issue N° ${issue.id} — ${issue.quarter} ${issue.year}`}
                title={issue.title}
                intro={issue.text}
                layout="issue"
              />
              <dl className="facts">
                {issue.facts.map((f) => (
                  <div key={f.label} className="facts__row">
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="btn-row">
                <Button href="#newsletter" variant="primary">
                  Register for this issue
                </Button>
                <Button href="/issues" variant="secondary" icon="back">
                  All issues
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AdSlot ad={ads.partner} />

      <section className="section section--tight-top" aria-labelledby="contents-title">
        <div className="container">
          <SectionHead
            id="contents-title"
            eyebrow="In this edition"
            title="The contents."
            intro={issue.contentsIntro}
          />
          <ol className="contents">
            {contents.map((a, n) => (
              <li key={a.href}>
                <Link href={a.href} className="contents__item">
                  <span className="contents__num">{String(n + 1).padStart(2, '0')}</span>
                  <span className="contents__body">
                    <span className="contents__cat">
                      {a.categoryIcon && <Icon name={a.categoryIcon} size={18} />}
                      {a.category}
                      {a.format && <span className="contents__format"> · {a.format}</span>}
                    </span>
                    <span className="contents__title">{a.title}</span>
                  </span>
                  <IconArrow className="contents__icon" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <AdSlot ad={ads.issue} />

      <section className="section section--muted" aria-labelledby="more-title">
        <div className="container">
          <div className="statement">
            <p className="statement__title">{issue.statement.title}</p>
            <p className="statement__text">{issue.statement.text}</p>
          </div>
          <SectionHead id="more-title" eyebrow="More from the collection" title="Continue exploring." />
          <EditionCards items={others} />
        </div>
      </section>

      <Newsletter data={newsletter} />
    </>
  );
}
