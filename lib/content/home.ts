import type { HomePage } from '@/lib/types';
import { cover01 as issue01, issues } from '@/lib/content/issues';
import { articleBySlug } from '@/lib/content/articles';
import { editionFor, toCard } from '@/lib/content/cards';

const featured = ['preservative-efficacy', 'evidence-behind-cosmetic-claim', 'stability-product-decision'].map((slug) =>
  toCard(articleBySlug(slug)!),
);

export const home: HomePage = {
  seo: {
    title: 'Cosmetic Evidence Magazine — The science behind cosmetic products',
    description:
      'The European quarterly exploring cosmetic science, testing, innovation and defensible evidence for R&D leaders, laboratories and product teams.',
  },
  hero: {
    eyebrow: 'Testing, methods & product claims',
    title: 'The science behind *cosmetic products.*',
    text: 'An international specialist publication dedicated to cosmetic research, testing methodologies, product safety, efficacy assessment and claims substantiation.',
    primary: { label: 'Explore the magazine', href: '/issues' },
    secondary: { label: 'Discover our editorial scope', href: '#editorial-scope' },
    cover: issue01,
    badge: { label: 'Inaugural issue', value: '01/03', caption: 'Q2 2027 · Launch edition' },
  },
  stats: [
    { value: '8', label: 'Editorial Disciplines', icon: 'editorial-disciplines' },
    { value: '100%', label: 'Focused on Cosmetic Science', icon: 'cosmetic-science' },
    { value: '10,000+', label: 'Distribution Contacts', icon: 'distribution-contacts' },
  ],
  statsNote: 'Distribution contacts refer to the planned contact database at launch, not verified readership or subscriber numbers.',

  spotlight: {
    eyebrow: 'Inaugural edition / Q2 2027',
    title: 'Introducing the first issue',
    intro:
      'Scientific evidence for cosmetic innovation. Explore how research, testing and validation inform cosmetic product development.',
    allLink: { label: 'View all issues', href: '/issues' },
    cover: issue01,
    kicker: 'Issue 01 · Q2 2027',
    heading: 'The evidence behind *innovation.*',
    text: [
      'How can the innovative properties of a cosmetic product be demonstrated scientifically? Which research methods provide relevant evidence, and how should their results be interpreted?',
      'Our inaugural edition will examine the relationship between ingredient innovation, formulation research, experimental design, product performance and the substantiation of cosmetic claims.',
    ],
    facts: [
      { label: 'Quarterly focus', value: 'Scientific evidence for cosmetic innovation' },
      { label: 'Featured topics', value: 'Formulation · Testing · Efficacy · Claims' },
      { label: 'Publication', value: 'Q2 2027' },
      { label: 'Editorial status', value: 'In development' },
    ],
    primary: { label: 'Explore the editorial programme', href: '/issues/01' },
    secondary: { label: 'Register for the first issue', href: '#newsletter' },
  },
  articles: {
    eyebrow: 'Research & editorial insights',
    title: 'Research, methods and scientific interpretation.',
    intro:
      'Expert analysis of scientific publications, testing methodologies, regulatory developments and research challenges relevant to cosmetic product development and evaluation.',
    items: featured,
    more: { label: 'All articles & series', href: '/articles' },
  },
  scope: {
    eyebrow: 'Editorial scope',
    title: 'Explore the science behind cosmetics.',
    intro:
      'Eight editorial disciplines dedicated to cosmetic science, research methodologies, product testing and claims substantiation.',
  },

  formats: {
    eyebrow: 'Editorial formats',
    title: 'Different perspectives. Shared scientific purpose.',
    intro:
      'Explore cosmetic research through thematic reviews, practical case studies, laboratory perspectives and expert commentary.',
  },

  events: {
    eyebrow: 'Sponsored event listings',
    title: 'Industry events.',
    intro:
      'Discover conferences, exhibitions and professional events relevant to cosmetic science and the cosmetics industry.',
    cta: { label: 'Promote your event', href: '/partners#enquiry' },
    items: [
      {
        year: '2027',
        city: 'Barcelona',
        region: 'Industry events · Europe',
        theme: 'Ingredients & formulation',
        name: 'in-cosmetics Global',
        date: '6–8 April 2027',
        place: 'Barcelona, Spain',
        href: 'https://www.in-cosmetics.com/',
        color: '#1f4a3d',
      },
      {
        year: '2027',
        city: 'New York',
        region: 'Industry events · North America',
        theme: 'Cosmetic science & ingredients',
        name: 'NYSCC Suppliers’ Day',
        date: '8–9 June 2027',
        place: 'New York, United States',
        href: 'https://nyscc.org/',
        color: '#1c2b4f',
      },
      {
        year: '2027',
        city: 'Basel',
        region: 'Industry events · Europe',
        theme: 'Scientific congress',
        name: '37th IFSCC Congress',
        date: '13–15 September 2027',
        place: 'Basel, Switzerland',
        href: 'https://ifscc.org/',
        color: '#3d2c6b',
      },
      {
        year: '2027',
        city: 'Bangkok',
        region: 'Industry events · Asia',
        theme: 'Ingredients & innovation',
        name: 'in-cosmetics Asia',
        date: '2–4 November 2027',
        place: 'Bangkok, Thailand',
        href: 'https://www.in-cosmetics.com/',
        color: '#7a3b26',
      },
    ],
  },

  editions: {
    eyebrow: '2027 Editorial programme',
    title: ['Three editions.', 'One editorial perspective.'],
    intro: [
      'Three editions examining the scientific, methodological and technological developments influencing cosmetic product research, development and evaluation.',
      'Each planned issue will feature a dedicated Issue Focus, complemented by contributions across eight editorial disciplines and four editorial formats.',
    ],
    items: issues.map(editionFor),
  },

  newsletter: {
    eyebrow: 'The editorial letter',
    title: 'From scientific publications to industry practice.',
    text: 'A curated selection of research, methodological analysis and scientific commentary with practical relevance to cosmetic product development and testing.',
    placeholder: 'Your professional email address',
    button: 'Subscribe',
    note: 'Research insights for informed professional decisions.',
  },};
