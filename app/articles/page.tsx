import type { Metadata } from 'next';
import { getPageTexts } from '@/lib/api';
import { loadJournal } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { JournalView } from '@/components/views/ArticlesViews';


export async function generateMetadata(): Promise<Metadata> {
  const { journal: page } = await getPageTexts();
  return toMetadata(page.seo, {
    title: 'Articles',
    description: 'The editorial library: scientific reviews, methodological analysis, case studies and expert perspectives.',
  });
}

export default async function Page() {
  return <JournalView {...await loadJournal()} />;
}
