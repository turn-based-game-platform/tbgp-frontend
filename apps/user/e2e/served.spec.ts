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

for (const path of ['/index.html', '/nothing', '/assets/nothing.js', '/assets/', '/.env', '/login']) {
  test(`${path} is no page of the app`, async ({ request }) => {
    const answer = await request.get(path);
    expect(answer.status()).toBe(404);
    expect(answer.headers()['cache-control']).toBe('no-cache');
    expect(answer.headers()['server'] ?? '').not.toMatch(/\d/);
  });
}
