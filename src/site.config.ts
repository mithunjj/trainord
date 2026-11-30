import { siteUrl } from './site.url.mjs';

/** All site-specific values. Components read from here only. */
export const site = {
  name: 'Trainord',
  tagline: 'Staff training, a signed AI-use policy and dated records for small businesses.',
  description:
    'Short staff training on safe AI use, a starter AI-use policy every employee signs, and dated records you can show when someone asks.',
  url: siteUrl,
  locale: 'en-US',
  themeColor: '#0E5A4A',
  defaultOgImage: '/og-default.png',
  // Open item: confirm the contact address before launch.
  contactEmail: 'hello@trainord.com',
  primaryCta: { label: 'Join the pilot', href: '/pilot/' },
  secondaryCta: { label: 'See how it works', href: '/how-it-works/' },
  effortNote: '6 questions · 2 minutes',
  nav: [
    { label: 'How it works', href: '/how-it-works/' },
    { label: 'Tracks', href: '/tracks/' },
    { label: 'Pricing', href: '/pricing/' },
    { label: 'Resources', href: '/blog/' },
    { label: 'About', href: '/about/' },
  ],
  footer: {
    columns: [
      {
        title: 'Product',
        links: [
          { label: 'How it works', href: '/how-it-works/' },
          { label: 'Tracks', href: '/tracks/' },
          { label: 'Pricing', href: '/pricing/' },
          { label: 'Join the pilot', href: '/pilot/' },
        ],
      },
      {
        title: 'Company',
        links: [
          { label: 'About', href: '/about/' },
          { label: 'Resources', href: '/blog/' },
          { label: 'Contact', href: '/contact/' },
        ],
      },
      {
        title: 'Legal',
        links: [
          { label: 'Privacy', href: '/privacy/' },
          { label: 'Terms', href: '/terms/' },
        ],
      },
    ],
    // Wording under review (see Open items in CLAUDE.md).
    disclaimer: 'Trainord is not a law firm or insurer. Content is general training, not legal advice.',
  },
  social: [] as { label: string; href: string }[],
  organization: {
    name: 'Trainord',
    logo: '/icon-512.png',
  },
  /** Slug of the `team` entry shown in the founder block. */
  founderSlug: 'founder',
  blog: { pageSize: 9 },
} as const;

export type Site = typeof site;
