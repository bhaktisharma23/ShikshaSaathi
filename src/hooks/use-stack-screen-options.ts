import { useMemo } from 'react';

import { Colors, FontFamily } from '@/constants/theme';
import { useLanguage, type Language } from '@/i18n';

/** Kannada and Hindi header titles need their own fonts. */
const HEADER_FONTS: Record<Language, string> = {
  en: FontFamily.latin.semibold,
  kn: FontFamily.kannada.semibold,
  hi: FontFamily.devanagari.semibold,
};

/**
 * Shared header style for every Stack in the app, so all pushed screens look the same.
 * The header title font follows the UI language.
 */
export function useStackScreenOptions() {
  const { language } = useLanguage();
  return useMemo(
    () => ({
      headerStyle: { backgroundColor: Colors.paper },
      headerShadowVisible: false,
      headerTintColor: Colors.ink,
      headerTitleStyle: {
        fontFamily: HEADER_FONTS[language],
        color: Colors.ink,
      },
      contentStyle: { backgroundColor: Colors.paper },
    }),
    [language],
  );
}
