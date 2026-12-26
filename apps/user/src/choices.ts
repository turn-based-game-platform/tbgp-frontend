import { defaultLanguage, languages, type Language } from '@tbgp/i18n';
import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

interface ChoiceDefinition<T extends string> {
  /** The name the browser keeps it under. */
  key: string;
  values: readonly T[];
  /** What the page is rendered with as it is built; hydration starts from it, then takes the browser's own value. */
  atBuild: T;
  /** The value while the person has chosen none. */
  unchosen: () => T;
  /** Calls the listener whenever that value changes by itself; returns the way to stop. */
  watchUnchosen?: (listener: () => void) => () => void;
  /** What besides the components shows a value chosen. */
  show?: (value: T) => void;
}

/**
 * What a person chose for the page, kept by the browser. It lives here, not in the document: a browser's translator
 * rewrites the attributes of `<html>`, and a kept value may be one the app no longer knows.
 */
function createChoice<T extends string>(definition: ChoiceDefinition<T>) {
  const { key, values, atBuild, unchosen, watchUnchosen, show } = definition;
  const listeners = new Set<() => void>();
  let chosen: T | null | undefined;

  const read = () => {
    if (chosen === undefined) {
      const kept = readKept(key);
      chosen = values.find((value) => value === kept) ?? null;
    }
    return chosen ?? unchosen();
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const stopWatching = watchUnchosen?.(listener);
    return () => {
      listeners.delete(listener);
      stopWatching?.();
    };
  };

  return {
    use: () => useSyncExternalStore(subscribe, read, () => atBuild),
    set(value: T) {
      chosen = value;
      show?.(value);
      keep(key, value);
      listeners.forEach((listener) => {
        listener();
      });
    },
  };
}

function readKept(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // a browser that keeps nothing
  }
}

function keep(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // A browser that keeps nothing: the choice lasts as long as the page.
  }
}

const lightSystem = () => matchMedia('(prefers-color-scheme: light)');

/** Without a choice the styles follow the system by themselves; a choice is the attribute they read (`start.js`). */
export const theme = createChoice<Theme>({
  key: 'theme',
  values: ['light', 'dark'],
  atBuild: 'dark',
  unchosen: () => (lightSystem().matches ? 'light' : 'dark'),
  watchUnchosen: (listener) => {
    const system = lightSystem();
    system.addEventListener('change', listener);
    return () => {
      system.removeEventListener('change', listener);
    };
  },
  show: (value) => {
    document.documentElement.setAttribute('data-theme', value);
  },
});

export const language = createChoice<Language>({
  key: 'language',
  values: languages,
  atBuild: defaultLanguage,
  unchosen: () => defaultLanguage,
});
