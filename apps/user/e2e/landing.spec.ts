import { expect, test, type Page } from '@playwright/test';
import { languages, messages } from '@tbgp/i18n';

const root = (page: Page) => page.locator('html');

test('the page is there before the app’s code has loaded', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Board games for two/);
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await context.close();
});

for (const scheme of ['light', 'dark'] as const) {
  test(`the ${scheme} theme follows the system until a person chooses`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    await expect(root(page)).toHaveAttribute('data-theme', scheme);

    const other = scheme === 'light' ? 'dark' : 'light';
    await page.getByRole('button', { name: `Switch to the ${other} theme` }).click();
    await expect(root(page)).toHaveAttribute('data-theme', other);

    await page.reload();
    await expect(root(page)).toHaveAttribute('data-theme', other);
  });
}

for (const chosen of languages) {
  test(`the chosen language, ${chosen}, is kept, and the page says which it is in`, async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-control=language]').selectOption(chosen);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(messages(chosen).sentence);

    await page.reload();
    await expect(root(page)).toHaveAttribute('lang', chosen);
    await expect(page.getByText(messages(chosen).ticTacToe)).toBeVisible();
  });
}

test('the keyboard alone reaches every control', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-control=language]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-control=theme]')).toBeFocused();
  const before = await root(page).getAttribute('data-theme');
  await page.keyboard.press('Enter');
  await expect(root(page)).not.toHaveAttribute('data-theme', before ?? '');
});

test('the page fits its screen and loads with no error', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'ru');
  });
  await page.goto('/');

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
