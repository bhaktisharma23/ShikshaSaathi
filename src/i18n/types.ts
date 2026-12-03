/** App languages: English, Kannada (Karnataka's state language) and Hindi. */
export type Language = 'en' | 'kn' | 'hi';

export const LANGUAGES: readonly Language[] = ['en', 'kn', 'hi'];

export function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}
