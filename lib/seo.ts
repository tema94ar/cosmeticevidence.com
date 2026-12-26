import type { Metadata } from 'next';
import type { Seo } from '@/lib/types';

/** Strips the *accent* markers used in rich titles. */
export const plain = (s: string) => s.replace(/\*/g, '').trim();

/**
 * Per-page SEO from WordPress (title, description, social image, noindex) with fallbacks
 * from the page content, so empty SEO fields never produce empty tags.
 */
export function toMetadata(
  seo: Seo | undefined,
  fallback: { title: string; description?: string; image?: string; type?: 'website' | 'article'; absolute?: boolean },
): Metadata {
  const title = plain(seo?.title || fallback.title);
  const description = plain(seo?.description || fallback.description || '');
  const image = seo?.ogImage || fallback.image;
  return {
    title: fallback.absolute ? { absolute: title } : title,
    description: description || undefined,
    openGraph: {
      type: fallback.type ?? 'website',
      title,
      description: description || undefined,
      images: image ? [image] : undefined,
    },
    robots: seo?.noindex ? { index: false, follow: true } : undefined,
  };
}
