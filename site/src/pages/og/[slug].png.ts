import type { APIRoute, GetStaticPaths } from 'astro';
import { getPublishedPosts } from '../../lib/content';
import { renderOg } from '../../lib/og';
import { site } from '../../site.config';

/** One OG image per published post (drafts excluded), plus "default" (copied to public/og-default.png). */
export const getStaticPaths = (async () => {
  const posts = await getPublishedPosts();
  return [
    {
      params: { slug: 'default' },
      props: { title: 'Make sure your team uses AI well', eyebrow: 'Training · Policy · Records' },
    },
    ...posts.map((p) => ({ params: { slug: p.id }, props: { title: p.data.title, eyebrow: 'Resources' } })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const png = await renderOg({
    title: props.title as string,
    eyebrow: props.eyebrow as string,
    footer: new URL(site.url).host,
  });
  return new Response(png as BodyInit, { headers: { 'Content-Type': 'image/png' } });
};
