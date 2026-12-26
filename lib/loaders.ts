/**
 * Page loaders: assemble view props from the data layer.
 * Used by app/* routes (and the static preview), so pages and preview stay identical.
 */
import {
  getAd,
  getAds,
  getArticle,
  getArticles,
  getDiscipline,
  getDisciplines,
  getFormats,
  getHomePage,
  getIssue,
  getIssues,
  getCardMapper,
  getPageTexts,
} from '@/lib/api';
import { editionFor } from '@/lib/content/cards';

export async function loadHome() {
  const [data, disciplines, formats, top, partner, display] = await Promise.all([
    getHomePage(),
    getDisciplines(),
    getFormats(),
    getAd('HP-01'),
    getAd('HP-02'),
    getAd('HP-03'),
  ]);
  return { data, disciplines, formats, ads: { top, partner, display } };
}

export async function loadIssues() {
  const [home, issues, disciplines, formats, partner, pages] = await Promise.all([
    getHomePage(),
    getIssues(),
    getDisciplines(),
    getFormats(),
    getAd('HP-02'),
    getPageTexts(),
  ]);
  return {
    seo: pages.archive.seo,
    hero: pages.archive.hero,
    editions: home.editions,
    issues,
    scope: home.scope,
    formatsHead: home.formats,
    disciplines,
    formats,
    ads: {
      partner,
      issue: await getAd('IS-01', issues[0] ? `Issue ${issues[0].id} / ${issues[0].year} · Website partner` : undefined),
    },
    newsletter: home.newsletter,
  };
}

export async function loadIssue(id: string) {
  const [home, issue, issues, articles, partner, toCard] = await Promise.all([
    getHomePage(),
    getIssue(id),
    getIssues(),
    getArticles(),
    getAd('HP-02'),
    getCardMapper(),
  ]);
  if (!issue) return null;
  return {
    issue,
    contents: issue.contents
      .map((slug) => articles.find((a) => a.slug === slug))
      .filter((a) => a !== undefined)
      .map(toCard),
    others: issues.filter((i) => i.id !== id).map((i) => ({ ...editionFor(i), quarter: undefined, status: undefined })),
    ads: { partner, issue: await getAd('IS-01', `Issue ${issue.id} / ${issue.year} · Website partner`) },
    newsletter: home.newsletter,
  };
}

export async function loadJournal() {
  const [home, disciplines, formats, issues, articles, ad, toCard, pages] = await Promise.all([
    getHomePage(),
    getDisciplines(),
    getFormats(),
    getIssues(),
    getArticles(),
    getAd('AR-01'),
    getCardMapper(),
    getPageTexts(),
  ]);
  return {
    seo: pages.journal.seo,
    hero: pages.journal.hero,
    disciplines,
    formats,
    issues,
    articles,
    cards: articles.map(toCard),
    ad,
    newsletter: home.newsletter,
  };
}

export async function loadArticle(slug: string) {
  const article = await getArticle(slug);
  if (!article) return null;
  const [home, section, formats, issue, all, ad, toCard] = await Promise.all([
    getHomePage(),
    getDiscipline(article.discipline),
    getFormats(),
    getIssue(article.issue),
    getArticles(),
    getAd('AR-03'),
    getCardMapper(),
  ]);
  if (!section) return null;
  const same = all.filter((a) => a.slug !== slug && a.discipline === article.discipline);
  const rest = all.filter((a) => a.slug !== slug && a.discipline !== article.discipline && a.issue === article.issue);
  return {
    article,
    section,
    format: formats.find((f) => f.slug === article.format),
    issue,
    related: [...same, ...rest].slice(0, 3).map(toCard),
    ad,
    newsletter: home.newsletter,
  };
}

export async function loadTopics() {
  const [home, disciplines, formats, ad, pages] = await Promise.all([
    getHomePage(),
    getDisciplines(),
    getFormats(),
    getAd('TP-01'),
    getPageTexts(),
  ]);
  return {
    seo: pages.topics.seo,
    hero: pages.topics.hero,
    map: pages.topics.map,
    formatsHead: pages.topics.formats,
    preview: pages.topics.preview,
    disciplines,
    formats,
    featured: home.articles.items,
    ad,
    newsletter: home.newsletter,
  };
}

export async function loadTopic(slug: string) {
  const [home, discipline, disciplines, articles, toCard, pages] = await Promise.all([
    getHomePage(),
    getDiscipline(slug),
    getDisciplines(),
    getArticles({ discipline: slug }),
    getCardMapper(),
    getPageTexts(),
  ]);
  if (!discipline) return null;
  return {
    discipline,
    disciplines,
    articles: articles.map(toCard),
    texts: pages.topic,
    ad: await getAd('TP-02', `${discipline.title} · Topic advertiser`),
    newsletter: home.newsletter,
  };
}

export async function loadAbout() {
  const [home, disciplines, pages] = await Promise.all([getHomePage(), getDisciplines(), getPageTexts()]);
  return { data: pages.about, disciplines, newsletter: home.newsletter };
}

export async function loadPartners() {
  const [home, disciplines, ads, pages] = await Promise.all([getHomePage(), getDisciplines(), getAds(), getPageTexts()]);
  return { data: pages.partners, disciplines, ads, newsletter: home.newsletter };
}
