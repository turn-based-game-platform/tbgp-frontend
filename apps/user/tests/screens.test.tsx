import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { App } from '../src/App';

const lines = readFileSync(resolve(import.meta.dirname, '../../../SCREENS.md'), 'utf8').split(/\r?\n/);
const header = lines.indexOf('| Screen | Control | Action | Scenario | Operation | Errors |');

/** The control of each row of the table; a line that does not read as a row is an error, never skipped. */
const listed = lines
  .slice(header + 2)
  .filter((line) => line !== '')
  .map((line) => {
    const control = /^\| [A-Z]\w+ \| `(?<control>[a-z][a-z0-9-]*)` \|(?: [^|]+ \|){4}$/.exec(line)?.groups?.['control'];
    if (!control) throw new Error(`SCREENS.md: not a row of the table: ${line}`);
    return control;
  })
  .sort();

test('every control has its row in SCREENS.md, and every row its control', () => {
  const { container } = render(<App />);
  const drawn = [...container.querySelectorAll('[data-control]')].map((element) =>
    element.getAttribute('data-control'),
  );

  expect(listed).not.toHaveLength(0);
  expect(drawn.sort()).toEqual(listed);
});

test('nothing a person can press goes without a control of its own', () => {
  const { container } = render(<App />);

  expect(container.querySelectorAll(':is(a, button, input, select, textarea):not([data-control])')).toHaveLength(0);
});
