import type { Discipline, Format } from '@/lib/types';

/** Eight editorial disciplines (WP taxonomy "discipline"). */
export const disciplines: Discipline[] = [
  {
    slug: 'methods-validation',
    number: 1,
    title: 'Methods & Validation',
    icon: 'methods-validation',
    tagline: 'The foundations of reliable evidence.',
    scope:
      'Scientific evidence depends on the quality of the methods used to generate it. This editorial area examines research methodologies, experimental design, analytical procedures and method validation in cosmetic product assessment. We explore the reliability, reproducibility and limitations of testing methods, with particular attention to the interpretation of results.',
  },
  {
    slug: 'efficacy-claims',
    number: 2,
    title: 'Efficacy & Claims',
    icon: 'efficacy-claims',
    tagline: 'From measured effect to responsible claim.',
    scope:
      'A cosmetic claim is a conclusion drawn from evidence. This editorial area examines clinical, instrumental and consumer studies, the selection of endpoints and the statistical interpretation of results. We explore how efficacy data can support accurate, proportionate and defensible product claims.',
  },
  {
    slug: 'microbiology-preservation',
    number: 3,
    title: 'Microbiology & Preservation',
    icon: 'microbiology-preservation',
    tagline: 'Protecting products, interpreting results.',
    scope:
      'Microbiological quality is fundamental to product safety. This editorial area examines preservative efficacy testing, microbiological limits, contamination control and emerging research on the skin microbiome. We explore what standardised tests demonstrate and where expert interpretation is required.',
  },
  {
    slug: 'safety-regulatory-affairs',
    number: 4,
    title: 'Safety & Regulatory Affairs',
    icon: 'safety-regulatory',
    tagline: 'Evidence for safe products and market access.',
    scope:
      'Product safety rests on documented evidence and sound risk assessment. This editorial area examines toxicological data, safety assessment, new approach methodologies and regulatory frameworks across the EU, UK and international markets. We explore how scientific evidence supports compliance and responsible decisions.',
  },
  {
    slug: 'formulation-ingredients',
    number: 5,
    title: 'Formulation & Ingredients',
    icon: 'formulation-ingredients',
    tagline: 'Where innovation becomes a product.',
    scope:
      'New ingredients and formulation technologies drive product innovation. This editorial area examines raw material quality, active ingredients, delivery systems and biotechnology. We explore how ingredient performance is demonstrated in the finished formula, and what evidence distinguishes genuine innovation.',
  },
  {
    slug: 'stability-packaging',
    number: 6,
    title: 'Stability & Packaging',
    icon: 'stability-packaging',
    tagline: 'Product integrity over time.',
    scope:
      'A product must perform throughout its shelf life and in its final packaging. This editorial area examines stability programmes, packaging compatibility, material selection and the environmental evidence behind packaging decisions. We explore how risk-based testing supports product integrity.',
  },
  {
    slug: 'digital-ai-testing',
    number: 7,
    title: 'Digital & AI in Testing',
    icon: 'digital-ai-testing',
    tagline: 'Data, automation and new analytical tools.',
    scope:
      'Digital technologies are changing how evidence is generated and managed. This editorial area examines laboratory automation, LIMS, data integrity, in-silico models and AI-supported analysis. We explore their potential, their validation and the questions they raise for scientific reliability.',
  },
  {
    slug: 'skin-hair-scalp-science',
    number: 8,
    title: 'Skin, Hair & Scalp Science',
    icon: 'skin-hair-scalp',
    tagline: 'Understanding the biology behind performance.',
    scope:
      'Cosmetic performance depends on the biology of skin, hair and scalp. This editorial area examines skin barrier function, the microbiome, hair and scalp research, sensory science and new study models. We explore how biological understanding informs product development and testing.',
  },
];

/** Four editorial formats (WP taxonomy "format"). */
export const formats: Format[] = [
  { slug: 'issue-focus', title: 'Issue Focus', icon: 'issue-focus', tagline: 'In-depth thematic coverage' },
  { slug: 'case-studies', title: 'Case Studies', icon: 'case-studies', tagline: 'Scientific evidence in practice' },
  { slug: 'lab-spotlight', title: 'Lab Spotlight', icon: 'lab-spotlight', tagline: 'Inside cosmetic research' },
  { slug: 'commentary', title: 'Commentary', icon: 'commentary', tagline: 'Expert perspectives' },
];

export const disciplineBySlug = (slug: string) => disciplines.find((d) => d.slug === slug);
export const formatBySlug = (slug: string) => formats.find((f) => f.slug === slug);
