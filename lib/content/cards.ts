import type { Article, ArticleFull, Discipline, EditionItem, Format, Issue } from '@/lib/types';
import { disciplines as staticDisciplines, formats as staticFormats } from '@/lib/content/taxonomy';

/** Card mapper bound to a set of disciplines / formats (static or from WordPress). */
export function makeToCard(disciplines: Discipline[], formats: Format[]) {
  return (a: ArticleFull): Article => {
    const d = disciplines.find((x) => x.slug === a.discipline);
    return {
      category: d?.title ?? '',
      categoryIcon: d?.icon,
      format: formats.find((f) => f.slug === a.format)?.title,
      readTime: a.readTime,
      title: a.title,
      excerpt: a.excerpt,
      href: `/articles/${a.slug}`,
      art: a.art,
      image: a.image,
    };
  };
}

/** Maps a full article to the card shape used in grids (static taxonomy). */
export const toCard = makeToCard(staticDisciplines, staticFormats);

export function editionFor(i: Issue): EditionItem {
  return {
    cover: i.cover,
    meta: `Issue ${i.id} · ${i.quarter} ${i.year}`,
    title: i.cardTitle,
    caption: i.caption,
    href: `/issues/${i.id}`,
    quarter: i.quarter,
    status: `${i.status} · ${i.year}`,
    cta: i.status === 'Planned' ? 'View planned edition' : 'Explore the issue',
  };
}
