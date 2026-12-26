/**
 * Data layer — the only place that knows where content comes from.
 *
 *   WP_API_URL set   → WordPress (plugin "ce-headless", REST namespace ce/v1), cached with ISR
 *   WP_API_URL empty → static content from lib/content (approved markup, offline preview)
 *
 * WordPress returns the same shapes as lib/types.ts, so components never change.
 */
import type {
  AdSlotData,
  ArticleFull,
  BuilderPage,
  Discipline,
  Format,
  HomePage,
  Issue,
  Seo,
  SiteSettings,
} from '@/lib/types';
import { wpEnabled, wpGet } from '@/lib/wp';
import { home as staticHome } from '@/lib/content/home';
import { site as staticSite } from '@/lib/content/site';
import { disciplines as staticDisciplines, formats as staticFormats } from '@/lib/content/taxonomy';
import { articles as staticArticles } from '@/lib/content/articles';
import { issues as staticIssues } from '@/lib/content/issues';
import { ads as staticAds } from '@/lib/content/ads';
import { aboutPage, archivePage, journalPage, partnersPage, topicPage, topicsPage } from '@/lib/content/pages';
import { editionFor, makeToCard } from '@/lib/content/cards';

export { wpEnabled };

/* ---------- Inner page texts ---------- */

type WithSeo<T> = T & { seo?: Seo };
export type PageTexts = {
  archive: WithSeo<typeof archivePage>;
  journal: WithSeo<typeof journalPage>;
  topics: WithSeo<typeof topicsPage>;
  topic: typeof topicPage;
  about: WithSeo<typeof aboutPage>;
  partners: WithSeo<typeof partnersPage>;
};

const staticPages: PageTexts = {
  archive: archivePage,
  journal: journalPage,
  topics: topicsPage,
  topic: topicPage,
  about: aboutPage,
  partners: partnersPage,
};

export async function getPageTexts(): Promise<PageTexts> {
  if (!wpEnabled) return staticPages;
  return (await wpGet<PageTexts>('/pages')) ?? staticPages;
}

/* ---------- Site & homepage ---------- */

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!wpEnabled) return staticSite;
  return (await wpGet<SiteSettings>('/site')) ?? staticSite;
}

type WpHome = Omit<HomePage, 'articles' | 'editions'> & {
  articles: Omit<HomePage['articles'], 'items'> & { articleSlugs: string[] };
  editions: Omit<HomePage['editions'], 'items'>;
};

export async function getHomePage(): Promise<HomePage> {
  if (!wpEnabled) return staticHome;
  const [home, articles, issues, disciplines, formats] = await Promise.all([
    wpGet<WpHome>('/home'),
    getArticles(),
    getIssues(),
    getDisciplines(),
    getFormats(),
  ]);
  if (!home) return staticHome;
  const toCard = makeToCard(disciplines, formats);
  const { articleSlugs, ...articlesBlock } = home.articles;
  return {
    ...home,
    articles: {
      ...articlesBlock,
      items: articleSlugs
        .map((slug) => articles.find((a) => a.slug === slug))
        .filter((a): a is ArticleFull => a !== undefined)
        .map(toCard),
    },
    editions: { ...home.editions, items: issues.map(editionFor) },
  };
}

/* ---------- Taxonomies ---------- */

export async function getDisciplines(): Promise<Discipline[]> {
  if (!wpEnabled) return staticDisciplines;
  return (await wpGet<Discipline[]>('/disciplines')) ?? [];
}

export async function getDiscipline(slug: string): Promise<Discipline | undefined> {
  return (await getDisciplines()).find((d) => d.slug === slug);
}

export async function getFormats(): Promise<Format[]> {
  if (!wpEnabled) return staticFormats;
  return (await wpGet<Format[]>('/formats')) ?? [];
}

/** Card mapper with the current disciplines / formats. */
export async function getCardMapper() {
  const [d, f] = await Promise.all([getDisciplines(), getFormats()]);
  return makeToCard(d, f);
}

/* ---------- Articles & issues ---------- */

export async function getArticles(filter?: { discipline?: string; issue?: string }): Promise<ArticleFull[]> {
  const all = wpEnabled ? ((await wpGet<ArticleFull[]>('/articles')) ?? []) : staticArticles;
  return all.filter(
    (a) =>
      (!filter?.discipline || a.discipline === filter.discipline) && (!filter?.issue || a.issue === filter.issue),
  );
}

export async function getArticle(slug: string): Promise<ArticleFull | undefined> {
  if (!wpEnabled) return staticArticles.find((a) => a.slug === slug);
  if (!/^[a-z0-9-]+$/.test(slug)) return undefined;
  return (await wpGet<ArticleFull>(`/articles/${slug}`)) ?? undefined;
}

export async function getIssues(): Promise<Issue[]> {
  if (!wpEnabled) return staticIssues;
  return (await wpGet<Issue[]>('/issues')) ?? [];
}

export async function getIssue(id: string): Promise<Issue | undefined> {
  return (await getIssues()).find((i) => i.id === id);
}

/* ---------- Advertising spaces ---------- */

async function adsMap(): Promise<Record<string, AdSlotData>> {
  if (!wpEnabled) return staticAds;
  return { ...staticAds, ...((await wpGet<Record<string, AdSlotData>>('/ads')) ?? {}) };
}

/** Advertising space; `title` overrides the default placeholder label (e.g. per issue or discipline). */
export async function getAd(code: string, title?: string): Promise<AdSlotData> {
  const ad = (await adsMap())[code] ?? { code, width: 970, height: 90, title: code, caption: '' };
  return { ...ad, ...(title && !ad.creative ? { title } : {}) };
}

export async function getAds(): Promise<AdSlotData[]> {
  return Object.values(await adsMap());
}

/* ---------- Page builder (standard pages created in WordPress) ---------- */

export async function getBuilderPaths(): Promise<string[]> {
  if (!wpEnabled) return [];
  return ((await wpGet<{ path: string }[]>('/builder-pages')) ?? []).map((p) => p.path);
}

export async function getBuilderPage(path: string): Promise<BuilderPage | undefined> {
  if (!wpEnabled) return undefined;
  if (!/^[a-z0-9\-/]+$/.test(path)) return undefined;
  return (await wpGet<BuilderPage>(`/builder-page?path=${encodeURIComponent(path)}`)) ?? undefined;
}
