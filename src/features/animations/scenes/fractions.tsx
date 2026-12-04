/**
 * Maths · Chapter 7 Fractions — "Equal parts of a whole".
 *
 * Steps: 0 whole bar · 1 halves · 2 quarters · 3 2/4 = 1/2 · 4 number line · 5 unequal parts.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Line, Rect } from 'react-native-svg';

import { Icon } from '@/components/ui';
import { Colors } from '@/constants/theme';

import { EASE, useReduceMotion, useTween } from '../motion';
import { Fraction, Layer, StageText, STAGE_HEIGHT, STAGE_WIDTH } from '../stage';
import type { SceneDefinition, SceneProps } from './types';

const CHIKKI = '#C98B3C';
const OUTLINE = '#5C3B12';
const BAR = { x: 40, y: 62, w: 240, h: 46 };
/** Shaded width of the bar at steps 0–3. */
const SHADE_WIDTH = [240, 120, 60, 120];
const LINE_Y = 110;
/** Number-line positions of 0, 1/4, 2/4, 3/4, 1. */
const TICKS = [40, 100, 160, 220, 280];

function Bar({ y, dividers }: { y: number; dividers: number[] }) {
  return (
    <Svg width={STAGE_WIDTH} height={STAGE_HEIGHT} style={StyleSheet.absoluteFill}>
      <Rect x={BAR.x} y={y} width={BAR.w} height={BAR.h} rx={6} fill="none" stroke={OUTLINE} strokeWidth={3} />
      {dividers.map((x) => (
        <Line key={x} x1={x} y1={y} x2={x} y2={y + BAR.h} stroke={OUTLINE} strokeWidth={3} />
      ))}
    </Svg>
  );
}

function NumberLineMarker({ active }: { active: boolean }) {
  const reduceMotion = useReduceMotion();
  const x = useSharedValue(TICKS[0]);
  useEffect(() => {
    if (!active) {
      x.set(TICKS[0]);
      return;
    }
    if (reduceMotion) {
      x.set(TICKS[3]);
      return;
    }
    // Hop 0 → 1/4 → 2/4 → 3/4, pausing on each mark so the class can count along.
    const hop = (to: number, wait: number) => withDelay(wait, withTiming(to, { duration: 500, easing: EASE }));
    x.set(withSequence(hop(TICKS[1], 500), hop(TICKS[2], 700), hop(TICKS[3], 700)));
  }, [active, reduceMotion, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() - 10 }] }));
  return <Animated.View style={[styles.marker, style]} />;
}

function FractionsScene({ step, label }: SceneProps) {
  const shade = useTween(SHADE_WIDTH[Math.min(step, 3)]);
  const shadeStyle = useAnimatedStyle(() => ({ width: shade.get() }));

  return (
    <>
      {/* Steps 0–3: one chikki bar being cut into equal parts. */}
      <Layer visible={step <= 3}>
        <Animated.View style={[styles.shade, { left: BAR.x, top: BAR.y, height: BAR.h }, shadeStyle]} />
        <Layer visible={step === 1}>
          <Bar y={BAR.y} dividers={[160]} />
        </Layer>
        <Layer visible={step === 2 || step === 3}>
          <Bar y={BAR.y} dividers={[100, 160, 220]} />
        </Layer>
        <Bar y={BAR.y} dividers={[]} />

        <Layer visible={step === 0}>
          <StageText x={160} y={24} width={200} align="center" size={18}>
            {label('whole')}
          </StageText>
        </Layer>
        <Layer visible={step === 1}>
          <Fraction x={100} y={8} numerator={1} denominator={2} />
        </Layer>
        <Layer visible={step === 2}>
          <Fraction x={70} y={8} numerator={1} denominator={4} />
        </Layer>
        <Layer visible={step === 3}>
          <Fraction x={100} y={8} numerator={2} denominator={4} />
        </Layer>
      </Layer>

      {/* Step 3: a second bar showing one half, for comparison. */}
      <Layer visible={step === 3} delay={300}>
        <View style={[styles.shade, { left: BAR.x, top: 130, height: BAR.h, width: 120 }]} />
        <Bar y={130} dividers={[160]} />
        <Fraction x={100} y={178} numerator={1} denominator={2} size={13} />
        <StageText x={220} y={182} width={160} align="center" size={18} weight="bold" color={Colors.success}>
          2/4 = 1/2
        </StageText>
      </Layer>

      {/* Step 4: the same idea on a number line. */}
      <Layer visible={step === 4}>
        <Svg width={STAGE_WIDTH} height={STAGE_HEIGHT} style={StyleSheet.absoluteFill}>
          <Line x1={TICKS[0]} y1={LINE_Y} x2={TICKS[4]} y2={LINE_Y} stroke={Colors.ink} strokeWidth={3} />
          {TICKS.map((x) => (
            <Line key={x} x1={x} y1={LINE_Y - 10} x2={x} y2={LINE_Y + 10} stroke={Colors.ink} strokeWidth={3} />
          ))}
        </Svg>
        <StageText x={TICKS[0]} y={LINE_Y + 18} width={30} align="center" size={16} weight="bold">
          0
        </StageText>
        <Fraction x={TICKS[1]} y={LINE_Y + 16} numerator={1} denominator={4} size={13} />
        <Fraction x={TICKS[2]} y={LINE_Y + 16} numerator={2} denominator={4} size={13} />
        <Fraction x={TICKS[3]} y={LINE_Y + 16} numerator={3} denominator={4} size={13} />
        <StageText x={TICKS[4]} y={LINE_Y + 18} width={30} align="center" size={16} weight="bold">
          1
        </StageText>
        <NumberLineMarker active={step === 4} />
      </Layer>

      {/* Step 5: a common mistake — parts that are not equal. */}
      <Layer visible={step === 5}>
        <View style={[styles.shade, styles.wrong, { left: BAR.x, top: 70, height: BAR.h, width: 55 }]} />
        <Bar y={70} dividers={[95, 175, 215]} />
        <View style={[styles.verdict, { left: 40, top: 30 }]}>
          <Icon name="cancel" size={22} color={Colors.danger} />
          <StageText x={26} y={-1} width={220} size={15} color={Colors.danger}>
            {label('notEqual')}
          </StageText>
        </View>
        <View style={[styles.shade, { left: BAR.x, top: 150, height: BAR.h, width: 60 }]} />
        <Bar y={150} dividers={[100, 160, 220]} />
        <View style={[styles.verdict, { left: 286, top: 160 }]}>
          <Icon name="check_circle" size={24} color={Colors.success} />
        </View>
        <Fraction x={70} y={116} numerator={1} denominator={4} size={12} color={Colors.success} />
      </Layer>
    </>
  );
}

const styles = StyleSheet.create({
  shade: {
    position: 'absolute',
    backgroundColor: CHIKKI,
    borderRadius: 6,
  },
  wrong: {
    backgroundColor: '#E9A79F',
  },
  marker: {
    position: 'absolute',
    top: LINE_Y - 30,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  verdict: {
    position: 'absolute',
    flexDirection: 'row',
  },
});

export const fractionsScene: SceneDefinition = {
  Component: FractionsScene,
  stepCount: 6,
  labelKeys: ['whole', 'notEqual'],
};
