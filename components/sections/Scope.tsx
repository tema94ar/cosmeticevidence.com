import type { Discipline, EventItem, Format, HeadData, LinkT } from '@/lib/types';
import { TextLink } from '@/components/ui';
import { DisciplineCards, EventCards, FormatCards, Head } from '@/components/blocks';

/** "Editorial scope": eight discipline tiles. */
export function ScopeSection({
  head,
  items,
  id = 'scope-title',
  anchor,
  link,
  className = '',
}: {
  head: HeadData;
  items: Discipline[];
  id?: string;
  anchor?: string;
  link?: LinkT;
  className?: string;
}) {
  return (
    <section id={anchor} className={`section section--soft ${className}`} aria-labelledby={id}>
      <div className="container">
        <Head id={id} data={head} />
        <DisciplineCards items={items} />
        {link && (
          <div className="section-foot section-foot--tight">
            <TextLink href={link.href}>{link.label}</TextLink>
          </div>
        )}
      </div>
    </section>
  );
}

/** "Editorial formats": four format cards. */
export function FormatsSection({
  head,
  items,
  taglines = false,
  id = 'formats-title',
  className = '',
}: {
  head: HeadData;
  items: Format[];
  taglines?: boolean;
  id?: string;
  className?: string;
}) {
  return (
    <section className={`section section--soft section--formats ${className}`} aria-labelledby={id}>
      <div className="container">
        <Head id={id} data={head} />
        <FormatCards items={items} taglines={taglines} />
      </div>
    </section>
  );
}

export function EventsSection({ data }: { data: HeadData & { cta: LinkT; items: EventItem[] } }) {
  return (
    <section className="section section--events" aria-labelledby="events-title">
      <div className="container">
        <Head id="events-title" data={data} link={<TextLink href={data.cta.href}>{data.cta.label}</TextLink>} />
        <EventCards items={data.items} />
      </div>
    </section>
  );
}
