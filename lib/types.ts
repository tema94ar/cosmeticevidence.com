/**
 * Content types. Structure mirrors the future ACF field groups in WordPress,
 * so in stage 2 only lib/api.ts changes — components stay the same.
 *
 * Text fields marked "rich title" support *asterisks* for the italic serif accent:
 *   "Where science drives *evidence.*"
 */

export type LinkT = { label: string; href: string };

export type CoverVariant = 'dark' | 'light' | 'violet';
export type ArtVariant = 'petri' | 'flow' | 'wave' | 'chart' | 'shield' | 'jar' | 'sun' | 'bubbles' | 'lines' | 'bars';

export type Cover = {
  variant: CoverVariant;
  number: string; // "Nº 01"
  kicker: string; // "Science / Innovation"
  title: string; // rich title
  text: string;
  date: string; // "Q2 2027"
  tags: string; // "Testing · Methods · Claims"
};

export type Seo = {
  title: string;
  description: string;
  ogImage?: string;
  noindex?: boolean;
};

export type HeroBlock = {
  eyebrow: string;
  title: string; // rich title
  text: string;
  primary: LinkT;
  secondary: LinkT;
  meta?: string[];
  cover: Cover;
  badge: { label: string; value: string; caption: string };
};

export type IssueSpotlightBlock = {
  eyebrow: string;
  title: string;
  intro?: string;
  allLink: LinkT;
  cover: Cover;
  kicker: string;
  heading: string; // rich title
  text: string[]; // paragraphs
  facts: { label: string; value: string }[];
  primary: LinkT;
  secondary: LinkT;
};

export type Article = {
  category: string;
  categoryIcon?: IconName;
  format?: string;
  readTime: string;
  title: string;
  excerpt: string;
  href: string;
  art: ArtVariant;
  image?: { src: string; alt: string }; // from CMS in stage 2
};

export type ArticlesBlock = {
  eyebrow: string;
  title: string;
  intro: string;
  items: Article[];
  more: LinkT;
};

export type EditionItem = {
  cover: Cover;
  meta: string;
  title: string;
  caption: string;
  href: string;
  quarter?: string; // "Q2"
  status?: string; // "In development · 2027"
  cta?: string; // "Explore the issue" | "View planned edition"
};

export type EditionsBlock = {
  eyebrow: string;
  title: string[]; // lines
  intro: string[]; // paragraphs
  items: EditionItem[];
  notice?: { label: string; text: string };
};

export type NewsletterBlock = {
  eyebrow: string;
  title: string;
  text: string;
  placeholder: string;
  button: string;
  note: string;
};

export type HeadData = { eyebrow: string; title: string; intro?: string };

export type HomePage = {
  seo: Seo;
  hero: HeroBlock;
  stats: Stat[];
  statsNote?: string;
  spotlight: IssueSpotlightBlock;
  articles: ArticlesBlock;
  scope: HeadData;
  formats: HeadData;
  events: HeadData & { cta: LinkT; items: EventItem[] };
  editions: EditionsBlock;
  newsletter: NewsletterBlock;
};

export type SiteSettings = {
  nav: LinkT[];
  headerCta: LinkT;
  footer: {
    tagline: string;
    text: string;
    columns: { title: string; links: LinkT[] }[];
    copyright: string;
    disclaimer: string;
  };
};

/* ---------- Inner pages ---------- */

export type Crumb = { label: string; href?: string };

export type IconName = import('@/lib/icons').CeIconId;

/** Editorial discipline (8). WP: taxonomy "discipline" + ACF fields. */
export type Discipline = {
  slug: string;
  number: number;
  title: string;
  icon: IconName;
  tagline: string; // "The foundations of reliable evidence."
  scope: string; // editorial scope paragraph
  seo?: Seo;
};

/** Editorial format (4). WP: taxonomy "format". */
export type Format = {
  slug: string;
  title: string;
  icon: IconName;
  tagline: string; // "In-depth thematic coverage"
};

/** Reserved advertising space. WP: options page (ads), one entry per code. */
export type AdSlotData = {
  code: string; // "HP-01"
  width: number;
  height: number;
  title: string;
  caption: string;
  /** Sold banner (WP: Advertising spaces → Banner). Without it the placeholder is shown. */
  creative?: { src: string; alt: string; href: string };
};

export type EventItem = {
  year: string;
  city: string;
  region: string; // "Industry events · Europe"
  theme: string;
  name: string;
  date: string;
  place: string;
  href: string;
  color: string;
};

export type Stat = { value: string; label: string; icon?: IconName };

export type ArticleBlock =
  | { type: 'h2'; id: string; text: string }
  | { type: 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'image'; src: string; alt: string; width?: number; height?: number; caption?: string };

/** WP: post type "article". */
export type ArticleFull = {
  slug: string;
  discipline: string; // Discipline.slug
  format: string; // Format.slug
  issue: string; // Issue.id
  title: string;
  excerpt: string;
  lead: string;
  readTime: string;
  art: ArtVariant;
  image?: { src: string; alt: string };
  body?: ArticleBlock[];
  references?: LinkT[];
  date?: string; // ISO, from WP
  seo?: Seo;
};

/** WP: post type "issue". */
export type Issue = {
  id: string; // "01"
  year: string;
  quarter: string; // "Q2"
  cover: Cover;
  title: string; // rich title
  cardTitle: string;
  caption: string;
  text: string;
  facts: { label: string; value: string }[];
  contents: string[]; // article slugs
  contentsIntro: string;
  statement: { title: string; text: string };
  status: string; // "In development" | "Planned"
  seo?: Seo;
};

export type PageHeroData = {
  eyebrow: string;
  title: string; // rich title
  intro: string;
};

/* ---------- Page builder (standard pages created in WordPress) ---------- */

export type BuilderSection =
  | { layout: 'hero'; eyebrow: string; title: string; intro: string[]; tone: string }
  | { layout: 'text'; eyebrow: string; title: string; text: string[]; arrangement: string; link?: LinkT }
  | { layout: 'richtext'; content: string }
  | {
      layout: 'cards';
      eyebrow: string;
      title: string;
      intro?: string;
      items: { icon?: IconName; title: string; text?: string; href?: string }[];
    }
  | { layout: 'pillars'; eyebrow: string; title: string; items: { label: string; title: string; text: string }[] }
  | { layout: 'stats'; items: Stat[]; note?: string }
  | { layout: 'cta'; eyebrow: string; title: string; text?: string; primary: LinkT; secondary?: LinkT }
  | { layout: 'disciplines'; eyebrow: string; title: string; intro?: string }
  | { layout: 'articles'; eyebrow: string; title: string; articleSlugs: string[] }
  | { layout: 'ad'; code: string }
  | { layout: 'newsletter'; show: boolean };

export type BuilderPage = {
  path: string;
  title: string;
  seo: Seo;
  sections: BuilderSection[];
};
