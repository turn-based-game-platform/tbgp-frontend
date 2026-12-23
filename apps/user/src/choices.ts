import { defaultLanguage, type Language } from '@tbgp/i18n';
import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

/**
 * What a person chose for the page, kept by the browser. The attribute of the document's root is the one place it lives:
 * `start.js` sets it before the first paint, the styles read it, and the components follow it.
 */
function createChoice<T extends string>(attribute: string, key: string, atBuild: T) {
  const listeners = new Set<() => void>();
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const read = () => (document.documentElement.getAttribute(attribute) ?? atBuild) as T;

  return {
    /** The page is rendered at build time with `atBuild`; hydration starts from it and then takes the kept value. */
    use: () => useSyncExternalStore(subscribe, read, () => atBuild),
    set(value: T) {
      document.documentElement.setAttribute(attribute, value);
      try {
        localStorage.setItem(key, value);
      } catch {
        // A browser that keeps nothing: the choice lasts as long as the page.
      }
      listeners.forEach((listener) => {
        listener();
      });
    },
  };
}

export const theme = createChoice<Theme>('data-theme', 'theme', 'dark');
export const language = createChoice<Language>('lang', 'language', defaultLanguage);
