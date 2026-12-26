import type { AdSlotData, Discipline, IconName, NewsletterBlock } from '@/lib/types';
import type { aboutPage, partnersPage } from '@/lib/content/pages';
import { IconArrow, TextLink } from '@/components/ui';
import { Heading } from '@/components/ui/Heading';
import { Icon } from '@/components/ui/Icon';
import { PageHero } from '@/components/sections/PageHero';
import { ScopeSection } from '@/components/sections/Scope';
import { Newsletter } from '@/components/sections/Newsletter';
import { AdFormatCards, EnquiryForm, EnquiryProvider, TopicSelector } from '@/components/forms/PartnersEnquiry';
import { Head, ReaderCards, Stats } from '@/components/blocks';

export function Pillars({
  data,
  id,
}: {
  data: { eyebrow: string; title: string; items: { label: string; title: string; text: string }[] };
  id: string;
}) {
  return (
    <>
      <Head id={id} data={data} />
      <ul className="pillars">
        {data.items.map((p) => (
          <li key={p.label} className="pillar">
            <p className="pillar__label">{p.label}</p>
            <h3 className="pillar__title">{p.title}</h3>
            <p className="pillar__text">{p.text}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Two-column block: big title left, paragraphs right. */
export function Split({
  id,
  eyebrow,
  title,
  text,
  link,
  icon,
  className = '',
}: {
  id: string;
  eyebrow: string;
  title: string;
  text: string[];
  link?: { label: string; href: string };
  icon?: IconName;
  className?: string;
}) {
  return (
    <section className={`section ${className}`} aria-labelledby={id}>
      <div className="container">
        {icon && <Icon name={icon} size={52} className="split__icon" />}
        <Heading id={id} label={eyebrow} title={title} intro={text} layout="split" className="ce-heading--flush" />
        {link && (
          <div className="split__link">
            <TextLink href={link.href}>{link.label}</TextLink>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- /about ---------- */

export function AboutView({
  data,
  disciplines,
  newsletter,
}: {
  data: typeof aboutPage;
  disciplines: Discipline[];
  newsletter: NewsletterBlock;
}) {
  return (
    <>
      <PageHero eyebrow={data.hero.eyebrow} title={data.hero.title} intro={data.hero.intro} />

      <Split id="purpose-title" className="section--muted" {...data.purpose} />

      <ScopeSection
        head={data.scope}
        items={disciplines}
        id="about-scope-title"
        link={data.scope.link}
        className="section--white"
      />

      <section className="section section--muted" aria-labelledby="principles-title">
        <div className="container">
          <Pillars data={data.principles} id="principles-title" />
        </div>
      </section>

      <section className="section section--dark section--ink ce-on-dark" aria-labelledby="readers-title">
        <div className="container">
          <Heading
            id="readers-title"
            label={data.readership.eyebrow}
            title={data.readership.title.join(' ')}
            intro={data.readership.intro}
            dark
          />
          <ReaderCards items={data.readership.items} />
        </div>
      </section>

      <Split id="intl-title" icon="globe" {...data.international} />

      <section className="section section--muted section--numbers" aria-labelledby="numbers-title">
        <div className="container">
          <Heading label={<span id="numbers-title">{data.numbers.eyebrow}</span>} />
          <Stats items={data.numbers.items} note={data.numbers.note} />
        </div>
      </section>

      <Split id="integrity-title" {...data.integrity} />

      <Newsletter data={newsletter} />
    </>
  );
}

/* ---------- /partners ---------- */

export function PartnersView({
  data,
  disciplines,
  ads,
  newsletter,
}: {
  data: typeof partnersPage;
  disciplines: Discipline[];
  ads: AdSlotData[];
  newsletter: NewsletterBlock;
}) {
  return (
    <EnquiryProvider>
      <PageHero {...data.hero} size="xl" />

      <section className="section section--tight-top" aria-labelledby="formats-title">
        <div className="container">
          <Head
            id="formats-title"
            data={data.formats}
            link={
              <a href="#placement-map" className="text-link" data-open-details="placement-map">
                <span>{data.formats.mapLink}</span>
                <IconArrow type="down" />
              </a>
            }
          />
          <AdFormatCards items={data.formats.items} />

          <details className="placement-map ce-disclosure" id="placement-map">
            <summary>
              <span>{data.formats.mapTitle}</span>
              <IconArrow type="chevron-down" />
            </summary>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Code</th>
                    <th scope="col">Placement</th>
                    <th scope="col">Where</th>
                    <th scope="col">Size</th>
                  </tr>
                </thead>
                <tbody>
                  {ads.map((a) => (
                    <tr key={a.code}>
                      <td>{a.code}</td>
                      <td>{a.title}</td>
                      <td>{data.formats.mapPages[a.code]}</td>
                      <td className="nowrap">
                        {a.width} × {a.height} px
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <p className="caption">{data.mapNote}</p>
        </div>
      </section>

      <section className="section section--soft" id="topic-advertising" aria-labelledby="topic-ads-title" tabIndex={-1}>
        <div className="container">
          <Head id="topic-ads-title" data={data.topics} />
          <TopicSelector items={disciplines} />
          <div className="independence">
            <h3>{data.independence.title}</h3>
            <p>{data.independence.text}</p>
          </div>
        </div>
      </section>

      <section className="section section--muted" aria-labelledby="work-title">
        <div className="container work">
          <div>
            <Heading id="work-title" label={data.work.eyebrow} title={data.work.title} intro={data.work.note} />
            <ol className="work__list">
              {data.work.items.map((w, i) => (
                <li key={w}>
                  <span className="work__num">{String(i + 1).padStart(2, '0')}</span>
                  <span>{w}</span>
                </li>
              ))}
            </ol>
          </div>
          <EnquiryForm
            eyebrow={data.enquiry.eyebrow}
            title={data.enquiry.title}
            interests={[...data.formats.items.map((f) => f.title), data.enquiry.other]}
            disciplines={disciplines.map((d) => d.title)}
            button={data.enquiry.button}
            note={data.enquiry.note}
          />
        </div>
      </section>

      <Newsletter data={newsletter} />
    </EnquiryProvider>
  );
}
