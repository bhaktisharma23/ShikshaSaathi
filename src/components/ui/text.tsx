/**
 * The only text component the app should use.
 *
 * It picks the right font automatically:
 * - Kannada text          → Noto Sans Kannada, with taller line height so vowel signs aren't clipped.
 * - Hindi (Devanagari)    → Noto Sans Devanagari, with taller line height so matras aren't clipped.
 * - Everything else       → Noto Sans.
 *
 * It also respects the phone's font-size setting (accessibility), capped at 1.6× so
 * layouts don't break at extreme sizes.
 */
import { Children, isValidElement, type ReactNode } from 'react';
import { Text as RNText, type ColorValue, type TextProps as RNTextProps } from 'react-native';

import {
  Colors,
  FontFamily,
  Typography,
  type FontWeightName,
  type ScriptName,
  type TypographyVariant,
} from '@/constants/theme';

/** Unicode blocks: Kannada U+0C80–U+0CFF, Devanagari U+0900–U+097F. */
const KANNADA = /[ಀ-೿]/;
const DEVANAGARI = /[ऀ-ॿ]/;

/** Which font a string needs. Kannada wins if a string mixes scripts (rare in practice). */
export function detectScript(text: string): ScriptName {
  if (KANNADA.test(text)) return 'kannada';
  if (DEVANAGARI.test(text)) return 'devanagari';
  return 'latin';
}

/** Collects the plain text inside `children` (including nested <Text>) so we can detect the script. */
export function extractText(children: ReactNode): string {
  let result = '';
  Children.forEach(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      result += String(child);
    } else if (isValidElement<{ children?: ReactNode }>(child)) {
      result += extractText(child.props.children);
    }
  });
  return result;
}

export type Script = 'auto' | ScriptName;

export function resolveFontStyle(
  variant: TypographyVariant,
  options: { weight?: FontWeightName; script: ScriptName },
) {
  const spec = Typography[variant];
  return {
    fontFamily: FontFamily[options.script][options.weight ?? spec.weight],
    fontSize: spec.fontSize,
    lineHeight: options.script === 'latin' ? spec.lineHeight : spec.indicLineHeight,
  };
}

export type TextProps = RNTextProps & {
  variant?: TypographyVariant;
  weight?: FontWeightName;
  color?: ColorValue;
  align?: 'left' | 'center' | 'right';
  /** Force a script. Default 'auto' detects Kannada and Devanagari characters. */
  script?: Script;
};

export function Text({
  variant = 'body',
  weight,
  color = Colors.ink,
  align,
  script = 'auto',
  style,
  children,
  maxFontSizeMultiplier = 1.6,
  ...rest
}: TextProps) {
  const resolvedScript = script === 'auto' ? detectScript(extractText(children)) : script;

  return (
    <RNText
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      style={[resolveFontStyle(variant, { weight, script: resolvedScript }), { color, textAlign: align }, style]}
      {...rest}>
      {children}
    </RNText>
  );
}
