import type { SiteSettings } from '@/lib/types';

export const site: SiteSettings = {
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Issues', href: '/issues' },
    { label: 'Articles', href: '/articles' },
    { label: 'Topics', href: '/topics' },
    { label: 'About', href: '/about' },
  ],
  headerCta: { label: 'For partners', href: '/partners' },
  footer: {
    tagline: 'Testing, Methods & Product Claims.',
    text: 'An independent editorial concept, dedicated to what science can demonstrate, and how evidence informs responsible product decisions.',
    columns: [
      {
        title: 'Explore',
        links: [
          { label: 'All issues', href: '/issues' },
          { label: 'Articles', href: '/articles' },
          { label: 'Research topics', href: '/topics' },
        ],
      },
      {
        title: 'Publication',
        links: [
          { label: 'Our perspective', href: '/about' },
          { label: 'Advertise with us', href: '/partners' },
          { label: 'Advertising enquiries', href: '/partners#enquiry' },
        ],
      },
      {
        title: 'Focus',
        links: [
          { label: 'Methods & Validation', href: '/topics/methods-validation' },
          { label: 'Efficacy & Claims', href: '/topics/efficacy-claims' },
          { label: 'Microbiology & Preservation', href: '/topics/microbiology-preservation' },
          { label: 'Safety & Regulatory Affairs', href: '/topics/safety-regulatory-affairs' },
        ],
      },
    ],
    copyright: '© 2027 Cosmetic Evidence — Design and editorial prototype',
    disclaimer:
      'All issues, articles and partner placements are illustrative. Brands shown are placeholders, not endorsements or affiliations.',
  },
};
