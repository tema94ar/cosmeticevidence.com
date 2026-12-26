/**
 * Exports the approved static content (lib/content) as starter content for WordPress:
 *   wordpress/plugins/ce-headless/data/seed.json   (Tools → Cosmetic Evidence → Import, or `wp ce seed`)
 *   wordpress/plugins/ce-headless/data/icons.json  (icon choices in the admin)
 *
 * Usage: npm run export:wp
 */
import fs from 'node:fs';
import path from 'node:path';
import type { ArticleBlock } from '@/lib/types';
import { home } from '@/lib/content/home';
import { site } from '@/lib/content/site';
import { disciplines, formats } from '@/lib/content/taxonomy';
import { articles } from '@/lib/content/articles';
import { issues } from '@/lib/content/issues';
import { ads } from '@/lib/content/ads';
import { aboutPage, archivePage, journalPage, partnersPage, topicPage, topicsPage } from '@/lib/content/pages';
import { ceIconIds } from '@/lib/icons';

const root = process.env.PROJECT_ROOT ?? path.resolve(__dirname, '..');
const out = path.join(root, 'wordpress/plugins/ce-headless/data');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** ArticleBlock[] → Gutenberg block markup (editable in the WordPress block editor). */
function toGutenberg(blocks: ArticleBlock[] | undefined): string {
  if (!blocks) return '';
  const p = (t: string) => `<!-- wp:paragraph -->\n<p>${esc(t)}</p>\n<!-- /wp:paragraph -->`;
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'h2':
          return `<!-- wp:heading -->\n<h2 class="wp-block-heading" id="${b.id}">${esc(b.text)}</h2>\n<!-- /wp:heading -->`;
        case 'h3':
          return `<!-- wp:heading {"level":3} -->\n<h3 class="wp-block-heading">${esc(b.text)}</h3>\n<!-- /wp:heading -->`;
        case 'quote':
          return `<!-- wp:quote -->\n<blockquote class="wp-block-quote">${p(b.text)}</blockquote>\n<!-- /wp:quote -->`;
        case 'list': {
          const tag = b.ordered ? 'ol' : 'ul';
          const items = b.items.map((t) => `<!-- wp:list-item -->\n<li>${esc(t)}</li>\n<!-- /wp:list-item -->`).join('\n');
          return `<!-- wp:list${b.ordered ? ' {"ordered":true}' : ''} -->\n<${tag} class="wp-block-list">${items}</${tag}>\n<!-- /wp:list -->`;
        }
        case 'image':
          return ''; // images are uploaded in the media library
        default:
          return p(b.text);
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

const slugFromHref = (href: string) => href.split('/').pop() ?? '';

const { items: featured, ...articlesBlock } = home.articles;
const { items: _editions, ...editionsBlock } = home.editions;

const seed = {
  version: 1,
  exported: new Date().toISOString(),
  formats,
  disciplines,
  issues,
  articles: articles.map((a) => ({ ...a, html: toGutenberg(a.body), body: undefined })),
  options: {
    site,
    home: {
      ...home,
      articles: { ...articlesBlock, articleSlugs: featured.map((a) => slugFromHref(a.href)) },
      editions: editionsBlock,
    },
    ads: { slots: Object.values(ads) },
    pages: {
      archive: archivePage,
      journal: journalPage,
      topics: topicsPage,
      topic: topicPage,
      about: aboutPage,
      partners: partnersPage,
    },
    forms: {
      settings: {
        recipients: [],
        fromName: 'Cosmetic Evidence Magazine',
        autoReply: false,
        replyText:
          'Thank you for your message. We have received it and will reply within two working days.\n\nCOSMETIC EVIDENCE MAGAZINE',
      },
    },
  },
};

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'seed.json'), JSON.stringify(seed, null, 2) + '\n');
fs.writeFileSync(path.join(out, 'icons.json'), JSON.stringify([...ceIconIds]) + '\n');
// Test fixture: original body blocks, to check the editor HTML → blocks conversion round-trips.
const fixtures = path.join(root, 'wordpress/tests/fixtures');
fs.mkdirSync(fixtures, { recursive: true });
fs.writeFileSync(
  path.join(fixtures, 'bodies.json'),
  JSON.stringify(Object.fromEntries(articles.filter((a) => a.body).map((a) => [a.slug, a.body])), null, 1) + '\n',
);
console.log(`seed.json: ${seed.articles.length} articles, ${issues.length} issues, ${disciplines.length} disciplines, ${formats.length} formats`);
