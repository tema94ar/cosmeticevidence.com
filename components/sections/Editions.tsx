import type { EditionsBlock } from '@/lib/types';
import { Heading } from '@/components/ui/Heading';
import { EditionCards } from '@/components/cards';

export function EditionsHead({ data }: { data: EditionsBlock }) {
  return <Heading id="editions-title" label={data.eyebrow} title={data.title.join(' ')} intro={data.intro} layout="split" />;
}

export function Editions({ data, className = '' }: { data: EditionsBlock; className?: string }) {
  return (
    <section className={`section ${className}`} aria-labelledby="editions-title">
      <div className="container">
        <EditionsHead data={data} />
        <EditionCards items={data.items} />

        {data.notice && (
          <p className="notice">
            <strong>{data.notice.label}</strong> {data.notice.text}
          </p>
        )}
      </div>
    </section>
  );
}
