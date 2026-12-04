/**
 * Science · Chapter 4 Exploring Magnets — "Poles, attraction and repulsion".
 *
 * Steps: 0 bar magnet and poles · 1 iron pins at the poles · 2 unlike poles attract ·
 * 3 like poles repel · 4 freely hanging magnet settles north–south · 5 compass.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Line, Polygon } from 'react-native-svg';

import { Icon } from '@/components/ui';
import { Colors } from '@/constants/theme';

import { EASE, useReduceMotion, useTween } from '../motion';
import { Layer, StageText, STAGE_HEIGHT, STAGE_WIDTH } from '../stage';
import type { SceneDefinition, SceneProps } from './types';

const NORTH_COLOR = '#C8443A';
const SOUTH_COLOR = '#3B6EA5';
const MAGNET_W = 120;
const MAGNET_H = 34;
const MAGNET_Y = 86;

type Pole = 'north' | 'south';

/** A bar magnet; `left` is the pole on its left end. */
function BarMagnet({ left, label }: { left: Pole; label: (key: string) => string }) {
  const right: Pole = left === 'north' ? 'south' : 'north';
  const half = (pole: Pole) => (
    <View style={[styles.half, { backgroundColor: pole === 'north' ? NORTH_COLOR : SOUTH_COLOR }]}>
      <StageText x={MAGNET_W / 4} y={1} width={MAGNET_W / 2} align="center" size={17} weight="bold" color="#FFFFFF">
        {label(pole)}
      </StageText>
    </View>
  );
  return (
    <View style={styles.magnet}>
      {half(left)}
      {half(right)}
    </View>
  );
}

/** Plays a list of angles one after another when `active` becomes true (a swing that settles). */
function useSettlingRotation(active: boolean, start: number, swings: number[]) {
  const reduceMotion = useReduceMotion();
  const angle = useSharedValue(start);
  const finalAngle = swings[swings.length - 1];
  useEffect(() => {
    if (!active) {
      angle.set(start);
      return;
    }
    if (reduceMotion) {
      angle.set(finalAngle);
      return;
    }
    angle.set(start);
    const [first, ...rest] = swings.map((to, i) => withTiming(to, { duration: i === 0 ? 900 : 600, easing: EASE }));
    angle.set(withDelay(400, withSequence(first, ...rest)));
    // `swings` is a constant array defined below; listing it would restart the swing every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduceMotion, angle, start, finalAngle]);
  return useAnimatedStyle(() => ({ transform: [{ rotate: `${angle.get()}deg` }] }));
}

const HANGING_SWINGS = [-130, -70, -100, -85, -90];
const NEEDLE_SWINGS = [-25, 15, -6, 0];

/** The second magnet slides in (attract) or is pushed away (repel). */
function useSecondMagnetX(step: number) {
  const reduceMotion = useReduceMotion();
  const x = useSharedValue(200);
  useEffect(() => {
    const plan = step === 2 ? { from: 210, to: 150 } : step === 3 ? { from: 152, to: 196 } : null;
    if (!plan) return;
    if (reduceMotion) {
      x.set(plan.to);
      return;
    }
    x.set(plan.from);
    x.set(withDelay(600, withTiming(plan.to, { duration: 700, easing: EASE })));
  }, [step, reduceMotion, x]);
  return useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
}

const PINS = [
  { x: 96, y: 62, r: -30 },
  { x: 104, y: 60, r: -8 },
  { x: 112, y: 63, r: 18 },
  { x: 94, y: 120, r: 28 },
  { x: 104, y: 122, r: 4 },
  { x: 113, y: 119, r: -22 },
  { x: 206, y: 63, r: -18 },
  { x: 214, y: 60, r: 8 },
  { x: 222, y: 62, r: 30 },
  { x: 205, y: 119, r: 22 },
  { x: 214, y: 122, r: -4 },
  { x: 223, y: 120, r: -28 },
];

function MagnetsScene({ step, label }: SceneProps) {
  const magnetAX = useTween(step <= 1 ? 100 : 30);
  const magnetAStyle = useAnimatedStyle(() => ({ transform: [{ translateX: magnetAX.get() }] }));
  const pinsLift = useTween(step === 1 ? 0 : 60, { duration: 800, delay: step === 1 ? 300 : 0 });
  const pinsStyle = useAnimatedStyle(() => ({ transform: [{ translateY: pinsLift.get() }] }));
  const magnetBStyle = useSecondMagnetX(step);
  const hangingStyle = useSettlingRotation(step === 4, 20, HANGING_SWINGS);
  const needleStyle = useSettlingRotation(step === 5, 140, NEEDLE_SWINGS);

  return (
    <>
      {/* Steps 0–3: bar magnets. Magnet A is [S | N], so its North pole faces right. */}
      <Layer visible={step <= 3}>
        <Animated.View style={[styles.magnetSlot, magnetAStyle]}>
          <BarMagnet left="south" label={label} />
        </Animated.View>
      </Layer>

      <Layer visible={step === 1}>
        <Animated.View style={[StyleSheet.absoluteFill, pinsStyle]}>
          {PINS.map((pin, i) => (
            <View key={i} style={[styles.pin, { left: pin.x, top: pin.y, transform: [{ rotate: `${pin.r}deg` }] }]} />
          ))}
        </Animated.View>
        <StageText x={160} y={168} width={220} align="center" size={14} color={Colors.inkMuted}>
          {label('pins')}
        </StageText>
      </Layer>

      {/*
        Magnet B. Step 2: B is [S | N] — its South pole faces A's North pole, so they pull together.
        Step 3: B is turned round to [N | S] — North faces North, so B is pushed away.
      */}
      <Layer visible={step === 2 || step === 3}>
        <Animated.View style={[styles.magnetSlot, magnetBStyle]}>
          <BarMagnet left={step === 3 ? 'north' : 'south'} label={label} />
        </Animated.View>
      </Layer>
      <Layer visible={step === 2}>
        <View style={[styles.forceRow, { left: 90 }]}>
          <Icon name="arrow_forward" size={22} color={Colors.success} />
          <StageText x={0} y={0} width={100} align="center" size={15} color={Colors.success} style={styles.inline}>
            {label('attract')}
          </StageText>
          <Icon name="arrow_back" size={22} color={Colors.success} />
        </View>
      </Layer>

      <Layer visible={step === 3}>
        <View style={[styles.forceRow, { left: 90 }]}>
          <Icon name="arrow_back" size={22} color={Colors.danger} />
          <StageText x={0} y={0} width={100} align="center" size={15} color={Colors.danger} style={styles.inline}>
            {label('repel')}
          </StageText>
          <Icon name="arrow_forward" size={22} color={Colors.danger} />
        </View>
      </Layer>

      {/* Step 4: seen from above, a magnet hanging from a thread swings and settles N–S. */}
      <Layer visible={step === 4}>
        <Svg width={STAGE_WIDTH} height={STAGE_HEIGHT} style={StyleSheet.absoluteFill}>
          <Line x1={160} y1={30} x2={160} y2={190} stroke={Colors.lineStrong} strokeWidth={2} strokeDasharray="6 6" />
        </Svg>
        <DirectionLetters label={label} radius={92} />
        <Animated.View style={[styles.hanging, hangingStyle]}>
          <BarMagnet left="south" label={label} />
        </Animated.View>
        <View style={styles.threadDot} />
        <StageText x={190} y={128} width={100} size={12} color={Colors.inkMuted}>
          {label('thread')}
        </StageText>
      </Layer>

      {/* Step 5: a compass — the needle (a small magnet) settles pointing north. */}
      <Layer visible={step === 5}>
        <Svg width={STAGE_WIDTH} height={STAGE_HEIGHT} style={StyleSheet.absoluteFill}>
          <Circle cx={160} cy={110} r={96} fill="#F4EEDF" stroke={Colors.ink} strokeWidth={4} />
          <Circle cx={160} cy={110} r={6} fill={Colors.ink} />
        </Svg>
        <DirectionLetters label={label} radius={76} />
        <Animated.View style={[styles.needle, needleStyle]}>
          <Svg width={24} height={150}>
            <Polygon points="12,0 24,75 0,75" fill={NORTH_COLOR} />
            <Polygon points="0,75 24,75 12,150" fill="#9AA0A6" />
          </Svg>
        </Animated.View>
      </Layer>
    </>
  );
}

function DirectionLetters({ label, radius }: { label: (key: string) => string; radius: number }) {
  const letter = (key: string, dx: number, dy: number) => (
    <StageText key={key} x={160 + dx} y={100 + dy} width={36} align="center" size={18} weight="bold" color={key === 'north' ? NORTH_COLOR : Colors.ink}>
      {label(key)}
    </StageText>
  );
  return (
    <>
      {letter('north', 0, -radius)}
      {letter('south', 0, radius - 6)}
      {letter('east', radius, -4)}
      {letter('west', -radius, -4)}
    </>
  );
}

const styles = StyleSheet.create({
  magnetSlot: {
    position: 'absolute',
    left: 0,
    top: MAGNET_Y,
  },
  magnet: {
    width: MAGNET_W,
    height: MAGNET_H,
    flexDirection: 'row',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#2B2B2B',
  },
  half: {
    flex: 1,
  },
  pin: {
    position: 'absolute',
    width: 4,
    height: 22,
    borderRadius: 2,
    backgroundColor: '#6B6F75',
  },
  forceRow: {
    position: 'absolute',
    top: 150,
    width: 140,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inline: {
    position: 'relative',
    left: 0,
    top: 0,
  },
  hanging: {
    position: 'absolute',
    left: 160 - MAGNET_W / 2,
    top: 110 - MAGNET_H / 2,
  },
  threadDot: {
    position: 'absolute',
    left: 154,
    top: 104,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: Colors.ink,
  },
  needle: {
    position: 'absolute',
    left: 148,
    top: 35,
  },
});

export const magnetsScene: SceneDefinition = {
  Component: MagnetsScene,
  stepCount: 6,
  labelKeys: ['north', 'south', 'east', 'west', 'pins', 'attract', 'repel', 'thread'],
};
