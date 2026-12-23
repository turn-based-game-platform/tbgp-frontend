import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from '../src/App';

const table = readFileSync(resolve(import.meta.dirname, '../../../SCREENS.md'), 'utf8');
const row = /^\| (?<screen>[A-Z]\w+) \| `(?<control>[a-z-]+)` \| .+ \| .+ \| (?<operation>.+) \| .+ \|$/gm;
const listed = [...table.matchAll(row)].map((match) => match.groups?.control).sort();

test('every control has its row in SCREENS.md, and every row its control', () => {
  const { container } = render(<App />);
  const drawn = [...container.querySelectorAll<HTMLElement>('[data-control]')].map(
    (element) => element.dataset.control,
  );

  expect(listed).not.toHaveLength(0);
  expect(drawn.sort()).toEqual(listed);
});

test('nothing a person can press goes without a control of its own', () => {
  const { container } = render(<App />);

  expect(container.querySelectorAll(':is(a, button, input, select, textarea):not([data-control])')).toHaveLength(0);
});
