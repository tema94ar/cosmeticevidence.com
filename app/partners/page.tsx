import type { Metadata } from 'next';
import { getPageTexts } from '@/lib/api';
import { loadPartners } from '@/lib/loaders';
import { toMetadata } from '@/lib/seo';
import { PartnersView } from '@/components/views/StaticViews';


export async function generateMetadata(): Promise<Metadata> {
  const { partners: page } = await getPageTexts();
  return toMetadata(page.seo, {
    title: 'For partners',
    description: 'Advertising and partnership opportunities in COSMETIC EVIDENCE.',
  });
}

export default async function Page() {
  return <PartnersView {...await loadPartners()} />;
}
