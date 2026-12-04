/**
 * Small helpers on top of Reanimated so each scene stays readable.
 *
 * Every scene is "step based": it receives the current step number and each moving part
 * animates to where it should be for that step. If the phone's "Remove animations" /
 * reduce-motion setting is on, parts jump straight to their final position instead.
 */
import { createContext, useContext, useEffect } from 'react';
import { Easing, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';

export const SceneMotionContext = createContext({ reduceMotion: false });

export function useReduceMotion() {
  return useContext(SceneMotionContext).reduceMotion;
}

export const EASE = Easing.inOut(Easing.cubic);

export type TweenOptions = { duration?: number; delay?: number };

/** A number that smoothly animates to `target` whenever `target` changes. */
export function useTween(target: number, { duration = 600, delay = 0 }: TweenOptions = {}): SharedValue<number> {
  const reduceMotion = useReduceMotion();
  const value = useSharedValue(target);
  useEffect(() => {
    if (reduceMotion) {
      value.set(target);
      return;
    }
    const animation = withTiming(target, { duration, easing: EASE });
    value.set(delay > 0 ? withDelay(delay, animation) : animation);
  }, [target, duration, delay, reduceMotion, value]);
  return value;
}
