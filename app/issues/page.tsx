import type { Metadata } from 'next';
import { getPageTexts } from '@/lib/api';
import { loadIssues } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { IssuesArchiveView } from '@/components/views/IssuesViews';


export async function generateMetadata(): Promise<Metadata> {
  const { archive: page } = await getPageTexts();
  return toMetadata(page.seo, {
    title: 'Issues',
    description: 'The quarterly archive of COSMETIC EVIDENCE editions.',
  });
}

export default async function Page() {
  return <IssuesArchiveView {...await loadIssues()} />;
}
