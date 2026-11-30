import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getPublishedPosts } from '../lib/content';
import { site } from '../site.config';

export const GET: APIRoute = async () => {
  // getPublishedPosts excludes drafts in production builds.
  const posts = await getPublishedPosts();
  return rss({
    title: `${site.name} resources`,
    description: 'Plain-spoken guides on safe AI use at work for small-business owners and managers.',
    site: site.url,
    trailingSlash: true,
    customData: `<language>${site.locale.toLowerCase()}</language>`,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.pubDate,
      link: `/blog/${p.id}/`,
      categories: p.data.tags,
    })),
  });
};
