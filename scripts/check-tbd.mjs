// Fails (with --strict) if "[TBD" appears in any built HTML page. Without --strict it only warns,
// so local/preview builds pass while placeholders remain. See DECISIONS.md.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const strict = process.argv.includes('--strict');
const root = new URL('../dist', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (p.endsWith('.html') || p.endsWith('.xml')) yield p;
  }
}

const hits = [];
for (const file of walk(root)) {
  const count = (readFileSync(file, 'utf8').match(/\[TBD/g) ?? []).length;
  if (count) hits.push(`${relative(root, file)} (${count})`);
}

if (!hits.length) {
  console.log('[check-tbd] No [TBD] placeholders in build output.');
} else if (strict) {
  console.error(`[check-tbd] FAIL: [TBD] placeholders found in production output:\n  ${hits.join('\n  ')}`);
  process.exit(1);
} else {
  console.warn(
    `[check-tbd] ${hits.length} page(s) still contain [TBD] placeholders (fails with --strict / build:prod):\n  ${hits.join('\n  ')}`,
  );
}
