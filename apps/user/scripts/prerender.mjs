// Puts the page's markup into the built index.html, so it is seen before the app's code has loaded.
import { readFile, writeFile } from 'node:fs/promises';
import { render } from '../dist-prerender/prerender.js';

const file = new URL('../dist/index.html', import.meta.url);
const html = await readFile(file, 'utf8');
const place = '<!--page-->';
if (!html.includes(place)) {
  throw new Error(`the built index.html has no ${place}`);
}
await writeFile(file, html.replace(place, render()));
