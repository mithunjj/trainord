// Reads blog frontmatter at config time so the sitemap can skip drafts.
// (Content collections are not available inside astro.config.)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function draftSlugs(dir = join(process.cwd(), 'src/content/blog')) {
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => /\.mdx?$/.test(f));
  } catch {
    return [];
  }
  return files
    .filter((f) => /^draft:\s*true\s*$/m.test(readFileSync(join(dir, f), 'utf8').split(/^---\s*$/m)[1] ?? ''))
    .map((f) => f.replace(/\.mdx?$/, ''));
}
