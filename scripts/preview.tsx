/**
 * Static multi-page preview (no Next.js needed): renders the same views to HTML files.
 * Not part of the app. Usage: PROJECT_ROOT=... node preview.cjs <outDir>
 */
import fs from 'node:fs';
import path from 'node:path';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HomeView } from '@/components/HomeView';
import { IssueView, IssuesArchiveView } from '@/components/views/IssuesViews';
import { ArticleView, JournalView } from '@/components/views/ArticlesViews';
import { TopicView, TopicsView } from '@/components/views/TopicsViews';
import { AboutView, PartnersView } from '@/components/views/StaticViews';
import * as L from '@/lib/loaders';
import { site } from '@/lib/content/site';
import { issues } from '@/lib/content/issues';
import { articles } from '@/lib/content/articles';
import { disciplines } from '@/lib/content/taxonomy';

const root = process.env.PROJECT_ROOT ?? path.resolve(__dirname, '..');
const out = process.argv[2] ?? path.join(root, 'preview');
const css = fs.readFileSync(path.join(root, 'app/globals.css'), 'utf8');
const script = fs.readFileSync(path.join(root, 'scripts/preview-client.js'), 'utf8');

const fileFor = (route: string) => (route === '/' ? 'index.html' : route.replace(/^\//, '').replace(/\//g, '-') + '.html');

function page(route: string, title: string, view: ReactElement) {
  (globalThis as { __PATH__?: string }).__PATH__ = route;
  let body = renderToStaticMarkup(
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header settings={site} />
      <main id="main" tabIndex={-1}>
        {view}
      </main>
      <Footer settings={site} />
    </>,
  );
  // internal links -> preview files
  body = body.replace(/href="(\/[^"#]*)?(#[^"]*)?"/g, (m, p: string | undefined, hash: string | undefined) =>
    p ? `href="${fileFor(p)}${hash ?? ''}"` : m,
  );
  body = body.replace(/src="\/(logo[\w-]*\.png)"/g, 'src="$1"');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<style>
:root{--font-sans:'Lato';--font-serif:'Instrument Serif';}
${css}
</style>
</head>
<body>
${body}
<script>${script}</script>
</body>
</html>`;
  fs.writeFileSync(path.join(out, fileFor(route)), html);
  return fileFor(route);
}

async function main() {
  fs.mkdirSync(out, { recursive: true });
  for (const f of ['logo.png', 'logo-white.png', 'logo-mono-white.png']) {
    fs.copyFileSync(path.join(root, 'public', f), path.join(out, f));
  }
  const files: string[] = [];
  files.push(page('/', 'Cosmetic Evidence Magazine', <HomeView {...await L.loadHome()} />));
  files.push(page('/issues', 'Issues — Cosmetic Evidence', <IssuesArchiveView {...await L.loadIssues()} />));
  for (const i of issues) {
    files.push(page(`/issues/${i.id}`, `Issue ${i.id} — Cosmetic Evidence`, <IssueView {...(await L.loadIssue(i.id))!} />));
  }
  files.push(page('/articles', 'Articles — Cosmetic Evidence', <JournalView {...await L.loadJournal()} />));
  for (const a of articles) {
    files.push(page(`/articles/${a.slug}`, `${a.title} — Cosmetic Evidence`, <ArticleView {...(await L.loadArticle(a.slug))!} />));
  }
  files.push(page('/topics', 'Topics — Cosmetic Evidence', <TopicsView {...await L.loadTopics()} />));
  for (const d of disciplines) {
    files.push(page(`/topics/${d.slug}`, `${d.title} — Cosmetic Evidence`, <TopicView {...(await L.loadTopic(d.slug))!} />));
  }
  files.push(page('/about', 'About — Cosmetic Evidence', <AboutView {...await L.loadAbout()} />));
  files.push(page('/partners', 'For partners — Cosmetic Evidence', <PartnersView {...await L.loadPartners()} />));
  console.log('pages', files.length);
}

main();
