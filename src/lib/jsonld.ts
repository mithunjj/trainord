import { site } from '../site.config';

const abs = (path: string) => new URL(path, site.url).toString();

export const organization = () => ({
  '@type': 'Organization',
  '@id': abs('/#organization'),
  name: site.organization.name,
  url: abs('/'),
  logo: abs(site.organization.logo),
  email: site.contactEmail,
  ...(site.social.length ? { sameAs: site.social.map((s) => s.href) } : {}),
});

export const website = () => ({
  '@type': 'WebSite',
  '@id': abs('/#website'),
  name: site.name,
  url: abs('/'),
  inLanguage: site.locale,
  publisher: { '@id': abs('/#organization') },
});

export const person = (p: { name: string; role?: string; url?: string; sameAs?: string[] }) => ({
  '@type': 'Person',
  name: p.name,
  ...(p.role ? { jobTitle: p.role } : {}),
  ...(p.url ? { url: abs(p.url) } : {}),
  ...(p.sameAs?.length ? { sameAs: p.sameAs } : {}),
  worksFor: { '@id': abs('/#organization') },
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: abs(it.path),
  })),
});

export const blogPosting = (p: {
  title: string;
  description: string;
  path: string;
  image: string;
  pubDate: Date;
  updatedDate?: Date;
  author: ReturnType<typeof person>;
  tags: string[];
}) => ({
  '@type': 'BlogPosting',
  headline: p.title,
  description: p.description,
  url: abs(p.path),
  mainEntityOfPage: abs(p.path),
  image: abs(p.image),
  datePublished: p.pubDate.toISOString(),
  dateModified: (p.updatedDate ?? p.pubDate).toISOString(),
  author: p.author,
  publisher: { '@id': abs('/#organization') },
  inLanguage: site.locale,
  keywords: p.tags.join(', '),
});

/** Wraps nodes in one @graph document. */
export const graph = (nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
