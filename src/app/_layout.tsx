/**
 * Root layout: runs once when the app starts.
 * 1. Keeps the splash screen visible while fonts load (so text never "jumps" font).
 * 2. Provides app-wide context (language, navigation theme).
 * 3. Declares the root Stack. Tabs live in the (tabs) group; later phases add
 *    full-screen classroom routes (presentation, activities, assessments) beside it.
 */
import { MaterialSymbols_400Regular } from '@expo-google-fonts/material-symbols/400Regular';
import { NotoSans_400Regular } from '@expo-google-fonts/noto-sans/400Regular';
import { NotoSans_600SemiBold } from '@expo-google-fonts/noto-sans/600SemiBold';
import { NotoSans_700Bold } from '@expo-google-fonts/noto-sans/700Bold';
import { NotoSansDevanagari_400Regular } from '@expo-google-fonts/noto-sans-devanagari/400Regular';
import { NotoSansDevanagari_600SemiBold } from '@expo-google-fonts/noto-sans-devanagari/600SemiBold';
import { NotoSansDevanagari_700Bold } from '@expo-google-fonts/noto-sans-devanagari/700Bold';
import { NotoSansKannada_400Regular } from '@expo-google-fonts/noto-sans-kannada/400Regular';
import { NotoSansKannada_600SemiBold } from '@expo-google-fonts/noto-sans-kannada/600SemiBold';
import { NotoSansKannada_700Bold } from '@expo-google-fonts/noto-sans-kannada/700Bold';
import { loadAsync, useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { Colors } from '@/constants/theme';
import { DatabaseProvider } from '@/db';
import { LanguageProvider } from '@/i18n';

SplashScreen.preventAutoHideAsync();

/**
 * Never keep the splash screen up longer than this. If a font download hangs (slow Wi-Fi in
 * Expo Go), the app opens anyway with the system font, and the fonts appear once they arrive.
 */
const FONT_WAIT_LIMIT_MS = 4000;

/**
 * The Android icons (expo-symbols) draw with the Material Symbols font. Each tab icon would
 * otherwise download it on its own, and in development (Expo Go) a failed download shows up
 * as an "Uncaught (in promise)" error. We load it once here, retrying a slow Wi-Fi hiccup.
 * The family name must match the one expo-symbols uses, so its own loads find it ready.
 */
async function preloadIconFont(attempts = 3): Promise<void> {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await loadAsync({ MaterialSymbols_400Regular });
      return;
    } catch (error) {
      if (attempt === attempts) {
        console.warn('[fonts] icon font failed to load; icons may be blank', error);
      }
    }
  }
}

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.primary,
    background: Colors.paper,
    card: Colors.paper,
    text: Colors.ink,
    border: Colors.line,
    notification: Colors.accent,
  },
};

export default function RootLayout() {
  // Each weight is registered as its own family name (see FontFamily in constants/theme.ts).
  // We import single weights instead of the whole package so unused fonts aren't bundled.
  const [fontsLoaded, fontError] = useFonts({
    NotoSans_400Regular,
    NotoSans_600SemiBold,
    NotoSans_700Bold,
    NotoSansDevanagari_400Regular,
    NotoSansDevanagari_600SemiBold,
    NotoSansDevanagari_700Bold,
    NotoSansKannada_400Regular,
    NotoSansKannada_600SemiBold,
    NotoSansKannada_700Bold,
  });

  const [iconFontReady, setIconFontReady] = useState(false);
  const [waitedTooLong, setWaitedTooLong] = useState(false);
  useEffect(() => {
    preloadIconFont().finally(() => setIconFontReady(true));
    const timer = setTimeout(() => setWaitedTooLong(true), FONT_WAIT_LIMIT_MS);
    return () => clearTimeout(timer);
  }, []);
  const textFontsReady = fontsLoaded || Boolean(fontError);
  const ready = (textFontsReady && iconFontReady) || waitedTooLong;

  useEffect(() => {
    if (waitedTooLong && !(textFontsReady && iconFontReady)) {
      console.warn('[fonts] still downloading after 4 s; opening the app with the system font');
    }
  }, [waitedTooLong, textFontsReady, iconFontReady]);

  useEffect(() => {
    if (fontError) {
      // The app still works with the system font; we just log the problem.
      console.warn('[fonts] failed to load, falling back to system font', fontError);
    }
  }, [fontError]);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <LanguageProvider>
        <StatusBar style="dark" />
        {/* Opens the on-device database and runs migrations before any screen appears. */}
        <DatabaseProvider>
          <Stack
            screenOptions={{
              headerShown: false,
              // Android: the app is portrait; classroom presentation routes will opt into landscape (Phase 5).
              orientation: 'portrait',
              contentStyle: { backgroundColor: Colors.paper },
            }}>
            <Stack.Screen name="(tabs)" />
          </Stack>
        </DatabaseProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
