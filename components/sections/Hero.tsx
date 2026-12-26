import type { HeroBlock } from '@/lib/types';
import { Button } from '@/components/ui';
import { Heading } from '@/components/ui/Heading';
import { IssueCover } from '@/components/art/IssueCover';

export function Hero({ data }: { data: HeroBlock }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__content">
          <Heading id="hero-title" label={data.eyebrow} title={data.title} intro={data.text} layout="hero" />
          <div className="btn-row">
            <Button href={data.primary.href} variant="primary">
              {data.primary.label}
            </Button>
            <Button href={data.secondary.href} variant="secondary" icon="down">
              {data.secondary.label}
            </Button>
          </div>
          {data.meta && data.meta.length > 0 && (
            <ul className="hero__meta">
              {data.meta.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="hero__visual">
          <IssueCover cover={data.cover} size="lg" className="hero__cover" />
          <div className="hero__badge">
            <span className="hero__badge-label">{data.badge.label}</span>
            <span className="hero__badge-value">{data.badge.value}</span>
            <span className="hero__badge-caption">{data.badge.caption}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
