import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getIssues } from '@/lib/api';
import { loadIssue } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { IssueView } from '@/components/views/IssuesViews';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false; // static build: new content arrives with the rebuild triggered by WordPress

export async function generateStaticParams() {
  return (await getIssues()).map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await loadIssue((await params).id);
  if (!data) return {};
  return toMetadata(data.issue.seo, { title: `Issue ${data.issue.id} — ${data.issue.cardTitle}`, description: data.issue.text });
}

export default async function Page({ params }: Props) {
  const data = await loadIssue((await params).id);
  if (!data) notFound();
  return <IssueView {...data} />;
}
