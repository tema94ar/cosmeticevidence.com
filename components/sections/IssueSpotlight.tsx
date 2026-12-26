import type { IssueSpotlightBlock } from '@/lib/types';
import { Button, RichTitle, TextLink } from '@/components/ui';
import { Heading } from '@/components/ui/Heading';
import { IssueCover } from '@/components/art/IssueCover';

export function IssueSpotlight({ data }: { data: IssueSpotlightBlock }) {
  return (
    <section className="section" aria-labelledby="spotlight-title">
      <div className="container">
        <Heading
          id="spotlight-title"
          label={data.eyebrow}
          title={data.title}
          intro={data.intro}
          action={<TextLink href={data.allLink.href}>{data.allLink.label}</TextLink>}
        />

        <div className="spotlight">
          <div className="spotlight__cover">
            <IssueCover cover={data.cover} size="md" />
          </div>
          <div className="spotlight__content">
            <p className="kicker">{data.kicker}</p>
            <h3 className="spotlight__title">
              <RichTitle text={data.heading} />
            </h3>
            {data.text.map((t, i) => (
              <p key={i} className="spotlight__text">
                {t}
              </p>
            ))}
            <dl className="facts">
              {data.facts.map((f) => (
                <div key={f.label} className="facts__row">
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="btn-row">
              <Button href={data.primary.href} variant="primary">
                {data.primary.label}
              </Button>
              <Button href={data.secondary.href} variant="secondary" icon={data.secondary.href.startsWith("#") ? "down" : "arrow"}>
                {data.secondary.label}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
