import Link from 'next/link';
import Image from 'next/image';
import type { Article, EditionItem } from '@/lib/types';
import { IconArrow } from '@/components/ui';
import { Icon } from '@/components/ui/Icon';
import { ArticleArt } from '@/components/art/ArticleArt';
import { IssueCover } from '@/components/art/IssueCover';

export function ArticleCard({ a, headingLevel = 3 }: { a: Article; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <>
      <div className="card__media">
        {a.image ? (
          <Image src={a.image.src} alt={a.image.alt} fill sizes="(max-width: 768px) 100vw, 33vw" />
        ) : (
          <ArticleArt variant={a.art} />
        )}
      </div>
      <p className="card__meta">
        <span className="card__cat">{a.category}</span>
        <span className="card__time">
          <Icon name="clock" size={16} />
          {a.readTime}
        </span>
      </p>
      <H className="card__title">
        <Link href={a.href} className="card__link">
          {a.title}
        </Link>
      </H>
      <p className="card__excerpt">{a.excerpt}</p>
      <span className="card__more" aria-hidden="true">
        Read the story <IconArrow />
      </span>
    </>
  );
}

export function ArticleCards({ items }: { items: Article[] }) {
  return (
    <ul className="cards">
      {items.map((a) => (
        <li key={a.href} className="card">
          <ArticleCard a={a} />
        </li>
      ))}
    </ul>
  );
}

export type { EditionItem };

export function EditionCard({ e }: { e: EditionItem }) {
  return (
    <>
      <IssueCover cover={e.cover} size="sm" decorative />
      <p className="edition__meta">
        <span>{e.meta}</span>
      </p>
      <h3 className="edition__title">
        <Link href={e.href} className="edition__link">
          {e.title}
        </Link>
      </h3>
      <p className="edition__caption">{e.caption}</p>
      {e.cta && (
        <span className="edition__cta text-link" aria-hidden="true">
          <span>{e.cta}</span>
          <IconArrow />
        </span>
      )}
      {e.quarter && (
        <p className="edition__status">
          <span className="edition__q">{e.quarter}</span>
          <span className="edition__state">{e.status}</span>
        </p>
      )}
    </>
  );
}

export function EditionCards({ items }: { items: EditionItem[] }) {
  return (
    <ul className={`editions editions--${items.length}`}>
      {items.map((e) => (
        <li key={e.href} className="edition">
          <EditionCard e={e} />
        </li>
      ))}
    </ul>
  );
}

/** Bordered preview card used on discipline pages. */
export function BoxedArticleCard({ a }: { a: Article }) {
  return (
    <article className="bcard">
      <div className="bcard__media">
        <ArticleArt variant={a.art} />
      </div>
      <div className="bcard__body">
        <p className="bcard__cat">{a.category}</p>
        <p className="bcard__format">
          {a.format ? `Editorial preview · ${a.format}` : 'Editorial preview'}
        </p>
        <h3 className="bcard__title">
          <Link href={a.href} className="card__link">
            {a.title}
          </Link>
        </h3>
        <p className="bcard__excerpt">{a.excerpt}</p>
        <span className="bcard__more" aria-hidden="true">
          View editorial concept <IconArrow />
        </span>
      </div>
    </article>
  );
}
