import type { NextConfig } from 'next';

/**
 * Two deploy modes:
 *   STATIC_EXPORT=1  → plain HTML files in out/ for the PHP hosting (dhosting): no Node.js on the server.
 *                      WordPress triggers a rebuild (GitHub Actions) on every save.
 *   default          → Node.js / Vercel with ISR and the /api routes (files named route.dynamic.ts).
 */
const isStatic = process.env.STATIC_EXPORT === '1';

function mediaHosts(): { protocol: 'https' | 'http'; hostname: string; pathname: string }[] {
  const urls = [process.env.WP_MEDIA_URL, process.env.WP_API_URL].filter(Boolean) as string[];
  const hosts = new Map<string, { protocol: 'https' | 'http'; hostname: string; pathname: string }>();
  for (const u of urls) {
    try {
      const { protocol, hostname } = new URL(u);
      hosts.set(hostname, { protocol: protocol === 'http:' ? 'http' : 'https', hostname, pathname: '/**' });
    } catch {
      /* ignore malformed env */
    }
  }
  return [...hosts.values()];
}

const nextConfig: NextConfig = isStatic
  ? {
      output: 'export',
      trailingSlash: true, // /articles/slug/ → articles/slug/index.html (Apache serves it directly)
      pageExtensions: ['tsx', 'ts'], // API routes (route.dynamic.ts) are not part of a static build
      // No image server on PHP hosting: WordPress generates the sizes / WebP, the browser lazy-loads.
      images: { unoptimized: true },
    }
  : {
      pageExtensions: ['tsx', 'ts', 'dynamic.ts'],
      images: {
        formats: ['image/avif', 'image/webp'],
        remotePatterns: mediaHosts(),
      },
    };

export default nextConfig;
