import { messages, type Catalog } from '@tbgp/i18n';
import type { ReactNode } from 'react';
import { language } from './choices';
import { Mark } from './Mark';

const line = { fill: 'none', stroke: 'var(--text)', strokeWidth: 2, strokeLinecap: 'round' } as const;
const accent = { ...line, stroke: 'var(--accent)' } as const;

const games: { name: keyof Catalog; art: ReactNode }[] = [
  {
    name: 'ticTacToe',
    art: (
      <>
        <path d="M18 6v36M30 6v36M6 18h36M6 30h36" {...line} stroke="var(--border)" />
        <path d="M9 9l6 6M15 9l-6 6M33 33l6 6M39 33l-6 6" {...accent} />
        <circle cx="24" cy="24" r="3.5" {...line} />
      </>
    ),
  },
  {
    name: 'battleship',
    art: (
      <>
        <path d="M8 28h32l-5 9H13z" {...line} />
        <path d="M16 28v-7h10v7M21 21v-8" {...line} />
        <circle cx="36" cy="14" r="4" {...accent} />
        <path d="M36 7v3M36 18v3M29 14h3M40 14h3" {...accent} />
      </>
    ),
  },
  {
    name: 'reversi',
    art: (
      <>
        <rect x="7" y="7" width="34" height="34" rx="3" {...line} stroke="var(--border)" />
        <circle cx="17" cy="17" r="5.5" fill="var(--accent)" />
        <circle cx="31" cy="17" r="5.5" {...line} />
        <circle cx="17" cy="31" r="5.5" {...line} />
        <circle cx="31" cy="31" r="5.5" fill="var(--accent)" />
      </>
    ),
  },
];

export function Landing() {
  const text = messages(language.use());

  return (
    <main className="landing">
      <Mark size={88} />
      <h1>{text.sentence}</h1>
      <section aria-labelledby="games">
        <h2 id="games">{text.games}</h2>
        <ul className="games">
          {games.map(({ name, art }) => (
            <li key={name}>
              <svg viewBox="0 0 48 48" width="96" height="96" aria-hidden="true">
                {art}
              </svg>
              <strong>{text[name]}</strong>
              <span className="quiet">{text.notYet}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
