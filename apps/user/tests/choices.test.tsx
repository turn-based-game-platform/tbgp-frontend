import { messages } from '@tbgp/i18n';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

/** The app as a new visit loads it: what an earlier test chose is forgotten, what the browser keeps is read anew. */
async function visit() {
  const { App } = await import('../src/App');
  return render(<App />);
}

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('a kept value the app does not know counts as no choice', async () => {
  localStorage.setItem('language', 'xx');
  localStorage.setItem('theme', 'sepia');
  await visit();

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(messages('en').sentence);
  expect(screen.getByRole('button', { name: messages('en').toLight })).toBeDefined();
});

test('in a browser that keeps nothing a choice lasts as long as the page', async () => {
  const refuse = () => {
    throw new DOMException('no storage', 'SecurityError');
  };
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse);
  await visit();

  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'de' } });

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(messages('de').sentence);
  expect(document.documentElement.lang).toBe('de');
});
