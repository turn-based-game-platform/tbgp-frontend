// Finishes the built page: its markup, so it is seen before the app's code has loaded, and its start script, which the
// build copies as it is, among the app's other files under a name of its content - one a browser may keep for good.
import { createHash } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';

const built = new URL('../dist/', import.meta.url);
const { render } = (await import(new URL('../dist-prerender/prerender.js', import.meta.url).href)) as {
  render: () => string;
};

/** The page with one place of it filled; a place that is not there once is a mistake of the build. */
function fill(page: string, place: string, content: string) {
  const parts = page.split(place);
  if (parts.length !== 2) {
    throw new Error(`the built index.html holds ${place} ${String(parts.length - 1)} times, not once`);
  }
  return parts.join(content);
}

const start = new URL('start.js', built);
const hash = createHash('sha256')
  .update(await readFile(start))
  .digest('base64url');
const kept = `assets/start-${hash.slice(0, 8)}.js`;
await rename(start, new URL(kept, built));

const file = new URL('index.html', built);
const page = await readFile(file, 'utf8');
await writeFile(file, fill(fill(page, '/start.js', `/${kept}`), '<!--page-->', render()));
