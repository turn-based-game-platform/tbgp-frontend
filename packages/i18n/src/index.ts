import { en } from './en';
import { ru } from './ru';

/** Every message of the apps by its key; a language that misses one does not compile. */
export type Catalog = Record<keyof typeof en, string>;

const catalogs = { en, ru } satisfies Record<string, Catalog>;

export type Language = keyof typeof catalogs;

/** English is the default whatever the browser prefers; the player switches it. */
export const defaultLanguage: Language = 'en';

export const messages = (language: Language): Catalog => catalogs[language];
