import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { Text } from '@/components/ui';
import { detectScript, extractText, resolveFontStyle } from '@/components/ui/text';
import { FontFamily, Typography } from '@/constants/theme';

describe('detectScript()', () => {
  it('detects Kannada', () => {
    expect(detectScript('ಕಾಂತಗಳು')).toBe('kannada');
    expect(detectScript('Class 6 – ತರಗತಿ')).toBe('kannada');
  });
  it('detects Hindi', () => {
    expect(detectScript('संज्ञा')).toBe('devanagari');
    expect(detectScript('Class 6 – कक्षा')).toBe('devanagari');
  });
  it('is latin for English and numbers', () => {
    expect(detectScript('Fractions 1/2')).toBe('latin');
  });
});

describe('extractText()', () => {
  it('collects text from nested children', () => {
    expect(extractText(['a', 1, <Text key="x">नमस्ते</Text>])).toBe('a1नमस्ते');
  });
});

describe('resolveFontStyle()', () => {
  it('uses Noto Sans and normal line height for Latin text', () => {
    expect(resolveFontStyle('body', { script: 'latin' })).toEqual({
      fontFamily: FontFamily.latin.regular,
      fontSize: Typography.body.fontSize,
      lineHeight: Typography.body.lineHeight,
    });
  });
  it('uses Noto Sans Devanagari with taller line height for Hindi', () => {
    const style = resolveFontStyle('title', { script: 'devanagari' });
    expect(style.fontFamily).toBe(FontFamily.devanagari.bold);
    expect(style.lineHeight).toBe(Typography.title.indicLineHeight);
  });
  it('uses Noto Sans Kannada with taller line height for Kannada', () => {
    const style = resolveFontStyle('body', { script: 'kannada' });
    expect(style.fontFamily).toBe(FontFamily.kannada.regular);
    expect(style.lineHeight).toBe(Typography.body.indicLineHeight);
  });
  it('honours a weight override', () => {
    expect(resolveFontStyle('body', { script: 'latin', weight: 'bold' }).fontFamily).toBe(FontFamily.latin.bold);
  });
});

describe('<Text>', () => {
  it('automatically picks the Devanagari font for Hindi children', async () => {
    await render(<Text testID="t">पढ़ाएँ</Text>);
    const style = StyleSheet.flatten(screen.getByTestId('t').props.style);
    expect(style.fontFamily).toBe(FontFamily.devanagari.regular);
  });
  it('automatically picks the Kannada font for Kannada children', async () => {
    await render(<Text testID="t">ಕಲಿಸಿ</Text>);
    const style = StyleSheet.flatten(screen.getByTestId('t').props.style);
    expect(style.fontFamily).toBe(FontFamily.kannada.regular);
  });
});
