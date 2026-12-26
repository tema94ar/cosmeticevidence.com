import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDisciplines } from '@/lib/api';
import { loadTopic } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { TopicView } from '@/components/views/TopicsViews';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false; // static build: new content arrives with the rebuild triggered by WordPress

export async function generateStaticParams() {
  return (await getDisciplines()).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await loadTopic((await params).slug);
  if (!data) return {};
  return toMetadata(data.discipline.seo, { title: data.discipline.title, description: data.discipline.scope });
}

export default async function Page({ params }: Props) {
  const data = await loadTopic((await params).slug);
  if (!data) notFound();
  return <TopicView {...data} />;
}
