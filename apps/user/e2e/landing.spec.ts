import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { languages, messages } from '@tbgp/i18n';

const root = (page: Page) => page.locator('html');
const title = (page: Page) => page.getByRole('heading', { level: 1 });
const background = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

/** The browser keeps a choice made on an earlier visit. */
const keep = (page: Page, key: string, value: string) =>
  page.addInitScript(
    ([name, kept]) => {
      localStorage.setItem(name, kept);
    },
    [key, value] as const,
  );

test.describe('before the app’s code has loaded', () => {
  test.use({ javaScriptEnabled: false });

  test('the page is there, in English', async ({ page }) => {
    await page.goto('/');
    await expect(title(page)).toHaveText(messages('en').sentence);
    await expect(page.getByRole('listitem')).toHaveCount(3);
  });

  test('its theme is the system’s', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const light = await background(page);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await background(page)).not.toBe(light);
  });
});

test('the page names the language it is written in, while its code is on the way too', async ({ page }) => {
  await keep(page, 'language', 'ru');
  const { promise: onItsWay, resolve: arrive } = Promise.withResolvers<undefined>();
  await page.route(/\/assets\/index-.*\.js$/, async (route) => {
    await onItsWay;
    await route.continue();
  });

  await page.goto('/', { waitUntil: 'commit' });
  await expect(title(page)).toHaveText(messages('en').sentence);
  await expect(root(page)).toHaveAttribute('lang', 'en');

  arrive(undefined);
  await expect(title(page)).toHaveText(messages('ru').sentence);
  await expect(root(page)).toHaveAttribute('lang', 'ru');
});

for (const scheme of ['light', 'dark'] as const) {
  const other = scheme === 'light' ? 'dark' : 'light';

  test(`from a ${scheme} system, the page follows it until a person chooses, then keeps the choice`, async ({
    page,
  }) => {
    const toTheme = (theme: 'light' | 'dark') =>
      page.getByRole('button', { name: theme === 'light' ? messages('en').toLight : messages('en').toDark });

    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    await expect(toTheme(other)).toBeVisible();
    const first = await background(page);

    await page.emulateMedia({ colorScheme: other });
    await expect(toTheme(scheme)).toBeVisible();
    const second = await background(page);
    expect(second).not.toBe(first);

    await toTheme(scheme).click();
    expect(await background(page)).toBe(first);
    await page.reload();
    await expect(toTheme(other)).toBeVisible();
    expect(await background(page)).toBe(first);
  });
}

for (const chosen of languages) {
  test(`the chosen language, ${chosen}, is kept, and the page says which it is in`, async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-control=language]').selectOption(chosen);
    await expect(title(page)).toHaveText(messages(chosen).sentence);

    await page.reload();
    await expect(root(page)).toHaveAttribute('lang', chosen);
    await expect(page.getByText(messages(chosen).ticTacToe)).toBeVisible();
  });

  test(`in ${chosen} the page fits the narrowest phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await keep(page, 'language', chosen);
    await page.goto('/');
    await expect(title(page)).toHaveText(messages(chosen).sentence);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('a browser’s translator does not break the page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-control=theme]')).toBeVisible();
  // What the translator does: it names its own language on the root, one the app may not know.
  await page.evaluate(() => {
    document.documentElement.lang = 'es';
  });
  await page.locator('[data-control=theme]').click();
  await expect(title(page)).toHaveText(messages('en').sentence);
});

test('the keyboard alone reaches every control', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-control=language]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-control=theme]')).toBeFocused();
  const before = await background(page);
  await page.keyboard.press('Enter');
  await expect.poll(() => background(page)).not.toBe(before);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the ${colorScheme} page is accessible`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/');
    await expect(title(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}

test('the page loads with no error, from its own address and folder alone', async ({ page, baseURL }) => {
  const errors: string[] = [];
  const asked: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => asked.push(request.url()));
  await keep(page, 'language', 'ru');
  await page.goto('/', { waitUntil: 'networkidle' });

  await expect(title(page)).toHaveText(messages('ru').sentence);
  expect(errors).toEqual([]);
  expect(asked.filter((url) => url !== `${String(baseURL)}/` && !url.startsWith(`${String(baseURL)}/assets/`))).toEqual(
    [],
  );
});
