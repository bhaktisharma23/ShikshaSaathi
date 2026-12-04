/**
 * Social Science · Chapter 10 Globe and Maps — "From the globe to a map".
 *
 * Steps: 0 globe as a model that rotates · 1 tilted axis and poles · 2 latitudes ·
 * 3 longitudes and finding a place · 4 globe → flat map · 5 parts of a map.
 *
 * Coordinates: the globe group is a 200 × 200 box whose centre (100, 100) sits at
 * stage point (100, 110); the globe's radius is 80.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, Line, Rect } from 'react-native-svg';

import { Icon } from '@/components/ui';
import { Colors } from '@/constants/theme';

import { useReduceMotion, useTween } from '../motion';
import { Layer, StageText, STAGE_HEIGHT, STAGE_WIDTH } from '../stage';
import type { SceneDefinition, SceneProps } from './types';

const R = 80;
const C = 100;
const OCEAN = '#CFE6F5';
const GRID = '#2F6E9E';
const EQUATOR = '#C8443A';
const MERIDIAN = '#2E8B57';
const AXIS_TILT = 23.5;

/** Latitudes drawn on the globe, north to south. */
const LATITUDES = [
  { key: 'arcticCircle', degrees: 66.5 },
  { key: 'tropicOfCancer', degrees: 23.5 },
  { key: 'equator', degrees: 0 },
  { key: 'tropicOfCapricorn', degrees: -23.5 },
  { key: 'antarcticCircle', degrees: -66.5 },
].map((lat) => {
  const radians = (lat.degrees * Math.PI) / 180;
  return { ...lat, y: C - R * Math.sin(radians), halfWidth: R * Math.cos(radians) };
});

/** Seen from the front, meridians look like ellipses of these widths. */
const MERIDIAN_WIDTHS = [40, 69];

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

function SpinningMeridian({ phase, offset }: { phase: SharedValue<number>; offset: number }) {
  const animatedProps = useAnimatedProps(() => ({ rx: R * Math.abs(Math.sin(phase.get() + offset)) }));
  return <AnimatedEllipse cx={C} cy={C} ry={R} fill="none" stroke={GRID} strokeWidth={2} strokeOpacity={0.7} animatedProps={animatedProps} />;
}

/** Meridian lines sliding across the globe make it look like it is turning (west to east). */
function SpinningGlobeLines({ spinning }: { spinning: boolean }) {
  const reduceMotion = useReduceMotion();
  const phase = useSharedValue(0.6);
  useEffect(() => {
    if (!spinning || reduceMotion) {
      cancelAnimation(phase);
      return;
    }
    phase.set(0);
    phase.set(withRepeat(withTiming(Math.PI, { duration: 5000, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(phase);
  }, [spinning, reduceMotion, phase]);
  return (
    <Svg width={200} height={200} style={StyleSheet.absoluteFill}>
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((offset) => (
        <SpinningMeridian key={offset} phase={phase} offset={offset} />
      ))}
    </Svg>
  );
}

function GlobeGroup({ step }: { step: number }) {
  const tilt = useTween(step === 1 ? AXIS_TILT : 0, { duration: 900 });
  const shift = useTween(step >= 4 ? -45 : 0, { duration: 900 });
  const scale = useTween(step >= 4 ? 0.55 : 1, { duration: 900 });
  const groupStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shift.get() }, { scale: scale.get() }, { rotate: `${tilt.get()}deg` }],
  }));
  const placeX = C + MERIDIAN_WIDTHS[0] * Math.sqrt(1 - ((LATITUDES[1].y - C) / R) ** 2);

  return (
    <Animated.View style={[styles.globeGroup, groupStyle]}>
      <Svg width={200} height={200} style={StyleSheet.absoluteFill}>
        <Circle cx={C} cy={C} r={R} fill={OCEAN} stroke={GRID} strokeWidth={3} />
      </Svg>
      <Layer visible={step <= 1}>
        <SpinningGlobeLines spinning={step <= 1} />
      </Layer>
      <Layer visible={step === 1}>
        <Svg width={200} height={200} style={StyleSheet.absoluteFill}>
          <Line x1={C} y1={0} x2={C} y2={200} stroke={Colors.ink} strokeWidth={3} strokeDasharray="8 5" />
          <Circle cx={C} cy={C - R} r={6} fill={Colors.ink} />
          <Circle cx={C} cy={C + R} r={6} fill={Colors.ink} />
        </Svg>
      </Layer>
      <Layer visible={step >= 2}>
        <Svg width={200} height={200} style={StyleSheet.absoluteFill}>
          {LATITUDES.map((lat) => (
            <Ellipse
              key={lat.key}
              cx={C}
              cy={lat.y}
              rx={lat.halfWidth}
              ry={lat.halfWidth * 0.08}
              fill="none"
              stroke={lat.key === 'equator' ? EQUATOR : GRID}
              strokeWidth={lat.key === 'equator' ? 3 : 1.5}
              strokeOpacity={step === 2 || lat.key === 'equator' ? 1 : 0.5}
            />
          ))}
        </Svg>
      </Layer>
      <Layer visible={step >= 3}>
        <Svg width={200} height={200} style={StyleSheet.absoluteFill}>
          {MERIDIAN_WIDTHS.map((rx) => (
            <Ellipse key={rx} cx={C} cy={C} rx={rx} ry={R} fill="none" stroke={GRID} strokeWidth={1.5} />
          ))}
          <Line x1={C} y1={C - R} x2={C} y2={C + R} stroke={MERIDIAN} strokeWidth={3} />
        </Svg>
      </Layer>
      <Layer visible={step === 3} delay={500}>
        <View style={[styles.place, { left: placeX - 8, top: LATITUDES[1].y - 8 }]} />
      </Layer>
    </Animated.View>
  );
}

/** Thin pointer lines from the globe to the labels on the right. */
function Leaders({ lines }: { lines: { from: [number, number]; to: [number, number] }[] }) {
  return (
    <Svg width={STAGE_WIDTH} height={STAGE_HEIGHT} style={StyleSheet.absoluteFill}>
      {lines.map(({ from, to }, i) => (
        <Line key={i} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={Colors.inkMuted} strokeWidth={1} strokeDasharray="3 3" />
      ))}
    </Svg>
  );
}

/** Stage y of a point on the globe group (group centre sits at stage y 110). */
const stageY = (groupY: number) => groupY + 10;

function GlobeMapScene({ step, label }: SceneProps) {
  const unroll = useTween(step === 4 ? 1 : 0, { duration: 900, delay: step === 4 ? 500 : 0 });
  const mapStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.max(unroll.get(), 0.01) }] }));
  const placeX = C + MERIDIAN_WIDTHS[0] * Math.sqrt(1 - ((LATITUDES[1].y - C) / R) ** 2);

  return (
    <>
      <Layer visible={step <= 4}>
        <GlobeGroup step={step} />
      </Layer>

      {/* Step 1: poles and axis (positions follow the 23.5° tilt). */}
      <Layer visible={step === 1} delay={600}>
        <StageText x={146} y={8} width={170} size={12}>
          {label('northPole')}
        </StageText>
        <StageText x={84} y={190} width={170} size={12}>
          {label('southPole')}
        </StageText>
        <StageText x={152} y={40} width={120} size={12} color={Colors.inkMuted}>
          {label('axis')}
        </StageText>
      </Layer>

      {/* Step 2: names of the important latitudes. */}
      <Layer visible={step === 2} delay={300}>
        <Leaders lines={LATITUDES.map((lat) => ({ from: [C + lat.halfWidth + 2, stageY(lat.y)], to: [186, stageY(lat.y)] }))} />
        {LATITUDES.map((lat) => (
          <StageText
            key={lat.key}
            x={188}
            y={stageY(lat.y) - 9}
            width={132}
            size={10}
            color={lat.key === 'equator' ? EQUATOR : Colors.ink}>
            {label(lat.key)}
          </StageText>
        ))}
      </Layer>

      {/* Step 3: the Prime Meridian, and a place where two lines cross. */}
      <Layer visible={step === 3} delay={300}>
        <Leaders
          lines={[
            { from: [C + 2, stageY(C + 50)], to: [186, stageY(C + 50)] },
            { from: [placeX + 8, stageY(LATITUDES[1].y)], to: [186, 64] },
          ]}
        />
        <StageText x={188} y={stageY(C + 50) - 10} width={132} size={11} color={MERIDIAN}>
          {label('primeMeridian')}
        </StageText>
        <StageText x={188} y={55} width={132} size={11} color={Colors.accentInk}>
          {label('place')}
        </StageText>
      </Layer>

      {/* Step 4: the globe shrinks and a flat map unrolls beside it. */}
      <Layer visible={step === 4}>
        <Animated.View style={[styles.smallMap, mapStyle]}>
          <FlatMapGrid width={185} height={140} />
        </Animated.View>
        <Icon name="arrow_forward" size={22} color={Colors.inkMuted} style={styles.arrow} />
        <StageText x={55} y={160} width={100} align="center" size={13}>
          {label('globe')}
        </StageText>
        <StageText x={212} y={184} width={120} align="center" size={13}>
          {label('map')}
        </StageText>
      </Layer>

      {/* Step 5: the parts of a good map. */}
      <Layer visible={step === 5}>
        <View style={styles.bigMap}>
          <FlatMapGrid width={220} height={160} />
          <View style={styles.titleBar}>
            <View style={styles.titleLine} />
          </View>
          <View style={styles.northSign}>
            <Icon name="north" size={22} color={Colors.ink} />
            <StageText x={0} y={0} width={22} align="center" size={11} weight="bold" style={styles.inline}>
              {label('north')}
            </StageText>
          </View>
          <View style={styles.scaleBar}>
            {[0, 1, 2, 3].map((i) => (
              <View key={i} style={[styles.scaleSegment, { backgroundColor: i % 2 === 0 ? Colors.ink : '#FFFFFF' }]} />
            ))}
          </View>
          <View style={styles.indexBox}>
            {[EQUATOR, MERIDIAN, GRID].map((color) => (
              <View key={color} style={styles.indexRow}>
                <View style={[styles.indexSwatch, { backgroundColor: color }]} />
                <View style={styles.indexLine} />
              </View>
            ))}
          </View>
        </View>
        <Leaders
          lines={[
            { from: [250, 40], to: [256, 40] },
            { from: [236, 72], to: [256, 72] },
            { from: [242, 166], to: [256, 166] },
          ]}
        />
        <StageText x={258} y={31} width={62} size={11}>
          {label('title')}
        </StageText>
        <StageText x={258} y={63} width={62} size={11}>
          {label('direction')}
        </StageText>
        <StageText x={258} y={157} width={62} size={11}>
          {label('index')}
        </StageText>
        <StageText x={42} y={192} width={120} size={11}>
          {label('scale')}
        </StageText>
      </Layer>
    </>
  );
}

/** A flat map grid: straight latitude and longitude lines, Equator red, Prime Meridian green. */
function FlatMapGrid({ width, height }: { width: number; height: number }) {
  const mid = height / 2;
  return (
    <Svg width={width} height={height}>
      <Rect x={1} y={1} width={width - 2} height={height - 2} fill="#E8F1E4" stroke={Colors.ink} strokeWidth={2} />
      {LATITUDES.map((lat) => {
        const y = mid - (lat.degrees / 90) * (mid - 4);
        return (
          <Line
            key={lat.key}
            x1={1}
            y1={y}
            x2={width - 1}
            y2={y}
            stroke={lat.key === 'equator' ? EQUATOR : GRID}
            strokeWidth={lat.key === 'equator' ? 2.5 : 1}
          />
        );
      })}
      {[1, 2, 3, 4, 5].map((k) => {
        const x = (width / 6) * k;
        return <Line key={k} x1={x} y1={1} x2={x} y2={height - 1} stroke={k === 3 ? MERIDIAN : GRID} strokeWidth={k === 3 ? 2.5 : 1} />;
      })}
    </Svg>
  );
}

const styles = StyleSheet.create({
  globeGroup: {
    position: 'absolute',
    left: 0,
    top: 10,
    width: 200,
    height: 200,
  },
  place: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F2B233',
    borderWidth: 3,
    borderColor: Colors.ink,
  },
  smallMap: {
    position: 'absolute',
    left: 120,
    top: 40,
    width: 185,
    height: 140,
    transformOrigin: 'left center',
  },
  arrow: {
    position: 'absolute',
    left: 98,
    top: 99,
  },
  bigMap: {
    position: 'absolute',
    left: 30,
    top: 30,
    width: 220,
    height: 160,
  },
  titleBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 220,
    height: 20,
    backgroundColor: Colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleLine: {
    width: 90,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  northSign: {
    position: 'absolute',
    right: 10,
    top: 26,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    paddingHorizontal: 2,
  },
  inline: {
    position: 'relative',
    left: 0,
    top: 0,
  },
  scaleBar: {
    position: 'absolute',
    left: 12,
    bottom: 10,
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: Colors.ink,
  },
  scaleSegment: {
    width: 15,
    height: 7,
  },
  indexBox: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 56,
    padding: 4,
    gap: 3,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: Colors.ink,
  },
  indexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  indexSwatch: {
    width: 8,
    height: 8,
  },
  indexLine: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.inkMuted,
  },
});

export const globeMapScene: SceneDefinition = {
  Component: GlobeMapScene,
  stepCount: 6,
  labelKeys: [
    'northPole',
    'southPole',
    'axis',
    ...LATITUDES.map((lat) => lat.key),
    'primeMeridian',
    'place',
    'globe',
    'map',
    'title',
    'scale',
    'direction',
    'index',
    'north',
  ],
};
