import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Drafts are visible in dev and excluded everywhere in production builds. */
export const showDrafts = import.meta.env.DEV;

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => showDrafts || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function readingMinutes(body = ''): number {
  const words = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export function relatedPosts(post: Post, all: Post[], limit = 3): Post[] {
  const tags = new Set(post.data.tags);
  return all
    .filter((p) => p.id !== post.id)
    .map((p) => ({ p, score: p.data.tags.filter((t) => tags.has(t)).length }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.p.data.pubDate.valueOf() - a.p.data.pubDate.valueOf())
    .slice(0, limit)
    .map(({ p }) => p);
}

export async function getTracks() {
  return (await getCollection('tracks')).sort((a, b) => a.data.order - b.data.order);
}

export async function getFaqs() {
  return (await getCollection('faqs')).sort((a, b) => a.data.order - b.data.order);
}

export async function getSingleton<T extends 'home' | 'pilot'>(name: T) {
  const entry = await getEntry(name, name);
  if (!entry) throw new Error(`Missing src/content/settings/${name}.yaml`);
  return entry.data as CollectionEntry<T>['data'];
}

/** en-US dates, e.g. "Nov 14, 2026". */
export function formatDate(date: Date, style: 'short' | 'long' = 'short'): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: style === 'short' ? 'short' : 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
