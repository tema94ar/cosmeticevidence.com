import type { ArticlesBlock } from '@/lib/types';
import { Button } from '@/components/ui';
import { Heading } from '@/components/ui/Heading';
import { ArticleCards } from '@/components/cards';

export function ArticlesGrid({ data }: { data: ArticlesBlock }) {
  return (
    <section className="section section--muted" aria-labelledby="articles-title">
      <div className="container">
        <Heading id="articles-title" label={data.eyebrow} title={data.title} intro={data.intro} />
        <ArticleCards items={data.items} />
        <div className="section-foot">
          <Button href={data.more.href} variant="secondary">
            {data.more.label}
          </Button>
        </div>
      </div>
    </section>
  );
}
