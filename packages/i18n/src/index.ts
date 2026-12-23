import { de } from './de';
import { en } from './en';
import { fr } from './fr';
import { ru } from './ru';

/** Every message of the apps by its key; a language that misses one does not compile. */
export type Catalog = Record<keyof typeof en, string>;

const catalogs = { en, de, fr, ru } satisfies Record<string, Catalog>;

export type Language = keyof typeof catalogs;

/** Every language of the apps, in the order a person is offered them. */
export const languages = Object.keys(catalogs) as Language[];

/** English is the default whatever the browser prefers; the player switches it. */
export const defaultLanguage: Language = 'en';

export const messages = (language: Language): Catalog => catalogs[language];
