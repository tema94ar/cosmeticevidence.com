import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAds, getArticles, getBuilderPage, getBuilderPaths, getCardMapper, getDisciplines, getHomePage } from '@/lib/api';
import { toMetadata } from '@/lib/seo';
import { BuilderView } from '@/components/views/BuilderView';

/** Standard pages created in WordPress (e.g. /privacy-policy, /contact). */
type Props = { params: Promise<{ path: string[] }> };

export const dynamicParams = false; // static build: new content arrives with the rebuild triggered by WordPress

/** Placeholder keeps the static export valid while no pages exist yet (renders 404). */
const EMPTY = '__no-pages';

export async function generateStaticParams() {
  const paths = await getBuilderPaths();
  return (paths.length ? paths : [EMPTY]).map((p) => ({ path: p.split('/') }));
}

async function load(params: Props['params']) {
  const { path } = await params;
  if (path[0] === EMPTY) return undefined;
  return getBuilderPage(path.map(decodeURIComponent).join('/'));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await load(params);
  if (!page) return {};
  return toMetadata(page.seo, { title: page.title });
}

export default async function Page({ params }: Props) {
  const page = await load(params);
  if (!page) notFound();
  const [home, disciplines, all, ads, toCard] = await Promise.all([
    getHomePage(),
    getDisciplines(),
    getArticles(),
    getAds(),
    getCardMapper(),
  ]);
  const wanted = new Set(page.sections.flatMap((s) => (s.layout === 'articles' ? s.articleSlugs : [])));
  return (
    <BuilderView
      title={page.title}
      sections={page.sections}
      disciplines={disciplines}
      articles={Object.fromEntries(all.filter((a) => wanted.has(a.slug)).map((a) => [a.slug, toCard(a)]))}
      ads={Object.fromEntries(ads.map((a) => [a.code, a]))}
      newsletter={home.newsletter}
    />
  );
}
