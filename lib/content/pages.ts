import type { HeadData, IconName, PageHeroData, Stat } from '@/lib/types';
import type { AdFormat } from '@/components/forms/PartnersEnquiry';

/** Static texts of inner pages. In stage 2: ACF fields on the corresponding WP pages. */

export const archivePage = {
  hero: {
    eyebrow: '2027 Editorial programme',
    title: 'The quarterly *archive.*',
    intro:
      'Explore the planned and published editions of COSMETIC EVIDENCE MAGAZINE, dedicated to the science, methods and evidence behind cosmetic products.',
  } satisfies PageHeroData,
};

export const journalPage = {
  hero: {
    eyebrow: 'Research & editorial insights',
    title: 'The editorial library.',
    intro:
      'Explore scientific reviews, methodological analysis, case studies and expert perspectives across the disciplines shaping cosmetic research and testing.',
  } satisfies PageHeroData,
};

export const topicsPage = {
  hero: {
    eyebrow: 'Editorial scope',
    title: 'Explore the science behind *cosmetics.*',
    intro:
      'Eight editorial disciplines examining the methods, evidence and technologies that underpin cosmetic product development, testing, safety and claims substantiation.',
  } satisfies PageHeroData,
  map: { eyebrow: 'Editorial map', title: 'Find your area of interest' } satisfies HeadData,
  formats: {
    eyebrow: 'Editorial formats',
    title: 'Different perspectives. Shared scientific purpose.',
    intro:
      'Explore cosmetic research through thematic reviews, practical case studies, laboratory perspectives and expert commentary.',
  } satisfies HeadData,
  preview: {
    eyebrow: 'Editorial preview',
    title: 'Topics in focus',
    intro: 'A selection of proposed articles across our editorial disciplines.',
  } satisfies HeadData,
};

export const topicPage = {
  sidebar: 'All editorial topics',
  scopeEyebrow: 'Editorial scope',
  preview: {
    eyebrow: 'Editorial preview',
    title: 'Research & perspectives',
    intro: 'Planned articles within this editorial discipline.',
  } satisfies HeadData,
};

export const aboutPage = {
  hero: {
    eyebrow: 'About the magazine',
    title: 'Cosmetic science. *Delivered.*',
    intro: [
      'COSMETIC EVIDENCE MAGAZINE is an international specialist publication dedicated to cosmetic science, research methodologies, product testing and claims substantiation.',
      'It brings together scientific knowledge, methodological expertise and industry perspectives to examine the evidence underpinning cosmetic product development, safety, efficacy and innovation.',
    ],
  },
  purpose: {
    eyebrow: 'Our editorial purpose',
    title: 'From scientific research to *industry practice.*',
    text: [
      'Scientific findings are most valuable when their relevance, reliability and limitations are understood.',
      'Our editorial purpose is to support informed professional decision-making and the exchange of scientific knowledge across the global cosmetics industry.',
    ],
  },
  scope: {
    eyebrow: 'Our editorial scope',
    title: 'Eight disciplines. *A shared scientific focus.*',
    intro:
      'Our editorial scope encompasses eight complementary disciplines, covering the biological, methodological, technological and regulatory foundations of cosmetic product research and evaluation.',
    link: { label: 'Explore our editorial scope', href: '/topics' },
  },
  principles: {
    eyebrow: 'Editorial principles',
    title: 'The standards behind *our work.*',
    items: [
      {
        label: '01 / Evidence',
        title: 'Scientific rigour.',
        text: 'We prioritise traceable sources, methodological transparency and the critical evaluation of scientific evidence.',
      },
      {
        label: '02 / Interpretation',
        title: 'Scientific context.',
        text: 'Research findings are considered within their methodological context, acknowledging limitations, uncertainty and the strength of the available evidence.',
      },
      {
        label: '03 / Integrity',
        title: 'Editorial independence.',
        text: 'Editorial decisions remain independent of commercial interests. Advertising and sponsored content are clearly identified and distinguished from editorial material.',
      },
    ],
  },
  readership: {
    eyebrow: 'Our readership',
    title: ['One industry.', 'Many perspectives.'],
    intro:
      'COSMETIC EVIDENCE MAGAZINE is written for professionals whose work depends on scientific knowledge, reliable research and evidence-based decision-making across the global cosmetics industry.',
    items: [
      { icon: 'manufacturers-brands', title: 'Manufacturers & Brands' },
      { icon: 'laboratories-cros', title: 'Laboratories & CROs' },
      { icon: 'rd-formulation', title: 'R&D & Formulation' },
      { icon: 'quality-regulatory', title: 'Quality & Regulatory Affairs' },
      { icon: 'academic-researchers', title: 'Scientists & Academic Researchers' },
      { icon: 'claims-communication', title: 'Product Claims & Scientific Communication' },
      { icon: 'ingredient-suppliers', title: 'Ingredient Suppliers' },
      { icon: 'packaging-technology', title: 'Packaging & Technology Providers' },
    ] satisfies { icon: IconName; title: string }[],
  },
  international: {
    eyebrow: 'International perspective',
    title: 'Science beyond *borders.*',
    text: [
      'Cosmetic research is a global endeavour. Its development draws on scientific expertise, research infrastructure and innovation across countries, markets and institutions.',
    ],
  },
  numbers: {
    eyebrow: 'The magazine in numbers',
    items: [
      { value: '8', label: 'Editorial disciplines', icon: 'editorial-disciplines' },
      { value: '100%', label: 'Focused on cosmetic science', icon: 'cosmetic-science' },
      { value: '10,000+', label: 'Planned distribution contacts', icon: 'distribution-contacts' },
    ] satisfies Stat[],
    note: 'Distribution contacts refer to the planned contact database at launch, not verified readership or subscriber numbers.',
  },
  integrity: {
    eyebrow: 'Editorial & commercial integrity',
    title: 'Independent editorial judgement.',
    text: [
      'Commercial partnerships support the development of COSMETIC EVIDENCE MAGAZINE and provide organisations with opportunities to communicate their expertise, services and technologies within a relevant professional environment.',
      'Advertising relationships do not determine editorial selection, scientific interpretation or independent conclusions. All paid content and advertising placements are clearly identified.',
    ],
    link: { label: 'Explore advertising opportunities', href: '/partners' },
  },
};

export const partnersPage = {
  hero: {
    eyebrow: 'Advertising & partnerships',
    title: 'Connect with cosmetic research specialists.',
    intro:
      'Advertising opportunities for organisations whose expertise, services or technologies support cosmetic research and testing.',
  } satisfies PageHeroData,
  formats: {
    eyebrow: 'Media opportunities',
    title: 'Advertising formats',
    intro: 'Explore advertising opportunities in the magazine and across its digital channels.',
    mapLink: 'View placement map',
    items: [
      {
        icon: 'founding-partner',
        title: 'Founding Partner 2027',
        kicker: 'Annual advertising programme',
        text: 'Annual advertising programme spanning three planned editions.',
        featured: true,
      },
      { icon: 'magazine-advertising', title: 'Magazine Advertising', text: 'Display advertising and cover positions within the magazine.' },
      { icon: 'issue-website-partner', title: 'Issue Website Partner', text: 'A dedicated advertising placement on an issue website.' },
      { icon: 'topic-advertising', title: 'Topic Advertising', text: 'Dedicated advertising placements within one of eight specialist editorial disciplines.' },
      { icon: 'digital-display', title: 'Digital Display Advertising', text: 'Clearly identified homepage, sitewide and article display placements.' },
      { icon: 'sponsored-content', title: 'Sponsored Content', text: 'Clearly labelled commercial material, separate from independent editorial content.' },
      { icon: 'newsletter-advertising', title: 'Newsletter Advertising', text: 'Advertising placements within planned email communications.' },
      { icon: 'sponsored-lab-profile', title: 'Sponsored Laboratory Profile', text: 'A clearly labelled commercial profile distinct from independent Lab Spotlight coverage.' },
      { icon: 'linkedin-advertising', title: 'LinkedIn Advertising', text: 'Advertising opportunities within planned LinkedIn communications.' },
      { icon: 'event-promotion', title: 'Event Promotion', text: 'Promotion of industry events in the website events section.' },
    ] satisfies AdFormat[],
    mapTitle: 'Website placement map',
    mapPages: {
      'HP-01': 'Homepage · below the header',
      'HP-02': 'Homepage, Issues, issue pages',
      'HP-03': 'Homepage · after articles',
      'IS-01': 'Issues, issue pages',
      'AR-01': 'Articles · editorial library',
      'AR-03': 'Article pages · after the text',
      'TP-01': 'Topics',
      'TP-02': 'Each discipline page',
    } as Record<string, string>,
  },
  mapNote: 'Placement map is illustrative; availability and specifications are confirmed on enquiry.',
  topics: {
    eyebrow: 'Topic advertising',
    title: 'Connect with specialists in your field.',
    intro: 'Explore advertising opportunities within our eight specialist disciplines.',
  } satisfies HeadData,
  independence: {
    title: 'Editorial independence',
    text: 'Commercial participation does not influence the selection, assessment or conclusions of editorial materials. The formats are a preview, not a binding offer or full rate card.',
  },
  work: {
    eyebrow: 'Advertising formats',
    title: 'Work with the magazine.',
    items: [
      'Display advertising & issue placements',
      'Clearly labelled sponsored features',
      'Newsletter and digital sponsorship',
      'Knowledge events & special reports',
    ],
    note: 'Media kit, availability and 2027 rates are available on request.',
  },
  enquiry: {
    eyebrow: 'Enquiry',
    title: 'Start a conversation.',
    other: 'Other',
    button: 'Send enquiry',
    note: 'We reply within two working days. Your data is used only to answer your enquiry.',
  },
};
