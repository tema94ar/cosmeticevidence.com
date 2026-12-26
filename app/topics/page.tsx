import type { Metadata } from 'next';
import { getPageTexts } from '@/lib/api';
import { loadTopics } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { TopicsView } from '@/components/views/TopicsViews';


export async function generateMetadata(): Promise<Metadata> {
  const { topics: page } = await getPageTexts();
  return toMetadata(page.seo, {
    title: 'Topics',
    description: 'Eight editorial disciplines and four editorial formats covering cosmetic science, testing and claims.',
  });
}

export default async function Page() {
  return <TopicsView {...await loadTopics()} />;
}
