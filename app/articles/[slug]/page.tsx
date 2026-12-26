import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticles } from '@/lib/api';
import { loadArticle } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { ArticleView } from '@/components/views/ArticlesViews';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false; // static build: new content arrives with the rebuild triggered by WordPress

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await loadArticle((await params).slug);
  if (!data) return {};
  const { article } = data;
  return toMetadata(article.seo, {
    title: article.title,
    description: article.excerpt,
    image: article.image?.src,
    type: 'article',
  });
}

export default async function Page({ params }: Props) {
  const data = await loadArticle((await params).slug);
  if (!data) notFound();
  return <ArticleView {...data} />;
}
