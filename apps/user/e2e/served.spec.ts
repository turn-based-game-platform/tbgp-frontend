import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('the page is asked for anew each time and answered briefly while it is the same', async ({ request }) => {
  const page = await request.get('/');
  expect(page.status()).toBe(200);
  expect(page.headers()).toMatchObject({
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-cache',
    'content-encoding': 'gzip',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'same-origin',
  });

  const again = await request.get('/', { headers: { 'If-None-Match': page.headers()['etag'] ?? '' } });
  expect(again.status()).toBe(304);
});

test('the page may run and show its own files alone', async ({ request }) => {
  const policy = (await request.get('/')).headers()['content-security-policy'];
  expect(policy).toContain("default-src 'none'");
  expect(policy).toContain("script-src 'self'");
  expect(policy).toContain("frame-ancestors 'none'");
  expect(policy).not.toContain('unsafe');
});

test('every file of the page is compressed and kept for good', async ({ request }) => {
  const files = [...(await (await request.get('/')).text()).matchAll(/(?:src|href)="(?<path>\/[^"]+)"/g)];
  expect(files.length).toBeGreaterThanOrEqual(4);

  for (const { groups } of files) {
    const path = groups?.['path'] ?? '';
    const file = await request.get(path);
    expect(file.status(), path).toBe(200);
    expect(file.headers()['cache-control'], path).toBe('public, max-age=31536000, immutable');
    expect(file.headers()['content-encoding'], path).toBe('gzip');
  }
});

test('a request passed on by a proxy is answered compressed too', async ({ request }) => {
  const page = await request.get('/', { headers: { Via: '1.1 a-proxy' } });
  expect(page.headers()['content-encoding']).toBe('gzip');
});

test('its own network is told that the app runs, is ready and which build it is', async ({ request }) => {
  test.skip(Boolean(process.env['SITE_URL']), 'an app served already stands behind its edge, which keeps these inside');
  const told = async (path: string): Promise<unknown> => (await request.get(path)).json();
  const { version } = JSON.parse(await readFile(new URL('../../../package.json', import.meta.url), 'utf8')) as {
    version: string;
  };

  expect(await told('/health')).toEqual({ status: 'healthy' });
  expect(await told('/ready')).toEqual({ status: 'ready', checks: [] });
  const { buildTimeUtc, ...build } = (await told('/version')) as { buildTimeUtc: string };
  expect(build).toEqual({ service: 'user-web-app', version, commit: null, environment: 'Production' });
  expect(Date.parse(buildTimeUtc)).toBeLessThanOrEqual(Date.now());
});

for (const path of ['/index.html', '/nothing', '/assets/nothing.js', '/assets/', '/.env', '/settings']) {
  test(`${path} is no page of the app`, async ({ request }) => {
    const answer = await request.get(path);
    expect(answer.status()).toBe(404);
    expect(answer.headers()['cache-control']).toBe('no-cache');
    expect(answer.headers()['server'] ?? '').not.toMatch(/\d/);
  });
}
