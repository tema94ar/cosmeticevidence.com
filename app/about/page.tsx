import type { Metadata } from 'next';
import { getPageTexts } from '@/lib/api';
import { loadAbout } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { AboutView } from '@/components/views/StaticViews';


export async function generateMetadata(): Promise<Metadata> {
  const { about: page } = await getPageTexts();
  return toMetadata(page.seo, {
    title: 'About',
    description: 'COSMETIC EVIDENCE — an independent European B2B quarterly on cosmetic science and evidence.',
  });
}

export default async function Page() {
  return <AboutView {...await loadAbout()} />;
}
