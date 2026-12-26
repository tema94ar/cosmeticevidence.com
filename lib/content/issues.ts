import type { Cover, Issue } from '@/lib/types';

export const cover01: Cover = {
  variant: 'dark',
  number: 'Nº 01',
  kicker: 'Science / Innovation',
  title: 'Evidence of innovation',
  text: 'How scientific discoveries, testing and validation translate into distinctive cosmetic products and measurable performance.',
  date: 'Q2 2027',
  tags: 'Testing · Methods · Claims',
};

export const cover02: Cover = {
  variant: 'light',
  number: 'Nº 02',
  kicker: 'Microbiology / Skin science',
  title: 'Microbiology redefined',
  text: 'From preservation to the skin microbiome — what microbiology can prove, and where the next frontier begins.',
  date: 'Q3 2027',
  tags: 'Testing · Methods · Claims',
};

export const cover03: Cover = {
  variant: 'violet',
  number: 'Nº 03',
  kicker: 'Stability / Market readiness',
  title: 'Science of readiness',
  text: 'Stability, packaging, documentation and claims: the evidence a product needs before it meets the market.',
  date: 'Q4 2027',
  tags: 'Testing · Methods · Claims',
};

export const issues: Issue[] = [
  {
    id: '01',
    year: '2027',
    quarter: 'Q2',
    cover: cover01,
    title: 'The Evidence of *Innovation*',
    cardTitle: 'The Evidence of Innovation',
    status: 'In development',
    caption: 'Inaugural edition · June 2027',
    text: 'How scientific discoveries, testing and validation translate into distinctive cosmetic products and measurable performance. An in-depth edition for laboratory specialists, R&D and regulatory teams.',
    facts: [
      { label: 'Issue', value: 'Nº 01 / Q2 2027' },
      { label: 'Quarterly focus', value: 'Scientific evidence for cosmetic innovation' },
      { label: 'Editorial status', value: 'In development' },
    ],
    contents: [
      'discovery-to-market-advantage',
      'ingredient-innovation-credible',
      'reliable-methods-reliable-decisions',
      'evidence-behind-cosmetic-claim',
      'one-ingredient-two-suppliers',
      'safety-evidence-eu-uk',
    ],
    contentsIntro: 'Selected articles from this edition, presented across the editorial disciplines and four editorial formats.',
    statement: {
      title: 'Science is useful when we know what its results mean.',
      text: 'Each issue aims to connect measurable outcomes with risk, quality, formulation and product communication. The editorial line favours clear scope, evidence limits, documented methods and the practical consequences for the industry.',
    },
  },
  {
    id: '02',
    year: '2027',
    quarter: 'Q3',
    cover: cover02,
    title: 'Microbiology & the Next Frontier of *Skin Science*',
    cardTitle: 'Microbiology & the Next Frontier of Skin Science',
    status: 'Planned',
    caption: 'Planned edition · September 2027',
    text: 'From preservation and contamination control to the skin microbiome, novel study models and next-generation testing — what microbiology can prove, and where its limits are.',
    facts: [
      { label: 'Issue', value: 'Nº 02 / Q3 2027' },
      { label: 'Quarterly focus', value: 'Microbiology and skin science' },
      { label: 'Editorial status', value: 'Planned' },
    ],
    contents: [
      'preservative-efficacy',
      'microbiological-quality',
      'microbiome-friendly',
      'sensory-research',
      'next-generation-testing',
      'data-driven-laboratory',
    ],
    contentsIntro: 'Selected articles from this edition, presented across the editorial disciplines and four editorial formats.',
    statement: {
      title: 'A clean result is only the beginning of the microbiological story.',
      text: 'The edition follows microbiological evidence from the laboratory to the product decision: study design, recovery, organism-level data and the context that determines how results can be used.',
    },
  },
  {
    id: '03',
    year: '2027',
    quarter: 'Q4',
    cover: cover03,
    title: 'The Science of *Market Readiness*',
    cardTitle: 'The Science of Market Readiness',
    status: 'Planned',
    caption: 'Planned edition · December 2027',
    text: 'Stability, packaging, sustainability and global compliance through the lens of robust evidence and commercial deployment.',
    facts: [
      { label: 'Issue', value: 'Nº 03 / Q4 2027' },
      { label: 'Quarterly focus', value: 'Evidence for market readiness' },
      { label: 'Editorial status', value: 'Planned' },
    ],
    contents: [
      'stability-product-decision',
      'packaging-compatibility',
      'environmental-evidence-single-indicator',
      'environmental-claims',
      'one-product-several-markets',
      'beyond-the-spf-number',
    ],
    contentsIntro: 'Selected articles from this edition, presented across the editorial disciplines and four editorial formats.',
    statement: {
      title: 'A product is ready when its evidence is ready.',
      text: 'The closing edition of 2027 examines the documentation, stability data, packaging evidence and regulatory groundwork a product needs before it meets the market.',
    },
  },
];

export const issueById = (id: string) => issues.find((i) => i.id === id);
