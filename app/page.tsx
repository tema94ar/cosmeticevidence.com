import type { Metadata } from 'next';
import { getHomePage } from '@/lib/api';
import { loadHome } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { HomeView } from '@/components/HomeView';


export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getHomePage();
  return toMetadata(seo, { title: 'Cosmetic Evidence Magazine', absolute: true });
}

export default async function HomePage() {
  return <HomeView {...await loadHome()} />;
}
