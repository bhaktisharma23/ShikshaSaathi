/**
 * The drawing area every scene uses.
 *
 * Scenes are drawn on a fixed 320 × 220 grid ("design units") and the whole stage is
 * scaled to the phone's width, so positions are simple numbers and look the same on
 * every screen size.
 */
import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type ColorValue, type StyleProp, type TextStyle } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Text } from '@/components/ui';
import { Colors, Radius } from '@/constants/theme';

import { useTween } from './motion';

export const STAGE_WIDTH = 320;
export const STAGE_HEIGHT = 220;

export function Stage({ children, accessibilityLabel }: { children: ReactNode; accessibilityLabel: string }) {
  // Before the first layout we assume the design width, so the scene still renders (and in tests).
  const [width, setWidth] = useState(STAGE_WIDTH);
  const scale = width / STAGE_WIDTH;

  return (
    <View
      style={styles.frame}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      testID="animation-stage">
      <View style={[styles.canvas, { transform: [{ scale }] }]}>{children}</View>
    </View>
  );
}

/** A full-stage layer that fades in when `visible` and out otherwise. */
export function Layer({
  visible,
  children,
  delay = 0,
  testID,
}: {
  visible: boolean;
  children: ReactNode;
  delay?: number;
  testID?: string;
}) {
  const opacity = useTween(visible ? 1 : 0, { duration: 450, delay: visible ? delay : 0 });
  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, style]}
      testID={testID}
      // Hidden layers stay mounted (so they can fade) but are not read by TalkBack or tests.
      accessibilityElementsHidden={!visible}
      importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}>
      {children}
    </Animated.View>
  );
}

export type StageTextProps = {
  x: number;
  y: number;
  /** Box width; text is aligned inside it. Default 120. */
  width?: number;
  align?: 'left' | 'center' | 'right';
  size?: number;
  color?: ColorValue;
  weight?: 'regular' | 'semibold' | 'bold';
  children: ReactNode;
  /** Extra style, e.g. to place the text inline in a row instead of at x/y. */
  style?: StyleProp<TextStyle>;
};

/**
 * A word or number drawn on the stage. `x` is the left edge, or the centre when
 * align="center". Font scaling is fixed here because the stage itself is scaled;
 * the caption below the stage still follows the phone's font size.
 */
export function StageText({
  x,
  y,
  width = 120,
  align = 'left',
  size = 12,
  color = Colors.ink,
  weight = 'semibold',
  children,
  style,
}: StageTextProps) {
  const left = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x;
  return (
    <Text
      maxFontSizeMultiplier={1}
      allowFontScaling={false}
      weight={weight}
      color={color}
      align={align}
      style={[{ position: 'absolute', left, top: y, width, fontSize: size, lineHeight: Math.round(size * 1.6) }, style]}>
      {children}
    </Text>
  );
}

/** A fraction written the school way: numerator over a bar over denominator, centred on x. */
export function Fraction({
  x,
  y,
  numerator,
  denominator,
  size = 16,
  color = Colors.ink,
}: {
  x: number;
  y: number;
  numerator: number | string;
  denominator: number | string;
  size?: number;
  color?: ColorValue;
}) {
  const width = size * 1.6;
  return (
    <View style={{ position: 'absolute', left: x - width / 2, top: y, width, alignItems: 'center' }}>
      <Text maxFontSizeMultiplier={1} allowFontScaling={false} weight="bold" color={color} style={{ fontSize: size, lineHeight: size * 1.25 }}>
        {numerator}
      </Text>
      <View style={{ height: 2, alignSelf: 'stretch', backgroundColor: color }} />
      <Text maxFontSizeMultiplier={1} allowFontScaling={false} weight="bold" color={color} style={{ fontSize: size, lineHeight: size * 1.25 }}>
        {denominator}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: '100%',
    aspectRatio: STAGE_WIDTH / STAGE_HEIGHT,
    backgroundColor: '#FFFDF8',
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.line,
    overflow: 'hidden',
  },
  canvas: {
    width: STAGE_WIDTH,
    height: STAGE_HEIGHT,
    transformOrigin: 'top left',
  },
});
